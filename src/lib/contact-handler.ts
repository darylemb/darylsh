import {
    formatContactEmailHtml,
    formatContactEmailText,
    isContactConfigured,
    isHoneypotTriggered,
    isTooFast,
    MemoryRateLimiter,
    parseContactPayload,
    validateContactPayload,
    type ContactPayload,
} from "./contact";

export interface ContactEnv {
    RESEND_API_KEY?: string;
    CONTACT_TO?: string;
    CONTACT_FROM?: string;
}

export interface ContactHandlerDeps {
    fetchImpl?: typeof fetch;
    now?: () => number;
    limiter?: MemoryRateLimiter;
}

const defaultLimiter = new MemoryRateLimiter();

const SECURITY_HEADERS = {
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Cache-Control": "no-store",
} as const;

function json(body: unknown, status: number, extra?: HeadersInit): Response {
    return new Response(JSON.stringify(body), {
        status,
        headers: {
            "Content-Type": "application/json; charset=utf-8",
            ...SECURITY_HEADERS,
            ...extra,
        },
    });
}

async function readPayload(request: Request): Promise<ContactPayload | null> {
    const contentType = request.headers.get("content-type") ?? "";
    try {
        if (contentType.includes("application/json")) {
            return parseContactPayload(await request.json());
        }
        if (
            contentType.includes("application/x-www-form-urlencoded") ||
            contentType.includes("multipart/form-data")
        ) {
            const form = await request.formData();
            return parseContactPayload({
                name: String(form.get("name") ?? ""),
                email: String(form.get("email") ?? ""),
                message: String(form.get("message") ?? ""),
                website: String(form.get("website") ?? ""),
                formLoadTime: String(form.get("formLoadTime") ?? ""),
            });
        }
        return parseContactPayload(await request.json());
    } catch {
        return null;
    }
}

function clientIp(request: Request): string {
    return (
        request.headers.get("cf-connecting-ip") ||
        request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
        "unknown"
    );
}

export async function handleContactRequest(
    request: Request,
    env: ContactEnv,
    deps: ContactHandlerDeps = {},
): Promise<Response> {
    const fetchImpl = deps.fetchImpl ?? fetch;
    const now = deps.now ?? Date.now;
    const limiter = deps.limiter ?? defaultLimiter;

    if (request.method === "GET" || request.method === "HEAD") {
        const body = { configured: isContactConfigured(env) };
        if (request.method === "HEAD") {
            return new Response(null, {
                status: 200,
                headers: {
                    "Content-Type": "application/json; charset=utf-8",
                    ...SECURITY_HEADERS,
                },
            });
        }
        return json(body, 200);
    }

    if (request.method !== "POST") {
        return json({ error: "method_not_allowed" }, 405);
    }

    const contentLength = Number(request.headers.get("content-length") ?? "0");
    if (contentLength > 12_000) {
        return json({ error: "payload_too_large" }, 413);
    }

    const payload = await readPayload(request);
    if (!payload) {
        return json({ error: "invalid_json" }, 400);
    }

    if (isHoneypotTriggered(payload)) {
        return json({ success: true }, 200);
    }

    if (isTooFast(payload, now())) {
        return json({ error: "too_fast" }, 400);
    }

    const validationError = validateContactPayload(payload);
    if (validationError) {
        return json({ error: validationError }, 400);
    }

    if (!isContactConfigured(env)) {
        return json({ error: "not_configured" }, 503);
    }

    if (!limiter.allow(clientIp(request), now())) {
        return json({ error: "rate_limited" }, 429, {
            "Retry-After": "3600",
        });
    }

    const from =
        env.CONTACT_FROM?.trim() || "Daryl Mendoza <noreply@daryl.sh>";
    const to = env.CONTACT_TO!.trim();

    const resendResponse = await fetchImpl("https://api.resend.com/emails", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${env.RESEND_API_KEY!.trim()}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            from,
            to: [to],
            reply_to: payload.email,
            subject: `[daryl.sh] New message from ${payload.name}`,
            html: formatContactEmailHtml(payload),
            text: formatContactEmailText(payload),
        }),
    });

    if (!resendResponse.ok) {
        return json({ error: "send_failed" }, 502);
    }

    return json({ success: true }, 200);
}

export function resetDefaultRateLimiter(): void {
    defaultLimiter.reset();
}

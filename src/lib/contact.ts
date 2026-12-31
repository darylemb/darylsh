export const CONTACT_LIMITS = {
    nameMin: 1,
    nameMax: 100,
    emailMax: 200,
    messageMin: 10,
    messageMax: 5000,
    minFillMs: 3000,
    rateLimitMax: 5,
    rateLimitWindowMs: 60 * 60 * 1000,
} as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface ContactPayload {
    name: string;
    email: string;
    message: string;
    website: string;
    formLoadTime: number | null;
}

export type ContactValidationError =
    | "invalid_json"
    | "invalid_name"
    | "invalid_email"
    | "invalid_message";

export function escapeHtml(value: string): string {
    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

export function parseContactPayload(input: unknown): ContactPayload | null {
    if (!input || typeof input !== "object") return null;
    const data = input as Record<string, unknown>;
    const name = typeof data.name === "string" ? data.name.trim() : "";
    const email = typeof data.email === "string" ? data.email.trim() : "";
    const message = typeof data.message === "string" ? data.message.trim() : "";
    const website = typeof data.website === "string" ? data.website.trim() : "";
    const rawTime = data.formLoadTime;
    const formLoadTime =
        typeof rawTime === "number" && Number.isFinite(rawTime)
            ? rawTime
            : typeof rawTime === "string" && rawTime.trim() !== ""
              ? Number(rawTime)
              : null;

    return {
        name,
        email,
        message,
        website,
        formLoadTime:
            formLoadTime !== null && Number.isFinite(formLoadTime)
                ? formLoadTime
                : null,
    };
}

export function validateContactPayload(
    payload: ContactPayload,
): ContactValidationError | null {
    if (
        payload.name.length < CONTACT_LIMITS.nameMin ||
        payload.name.length > CONTACT_LIMITS.nameMax
    ) {
        return "invalid_name";
    }
    if (
        payload.email.length === 0 ||
        payload.email.length > CONTACT_LIMITS.emailMax ||
        !EMAIL_RE.test(payload.email)
    ) {
        return "invalid_email";
    }
    if (
        payload.message.length < CONTACT_LIMITS.messageMin ||
        payload.message.length > CONTACT_LIMITS.messageMax
    ) {
        return "invalid_message";
    }
    return null;
}

export function isHoneypotTriggered(payload: ContactPayload): boolean {
    return payload.website.length > 0;
}

export function isTooFast(
    payload: ContactPayload,
    now = Date.now(),
): boolean {
    if (payload.formLoadTime === null) return false;
    return now - payload.formLoadTime < CONTACT_LIMITS.minFillMs;
}

export function isContactConfigured(env: {
    RESEND_API_KEY?: string;
    CONTACT_TO?: string;
}): boolean {
    return Boolean(env.RESEND_API_KEY?.trim() && env.CONTACT_TO?.trim());
}

export function formatContactEmailText(payload: ContactPayload): string {
    return [
        "New message from daryl.sh contact form",
        "",
        `Name: ${payload.name}`,
        `Email: ${payload.email}`,
        "",
        "Message:",
        payload.message,
    ].join("\n");
}

export function formatContactEmailHtml(payload: ContactPayload): string {
    return [
        "<p>New message from daryl.sh contact form</p>",
        `<p><strong>Name:</strong> ${escapeHtml(payload.name)}</p>`,
        `<p><strong>Email:</strong> ${escapeHtml(payload.email)}</p>`,
        `<p><strong>Message:</strong></p>`,
        `<p>${escapeHtml(payload.message).replace(/\n/g, "<br>")}</p>`,
    ].join("");
}

export class MemoryRateLimiter {
    private hits = new Map<string, number[]>();

    constructor(
        private readonly max = CONTACT_LIMITS.rateLimitMax,
        private readonly windowMs = CONTACT_LIMITS.rateLimitWindowMs,
    ) {}

    allow(key: string, now = Date.now()): boolean {
        const cutoff = now - this.windowMs;
        const recent = (this.hits.get(key) ?? []).filter((ts) => ts > cutoff);
        if (recent.length >= this.max) {
            this.hits.set(key, recent);
            return false;
        }
        recent.push(now);
        this.hits.set(key, recent);
        return true;
    }

    reset(): void {
        this.hits.clear();
    }
}

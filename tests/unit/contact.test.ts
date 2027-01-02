import { describe, expect, it, vi } from 'vitest';
import {
    escapeHtml,
    isContactConfigured,
    MemoryRateLimiter,
    parseContactPayload,
    validateContactPayload,
} from '../../src/lib/contact';
import { handleContactRequest } from '../../src/lib/contact-handler';

const valid = {
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    message: 'Hola, quiero hablar de un proyecto.',
    website: '',
    formLoadTime: Date.now() - 5000,
};

describe('contact validation', () => {
    it('accepts a complete payload', () => {
        const payload = parseContactPayload(valid);
        expect(payload).not.toBeNull();
        expect(validateContactPayload(payload!)).toBeNull();
    });

    it('rejects invalid email and short messages', () => {
        expect(
            validateContactPayload({
                ...valid,
                email: 'not-an-email',
            }),
        ).toBe('invalid_email');
        expect(
            validateContactPayload({
                ...valid,
                message: 'corto',
            }),
        ).toBe('invalid_message');
    });

    it('escapes HTML in email bodies', () => {
        expect(escapeHtml('<script>alert(1)</script>')).toBe(
            '&lt;script&gt;alert(1)&lt;/script&gt;',
        );
    });

    it('requires both Resend key and destination address', () => {
        expect(isContactConfigured({})).toBe(false);
        expect(isContactConfigured({ RESEND_API_KEY: 'rk_test' })).toBe(false);
        expect(
            isContactConfigured({
                RESEND_API_KEY: 'rk_test',
                CONTACT_TO: 'inbox@example.com',
            }),
        ).toBe(true);
    });
});

describe('contact handler', () => {
    it('reports configured=false on GET without exposing secrets', async () => {
        const request = new Request('https://daryl.sh/api/contact', {
            method: 'GET',
        });
        const response = await handleContactRequest(request, {});
        expect(response.status).toBe(200);
        await expect(response.json()).resolves.toEqual({ configured: false });
    });

    it('accepts HEAD for the configuration probe', async () => {
        const request = new Request('https://daryl.sh/api/contact', {
            method: 'HEAD',
        });
        const response = await handleContactRequest(request, {
            RESEND_API_KEY: 'rk_test',
            CONTACT_TO: 'inbox@example.com',
        });
        expect(response.status).toBe(200);
        expect(await response.text()).toBe('');
    });

    it('returns 503 when the form is not configured', async () => {
        const request = new Request('https://daryl.sh/api/contact', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(valid),
        });
        const response = await handleContactRequest(request, {}, { now: () => Date.now() });
        expect(response.status).toBe(503);
        await expect(response.json()).resolves.toEqual({ error: 'not_configured' });
    });

    it('rejects submissions that arrive too quickly', async () => {
        const fetchImpl = vi.fn();
        const request = new Request('https://daryl.sh/api/contact', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...valid, formLoadTime: Date.now() }),
        });
        const response = await handleContactRequest(
            request,
            { RESEND_API_KEY: 'rk_test', CONTACT_TO: 'inbox@example.com' },
            { fetchImpl: fetchImpl as unknown as typeof fetch, now: () => Date.now() },
        );
        expect(response.status).toBe(400);
        expect(fetchImpl).not.toHaveBeenCalled();
    });

    it('silently accepts honeypot submissions without sending email', async () => {
        const fetchImpl = vi.fn();
        const request = new Request('https://daryl.sh/api/contact', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...valid, website: 'https://spam.test' }),
        });
        const response = await handleContactRequest(
            request,
            { RESEND_API_KEY: 'rk_test', CONTACT_TO: 'inbox@example.com' },
            { fetchImpl: fetchImpl as unknown as typeof fetch },
        );
        expect(response.status).toBe(200);
        expect(fetchImpl).not.toHaveBeenCalled();
    });

    it('sends through Resend when configured', async () => {
        const fetchImpl = vi.fn().mockResolvedValue(new Response('{}', { status: 200 }));
        const request = new Request('https://daryl.sh/api/contact', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'cf-connecting-ip': '203.0.113.10',
            },
            body: JSON.stringify(valid),
        });
        const response = await handleContactRequest(
            request,
            {
                RESEND_API_KEY: 'rk_test',
                CONTACT_TO: 'inbox@example.com',
                CONTACT_FROM: 'Daryl Mendoza <noreply@daryl.sh>',
            },
            {
                fetchImpl: fetchImpl as unknown as typeof fetch,
                limiter: new MemoryRateLimiter(),
            },
        );
        expect(response.status).toBe(200);
        expect(fetchImpl).toHaveBeenCalledOnce();
        const [, init] = fetchImpl.mock.calls[0] as [string, RequestInit];
        const body = JSON.parse(String(init.body));
        expect(body.to).toEqual(['inbox@example.com']);
        expect(body.reply_to).toBe('ada@example.com');
    });

    it('rate limits repeated submissions from the same IP', async () => {
        const limiter = new MemoryRateLimiter(1, 60_000);
        const fetchImpl = vi.fn().mockResolvedValue(new Response('{}', { status: 200 }));
        const makeRequest = () =>
            new Request('https://daryl.sh/api/contact', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'cf-connecting-ip': '203.0.113.11',
                },
                body: JSON.stringify(valid),
            });
        const env = { RESEND_API_KEY: 'rk_test', CONTACT_TO: 'inbox@example.com' };
        const first = await handleContactRequest(makeRequest(), env, {
            fetchImpl: fetchImpl as unknown as typeof fetch,
            limiter,
        });
        const second = await handleContactRequest(makeRequest(), env, {
            fetchImpl: fetchImpl as unknown as typeof fetch,
            limiter,
        });
        expect(first.status).toBe(200);
        expect(second.status).toBe(429);
    });
});

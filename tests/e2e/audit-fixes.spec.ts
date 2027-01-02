import { test, expect } from '@playwright/test';

test.describe('audit fixes', () => {
    test('contact form warns before typing when the backend is unavailable', async ({
        page,
    }) => {
        await page.goto('/es/contact/');
        await expect(page.locator('#form-unconfigured')).toBeVisible();
        await expect(page.locator('#form-unconfigured')).toContainText(
            /aún no está activo|LinkedIn|GitHub/i,
        );
        await expect(page.locator('#name')).toBeDisabled();
        await expect(page.locator('body')).not.toContainText('Simulated');
        await expect(
            page.locator('.fallback a[href="https://www.linkedin.com/in/darylemb"]'),
        ).toBeVisible();
    });

    test('project pages hide TODO and pending links', async ({ page }) => {
        await page.goto('/es/projects/cloud-infrastructure-automation/');
        const body = await page.locator('body').innerText();
        expect(body).not.toMatch(/TODO/i);
        expect(body).not.toMatch(/pendiente/i);
        expect(body).not.toMatch(/placeholder/i);
    });

    test('resume lists employer-free experience highlights', async ({ page }) => {
        await page.goto('/es/resume/');
        await expect(page.getByRole('heading', { name: 'Qué hago' })).toBeVisible();
        await expect(
            page.getByRole('heading', { name: 'Kubernetes en producción' }),
        ).toBeVisible();
        await expect(page.locator('.period')).toHaveCount(0);
        const body = await page.locator('body').innerText();
        expect(body).not.toMatch(/Grid Dynamics|Globant|Grupo Salinas|IPCom/);
        expect(body).not.toMatch(/2022 —|2021 —|hoy|present/i);
    });

    test('Spanish UI labels are translated', async ({ page }) => {
        await page.goto('/es/');
        await expect(page.getByRole('link', { name: 'Currículum' })).toBeVisible();
        await expect(page.getByRole('button', { name: /Cambiar a modo/i })).toBeVisible();
        await page.goto('/es/blog/');
        await expect(page.getByRole('link', { name: 'Todos', exact: true })).toBeVisible();
    });

    test('footer exposes LinkedIn and contact', async ({ page }) => {
        await page.goto('/es/');
        await expect(
            page.locator('footer a[href="https://www.linkedin.com/in/darylemb"]'),
        ).toBeVisible();
        await expect(page.locator('footer a[href="/es/contact/"]')).toBeVisible();
        await expect(page.locator('footer a[href="/es/how-it-works/"]')).toBeVisible();
        await expect(page.locator('#footer-year')).toHaveText(
            String(new Date().getFullYear()),
        );
    });

    test('skip link is present', async ({ page }) => {
        await page.goto('/es/');
        const skip = page.locator('a.skip-link');
        await expect(skip).toHaveAttribute('href', '#main-content');
        await skip.focus();
        await expect(skip).toBeFocused();
    });

    test('English 404 copy appears under /en/', async ({ page }) => {
        const response = await page.goto('/en/this-route-does-not-exist/');
        expect(response?.status()).toBe(404);
        await expect(page.locator('#not-found-title')).toHaveText('Page not found');
        await expect(page.locator('#not-found-back')).toHaveAttribute('href', '/en/');
    });

    test('Escape closes the mobile menu and restores focus', async ({ page }) => {
        await page.setViewportSize({ width: 390, height: 844 });
        await page.goto('/es/');
        const toggle = page.locator('#menu-toggle');
        await toggle.click();
        await expect(toggle).toHaveAttribute('aria-expanded', 'true');
        await page.keyboard.press('Escape');
        await expect(toggle).toHaveAttribute('aria-expanded', 'false');
        await expect(toggle).toBeFocused();
    });

    test('favicon assets are served', async ({ request }) => {
        for (const path of [
            '/favicon.ico',
            '/favicon.svg',
            '/favicon-16.png',
            '/favicon-32.png',
            '/apple-touch-icon.png',
            '/icon-192.png',
            '/icon-512.png',
            '/site.webmanifest',
        ]) {
            const response = await request.get(path);
            expect(response.status(), path).toBe(200);
        }
        const svg = await (await request.get('/favicon.svg')).text();
        expect(svg).toContain('prefers-color-scheme');
        expect(svg).toContain('#6D4AFF');
        expect(svg).toContain('#C8F54E');
    });

    test('profile avatar is a local 400x400 JPEG', async ({ request }) => {
        const response = await request.get('/og/avatar.jpg');
        expect(response.status()).toBe(200);
        expect(response.headers()['content-type']).toMatch(/image\/jpeg/);
        const body = await response.body();
        expect(body.byteLength).toBeGreaterThan(10_000);
        expect(body.byteLength).toBeLessThan(60_000);
        expect(body[0]).toBe(0xff);
        expect(body[1]).toBe(0xd8);

        let offset = 2;
        let width = 0;
        let height = 0;
        while (offset < body.length - 8) {
            if (body[offset] !== 0xff) break;
            const marker = body[offset + 1];
            const size = body.readUInt16BE(offset + 2);
            if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
                height = body.readUInt16BE(offset + 5);
                width = body.readUInt16BE(offset + 7);
                break;
            }
            offset += 2 + size;
        }
        expect({ width, height }).toEqual({ width: 400, height: 400 });
    });

    test('sitemap omits root and construction pages', async ({ request }) => {
        const index = await request.get('/sitemap-index.xml');
        expect(index.ok()).toBeTruthy();
        const sitemap = await request.get('/sitemap-0.xml');
        expect(sitemap.ok()).toBeTruthy();
        const xml = await sitemap.text();
        expect(xml).not.toContain('https://daryl.sh/</loc>');
        expect(xml).not.toContain('/construction');
        expect(xml).toContain('https://daryl.sh/es/');
    });

    test('internal project links use a trailing slash', async ({ page }) => {
        await page.goto('/es/projects/');
        const href = await page.locator('a.proj').first().getAttribute('href');
        expect(href).toMatch(/^\/es\/projects\/[a-z0-9-]+\/$/);
    });
});

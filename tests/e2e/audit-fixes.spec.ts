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

    test('resume lists four employer-free roles', async ({ page }) => {
        await page.goto('/es/resume/');
        await expect(page.getByRole('heading', { name: 'Jr DevOps Engineer' })).toBeVisible();
        await expect(
            page.getByRole('heading', {
                name: 'Backend Developer / Middleware Engineer',
            }),
        ).toBeVisible();
        const body = await page.locator('body').innerText();
        expect(body).not.toMatch(/Grid Dynamics|Globant|Grupo Salinas|IPCom/);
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

    test('favicon.ico is served', async ({ request }) => {
        const response = await request.get('/favicon.ico');
        expect(response.status()).toBe(200);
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

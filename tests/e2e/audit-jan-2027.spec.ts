import { test, expect } from '@playwright/test';

test.describe('January 2027 audit follow-up', () => {
    test('home titles are descriptive in both languages', async ({ page }) => {
        await page.goto('/es/');
        await expect(page).toHaveTitle(
            'Daryl Mendoza · Ingeniero DevOps multicloud',
        );
        await page.goto('/en/');
        await expect(page).toHaveTitle(
            'Daryl Mendoza · Multicloud DevOps Engineer',
        );
    });

    test('inner pages use Sección · Daryl Mendoza titles', async ({ page }) => {
        await page.goto('/es/projects/');
        await expect(page).toHaveTitle('Proyectos · Daryl Mendoza');
        await page.goto('/en/resume/');
        await expect(page).toHaveTitle('Resume · Daryl Mendoza');
    });

    test('RSS feeds are published for ES and EN', async ({ request }) => {
        const es = await request.get('/rss.xml');
        expect(es.ok()).toBeTruthy();
        const esXml = await es.text();
        expect(esXml).toContain('<rss');
        expect(esXml).toContain('/es/blog/');

        const en = await request.get('/en/rss.xml');
        expect(en.ok()).toBeTruthy();
        const enXml = await en.text();
        expect(enXml).toContain('/en/blog/');
    });

    test('project pages end with a contact link', async ({ page }) => {
        await page.goto('/es/projects/k8s-management/');
        await expect(
            page.locator('.project-contact a[href="/es/contact/"]'),
        ).toBeVisible();
    });

    test('how-it-works shows the deployed commit fallback and workflow link', async ({
        page,
    }) => {
        await page.goto('/es/how-it-works/');
        await expect(page.locator('h1')).toHaveText('Cómo funciona daryl.sh');
        await expect(
            page.locator(
                'a[href="https://github.com/darylemb/darylsh/actions/workflows/ci-cd.yml"]',
            ),
        ).toBeVisible();
        await expect(page.locator('code')).toBeVisible();
    });

    test('JSON-LD breadcrumbs use localized names', async ({ page }) => {
        await page.goto('/es/blog/');
        const blogLd = await page
            .locator('script[type="application/ld+json"]')
            .textContent();
        expect(blogLd).toContain('"name":"Inicio"');
        expect(blogLd).toContain('"name":"Blog"');
        expect(blogLd).not.toContain('"name":"Es"');

        await page.goto('/en/resume/');
        const resumeLd = await page
            .locator('script[type="application/ld+json"]')
            .textContent();
        expect(resumeLd).toContain('"name":"Home"');
        expect(resumeLd).toContain('"name":"Resume"');
    });

    test('optimized avatar variants are served', async ({ request }) => {
        for (const path of [
            '/og/avatar-168.jpg',
            '/og/avatar-168.webp',
            '/og/avatar-168.avif',
        ]) {
            const response = await request.get(path);
            expect(response.status(), path).toBe(200);
            const body = await response.body();
            expect(body.byteLength).toBeLessThan(12_000);
        }
    });
});

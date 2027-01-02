import { test, expect } from '@playwright/test';

const EMPLOYERS = ['Grid Dynamics', 'Globant', 'Grupo Salinas', 'IPCom'];
const SERVICES = ['argo', 'grafana', 'gitea', 'code', 'actual'];
const REMOVED_SERVICES = ['chat', 'prom', 'uptime', 'coolify', 'llm', 'coffee-bot'];

for (const lang of ['es', 'en'] as const) {
    test(`${lang} home shows bento sections and live infra`, async ({ page }) => {
        await page.goto(`/${lang}/`);
        await expect(page.locator('h1')).toHaveCount(1);
        await expect(page.getByRole('heading', { name: /Daryl/i }).first()).toBeVisible();
        await expect(
            page.getByRole('heading', {
                name: lang === 'es' ? 'Mi infraestructura, en vivo' : 'My infrastructure, live',
            }),
        ).toBeVisible();

        const services = page.locator('details.svc-list');
        await expect(services).toBeVisible();
        await expect(services.locator('summary')).toHaveText(
            lang === 'es'
                ? 'Ver los 5 servicios protegidos'
                : 'Show the 5 protected services',
        );
        await services.locator('summary').click();
        await expect(services.locator('li')).toHaveCount(SERVICES.length);
        for (const name of SERVICES) {
            await expect(services).toContainText(`${name}.daryl.sh`);
            await expect(
                page.locator(`a[href="https://${name}.daryl.sh"]`),
            ).toHaveCount(0);
        }
        for (const name of REMOVED_SERVICES) {
            await expect(services).not.toContainText(`${name}.daryl.sh`);
            await expect(
                page.locator(`a[href="https://${name}.daryl.sh"]`),
            ).toHaveCount(0);
        }
        await expect(page.locator('body')).not.toContainText(/coffee-bot|Coffee bot/i);
        await expect(services).toContainText(
            lang === 'es' ? 'Requiere acceso' : 'Requires access',
        );
        await expect(
            page.locator('a[href="https://github.com/darylemb/cloudflare"]'),
        ).toBeVisible();
        await expect(
            page.locator('a[href="https://github.com/darylemb/infra-oci-dmxyz"]'),
        ).toBeVisible();

        await expect(
            page.getByRole('heading', {
                name: lang === 'es' ? 'Qué hago' : 'What I do',
            }),
        ).toBeVisible();
        await expect(page.locator('.expc .highlights li')).toHaveCount(6);
        await expect(page.locator('.expc')).toContainText(
            lang === 'es' ? 'Kubernetes en producción' : 'Production Kubernetes',
        );
        await expect(page.locator('.expc .period, .expc .per')).toHaveCount(0);

        await expect(page.locator('.cert .row')).toHaveCount(4);
        await expect(page.locator('.cert')).toContainText(
            'Google Cloud Professional Cloud DevOps Engineer',
        );
        await expect(page.locator('.cert .m').first()).toHaveText('PCDOE');
        await expect(page.locator('.cert .m').nth(1)).toHaveText('ACE');
        await expect(page.locator('.profile .chips')).toContainText('GCP PCDOE');
        await expect(page.locator('#follower-count')).toHaveCount(0);
        await expect(page.locator('#gists-count')).toHaveCount(0);
        await expect(page.locator('#hero a[href="/resume.pdf"]')).toHaveText(
            lang === 'es' ? 'Descargar CV' : 'Download CV',
        );

        const avatar = page.locator('.profile img');
        await expect(avatar).toHaveAttribute('src', '/og/avatar-168.jpg');
        await expect(avatar).toHaveAttribute('width', '84');
        await expect(avatar).toHaveAttribute('height', '84');
        await expect(avatar).toHaveAttribute(
            'alt',
            lang === 'es' ? 'Foto de Daryl Mendoza' : 'Photo of Daryl Mendoza',
        );
        await expect
            .poll(async () => avatar.evaluate((img: HTMLImageElement) => img.naturalWidth))
            .toBeGreaterThan(0);
    });

    test(`${lang} home JSON-LD Person image is the local avatar`, async ({ page }) => {
        await page.goto(`/${lang}/`);
        const jsonLd = await page.locator('script[type="application/ld+json"]').textContent();
        expect(jsonLd).toContain('https://daryl.sh/og/avatar.jpg');
        expect(jsonLd).not.toContain('avatars.githubusercontent.com');
    });

    test(`${lang} resume lists four certifications`, async ({ page }) => {
        await page.goto(`/${lang}/resume/`);
        const items = page
            .locator('.skill-box')
            .filter({
                hasText: lang === 'es' ? 'Certificaciones' : 'Certifications',
            })
            .locator('li');
        await expect(items).toHaveCount(4);
        await expect(items.first()).toHaveText(
            'Google Cloud Professional Cloud DevOps Engineer',
        );
    });

    test(`${lang} public pages omit employer names and experience periods`, async ({
        page,
    }) => {
        for (const path of [`/${lang}/`, `/${lang}/about/`, `/${lang}/resume/`]) {
            await page.goto(path);
            const body = await page.locator('body').innerText();
            for (const employer of EMPLOYERS) {
                expect(body, `${path} should not mention ${employer}`).not.toContain(
                    employer,
                );
            }
            expect(body).not.toMatch(/2022 —|2021 —|Feb 2022|may 2021/i);
            await expect(page.locator('.period, .per')).toHaveCount(0);
        }
    });

    test(`${lang} JSON-LD does not expose employers`, async ({ page }) => {
        await page.goto(`/${lang}/resume/`);
        const jsonLd = await page
            .locator('script[type="application/ld+json"]')
            .textContent();
        expect(jsonLd).toBeTruthy();
        for (const employer of EMPLOYERS) {
            expect(jsonLd).not.toContain(employer);
        }
        expect(jsonLd).not.toContain('worksFor');
        expect(jsonLd).not.toContain('hasOccupation');
    });
}

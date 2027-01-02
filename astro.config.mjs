// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
    site: 'https://daryl.sh',
    trailingSlash: 'always',
    i18n: {
        defaultLocale: 'es',
        locales: ['es', 'en'],
        routing: {
            prefixDefaultLocale: true
        }
    },
    prefetch: true,
    integrations: [
        sitemap({
            filter: (page) => {
                const path = new URL(page).pathname;
                if (path === '/' || path === '') return false;
                if (path.includes('/construction')) return false;
                if (path.includes('/404')) return false;
                if (path.endsWith('/rss.xml') || path.endsWith('rss.xml')) return false;
                return true;
            },
        }),
    ],
});

import { defineConfig } from 'astro/config';
const site = process.env.PUBLIC_SITE_URL;
export default defineConfig({
    output: 'static',
    devToolbar: { enabled: false },
    ...(site ? { site } : {}),
    base: process.env.PUBLIC_BASE_PATH || '/',
    server: { host: '127.0.0.1', port: 4321 },
});

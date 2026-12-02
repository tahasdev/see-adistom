// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from "@tailwindcss/vite";
import react from "@astrojs/react";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Custom Vite plugin to rewrite /store/* to /store/menu/ internally with HTTP 200 OK (SPA fallback)
function spaStoreFallbackPlugin() {
  return {
    name: 'spa-store-fallback',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const rawUrl = req.url || '';
        const pathname = rawUrl.split('?')[0];
        if (pathname.startsWith('/store/') && !pathname.includes('.')) {
          const queryString = rawUrl.includes('?') ? '?' + rawUrl.split('?')[1] : '';
          req.url = '/store/menu/' + queryString;
        }
        next();
      });
    },
  };
}

// https://astro.build/config
export default defineConfig({
  devToolbar: {
    enabled: false,
  },
  integrations: [react()],
  vite: {
    plugins: [tailwindcss(), spaStoreFallbackPlugin()],
    resolve: {
      alias: {
        '@cmn/common': path.resolve(__dirname, '../common'),
        '@cmn': path.resolve(__dirname, '../common'),
        '@': path.resolve(__dirname, '../common'),
      },
      dedupe: ['react', 'react-dom']
    },
    server: {
      proxy: {
        '/api': {
          target: 'http://localhost:3000',
          changeOrigin: true,
        },
      },
    },
  },
});

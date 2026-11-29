import { resolve } from 'path';
import { defineConfig } from 'vite';

export default defineConfig({
  root: '.',
  plugins: [
    {
      name: 'future-ai-routes',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          const url = req.url.split('?')[0];
          const routes = [
            '/programs/ai-workshop/register',
            '/privacy-policy',
            '/terms-and-conditions',
            '/refund-policy',
            '/earnings-disclaimer'
          ];
          for (const r of routes) {
            if (url === r || url === r + '/') {
              req.url = r + '/index.html';
              break;
            }
          }
          next();
        });
      }
    }
  ],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        register: resolve(__dirname, 'programs/ai-workshop/register/index.html'),
        privacyPolicy: resolve(__dirname, 'privacy-policy/index.html'),
        termsAndConditions: resolve(__dirname, 'terms-and-conditions/index.html'),
        refundPolicy: resolve(__dirname, 'refund-policy/index.html'),
        earningsDisclaimer: resolve(__dirname, 'earnings-disclaimer/index.html')
      }
    }
  },
  server: {
    port: 5173,
    open: false,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true
      },
      '/uploads': {
        target: 'http://localhost:5000',
        changeOrigin: true
      }
    }
  }
});

import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { visualizer } from 'rollup-plugin-visualizer';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    const backendUrl = env.VITE_BACKEND_API_URL || 'http://localhost:3001';
    return {
      resolve: {
        extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json']
      },
      assetsInclude: ['**/*.json'],
      server: {
        port: 5173,
        host: '0.0.0.0',
        proxy: {
          '^/api/(?!.*\\.ts$).*': {
            target: backendUrl,
            changeOrigin: true,
            secure: false,
            rewrite: (path) => path,
          },
          '/api/twitter': {
            target: 'https://api.twitter.com',
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/api\/twitter/, ''),
          },
        },
      },
      plugins: [
        react(),
        // Bundle analyzer - generates stats.html after build
        visualizer({
          open: true, // Auto-open in browser after build
          filename: 'dist/stats.html',
          gzipSize: true,
          brotliSize: true,
        })
      ],
      build: {
        // Optimize bundle splitting
        rollupOptions: {
          output: {
            manualChunks: {
              'react-vendor': ['react', 'react-dom'],
              'icons': ['lucide-react'],
              'charts': ['recharts'],
              'i18n': ['i18next', 'react-i18next', 'i18next-browser-languagedetector'],
            },
          },
        },
        // Increase chunk size warning limit
        chunkSizeWarningLimit: 1000,
        // Enable minification
        minify: 'terser',
        terserOptions: {
          compress: {
            drop_console: mode === 'production',
            drop_debugger: mode === 'production',
            pure_funcs: mode === 'production' ? ['console.log', 'console.info'] : [],
          },
        },
        // Enable sourcemaps only in dev
        sourcemap: mode !== 'production',
        // Optimize CSS
        cssCodeSplit: true,
        // Reduce target for better compatibility but smaller bundles
        target: 'es2015',
      },
      // Optimize dependencies
      optimizeDeps: {
        include: ['react', 'react-dom', 'lucide-react'],
      },
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});

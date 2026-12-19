import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'vendor-react',
              test: /[\\/]node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/,
              priority: 30,
            },
            {
              name: 'vendor-data',
              test: /[\\/]node_modules[\\/](@tanstack|axios)[\\/]/,
              priority: 25,
            },
            {
              name: 'vendor-i18n',
              test: /[\\/]node_modules[\\/](i18next|react-i18next|i18next-browser-languagedetector)[\\/]/,
              priority: 20,
            },
            {
              name: 'vendor-select',
              test: /[\\/]node_modules[\\/](react-select|@emotion|@floating-ui)[\\/]/,
              priority: 15,
            },
          ],
        },
      },
    },
  },
});

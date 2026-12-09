import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
preview: {
  allowedHosts: ['.trycloudflare.com'],
},
server: {
  allowedHosts: ['.trycloudflare.com'],
},
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('knowledge_zh.json')) return 'data-zh';
          if (id.includes('knowledge_en.json')) return 'data-en';
          if (id.includes('node_modules/xlsx')) return 'vendor-xlsx';
          if (id.includes('node_modules/lucide-react')) return 'vendor-icons';
          if (id.includes('node_modules/motion') || id.includes('node_modules/framer-motion')) {
            return 'vendor-motion';
          }
          if (id.includes('node_modules/react')) return 'vendor-react';
          return undefined;
        },
      },
    },
  },
});

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          if (id.includes('vite/preload-helper') || id.includes('commonjsHelpers')) return 'react';
          if (/node_modules\/(react|react-dom|scheduler|react-reconciler|zustand|use-sync-external-store)\//.test(id)) return 'react';
          if (id.includes('node_modules/three/') || id.includes('@react-three') || id.includes('three-stdlib') || id.includes('meshoptimizer')) return 'three';
        },
      },
    },
  },
});

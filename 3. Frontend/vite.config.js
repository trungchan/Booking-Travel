import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { port: 3000 },
  preview: { port: 3000 },
  build: {
    outDir: 'dist',
    rollupOptions: {
      output: {
        // Tách thư viện ra file riêng để trình duyệt cache lâu hơn
        manualChunks: { react: ['react', 'react-dom', 'react-router', 'react-router-dom', 'redux', 'react-redux'], antd: ['antd', '@ant-design/icons'] },
      },
    },
    chunkSizeWarningLimit: 1300,
  },
});

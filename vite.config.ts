import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  build: {rollupOptions:{output:{inlineDynamicImports:process.env.VITE_OFFLINE==='1'}}},
  plugins: [react()],
});

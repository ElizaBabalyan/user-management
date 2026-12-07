import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // The API allows only http://localhost:5173, so never use another port.
    port: 5173,
    strictPort: true,
  },
});

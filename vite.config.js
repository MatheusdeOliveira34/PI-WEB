import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tsconfigPaths from 'vite-tsconfig-paths'

export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  server: {
    // Porta fixa: o CORS do backend libera só http://localhost:5173
    port: 5173,
    strictPort: true,
  },
})

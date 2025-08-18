import { defineConfig } from 'vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import viteTsConfigPaths from 'vite-tsconfig-paths'
import tailwindcss from '@tailwindcss/vite'


const config = defineConfig({
  base: '/thrive-table-assignment/',
  plugins: [
    // this is the plugin that enables path aliases
    viteTsConfigPaths({
      projects: ['./tsconfig.json'],
    }),
    tailwindcss(),
    tanstackStart({
      customViteReactPlugin: true,
      spa: { enabled: true },    // outputs /.output/public/_shell.html

      // Optional: prerender some/all routes to real HTML files
      prerender: {
        enabled: true,
        autoSubfolderIndex: true, // /about/index.html style paths
        crawlLinks: true,         // follow <a href> during prerender
      },
    }),
    viteReact(),
  ],
  build: {
    outDir: 'dist',
  },
  resolve: {
    dedupe: ["react", "react-dom"],
  },
  test: {
    environment: 'jsdom', // or 'happy-dom'
    setupFiles: ['vitest-cleanup-after-each.ts'], // or .ts
    include: ['src/**/*.{test,spec}.{js,jsx,ts,tsx}'],
    globals: true, // Enable global test APIs like `describe`, `it`, etc.
    clearMocks: true,
    mockReset: true,
    restoreMocks: true,
  }
})

export default config

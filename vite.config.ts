import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

function staticHostingHtml(): Plugin {
  return {
    name: 'fxviz-static-hosting-html',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        return html
          .replace(
            /<script type="module" crossorigin src="([^"]+)"><\/script>/,
            '<script defer src="$1"></script>',
          )
          .replace(/<link rel="stylesheet" crossorigin href="([^"]+)">/, '<link rel="stylesheet" href="$1">')
      },
    },
  }
}

export default defineConfig({
  plugins: [react(), staticHostingHtml()],
  base: './',
  build: {
    target: 'es2015',
    modulePreload: false,
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        format: 'iife',
        name: 'FxVizApp',
        inlineDynamicImports: true,
        entryFileNames: 'assets/app.js',
        chunkFileNames: 'assets/[name].js',
        assetFileNames: 'assets/[name][extname]',
      },
    },
  },
})

import { defineConfig } from 'vite'
import { readFileSync } from 'node:fs'

// A locally saved holiday can be opened directly, even without a network.
export default defineConfig({
  server: { host: '127.0.0.1' },
  build: {
    emptyOutDir: false,
    modulePreload: false,
    cssCodeSplit: false,
    chunkSizeWarningLimit: 1200,
    rollupOptions: { output: { inlineDynamicImports: true } }
  },
  plugins: [{
    name: 'game-entry',
    transformIndexHtml: {
      order: 'pre',
      handler: html => html.replace(/<script data-local-entry>[\s\S]*?<\/script>/, '')
        .replace('</head>', '<link rel="stylesheet" href="/src/style.css">\n</head>')
        .replace('<!-- game-entry -->', '<script type="module" src="/src/main.js"></script>')
    }
  }, {
    name: 'standalone-edition',
    enforce: 'post',
    apply: 'build',
    generateBundle(_, bundle) {
      const index = bundle['index.html']
      if (!index) return
      const license = readFileSync(new URL('./node_modules/three/LICENSE', import.meta.url), 'utf8')
      index.source = index.source.replace('</head>', '<!-- Three.js\n' + license + '-->\n</head>')
      for (const [path, asset] of Object.entries(bundle)) {
        if (asset.type === 'chunk' && asset.isEntry) {
          const code = asset.code.replace(/<\/script/gi, '<\\/script')
          index.source = index.source.replace(/<script\b[^>]*\bsrc="[^"]+\.js"[^>]*><\/script>/, () => '<script type="module">' + code + '</script>')
        } else if (asset.type === 'asset' && path.endsWith('.css')) {
          index.source = index.source.replace(/<link\b[^>]*\bhref="[^"]+\.css"[^>]*>/, () => '<style>' + asset.source + '</style>')
        } else continue
        if (index.source.includes('/' + path)) this.error('Failed to embed ' + path)
        delete bundle[path]
      }
    }
  }]
})

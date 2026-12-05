import { copyFile, mkdir, readdir, readFile } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { build } from 'vite'

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
}
const output = 'dist'
const files = ['index.html', ...(await readdir(join(output, 'assets'))).map((name) => 'assets/' + name)]
const entries = await Promise.all(files.map(async (file) => {
  const type = types[extname(file)]
  if (!type) throw new Error('Missing content type for ' + file)
  const bytes = await readFile(join(output, file))
  return ['/' + file, { type, base64: bytes.toString('base64') }]
}))

// Sites packages a single Worker entry point. Include the Vite assets in that entry point.
const virtualAssets = '\0site-assets'
await build({
  configFile: false,
  publicDir: false,
  plugins: [{
    name: 'site-assets',
    resolveId(id) {
      return id === 'virtual:site-assets' ? virtualAssets : null
    },
    load(id) {
      return id === virtualAssets ? 'export const assets = ' + JSON.stringify(Object.fromEntries(entries)) : null
    },
  }],
  build: {
    ssr: 'server/siteWorker.js',
    outDir: join(output, 'server'),
    emptyOutDir: false,
    rolldownOptions: { output: { entryFileNames: 'index.js' } },
  },
})

await mkdir(join(output, '.openai'), { recursive: true })
await copyFile('.openai/hosting.json', join(output, '.openai', 'hosting.json'))

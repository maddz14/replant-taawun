import { readFileSync as read, writeFileSync as write, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { steps } from '../src/data.ts'
const contents = (file) => read('dist/' + file, 'utf8')
const assets = readdirSync('dist/assets').map((f) => 'assets/' + f)
if (
  assets.filter((f) => f.endsWith('.js')).length !== 1 ||
  assets.filter((f) => f.endsWith('.css')).length !== 1
)
  throw Error('Paket luring memerlukan satu berkas JavaScript dan satu berkas CSS.')
const jsPath = assets.find((f) => f.endsWith('.js'))
const cssPath = assets.find((f) => f.endsWith('.css'))
const core = [
  'index.html',
  'tunas.svg',
  'kebun.webp',
  'koperasi.webp',
  'kegiatan.webp',
  'sampul.webp',
  'panduan.vtt',
  ...assets,
]
const key = createHash('sha256')
for (const file of core) key.update(read('dist/' + file))
const version = key.digest('hex').slice(0, 12)
const markup =
  '<article style="max-width:44em;margin:auto;padding:1em;font:20px/1.5 system-ui;color:#104837"><h1>Panduan pekebun sawit</h1>' +
  steps.map(([title, body], i) => '<h2>' + (i + 1) + '. ' + title + '</h2><p>' + body + '</p>').join('') +
  '<p>Aktifkan JavaScript untuk membuka kalkulator dan simulasi.</p></article>'
const html = contents('index.html').replace(
  /<noscript>.*?<\/noscript>/,
  '<noscript>' + markup + '</noscript>',
)
write('dist/index.html', html)
write(
  'dist/sw.js',
  `
const prefix='replant-kdmp-'
const key=prefix+'${version}'
const core=${JSON.stringify(core)}
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(c=>c.addAll(core)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for (const k of await caches.keys()) if(k.startsWith(prefix)&&k!==key) await caches.delete(k)
  await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return
  const url=new URL(e.request.url)
  if(!url.href.startsWith(self.registration.scope))return
  const path=url.pathname.slice(new URL(self.registration.scope).pathname.length)||'index.html'
  if(!core.includes(path))return
  e.respondWith(caches.open(key).then(async c=>(await c.match(path))||fetch(e.request)))
})
`,
)
const b64 = (file) => read('dist/' + file).toString('base64')
const media = (file, type) => 'data:' + type + ';base64,' + b64(file)
let css = contents(cssPath)
const blobs = {}
for (const file of core) {
  if (file.endsWith('.woff2')) css = css.replaceAll('./' + file.split('/').pop(), media(file, 'font/woff2'))
  if (file.endsWith('.webp') || file.endsWith('.svg')) {
    const uri = media(file, file.endsWith('svg') ? 'image/svg+xml' : 'image/webp')
    if (css.includes('../' + file)) css = css.replaceAll('../' + file, uri)
    else blobs['./' + file] = uri
  }
}
let script = contents(jsPath)
for (const [file, uri] of Object.entries(blobs)) script = script.replaceAll(file, uri)
const bundle = `<script>
function unpack(data,type){const s=atob(data);const bytes=new Uint8Array(s.length);for(let i=0;i<s.length;i++)bytes[i]=s.charCodeAt(i);return URL.createObjectURL(new Blob([bytes],{type}))}
window.replantMedia={video:unpack('${b64('panduan.mp4')}','video/mp4'),captions:unpack('${b64('panduan.vtt')}','text/vtt')}
</script>`
const output = html
  .replace(/<script type="module".*?<\/script>/, '')
  .replace(/<link rel="stylesheet"[^>]+>/, () => '<style>' + css + '</style>')
  .replace('./tunas.svg', blobs['./tunas.svg'])
  .replace(
    '</body>',
    () =>
      bundle + '<script type="module">' + script.replaceAll('</script', '<\\/script') + '</script></body>',
  )
write('REPLANT-TAAWUN.html', output)

// Makes the offline backup: one HTML file with the app, styles and font inside, so it opens from a
// folder with a double-click (file://) and needs no internet and no server.
// Run from app\ after:  $env:VITE_OFFLINE='1'; npx.cmd vite build --outDir offline/build --emptyOutDir --base ./
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const dir = join(import.meta.dirname, 'build');
let html = readFileSync(join(dir, 'index.html'), 'utf8');

const js = /<script type="module" crossorigin src="\.\/(assets\/[^"]+\.js)"><\/script>/.exec(html);
const css = /<link rel="stylesheet" crossorigin href="\.\/(assets\/[^"]+\.css)">/.exec(html);
if (!js || !css) throw new Error('index.html shape changed: script or stylesheet tag not found');

const font = readFileSync(join(dir, 'fonts', 'manrope-latin-wght-normal.woff2')).toString('base64');
const style = readFileSync(join(dir, css[1]), 'utf8')
  .replace(/url\(["']?[^)]*?((?:inter|instrument-sans|ibm-plex-mono)[\w-]+\.woff2)["']?\)/g, (_,name) => 'url(data:font/woff2;base64,'+readFileSync(join(dir,'assets',name)).toString('base64')+')')
  .replace(/url\([^)]*(sheet[1-5])-[^)]*webp[^)]*\)/g, (_,name) => 'url(data:image/webp;base64,' + readFileSync(join(import.meta.dirname,'../src/styles/'+name+'.webp')).toString('base64') + ')')
  .replace(/url\([^)]*atlas[^)]*webp[^)]*\)/g, 'url(data:image/webp;base64,' + readFileSync(join(import.meta.dirname,'../src/styles/atlas.webp')).toString('base64') + ')')
  .replace(/url\([^)]*manrope-latin-wght-normal\.woff2[^)]*\)/g, `url(data:font/woff2;base64,${font})`);
// A literal "</script" inside the code would end the inline tag early.
const code = readFileSync(join(dir, js[1]), 'utf8').replace(/<\/script/gi, '<\\/script');

if (!code.trim()) throw new Error('Empty app script. Refusing to replace the offline file.')
html = html
  .replace(css[0], () => `<style>${style}</style>`)
  .replace(js[0], () => `<script type="module">${code}</script>`);
writeFileSync(join(import.meta.dirname, 'xustho-offline.html'), html);
rmSync(dir, { recursive: true, force: true });
console.log(`wrote offline/xustho-offline.html (${Math.round(html.length / 1024)} KB)`);


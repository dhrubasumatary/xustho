import { build } from 'vite'
process.env.VITE_OFFLINE='1'
await build({build:{outDir:'offline/build',emptyOutDir:true},base:'./'})
await import('./make.mjs')

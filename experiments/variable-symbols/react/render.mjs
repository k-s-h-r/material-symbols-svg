import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Favorite } from '@material-symbols-svg/react/icons/favorite'
import { Heart } from 'lucide-react'
import favorite from '../icons/outlined/favorite.mjs'

function VariableHeart({ size, ...options }) {
  return h('svg', {
    xmlns: 'http://www.w3.org/2000/svg',
    viewBox: '0 -960 960 960', width: size, height: size, 'aria-hidden': true
  }, h('path', { d: favorite(options), fill: 'currentColor' }))
}

const examples = [
  ['Material Symbols', 'Favorite', '@material-symbols-svg/react 0.19.4', h(Favorite, { size: 92 })],
  ['Lucide', 'Heart', 'lucide-react 1.91.0', h(Heart, { size: 92 })],
  ['可変アイコンの試作', 'favorite', '太さ 350　塗り 0.5', h(VariableHeart, { size: 92, weight: 350, fillAmount: 0.5, grade: 25, opticalSize: 24 })]
]

const figures = examples.map(([name, icon, version, child]) =>
  h('figure', { key: name }, child, h('figcaption', null, h('strong', null, name),
    h('code', null, icon), h('small', null, version))))
const markup = renderToStaticMarkup(h('main', null,
  h('h1', null, 'React から書き出した静的 SVG'),
  h('p', null, '3つとも輪郭を HTML に埋め込んでいます。ブラウザの JavaScript を無効にしても表示できます。'),
  h('section', { 'aria-label': 'ハートの比較' }, figures)
))
assert.equal(markup.match(/<svg /g).length,3)
assert.equal(markup.match(/<path /g).length,3)
assert(!/<script|\bsrc=|\bhref=|\bon\w+=/.test(markup))
const licenses = ['node_modules/lucide-react/LICENSE','../LICENSE'].map(path=>readFileSync(path,'utf8')).join('\n')
const html = `<!doctype html>
<html lang="ja"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
<title>React から書き出した静的 SVG</title>
<style>
body{font:16px/1.65 system-ui,sans-serif;color:#21252d;margin:0;background:#faf9f7}
main{max-width:950px;margin:auto;padding:clamp(20px,5vw,64px)}
h1{font-size:clamp(22px,4vw,30px);margin:0}
p{color:#505562;margin:.5em 0 2em}
section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(245px,100%),1fr));gap:14px}
figure{margin:0;background:#fff;padding:32px 8px 24px;text-align:center;border:1px solid #e5e2e0;border-radius:16px}
svg{color:#c23350;display:block;margin:0 auto 22px}code,small{display:block}code{margin:.3em 0 .8em;font-size:15px}small{color:#505562;font-size:13px}
</style></head>
<body>${markup}
<template id="licenses"><pre>Material Symbols © Google LLC. Converted to SVG paths.
${licenses.replaceAll('&','&amp;').replaceAll('<','&lt;')}</pre></template>
</body></html>`
mkdirSync('out',{recursive:true})
writeFileSync('out/static-icons.html',html)
console.log('Rendered HTML', Buffer.byteLength(html), 'bytes')

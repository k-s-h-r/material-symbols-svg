import { readFileSync, writeFileSync } from 'node:fs'
import { Resvg } from '@resvg/resvg-js'
import { catalog, openStyle, svg, sources } from '../tests/reference.mjs'
import * as kit from 'fontkit3'
const names = Object.keys(catalog)
const styles = Object.keys(sources)
const probe = {wght:350, FILL:0.5, GRAD:25, opsz:24}
function paint(text) {
  const {pixels, width, height} = new Resvg(text, {font:{loadSystemFonts:false}}).render()
  if (width !== 24 || height !== 24) throw Error('Wrong dimensions')
  const alpha = new Uint8Array(576)
  let mass = 0
  for(let i=0; i<alpha.length; i++) mass += (alpha[i] = pixels[4*i+3])
  if (!mass) throw Error('Invisible')
  return alpha
}
function distance(a,b) {
  let total = 0
  for (let i=0;i<a.length;i++) total += Math.abs(a[i]-b[i])
  return total
}
function stats(data) {
  const list = data.slice().sort((a,b)=>a[0]-b[0])
  const q = p => +(list[Math.floor((list.length-1)*p)][0]/255).toFixed(4)
  return {count:list.length, identical:list.filter(a=>a[0]===0).length,
    withinOne:list.filter(a=>a[0]<=255).length, median:q(0.5), p95:q(.95),
    worst:list.slice(-5).reverse().map(a=>[+(a[0]/255).toFixed(4),a[1]])}
}
const results = {count:names.length, missingGitHub:[], styles:{}, differences: {}, custom:probe}
const old = new Set(readFileSync('names.codepoints','utf8').trim().split(/\r?\n/).map(l=>l.split(' ')[0]))
results.missingGitHub=names.filter(n=>!old.has(n))
const diffs = {hb48:[], hb24:[], fontkit48:[]}
for(const style of styles) {
  const path = await openStyle(style)
  const font = kit.openSync('../'+style+'.woff2')
  const fk = [0,1].map(FILL=>font.getVariation({wght:400,opsz:48,GRAD:0,FILL}))
  const out = {valid:0, empty:[], mismatch:[], customValid:0, sameFill:0, switchId:0, kitErrors:[], fallback:0}
  const sl = {hb48:[], hb24:[], fontkit48:[]}
  for (const n of names) {
    const ids=[], masks=[]
    for (const FILL of [0,1]) {
      const label=style+'/'+n+(FILL?'-fill':'')
      let text
      try {text=readFileSync('node_modules/@material-symbols/svg-400/'+label+'.svg','utf8')}
      catch(e) {
        if(!FILL || e.code !== 'ENOENT') throw e
        text=readFileSync('node_modules/@material-symbols/svg-400/'+style+'/'+n+'.svg','utf8')
        out.fallback++
      }
      if (!text.includes('viewBox="0 -960 960 960"')) throw Error('Unexpected viewBox: '+label)
      const base = paint(text.replace('width="48"', 'width="24"').replace('height="48"', 'height="24"'))
      for(const opsz of [48,24]){
        try {
          const item=path(n,{FILL,opsz})
          if(item.id!==item.byName) out.mismatch.push([n,FILL,opsz,item.id,item.byName])
          const pixels=paint(svg(item))
          if(opsz===48) {ids.push(item.id); masks.push(pixels)}
          sl['hb'+opsz].push([distance(base,pixels),label])
          out.valid++
        } catch(e) {out.empty.push([label,opsz,e.message])}
      }
      try {
        const glyphs=fk[FILL].layout(String.fromCodePoint(catalog[n])).glyphs
        if(glyphs.length!==1 || !glyphs[0].id) throw Error('Invalid layout')
        const d=glyphs[0].path.scale(1,-1).toSVG()
        const pixels=paint(svg({d,viewBox:'0 -960 960 960'}))
        sl.fontkit48.push([distance(base,pixels),label])
      } catch(e) {out.kitErrors.push([label,e.message])}
    }
    if(ids.length===2) {
      if (ids[0]!==ids[1]) out.switchId++
      if (!distance(masks[0],masks[1])) out.sameFill++
    }
    try {
      const item=path(n,probe)
      if (item.byName!==item.id) out.mismatch.push([n,'custom',item.id,item.byName])
      paint(svg(item))
      out.customValid++
    } catch(e) {out.empty.push([style,n,'custom',e.message])}
  }
  out.diff={}
  for(const k of Object.keys(diffs)) {
    diffs[k].push(...sl[k])
    if(sl[k].length)out.diff[k]=stats(sl[k])
  }
  results.styles[style]=out
  console.log(style, out.valid, out.customValid, out.empty.length, out.mismatch.length, out.kitErrors.length, out.sameFill, out.switchId)
}
for(const [k,list] of Object.entries(diffs)) if(list.length) results.differences[k]=stats(list)
console.log(results.differences)
writeFileSync('results.json',JSON.stringify(results,null,2))

import { Resvg } from '@resvg/resvg-js'
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { catalog, sources, openStyle, svg } from './reference.mjs'

const deep = process.argv.includes('--sample')
const size = deep ? 96 : 24
const sample = ['favorite','home','add','mail','pull_request']
const names = deep ? sample : Object.keys(catalog)
const cases = [
  [400,0,0,48], [400,1,0,48], [350,0.5,25,24], [100,0.98,-50,20],
  [700,0.99,200,48], [567,0.35,-17,33], [235,0.77,67,21.5]
]
if (deep) {
  cases.length = 0
  for (const w of [100,200,300,325,350,400,500,567,600,700])
    for (const f of [0,.1,.35,.5,.77,.98,.9899,.989990234375,.99,1])
      for (const [g,s] of [[0,48],[-50,20],[25,24],[200,42]]) cases.push([w,f,g,s])
}

function pixels(d, dimension=size) {
  return new Resvg(svg({d,viewBox:'0 -960 960 960'},dimension),
    {font:{loadSystemFonts:false}}).render().pixels
}

// HarfBuzz may emit an extra straight line to the contour origin before Z.
function coordError(a,b) {
  const left=a.split('Z'), right=b.split('Z')
  if (left.length!==right.length) return null
  let max=0
  for (let j=0; j<left.length-1; j++) {
    let x=left[j], y=right[j]
    let cx=x.replace(/[^MLQ]/g,''), cy=y.replace(/[^MLQ]/g,'')
    if (cx===cy+'L' && x.slice(x.lastIndexOf('L')+1)===x.slice(1).split(/[LQ]/)[0]) {
      x=x.slice(0,x.lastIndexOf('L'))
      cx=cx.slice(0,-1)
    }
    if (cx!==cy) return null
    const ax=x.match(/-?[0-9.]+/g), ay=y.match(/-?[0-9.]+/g)
    if (ax.length!==ay.length) return null
    for(let k=0;k<ax.length;k++) max=Math.max(max,Math.abs(ax[k]-ay[k]))
  }
  return +max.toFixed(6)
}

function metrics() {
  return {checks:0,empty:0,ligatureMismatch:0,samePixels:0,overOnePixel:0,
    maxAlphaSum:0,worstImage:null,differentCommands:0,commandExample:null,
    maxCoordDiff:0,worstCoord:null}
}
const result={node:process.version,size,cases,styles:{},all:metrics(),blankCases:[]}
for (const style of Object.keys(sources)) {
  const stats = result.styles[style] = metrics()
  const ref = await openStyle(style)
  for (const name of names) {
    const generate=(await import('../icons/'+style+'/'+name+'.mjs')).default
    for (const [weight,fillAmount,grade,opticalSize] of cases) {
      const opts={weight,fillAmount,grade,opticalSize}
      const item=ref(name,{wght:weight,FILL:fillAmount,GRAD:grade,opsz:opticalSize})
      const d=generate(opts)
      assert(d.startsWith('M') && d.endsWith('Z') && !/NaN|Infinity/.test(d))
      assert.equal(d,generate(opts))
      const err=coordError(item.d,d)
      const a=pixels(item.d), b=pixels(d)
      let diff=0, total1=0, total2=0
      for(let i=3; i<a.length; i+=4) {
        total1+=a[i]
        total2+=b[i]
        diff+=Math.abs(a[i]-b[i])
      }
      const note={style,name,weight,fillAmount,grade,opticalSize}
      if (!total1 || !total2) {
        const probes = {}
        for (const side of [24,96,384]) {
          const sum = data => data.reduce((n,v,i)=>i%4===3?n+v:n,0)
          probes[side] = {reference:sum(pixels(item.d,side)),generated:sum(pixels(d,side))}
        }
        console.log('Blank at test size',JSON.stringify({note,probes}))
        result.blankCases.push({note,probes})
      }
      for (const m of [stats,result.all]) {
        m.checks++
        if (!total1 || !total2) m.empty++
        if (item.id!==item.byName) m.ligatureMismatch++
        if (!diff) m.samePixels++
        if (diff>255) m.overOnePixel++
        if (diff>m.maxAlphaSum) {m.maxAlphaSum=diff; m.worstImage=note}
        if (err===null) {m.differentCommands++; m.commandExample??=note}
        else if (err>m.maxCoordDiff) {m.maxCoordDiff=err; m.worstCoord=note}
      }
    }
  }
  console.log(style,JSON.stringify(stats))
}
const filename=deep?'sample-check.json':'check.json'
writeFileSync(new URL('../'+filename,import.meta.url),JSON.stringify(result,null,2)+'\n')
console.log('all',JSON.stringify(result.all))
for (const {probes} of result.blankCases) {
  for (const {reference,generated} of Object.values(probes)) {
    assert.equal(generated>0,reference>0,'Blank image on one side of the comparison')
  }
}
assert.equal(result.all.ligatureMismatch,0)
assert.equal(result.all.differentCommands,0)
assert(result.all.maxCoordDiff<=.001)
assert.equal(result.all.checks,names.length*Object.keys(sources).length*cases.length)
assert.equal(result.all.overOnePixel,0)
const expected = JSON.parse(readFileSync(new URL('../results/'+filename, import.meta.url)))
assert.deepEqual(result.blankCases.map(row=>row.note),expected.blankCases.map(row=>row.note))

import fs from 'node:fs'
import {Resvg} from '@resvg/resvg-js'
import {catalog,openStyle,svg,sources} from '../tests/reference.mjs'

const size = 24
const rows = []
const differences = []
const errors = []
const names = Object.keys(catalog)
const weights = [100,200,300,400,500,600,700]
const allStyles = Object.keys(sources)
const expected = weights.length * allStyles.length * 2 * names.length
function render(text) {
  const {pixels,width,height} = new Resvg(text,{font:{loadSystemFonts:false}}).render()
  if (width!==size || height!==size) throw Error('Unexpected image dimensions')
  return pixels
}
for (const style of allStyles) {
  const path = await openStyle(style)
  for(const wght of weights) {
    const row={style,wght,total:0,identical:0,withinOne:0,worst:0,icon:'',fallback:0}
    for(const name of names) for(const FILL of [0,1]) {
      const file = name + (FILL ? '-fill' : '')
      const dir = 'node_modules/@material-symbols/svg-'+wght+'/'+style+'/'
      try {
        let text
        try {text=fs.readFileSync(dir+file+'.svg','utf8')}
        catch (e) {
          if (!FILL || e.code!=='ENOENT') throw e
          text=fs.readFileSync(dir+name+'.svg','utf8')
          row.fallback++
        }
        if (!text.includes('viewBox="0 -960 960 960"')) throw Error('Unexpected grid')
        const source = render(text.replace('width="48"','width="24"').replace('height="48"','height="24"'))
        const item = path(name,{wght,FILL,GRAD:0,opsz:48})
        if(item.byName!==item.id) throw Error('Ligature mismatch')
        const candidate = render(svg(item,size))
        let delta=0, a=0, b=0
        for(let j=3;j<candidate.length;j+=4){
          delta+=Math.abs(source[j]-candidate[j])
          a+=source[j]; b+=candidate[j]
        }
        if (!a || !b) throw Error('Empty output')
        row.total++
        if (!delta) row.identical++
        else differences.push({name,style,wght,FILL,delta})
        if (delta<=255) row.withinOne++
        if (delta>row.worst) {row.worst=delta; row.icon=file}
      } catch(e) {errors.push({style,name,wght,FILL,error:e.message})}
    }
    rows.push(row)
    console.log(style, wght, row.total, row.identical, row.withinOne, row.worst/255, row.icon)
  }
}
const sum = key => rows.reduce((acc,r)=>acc+r[key],0)
const result={size,expected, valid:sum('total'), fallback:sum('fallback'), identical:sum('identical'), withinOne:sum('withinOne'),
  unit:'sum(abs(a-b)) for 8-bit alpha. Divide by 255 for pixel area.',rows,
  largest:differences.sort((a,b)=>b.delta-a.delta).slice(0,25), errors}
fs.writeFileSync('matrix.json',JSON.stringify(result,null,2))
if(errors.length || result.valid!==expected) process.exitCode=1

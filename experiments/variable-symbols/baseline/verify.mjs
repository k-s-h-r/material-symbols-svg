import {readFileSync, writeFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import records from './records.json' with {type:'json'}
import {drawData} from './interpolate.mjs'

const result={comparisons:0,maxCoordinateError:0,gzip9:{},styles:['outlined','rounded','sharp']}
const names=Object.keys(records.outlined)
const modes=['weight-fill','all-axes']
const size=text=>gzipSync(text,{level:9}).length
const read=name=>readFileSync(name,'utf8')
for(const group of [[names[0]],names]){
  const row = {static:size(group.map(n=>'export default '+JSON.stringify(records.outlined[n][0])+'\n').join(''))}
  for(const mode of modes) {
    const files=group.map(name=>read(mode+'/outlined/'+name+'.mjs')).join('')
    row[mode]={modulesOnly:size(files),withRuntime:size(read(mode+'/runtime.mjs')+files)}
  }
  result.gzip9[group.join(',')]=row
}
for (const style of result.styles) for(const name of names) for(const mode of modes){
  const generate=(await import('./'+mode+'/'+style+'/'+name+'.mjs')).default
  assert.throws(()=>generate({weight:701}),RangeError)
  assert.throws(()=>generate({fillAmount:NaN}),RangeError)
  assert.equal(generate(),generate({weight:400,fillAmount:0}))
  for (const weight of [100,200,300,325,350,400,500,567,600,700]) {
    for (const fillAmount of [0,.1,.35,.5,.77,.98,.99,1]) {
      const conditions=mode==='weight-fill'?[[0,48]]:[[0,48],[-50,20],[25,24],[200,42]]
      for(const [grade,opticalSize] of conditions) {
        const axes=mode==='weight-fill'?{weight,fillAmount}:{weight,fillAmount,grade,opticalSize}
        const a=generate(axes)
        const b=drawData(records,style,name,{wght:weight,FILL:fillAmount,GRAD:grade,opsz:opticalSize})
        assert(!/NaN|Infinity/.test(a) && a.startsWith('M') && a.endsWith('Z'))
        const op=s=>s.replace(/[^MLQZ]/g,'')
        const coords=s=>s.match(/-?\d+(?:\.\d+)?/g).map(Number)
        assert.equal(op(a),op(b))
        const pa=coords(a),pb=coords(b)
        assert.equal(pa.length,pb.length)
        const error=Math.max(...pa.map((v,i)=>Math.abs(v-pb[i])))
        assert(error<.00101,JSON.stringify([name,style,axes,error]))
        result.maxCoordinateError=Math.max(error,result.maxCoordinateError)
        result.comparisons++
      }
    }
  }
}
writeFileSync('verified.json',JSON.stringify(result,null,2))
console.log(JSON.stringify(result))

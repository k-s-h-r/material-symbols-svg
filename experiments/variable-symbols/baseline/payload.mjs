import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {openStyle} from '../tests/reference.mjs'
const data=JSON.parse(readFileSync('records.json'))
const interpolate=readFileSync('interpolate.mjs','utf8')
const generate=await openStyle('outlined')
const report={}
for(const names of [['favorite'],Object.keys(data.outlined)]) {
  const staticSet={}, dynamic={cutoff:data.cutoff,weight:data.weight,outlined:{}}
  for(const name of names) {
    staticSet[name]=generate(name,{wght:350,FILL:.5,GRAD:25,opsz:24}).d
    const [,normal,filled]=data.outlined[name]
    dynamic.outlined[name]=[null,normal,filled]
  }
  const fixed='export const paths='+JSON.stringify(staticSet)
  const runtime=interpolate+'\nexport const data='+JSON.stringify(dynamic)
  const bytes=s=>({raw:Buffer.byteLength(s),gzip9:gzipSync(s,{level:9}).length})
  report[names.length]={names,static:bytes(fixed),variable:bytes(runtime)}
}
console.log(report)
writeFileSync('payload.json',JSON.stringify(report,null,2))

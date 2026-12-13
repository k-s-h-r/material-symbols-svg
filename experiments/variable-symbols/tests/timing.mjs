import { performance } from 'node:perf_hooks'
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { create } from '../icons/runtime.mjs'
const names=['favorite','home','add','mail','pull_request']
const records=names.map(n=>{
  const src=readFileSync(new URL('../icons/outlined/'+n+'.mjs',import.meta.url),'utf8')
  return JSON.parse(src.match(/create\(("[^"]+")\);/)[1])
})
const loaded=records.map(create)
const options={weight:350,fillAmount:.5,grade:25,opticalSize:24}
const runCases={
  first:i=>create(records[i%records.length])(options),
  moving:i=>loaded[i%loaded.length]({weight:100+(i*31)%601,fillAmount:((i*11)%101)/100}),
  repeated:i=>loaded[i%loaded.length](options)
}

function run(draw,count) {
  let hash=0
  const start=performance.now()
  for(let i=0;i<count;i++) {
    const d=draw(i)
    hash+=d.length+d.charCodeAt(d.length>>1)
  }
  return {time:(performance.now()-start)*1000/count,hash}
}
const rounds=7,calls=10000
const results={node:process.version,names,rounds,calls,unit:'us per d',values:{}}
for(const draw of Object.values(runCases)) run(draw,1000)
for(let r=0;r<rounds;r++) {
  const tasks=Object.entries(runCases)
  for(const [name,draw] of (r%2?tasks.reverse():tasks)) {
    const {hash,time}=run(draw,calls)
    const row=results.values[name]??={times:[],hash}
    assert.equal(hash,row.hash)
    row.times.push(+time.toFixed(3))
  }
}
for(const row of Object.values(results.values)) row.median=[...row.times].sort((a,b)=>a-b)[rounds>>1]
assert.equal(results.values.first.hash,results.values.repeated.hash)
console.log(JSON.stringify(results))
writeFileSync(new URL('../timing.json',import.meta.url),JSON.stringify(results,null,2)+'\n')

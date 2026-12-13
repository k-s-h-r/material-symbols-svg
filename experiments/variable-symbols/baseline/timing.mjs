import {performance} from 'node:perf_hooks'
import {writeFileSync} from 'node:fs'
const names=['favorite','home','add','mail','pull_request']
const modes=['weight-fill','all-axes']
const modules=await Promise.all(modes.map(mode=>Promise.all(names.map(async n=>(await import('./'+mode+'/outlined/'+n+'.mjs')).default))))
const groups=modules.flatMap((f,i)=>[[modes[i]+'-favorite',[f[0]]],[modes[i]+'-five',f]])
function run(paths,loops) {
  let hash=0
  const start=performance.now()
  for(let i=0;i<loops;i++){
    const options={weight:100+(i*31)%601,fillAmount:((i*11)%101)/100}
    for(const getPath of paths){
      const d=getPath(options)
      hash+=d.length+d.charCodeAt(d.length>>1)
    }
  }
  return {us:(performance.now()-start)*1000/(loops*paths.length),hash}
}
const profile=process.argv.includes('--profile')
for(const [,paths] of groups) run(paths,1000)
const rounds=profile?1:7, calls=10000
const output={node:process.version,callsPerRound:calls,rounds,results:{}}
for(let i=0;i<rounds;i++) {
  for(const [label,paths] of (i%2?[...groups].reverse():groups)) {
    const {us,hash}=run(paths,calls/paths.length)
    const row=output.results[label]??={hash,runs:[]}
    if(row.hash!==hash || !Number.isFinite(hash)) throw Error('Unexpected path data')
    row.runs.push(+us.toFixed(2))
  }
}
for(const row of Object.values(output.results)) {
  const numbers=[...row.runs].sort((a,b)=>a-b)
  row.median=numbers[rounds>>1]
  row.bounds=[numbers[0],numbers.at(-1)]
}
console.log(JSON.stringify(output))
if(!profile)writeFileSync('timing.json',JSON.stringify(output,null,2))

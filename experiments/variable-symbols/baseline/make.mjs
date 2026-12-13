import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import records from './records.json' with {type:'json'}

// With GRAD=0 and opsz=48 the surviving positive opsz factors are 1.
function freeze(variant) {
  if (!variant) return null
  const [commands,base,regions] = variant
  const groups=new Map([['',base.slice()]])
  for(const [axes,delta] of regions) {
    if(axes.some(k=>Math.abs(k)===3||k===-4)) continue
    const key=axes.filter(k=>k!==4).join(',')
    const row=groups.get(key)??Array(base.length).fill(0)
    for(let i=0;i<row.length;i++) row[i]+=delta[i]
    groups.set(key,row)
  }
  const values=groups.get('')
  groups.delete('')
  const compact=row=>row.map(x=>+x.toFixed(6))
  return [commands,compact(values),[...groups].map(([key,row])=>[key.split(',').map(Number),compact(row)])]
}
const base=readFileSync('runtime.template','utf8')
for(const kind of ['weight-fill','all-axes']){
  const simple=kind==='weight-fill'
  mkdirSync(kind,{recursive:true})
  const runtime=base.replace('WEIGHTS',JSON.stringify(records.weight)).replace('SWITCH',String(records.cutoff))
    .replace('OTHER_AXES',simple?'':', grade = 0, opticalSize = 48')
    .replace('OTHER_CHECKS',simple?'':"\n  range(grade,-50,200)\n  range(opticalSize,20,48)")
    .replace('OTHER_FACTORS',simple?'':', fixed(grade/(grade<0?50:200)), fixed((opticalSize-24)/(opticalSize<24?4:24))')
  writeFileSync(kind+'/runtime.mjs',runtime)
  for(const style of ['outlined','rounded','sharp']){
    mkdirSync(kind+'/'+style,{recursive:true})
    for(const [name,[,normal,full]] of Object.entries(records[style])){
      const data=simple?[freeze(normal),freeze(full)]:[normal,full]
      writeFileSync(kind+'/'+style+'/'+name+'.mjs',
        "import { path } from '../runtime.mjs'\nconst glyph = "+JSON.stringify(data)+"\nexport default (axes) => path(glyph, axes)\n")
    }
  }
}

import {openStyle,svg,sources} from '../tests/reference.mjs'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {Resvg} from '@resvg/resvg-js'
import {drawData} from './interpolate.mjs'
const data=JSON.parse(readFileSync('records.json'))
const settings=[
  [400,0,0,48], [350,.5,25,24], [100,1,-50,20], [700,1,200,48],
  [123,.96,80,31], [550,.98,-5,25], [565,.99,70,40], [457,.24,5,28], [230,.77,-10,21]
]
let worst=0, total=0, same=0, which
const fixtures=[]
const reference=(style,n,w)=>readFileSync('node_modules/@material-symbols/svg-'+w+'/'+style+'/'+n+'.svg','utf8').match(/ d="([^"]+)"/)[1]
mkdirSync('examples',{recursive:true})
for(const style of Object.keys(sources)) {
  const generate=await openStyle(style)
  if (style==='sharp') {
    for(const [name,wght] of [['network_locked',300],['checklist_rtl',500],['home',400],['photo_auto_merge',400]]) {
      fixtures.push({name,style,wght,old:reference(style,name,wght),now:generate(name,{wght}).d,small:generate(name,{wght,opsz:24}).d})
    }
  }
  for(const name of Object.keys(data[style])) {
    for(const [wght,FILL,GRAD,opsz] of settings) {
      const options={wght,FILL,GRAD,opsz}
      const actual=generate(name,options)
      const d=drawData(data,style,name,options)
      const paint=item=>new Resvg(svg(item,96),{font:{loadSystemFonts:false}}).render().pixels
      const a=paint(actual), b=paint({...actual,d})
      let diff=0
      for(let i=3;i<a.length;i+=4)diff+=Math.abs(a[i]-b[i])
      if(diff>worst) {worst=diff;which={name,style,options}}
      if(diff===0)same++
      total++
      if(FILL===.5) writeFileSync('examples/'+style+'-'+name+'.svg',svg(actual))
    }
  }
}
const result={size:96,settings,total,same,worst,which}
console.log(result)
writeFileSync('probe.json',JSON.stringify(result,null,2))
writeFileSync('fixtures.json',JSON.stringify(fixtures))

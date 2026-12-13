import {openStyle,svg} from './reference.mjs'
const [name,style='outlined',...options] = process.argv.slice(2)

try {
  if(!name) throw Error('Usage: node tests/export.mjs favorite outlined wght=350 FILL=0.5 GRAD=25 opsz=24')
  const parameters = Object.fromEntries(options.map(option=>{
    const value = /^(wght|FILL|GRAD|opsz)=(-?(?:\d+\.?\d*|\.\d+))$/.exec(option)
    if(!value) throw Error('Invalid setting: ' + option)
    return [value[1],Number(value[2])]
  }))
  const generate = await openStyle(style)
  const result = generate(name,parameters)
  if(result.byName!==result.id) throw Error('Name and code point disagree for ' + name)
  console.log(svg(result))
} catch(error) {
  console.error(error.message)
  process.exitCode=1
}

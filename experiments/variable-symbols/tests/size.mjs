import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { gzipSync, brotliCompressSync, constants } from 'node:zlib'
import { build } from 'esbuild'
import favorite from '../icons/outlined/favorite.mjs'

const root = new URL('../',import.meta.url)
const read = file => readFileSync(new URL(file,root))
const save = (file,data) => writeFileSync(new URL(file,root),data)
const gzip = bytes => gzipSync(bytes,{level:9}).length
const measure = buf => ({raw:buf.length,gzip9:gzip(buf)})
const runtime = read('icons/runtime.mjs')
const styles = Object.keys(JSON.parse(read('sources.json')))
const names = Object.keys(JSON.parse(read('catalog.json')))
const rows = []
const result = {node:process.version,runtime:measure(runtime),styles:{},groups:{}}

function stats(items) {
  const sorted = [...items].sort((a,b)=>a.gzip9-b.gzip9)
  const mean = key => Math.round(sorted.reduce((s,r)=>s+r[key],0)/sorted.length)
  const quantile = p => sorted[Math.ceil(p*sorted.length)-1].gzip9
  return {count:items.length,meanRaw:mean('raw'),meanGzip9:mean('gzip9'),
    median:quantile(.5),p95:quantile(.95),over2000:sorted.filter(r=>r.gzip9>2000).length,
    largest:sorted.at(-1)}
}
for (const style of styles) {
  const items = names.map(name=>({style,name,...measure(read('icons/'+style+'/'+name+'.mjs'))}))
  rows.push(...items)
  result.styles[style] = stats(items)
}
result.all=stats(rows)
save('sizes.csv','style,name,raw,gzip9\n'+rows.map(r=>Object.values(r).join(',')).join('\n')+'\n')

// Include an unused import and check that no bytes from it survive in the output.
const examples = ['favorite','home','add','mail','pull_request']
const hash = n => createHash('sha256').update(n).digest('hex')
const varied = examples.concat(names.filter(n=>!examples.includes(n))
  .map(name=>[hash(name),name]).sort().slice(0,95).map(pair=>pair[1]))
for (const group of [examples.slice(0,1),examples,varied]) {
  const files = group.map(n=>'icons/outlined/'+n+'.mjs')
  const modules = Buffer.concat(files.map(read))
  const imports = files.map((file,i)=>'export {default as icon'+i+'} from "./'+file+'"')
  const unused = 'icons/rounded/mail.mjs'
  const {outputFiles,metafile} = await build({
    absWorkingDir:fileURLToPath(root), write:false, bundle:true, treeShaking:true,
    minify:true, format:'esm', metafile:true, logLevel:'silent',
    stdin:{resolveDir:fileURLToPath(root),contents:imports.concat('import unused from "./'+unused+'"').join('\n')}
  })
  const output = Buffer.from(outputFiles[0].contents)
  const inputs = Object.values(metafile.outputs)[0].inputs
  assert(!inputs[unused])
  for (const file of [...files,'icons/runtime.mjs']) assert(inputs[file])
  const generated = await import('data:text/javascript;base64,'+output.toString('base64'))
  assert.equal(Object.keys(generated).length,group.length)
  if (group[0]==='favorite') assert.equal(generated.icon0({weight:350}),favorite({weight:350}))
  result.groups[group.length] = {names:group,modules:measure(modules),
    withRuntime:measure(Buffer.concat([runtime,modules])),minifiedBundle:{...measure(output),brotli11:brotliCompressSync(output,
      {params:{[constants.BROTLI_PARAM_QUALITY]:11}}).length}}
}
save('sizes.json',JSON.stringify(result,null,2)+'\n')
console.log(JSON.stringify(result,(key,v)=>key==='names'?undefined:v,2))

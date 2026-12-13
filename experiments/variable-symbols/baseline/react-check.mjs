import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {build} from 'esbuild'
import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {openStyle} from '../tests/reference.mjs'
const project=process.argv[2]
if (!project) throw Error('Pass a local checkout of material-symbols-svg as the first argument')
const factory=resolve(project,'packages/react/src/createMaterialIcon.ts')
const generate=await openStyle('outlined')
const selected=generate('favorite',{wght:350,FILL:.5,GRAD:25,opsz:24})
const unused=generate('favorite',{wght:400,FILL:1,GRAD:0,opsz:48})
assert.notEqual(selected.d,unused.d)
const contents=[
  'import createMaterialIcon from '+JSON.stringify(factory),
  'const Favorite = /* @__PURE__ */ createMaterialIcon("favorite", '+JSON.stringify(selected.d)+')',
  'const Filled = /* @__PURE__ */ createMaterialIcon("favorite", '+JSON.stringify(unused.d)+')',
  'export { Favorite, Filled }'
].join('\n')
const result=await build({
  stdin:{contents:'export {Favorite} from "custom-icons"',resolveDir:process.cwd()},
  plugins:[{name:'virtual-icons',setup(b){
    b.onResolve({filter:/^custom-icons$/},()=>({path:'icons',namespace:'demo'}))
    b.onLoad({filter:/.*/,namespace:'demo'},()=>({contents,resolveDir:process.cwd()}))
  }}],
  write:false,bundle:true,minify:true,format:'esm',external:['react'],metafile:true,
})
const code=result.outputFiles[0].text
assert(code.includes(selected.d))
assert(!code.includes(unused.d))
assert(!/harfbuzz|wawoff|\.woff2|fontkit|\.wasm/.test(code))
const graph=Object.keys(result.metafile.inputs)
assert(!graph.some(file=>file.includes('node_modules')))
writeFileSync('component.mjs',code)
const {Favorite}=await import(pathToFileURL(resolve('component.mjs')))
const plain=renderToStaticMarkup(createElement(Favorite))
const colored=renderToStaticMarkup(createElement(Favorite,{title:'お気に入り',size:32,fill:'#cc3344'}))
for (const text of [plain,colored]) {
  assert(text.includes('viewBox="0 -960 960 960"'))
  assert(text.includes('d="'+selected.d+'"'))
}
assert(plain.includes('fill="currentColor"') && plain.includes('aria-hidden="true"'))
assert(colored.includes('width="32"') && colored.includes('fill="#cc3344"') && colored.includes('<title>お気に入り</title>'))
const out={inputs:graph.map(file=>file.replace(/^.*packages\/react\//,'packages/react/')),retained:'favorite 350/0.5/25/24',removed:'favorite 400/1/0/48',plain,colored}
writeFileSync('react.json',JSON.stringify(out,null,2))
console.log(out.inputs, 'SSR and tree shaking passed')

import assert from 'node:assert/strict'
import favorite from './icons/outlined/favorite.mjs'

const defaults = {weight:400,fillAmount:0,grade:0,opticalSize:48}
const d = favorite()
assert.equal(d,favorite(defaults))
assert.notEqual(d,favorite({fillAmount:1}))
assert.equal(d,favorite())
for (const [key,lo,hi] of [
  ['weight',100,700],['fillAmount',0,1],['grade',-50,200],['opticalSize',20,48]
]) {
  for(const value of [lo-1,hi+1,NaN,Infinity,null,'1']) {
    assert.throws(()=>favorite({[key]:value}),RangeError)
  }
}
const names = ['favorite','home','add','mail','pull_request','handshake']
for (const style of ['outlined','rounded','sharp']) {
  for (const name of names) {
    const generate=(await import('./icons/'+style+'/'+name+'.mjs')).default
    const first=generate()
    assert.match(first,/^M[MLQZ 0-9.\-]+Z$/)
    for (const opts of [{weight:100,grade:-50,opticalSize:20,fillAmount:0},
      {weight:350,grade:25,opticalSize:24,fillAmount:.5},
      {weight:700,grade:200,opticalSize:48,fillAmount:1}]) {
      const result=generate(opts)
      assert.match(result,/^M[MLQZ 0-9.\-]+Z$/)
      assert.equal(result,generate(opts))
    }
    assert.equal(first,generate())
  }
}
console.log('OK: 6 names, 3 styles, 4 axes')

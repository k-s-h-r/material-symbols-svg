const stops = [[-1.0, -1.0], [-0.66668701171875, -0.76922607421875], [-0.33331298828125, -0.3846435546875], [0.0, 0.0], [0.33331298828125, 0.2391357421875], [0.66668701171875, 0.56524658203125], [1.0, 1.0]]
const cutoff = 0.989990234375
const flags = [1, 32, 16, 128, 64, 8, 4, 33, 17, 129, 65, 9, 5, 96, 80, 40, 20, 72, 68, 97, 81, 41, 21, 73, 69]

// Codes 0..63 take one printable byte. Larger values use a second digit.
const digits = new Int16Array(128).fill(-1)
let digit = 0
for (let c=33; c<127; c++) {
  if (c!==34 && c!==39 && c!==60 && c!==92) digits[c] = digit++
}

// Infer missing TrueType variation deltas on each closed contour (IUP).
function infer(base, delta, known, ends) {
  let start = 0
  for (const end of ends) {
    let first = start
    while (first < end && !known[first]) first++
    if (first < end) {
      const length = end - start
      let left = first
      const stop = first + length
      for (let cursor = first + 1; cursor <= stop; cursor++) {
        const right = cursor < end ? cursor : cursor - length
        if (!known[right]) continue
        const a = left < end ? left : left - length
        if (cursor > left + 1) {
          for (let axis=0; axis<2; axis++) {
            const x0 = base[2*a+axis], x1 = base[2*right+axis]
            const v0 = delta[2*a+axis], v1 = delta[2*right+axis]
            for (let k=left+1; k<cursor; k++) {
              const i = 2*(k<end ? k : k-length)+axis
              if (x0===x1) delta[i] = v0===v1 ? v0 : 0
              else {
                const t = Math.min(1, Math.max(0, (base[i]-x0)/(x1-x0)))
                delta[i] = v0+(v1-v0)*t
              }
            }
          }
        }
        left = cursor
      }
    }
    start = end
  }
}

function unpack(text) {
  let pos = 0
  function read() {
    const x = digits[text.charCodeAt(pos++)]
    return x<64 ? x : 64 + (x-64)*90 + digits[text.charCodeAt(pos++)]
  }
  function signed() {
    const n = read()
    return (n >>> 1) ^ -(n & 1)
  }
  function bits(n) {
    const result = new Uint8Array(n)
    let b
    for (let i=0; i<n; i++) {
      if (i%6===0) b = read()
      result[i] = b & 1
      b >>= 1
    }
    return result
  }
  function shape() {
    const ends = new Uint16Array(read())
    let n = 0
    for (let i=0; i<ends.length; i++) ends[i] = n += read()
    const on = bits(n)
    const base = new Float64Array(n*2)
    for (let axis=0; axis<2; axis++) {
      let prev = 0
      for (let i=0; i<n; i++) base[2*i+axis] = prev += signed()
    }
    const regions = []
    const count = read()
    for (let i=0; i<count; i++) {
      const tag = read()
      const known = tag&32 ? bits(n) : null
      const delta = new Float64Array(n*2)
      for (let axis=0; axis<2; axis++) {
        for (let j=0; j<n; j++) if (!known || known[j]) delta[2*j+axis] = signed()
      }
      if (known) infer(base, delta, known, ends)
      regions.push({flag:flags[tag&31],delta})
    }
    return {ends,on,base,regions}
  }
  const normal = shape()
  const full = pos<text.length ? shape() : normal
  if (pos!==text.length) throw Error('Invalid icon record')
  return {normal,full}
}

// Map through avar at 16.16 precision before quantizing to F2DOT14.
function normalized(value) {
  return Math.round(Math.fround(value)*65536)/65536
}

function fixed(value) {
  return Math.round(normalized(value)*16384)/16384
}

function weightFactor(weight) {
  const x = normalized((weight-400)/300)
  for (let i=1; i<stops.length; i++) {
    const [a,from] = stops[i-1], [b,to] = stops[i]
    if (x<=b) return fixed(from+(x-a)*(to-from)/(b-a))
  }
}

function vary(shape, axes) {
  const coords = shape.base.slice()
  for (const {flag,delta} of shape.regions) {
    let bits = flag, factor = 1
    for (let i=0; bits; bits>>=2,i++) {
      const side = bits & 3
      if (side) factor *= Math.max(0,side===1 ? axes[i] : -axes[i])
    }
    if (factor) for (let i=0; i<coords.length; i++) coords[i] += delta[i]*factor
  }
  return coords
}

function rounded(v) {
  const n = Math.round(Math.abs(v)*1000)/1000
  return v<0 ? -n : n
}

function pair(x,y) {
  return rounded(x) + ' ' + rounded(-y)
}

// Consecutive off-curve points imply an on-curve midpoint.
function outline({ends,on}, p) {
  let d = '', start = 0
  for (const end of ends) {
    const last = end-1
    let i = start, limit = end, x, y
    if (on[start]) {
      x=p[2*start]; y=p[2*start+1]; i++
    } else if (on[last]) {
      x=p[2*last]; y=p[2*last+1]; limit--
    } else {
      x=(p[2*start]+p[2*last])/2
      y=(p[2*start+1]+p[2*last+1])/2
    }
    const origin = pair(x,y)
    d += 'M'+origin
    while (i<limit) {
      const a=p[2*i], b=p[2*i+1]
      if (on[i++]) d += 'L'+pair(a,b)
      else {
        d += 'Q'+pair(a,b)+' '
        if (i===limit) d += origin
        else if (on[i]) {
          d += pair(p[2*i],p[2*i+1])
          i++
        } else d += pair((a+p[2*i])/2,(b+p[2*i+1])/2)
      }
    }
    d+='Z'
    start=end
  }
  return d
}

function check(name, value, low, high) {
  if (!Number.isFinite(value) || value<low || value>high)
    throw new RangeError(name+' must be between '+low+' and '+high)
}

export function create(record) {
  let shapes, prior
  return function path({weight=400,fillAmount=0,grade=0,opticalSize=48}={}) {
    if (prior && weight===prior.weight && fillAmount===prior.fillAmount &&
        grade===prior.grade && opticalSize===prior.opticalSize) return prior.d
    check('weight',weight,100,700)
    check('fillAmount',fillAmount,0,1)
    check('grade',grade,-50,200)
    check('opticalSize',opticalSize,20,48)
    shapes ??= unpack(record)
    const axes = [fixed(fillAmount),weightFactor(weight),
      fixed(grade/(grade<0?50:200)),fixed((opticalSize-24)/(opticalSize<24?4:24))]
    const shape = axes[0]>=cutoff ? shapes.full : shapes.normal
    const d = outline(shape,vary(shape,axes))
    prior = {weight,fillAmount,grade,opticalSize,d}
    return d
  }
}

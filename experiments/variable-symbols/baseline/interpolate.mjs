export function drawData(data, style, name, {FILL,wght,GRAD,opsz}) {
  const fixed = n => Math.round(n * 16384) / 16384
  const w = fixed((wght - 400) / 300)
  let weight = -1
  for (let i = 1; i < data.weight.length; i++) {
    const [a, from] = data.weight[i-1], [b, to] = data.weight[i]
    if (w <= b) {
      weight = fixed(from + (w-a)*(to-from)/(b-a))
      break
    }
  }
  const axes = [0, fixed(FILL), weight, fixed(GRAD/(GRAD < 0 ? 50 : 200)),
    fixed((opsz-24)/(opsz < 24 ? 4 : 24))]
  const [, normal, full] = data[style][name]
  const [commands, initial, variations] = full && axes[1] >= data.cutoff ? full : normal
  const points = initial.slice()
  for(const [region, delta] of variations) {
    let scale = 1
    for(const k of region) scale *= Math.max(0, axes[Math.abs(k)] * Math.sign(k))
    if(scale) for(let i=0;i<points.length;i++) points[i] += scale * delta[i]
  }
  let i=0, result=''
  for(const command of commands) {
    const count = command === 'Z' ? 0 : command === 'Q' ? 4 : 2
    result += command + points.slice(i,i+count).map(n=>+n.toFixed(3)).join(' ')
    i+=count
  }
  return result
}

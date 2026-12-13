import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import woff from 'wawoff2'
import * as hb from 'harfbuzzjs'

const read = file => readFileSync(new URL('../'+file, import.meta.url))
export const catalog = JSON.parse(read('catalog.json'))
export const sources = JSON.parse(read('sources.json'))
export const defaults = { wght: 400, FILL: 0, GRAD: 0, opsz: 48 }

// A build owns one extractor per style. The browser only needs path data.
export async function openStyle(style) {
  if (!Object.hasOwn(sources, style)) throw Error('Unknown style: ' + style)
  const web = read(style + '.woff2')
  if (createHash('sha256').update(web).digest('hex') !== sources[style].sha256)
    throw Error('Unexpected font version: ' + style)
  const face = new hb.Face(new hb.Blob((await woff.decompress(web)).slice().buffer))
  const axes = face.getAxisInfos()
  if (face.upem !== 960) throw Error('Unexpected font grid')
  const font = new hb.Font(face)
  font.setScale(960, -960)
  const buffer = new hb.Buffer()
  function glyphId(text) {
    buffer.reset()
    buffer.addText(text)
    buffer.guessSegmentProperties()
    hb.shape(font, buffer)
    const glyphs = buffer.getGlyphInfos()
    return glyphs.length === 1 ? glyphs[0].codepoint : 0
  }
  return (name, settings = {}) => {
    if (!Object.hasOwn(catalog, name)) throw Error('Unknown symbol: ' + name)
    const variations = Object.entries({ ...defaults, ...settings }).map(([tag, value]) => {
      if (!Object.hasOwn(axes, tag) || !Number.isFinite(value)
        || value < axes[tag].min || value > axes[tag].max)
        throw RangeError('Invalid variation: ' + tag + '=' + value)
      return new hb.Variation(tag, value)
    })
    font.setVariations(variations)
    const byName = glyphId(name)
    const id = glyphId(String.fromCodePoint(catalog[name]))
    if (!id) throw Error('Missing glyph: ' + name)
    const d = font.glyphToJson(id).map(({type, values}) =>
      type + values.map(v => Number(v.toFixed(3))).join(' ')).join('')
    if (!d || /NaN|Infinity/.test(d)) throw Error('Invalid path: ' + name)
    return { id, byName, d, viewBox: '0 -960 960 960' }
  }
}

export function svg({d, viewBox}, size = 24) {
  return '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size +
    '" viewBox="' + viewBox + '"><path fill="currentColor" d="' + d + '"/></svg>'
}

"""Export a few variation records for an offline interpolation experiment."""
import json
from copy import copy
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import GlyphCoordinates
from fontTools.pens.basePen import BasePen
from pathlib import Path
from xml.etree import ElementTree

names = ['favorite', 'home', 'add', 'mail', 'pull_request']
catalog = json.loads(Path('../catalog.json').read_text())
data = {}

class Trace(BasePen):
    def __init__(self):
        super().__init__(None)
        self.types = ''
        self.coords = []
    def push(self, t, *points):
        self.types += t
        for x,y in points:
            for n in (x,-y):
                self.coords.append(int(n) if int(n)==n else round(n,6))
    def _moveTo(self, p): self.push('M',p)
    def _lineTo(self, p): self.push('L',p)
    def _qCurveToOne(self, a,b): self.push('Q',a,b)
    def _closePath(self): self.push('Z')

def extract(t, glyph_name):
    table = t['glyf']
    glyph = copy(table[glyph_name])
    assert not glyph.isComposite()
    coords, ctrl = table._getCoordinatesAndControls(glyph_name, t['hmtx'].metrics, None)
    assert coords[-4] == (0,0)
    base = Trace()
    glyph.draw(base, table)
    vectors = []
    for var in t['gvar'].variations[glyph_name]:
        var.calcInferredDeltas(coords,ctrl.endPts)
        assert var.coordinates[-4] == (0,0)
        glyph.coordinates = GlyphCoordinates(var.coordinates[:-4])
        trace = Trace()
        glyph.draw(trace,table)
        assert trace.types == base.types
        factors = []
        for tag, region in var.axes.items():
            assert region in [(0.,1.,1.),(-1.,-1.,0.)]
            factors.append((['FILL','wght','GRAD','opsz'].index(tag)+1)*int(region[1]))
        vectors.append([factors,trace.coords])
    return [base.types,base.coords,vectors]

for style in ['outlined','rounded','sharp']:
    t = TTFont('../'+style+'.woff2')
    assert t['head'].unitsPerEm==960
    gs=t['GSUB'].table
    record, = gs.FeatureVariations.FeatureVariationRecord
    cond, = record.ConditionSet.ConditionTable
    assert t['fvar'].axes[cond.AxisIndex].axisTag=='FILL'
    feat, = record.FeatureTableSubstitution.SubstitutionRecord
    lookup, = feat.Feature.LookupListIndex
    sub = gs.LookupList.Lookup[lookup].SubTable[0].mapping
    weight = sorted(t['avar'].segments['wght'].items())
    assert all(k=='wght' or all(x==y for x,y in v.items()) for k,v in t['avar'].segments.items())
    if data: assert weight==data['weight'] and cond.FilterRangeMinValue==data['cutoff']
    data['weight']=weight
    data['cutoff']=cond.FilterRangeMinValue
    records = {}
    cm = t.getBestCmap()
    for name in names:
        ref = ElementTree.parse(f'node_modules/@material-symbols/svg-400/{style}/{name}.svg').getroot()[0].attrib['d']
        gn = cm[catalog[name]]
        records[name] = [ref,extract(t,gn),extract(t,sub[gn]) if gn in sub else None]
    data[style]=records
Path('records.json').write_text(json.dumps(data,separators=(',',':')))

"""Size of a codepoint-only webfont with the exact same Outlined names and all axes."""
import hashlib
import io
import json
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parent.parent
catalog = json.loads((root / 'catalog.json').read_text())
groups = json.loads((root / 'sizes.json').read_text())['groups']
source = (root / 'outlined.woff2').read_bytes()
assert hashlib.sha256(source).hexdigest() == json.loads(
    (root / 'sources.json').read_text())['outlined']['sha256']


def substitutions(font):
    gsub = font['GSUB'].table
    record, = gsub.FeatureVariations.FeatureVariationRecord
    feature, = record.FeatureTableSubstitution.SubstitutionRecord
    lookup, = feature.Feature.LookupListIndex
    table, = gsub.LookupList.Lookup[lookup].SubTable
    mapping = table.mapping
    return {cp for cp, name in font.getBestCmap().items() if name in mapping}


def measure(names):
    font = TTFont(io.BytesIO(source), recalcTimestamp=False)
    codes = {catalog[n] for n in names}
    original = substitutions(font) & codes
    options = subset.Options()
    options.layout_features = ['*']
    worker = subset.Subsetter(options=options)
    worker.populate(unicodes=codes)
    worker.subset(font)
    font.flavor = 'woff2'
    out = io.BytesIO()
    font.save(out)
    result = TTFont(io.BytesIO(out.getvalue()))
    assert set(result.getBestCmap()) == codes
    assert {axis.axisTag for axis in result['fvar'].axes} == {'FILL','wght','GRAD','opsz'}
    if original:
        assert substitutions(result) == original
    return {'bytes': len(out.getvalue()), 'alternateCount': len(original)}


report = {}
for key, group in groups.items():
    report[key] = measure(group['names'])
    print(key, report[key], flush=True)
(root / 'woff2.json').write_text(json.dumps(report, indent=2)+'\n')

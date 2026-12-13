"""Compile the pinned Material Symbols fonts into independent ESM modules."""
import argparse
import hashlib
import json
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent
SOURCES = json.loads((ROOT / "sources.json").read_text())
CATALOG = json.loads((ROOT / "catalog.json").read_text())
SAMPLE = ["favorite", "home", "add", "mail", "pull_request", "handshake"]
AXES = ["FILL", "wght", "GRAD", "opsz"]
BOUNDS = [(0, 0, 1), (100, 400, 700), (-50, 0, 200), (20, 24, 48)]


# 90 printable ASCII characters, excluding quotes, backslash and '<'.
ALPHABET = bytes(x for x in range(33, 127) if x not in (34, 39, 60, 92))
assert len(ALPHABET) == 90
REGIONS = [1, 32, 16, 128, 64, 8, 4, 33, 17, 129, 65, 9, 5, 96, 80,
           40, 20, 72, 68, 97, 81, 41, 21, 73, 69]


def encode_number(n):
    if n < 64:
        return bytes([ALPHABET[n]])
    high, low = divmod(n - 64, 90)
    return bytes([ALPHABET[64 + high], ALPHABET[low]])


CODES = [encode_number(i) for i in range(64 + 26 * 90)]


def zig(n):
    return -2 * n - 1 if n < 0 else 2 * n


def region_id(axes):
    code = 0
    for name, region in axes.items():
        assert region in [(0, 1, 1), (-1, -1, 0)]
        code |= (1 if region[1] > 0 else 2) << (AXES.index(name) * 2)
    return REGIONS.index(code)


def append_mask(dst, bits):
    for i in range(0, len(bits), 6):
        dst.append(sum(b << j for j, b in enumerate(bits[i:i + 6])))


def encode_shape(font, glyph_name):
    g = font["glyf"][glyph_name]
    assert not g.isComposite() and g.numberOfContours > 0
    assert g.xMin == font["hmtx"][glyph_name][1]
    assert not any(f & 128 for f in g.flags)
    data = [g.numberOfContours]
    prev = -1
    for end in g.endPtsOfContours:
        data.append(end - prev)
        prev = end
    assert prev + 1 == len(g.coordinates)
    append_mask(data, [flag & 1 for flag in g.flags])
    for axis in (0, 1):
        prev = 0
        for point in g.coordinates:
            data.append(zig(point[axis] - prev))
            prev = point[axis]
    vectors = font["gvar"].variations[glyph_name]
    data.append(len(vectors))
    for row in vectors:
        assert len(row.coordinates) == len(g.coordinates) + 4
        assert row.coordinates[-4] in [None, (0, 0)]
        deltas = row.coordinates[:-4]
        sparse = None in deltas
        data.append(region_id(row.axes) + (32 if sparse else 0))
        if sparse:
            append_mask(data, [pair is not None for pair in deltas])
        for axis in (0, 1):
            data.extend(zig(pair[axis]) for pair in deltas if pair is not None)
    return b"".join(CODES[n] for n in data).decode("ascii")


def inspect_font(font):
    assert font["head"].unitsPerEm == 960
    axes = {a.axisTag:(a.minValue, a.defaultValue, a.maxValue) for a in font["fvar"].axes}
    assert axes == dict(zip(AXES, BOUNDS))
    avar = font["avar"].segments
    assert all(k == "wght" or all(a == b for a,b in v.items()) for k,v in avar.items())
    gsub = font["GSUB"].table
    record, = gsub.FeatureVariations.FeatureVariationRecord
    cond, = record.ConditionSet.ConditionTable
    assert font["fvar"].axes[cond.AxisIndex].axisTag == "FILL" and cond.FilterRangeMaxValue == 1
    feature, = record.FeatureTableSubstitution.SubstitutionRecord
    lookup, = feature.Feature.LookupListIndex
    table, = gsub.LookupList.Lookup[lookup].SubTable
    return table.mapping, sorted(avar["wght"].items()), cond.FilterRangeMinValue


def build_style(job):
    style, names, dest = job
    src = ROOT / (style + ".woff2")
    if hashlib.sha256(src.read_bytes()).hexdigest() != SOURCES[style]["sha256"]:
        raise ValueError("Unexpected font: " + style)
    font = TTFont(src)
    alt, weights, cutoff = inspect_font(font)
    cm = font.getBestCmap()
    folder = dest / style
    folder.mkdir(parents=True, exist_ok=True)
    count = 0
    for name in names:
        gn = cm[CATALOG[name]]
        body = encode_shape(font, gn)
        if gn in alt:
            body += encode_shape(font, alt[gn])
            count += 1
        text = 'import {create} from "../runtime.mjs";\nexport default /*#__PURE__*/create("' + body + '");\n'
        (folder / (name + ".mjs")).write_text(text)
    print(f"{style}: {len(names)} records ({count} with alternate)", flush=True)
    return weights, cutoff


def build(names, dest):
    jobs = [(style, names, dest) for style in SOURCES]
    with ProcessPoolExecutor(max_workers=3) as workers:
        settings = list(workers.map(build_style, jobs))
    assert all(v == settings[0] for v in settings)
    weights, cutoff = settings[0]
    # Keep the tested decoder as the only runtime source. Its first three
    # constants describe this font revision and the compiler's region table.
    runtime = (ROOT / "icons" / "runtime.mjs").read_text()
    header = (
        f"const stops = {json.dumps(weights)}\n"
        f"const cutoff = {cutoff}\n"
        f"const flags = {json.dumps(REGIONS)}\n"
    )
    if not runtime.startswith(header):
        raise ValueError("Font axes or variation regions differ from the runtime")
    if dest.resolve() != ROOT / "icons":
        (dest / "runtime.mjs").write_text(runtime)
    (dest / "package.json").write_text(json.dumps({
        "name":"material-symbols-packed-trial", "version":"0.0.0", "private":True,
        "type":"module", "sideEffects":False, "license":"Apache-2.0"
    }, indent=2) + "\n")
    for filename in ("LICENSE", "NOTICE", "sources.json"):
        (dest / filename).write_bytes((ROOT / filename).read_bytes())


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--sample", action="store_true")
    p.add_argument("--dest", type=Path, default=ROOT / "icons")
    args = p.parse_args()
    build(SAMPLE if args.sample else list(CATALOG), args.dest)

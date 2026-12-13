"""Download the exact WOFF2 inputs used in the comparison, checking SHA-256 first."""
import hashlib
import json
from pathlib import Path
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parent


def fetch(style, source):
    path = ROOT / (style + ".woff2")
    if path.exists():
        data = path.read_bytes()
    else:
        with urlopen(source["url"], timeout=60) as response:
            data = response.read()
    if hashlib.sha256(data).hexdigest() != source["sha256"]:
        raise ValueError(f"Unexpected SHA-256 for {path.name}. No file written.")
    if not path.exists():
        with path.open("xb") as output:
            output.write(data)
    print(f"{path.name} verified ({len(data):,} bytes)", flush=True)


if __name__ == "__main__":
    for style, source in json.loads((ROOT / "sources.json").read_text()).items():
        fetch(style, source)

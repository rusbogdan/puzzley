#!/usr/bin/env python3
"""Bundle the same Puzzley web game as one offline HTML file."""
from argparse import ArgumentParser
from base64 import b64encode
from pathlib import Path
import re

parser = ArgumentParser(description=__doc__)
parser.add_argument("output", nargs="?", type=Path, default=Path("out/puzzley-web.html"))
parser.add_argument("--web", type=Path, default=Path(__file__).resolve().parents[1] / "web")
args = parser.parse_args()
web = args.web
html = (web / "index.html").read_text(encoding="utf-8")
mark = b64encode((web / "mark.svg").read_bytes()).decode("ascii")
html, marks = re.subn(r'(src|href)="mark\.svg"', lambda m: f'{m[1]}="data:image/svg+xml;base64,{mark}"', html)
if not marks:
    raise ValueError("Expected the local Puzzley logo")

css = (web / "style.css").read_text(encoding="utf-8")
font = b64encode((web / "nunito.woff").read_bytes()).decode("ascii")
license_text = re.sub(r"[ \t]+$", "", (web / "OFL.txt").read_text(encoding="utf-8"), flags=re.M)
if re.search(r"</script", license_text, re.I):
    raise ValueError("Unexpected token in the embedded font license")
css = css.replace("url(nunito.woff)", f"url(data:font/woff;base64,{font})")
if re.search(r"</style", css, re.I):
    raise ValueError("Unexpected inline style closing token")
html, linked = re.subn(r'<link rel="stylesheet" href="style.css">', lambda _: f"<style>\n{css}\n</style>", html)
if linked != 1:
    raise ValueError("Expected exactly one stylesheet")
scripts = []

def bundle(match):
    source = (web / match[1]).read_text(encoding="utf-8")
    if re.search(r"</script", source, re.I):
        raise ValueError(f"Unexpected inline script closing token in {match[1]}")
    scripts.append(f"<script>\n{source}\n</script>")
    return ""

html = re.sub(r'  <script defer src="([a-z0-9-]+\.js)"></script>\n', bundle, html)
if len(scripts) != 7 or html.count("</body>") != 1:
    raise ValueError("Expected seven classic scripts and one body")
html = html.replace("</body>", "\n".join(scripts) + "\n</body>")
html = html.replace("</body>", f'<script type="text/plain" id="font-license">\n{license_text}\n</script>\n</body>')
args.output.parent.mkdir(parents=True, exist_ok=True)
args.output.write_text(html, encoding="utf-8", newline="\n")
print(args.output)

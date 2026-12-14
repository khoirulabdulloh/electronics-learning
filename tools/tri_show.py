#!/usr/bin/env python3
"""Print the extract of a page for translating: tri_show.py page.html  (also writes /tmp/tr/<name>.json)"""
import json, subprocess, sys, os
page = sys.argv[1]
name = os.path.basename(page)[:-5]
out = "/tmp/tr/%s.json" % name
os.makedirs("/tmp/tr", exist_ok=True)
subprocess.run([sys.executable, os.path.join(os.path.dirname(__file__), "tri.py"), "extract", page, out], check=True, stdout=subprocess.DEVNULL)
d = json.load(open(out, encoding="utf-8"))
print("TITLE", d["title"], d["labels"], "HS", len(d["hs"]))
for k, v in d["units"].items(): print("U", k, v)
for k, v in d["hs"].items(): print("H", k, v)
for k, v in d["ph"].items(): print("PH", k, v)
for k, v in d["tt"].items(): print("TT", k, v)
for k, v in d["js"].items(): print("J", k, v)
print("FRAG", d["frag"])

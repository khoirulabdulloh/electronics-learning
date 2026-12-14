#!/usr/bin/env python3
"""Re-key js translations after tri.py's candidate list changed: tri_remap.py old_extract.json new_extract.json trans.json
Entries are matched by English text; a new entry that is the concatenation of consecutive old entries gets the joined translations."""
import json, sys
old = json.load(open(sys.argv[1], encoding="utf-8"))["js"]
new = json.load(open(sys.argv[2], encoding="utf-8"))["js"]
tr = json.load(open(sys.argv[3], encoding="utf-8"))
txt = lambda v: v.split("] ", 1)[1] if "] " in v else v
olist = [(k, txt(v)) for k, v in old.items()]
out = {}
for k, v in new.items():
    t = txt(v)
    hit = [ok for ok, ot in olist if ot == t]
    if hit:
        out[k] = tr["js"].get(hit[0], "=")
        continue
    # concatenation of consecutive old entries
    for i in range(len(olist)):
        acc = ""
        for j in range(i, len(olist)):
            acc += olist[j][1]
            if acc == t:
                parts = [tr["js"].get(olist[x][0]) for x in range(i, j + 1)]
                out[k] = [("".join(p[0] for p in parts)), ("".join(p[1] for p in parts))]
                break
            if not t.startswith(acc):
                break
        if k in out:
            break
    else:
        print("no match for", k, t[:60])
tr["js"] = out
json.dump(tr, open(sys.argv[3], "w", encoding="utf-8"), ensure_ascii=False)

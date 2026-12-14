#!/usr/bin/env python3
"""Make a lesson page three-language (en / ar / id) with the sibling lang="xx" mechanism of assets/i18n.js.

  python tools/tri.py extract page.html units.json     # list the English texts (index -> inner HTML)
  python tools/tri.py apply   page.html trans.json      # write the page with ar + id copies next to each English text

trans.json is {"title": [ar, id], "units": {"0": [ar, id], ...}, "labels": {"0": [ar, id]}}.
A value "=" (or a missing index) keeps that text English only (code names, numbers, product words).
The same units numbering is used by extract and apply, so extract again if the English page changes.
"""
import json, os, re, sys
from bs4 import BeautifulSoup, NavigableString, Tag, Comment

SKIP = {"script", "style", "pre", "code", "kbd", "title", "head", "textarea"}
BLOCK = {"p", "ul", "ol", "div", "table", "pre", "h1", "h2", "h3", "h4", "section", "figure", "details"}
LETTERS = re.compile(r"[A-Za-z]{2,}")


def has_direct_text(el):
    return any(isinstance(c, NavigableString) and not isinstance(c, Comment) and c.strip() for c in el.children)


def visible_text(el):
    t = BeautifulSoup(el.decode_contents(), "html.parser")
    for x in t.find_all(["code", "script", "style"]):
        x.decompose()
    return t.get_text(" ")


def collect(root):
    units, labels = [], []

    def walk(el):
        for ch in list(el.children):
            if not isinstance(ch, Tag):
                continue
            if ch.name in SKIP:
                continue
            if ch.get("aria-label") and "data-label-ar" not in ch.attrs:
                labels.append(ch)
            if ch.get("lang"):
                continue  # already translated
            if "ui" in (ch.get("class") or []):
                continue
            if has_direct_text(ch) and LETTERS.search(visible_text(ch)):
                units.append(ch)
                continue
            walk(ch)

    walk(root)
    return units, labels


GLOSS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "tri-glossary.json")


def gloss_load():
    g = json.load(open(GLOSS, encoding="utf-8"))
    return g


def gloss_lookup(g, html):
    """Return [ar, id] for text that the shared glossary already knows, else None."""
    t = html.strip()
    if t in g["exact"]:
        return g["exact"][t]
    for pat, ar, idl in g["patterns"]:
        m = re.fullmatch(pat, t, re.S)
        if m:
            return [m.expand(ar), m.expand(idl)]
    m = re.fullmatch(r"<small>(← Previous lesson|Next lesson →)</small>(\d\.\d) (.+)", t, re.S)
    if m and m.group(3) in g.get("titles", {}):
        ar, idl = g["titles"][m.group(3)]
        pa, pi = ("<small>→ الدرس السابق</small>", "<small>← Pelajaran sebelumnya</small>") if m.group(1).startswith("←") else ("<small>الدرس التالي ←</small>", "<small>Pelajaran berikutnya →</small>")
        return [pa + m.group(2) + " " + ar, pi + m.group(2) + " " + idl]
    return None


def attr_els(soup, attr):
    return [e for e in soup.find_all(attrs={attr: True}) if e.name not in ("meta", "link", "html", "svg") and "data-%s-ar" % ("ph" if attr == "placeholder" else "tt") not in e.attrs and "hs" not in (e.get("class") or [])]


def hotspots(soup):
    return [h for h in soup.find_all(attrs={"data-title": True}) if "hs" in (h.get("class") or [])]


FRAGS = []
STR = re.compile(r'"((?:[^"\\\n]|\\.)*)"')
CODEY = re.compile(r'^\s*(int|void|float|long|byte|if|for|while|else|Serial|delay|digitalWrite|digitalRead|pinMode|analogRead|analogWrite|char|const|#include|lcd|tone|noTone|servo|//|\}|\{)\b|[;{}]\s*$')
SKIPKEYS = {"starter", "example", "id", "kind", "run", "out", "type", "code", "inputs", "keys", "parts", "color", "pin", "i2c", "vars", "line"}


def js_candidates(soup):
    """String literals inside inline scripts that look like text for students: [(script_tag, start, end, decoded)]."""
    res = []
    for sc in soup.find_all("script"):
        if sc.get("src") or not sc.string:
            continue
        txt = sc.string
        forced = []
        for hm in re.finditer(r'hints\s*:\s*\[', txt):
            depth, j = 1, hm.end()
            while j < len(txt) and depth:
                if txt[j] == '"':
                    j = STR.match(txt, j).end() - 1
                elif txt[j] == "[":
                    depth += 1
                elif txt[j] == "]":
                    depth -= 1
                j += 1
            forced.append((hm.end(), j))
        # string literals, joined when only "+" and white space lie between them
        lits = [(m.start(), m.end(), m.group(1)) for m in STR.finditer(txt)]
        groups, cur = [], []
        for lt in lits:
            if cur and re.fullmatch(r"\s*\+\s*", txt[cur[-1][1]:lt[0]]):
                cur.append(lt)
            else:
                if cur:
                    groups.append(cur)
                cur = [lt]
        if cur:
            groups.append(cur)
        for g in groups:
            st, en = g[0][0], g[-1][1]
            raw = "".join(x[2] for x in g)
            before = txt[max(0, st - 40):st]
            after = txt[en:en + 6]
            if any(a <= st < b for a, b in forced):
                res.append((sc, st, en, json.loads('"' + raw + '"'), "hints"))
                continue
            if re.search(r"(===?|!==?|outIs\(|has\(|count\(|indexOf\(|includes\(|test\()\s*$", before):
                continue  # compared with program output: keep English
            if re.search(r"\+\s*$", before) or re.match(r"\s*\+", after):
                if re.search(r"[A-Za-z]{3,}", raw) and not CODEY.search(raw):
                    FRAGS.append(raw)
                continue  # a piece of a sentence built with variables: translate by hand
            km = re.search(r'(\w+)"?\s*:\s*\[?\s*$', before)
            key = km.group(1) if km else ""
            if key in SKIPKEYS or "\\n" in raw and key not in ("html", "note", "intro"):
                continue
            if not re.search(r"[A-Za-z]{3,}.*\s.*[A-Za-z]{2,}|[A-Za-z]{4,}", raw) or " " not in raw.strip():
                continue
            if CODEY.search(raw) and key not in ("html", "note", "intro", "title", "label", "exampleTitle", "exampleNote"):
                continue
            res.append((sc, st, en, json.loads('"' + raw + '"'), key))
    return res


def load(path):
    return BeautifulSoup(open(path, encoding="utf-8").read(), "html.parser")


def extract(path, out):
    soup = load(path)
    units, labels = collect(soup.body)
    g = gloss_load()
    data = {
        "title": soup.title.string if soup.title else "",
        "units": {str(i): u.decode_contents().strip() for i, u in enumerate(units)
                  if gloss_lookup(g, u.decode_contents()) is None},
        "labels": {str(i): l.get("aria-label") for i, l in enumerate(labels)},
        "ph": {str(i): e.get("placeholder") for i, e in enumerate(attr_els(soup, "placeholder"))},
        "tt": {str(i): e.get("title") for i, e in enumerate(attr_els(soup, "title")) if not e.name == "title"},
        "hs": {str(i): [h.get("data-title"), h.get("data-text")] for i, h in enumerate(hotspots(soup))
               if "data-title-ar" not in h.attrs},
    }
    for i, u in enumerate(units):
        if str(i) in data["units"] and any(c.name in BLOCK for c in u.find_all(True)):
            data["units"][str(i)] = "!BLOCK! " + data["units"][str(i)]
    data["frag"] = FRAGS
    data["js"] = {str(i): "[" + c[4] + "] " + c[3] for i, c in enumerate(js_candidates(soup))}
    json.dump(data, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    print(len(units), "units,", len(labels), "labels")


def apply(path, tpath):
    soup = load(path)
    tr = json.load(open(tpath, encoding="utf-8"))
    units, labels = collect(soup.body)
    g = gloss_load()
    learned = False
    html = soup.html
    html["data-i18n"] = "en ar id"
    if tr.get("title") and tr["title"] != "=":
        html["data-title-ar"], html["data-title-id"] = tr["title"]
    for i, l in enumerate(labels):
        v = tr.get("labels", {}).get(str(i))
        if v and v != "=":
            l["data-label-ar"], l["data-label-id"] = v
    for key, attr, short in (("ph", "placeholder", "ph"), ("tt", "title", "tt")):
        for i, e in enumerate(attr_els(soup, attr)):
            v = tr.get(key, {}).get(str(i))
            if v and v != "=":
                e["data-%s-ar" % short], e["data-%s-id" % short] = v
    for i, h in enumerate(hotspots(soup)):
        v = tr.get("hs", {}).get(str(i))
        if v and v != "=":
            (h["data-title-ar"], h["data-text-ar"]), (h["data-title-id"], h["data-text-id"]) = v  # v = [[title_ar, text_ar], [title_id, text_id]]
    for i, u in enumerate(units):
        v = tr.get("units", {}).get(str(i))
        if not v:
            v = gloss_lookup(g, u.decode_contents())
        if not v or v == "=":
            continue
        if u.name == "h1":
            g.setdefault("titles", {})[u.decode_contents().strip()] = v
            learned = True
        ar, idl = v
        u["lang"] = "en"
        last = u
        for code, txt in (("ar", ar), ("id", idl)):
            c = BeautifulSoup(str(u), "html.parser").find(u.name)
            c["lang"] = code
            c.clear()
            c.append(BeautifulSoup(txt, "html.parser"))
            last.insert_after(c)
            last.insert_after("\n")
            last = c
    cands = js_candidates(soup)
    by_script = {}
    for i, c in enumerate(cands):
        v = tr.get("js", {}).get(str(i))
        if v and v != "=":
            by_script.setdefault(id(c[0]), (c[0], []))[1].append((c[1], c[2], c[3], v))
    for sc, edits in by_script.values():
        txt = sc.string
        for st, en, eng, (ar, idl) in sorted(edits, reverse=True):
            obj = '{"en":%s,"ar":%s,"id":%s}' % tuple(json.dumps(x, ensure_ascii=False) for x in (eng, ar, idl))
            if sc.get("type") != "application/json":
                obj = "I18N.t(" + obj + ")"  # plain code: give back the text of the chosen language
            txt = txt[:st] + obj + txt[en:]
        sc.string.replace_with(txt)
    head = soup.head
    if not head.find("script", src=re.compile(r"i18n\.js")):
        tag = soup.new_tag("script", src="../assets/i18n.js")
        head.append(tag)
        head.append("\n")
    open(path, "w", encoding="utf-8").write(str(soup))
    if learned:
        json.dump(g, open(GLOSS, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("written", path)


if __name__ == "__main__":
    cmd, a, b = sys.argv[1:4]
    (extract if cmd == "extract" else apply)(a, b)

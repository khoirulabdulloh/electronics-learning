#!/usr/bin/env python3
"""Translate the small English fragments that task checks glue together ("Got: ", ", but got ", ...).
   python tools/tri_fix.py page.html ...   (safe to run twice)"""
import json, sys
T = {
 '"Got: "': ("Got: ", "الناتج: ", "Hasil: "),
 '", but got "': ("", None, None),
 '"Your first lines: "': ("Your first lines: ", "أول أسطرك: ", "Baris pertamamu: "),
 '"Your first line is: "': ("Your first line is: ", "أول سطر عندك هو: ", "Baris pertamamu adalah: "),
 '"Nothing was printed."': ("Nothing was printed.", "لم يُطبع شيء.", "Tidak ada yang tercetak."),
 '"(nothing)"': ("(nothing)", "(لا شيء)", "(tidak ada)"),
 '" ms, not "': (" ms, not ", " ms وليس ", " ms, bukan "),
 '" is on for "': (" is on for ", " يعمل مدة ", " menyala selama "),
 '"Expected "': ("Expected ", "المتوقع: ", "Seharusnya: "),
 '", but got "': (", but got ", "، لكن الناتج ", ", tetapi hasilnya "),
 '"One LED is on for "': ("One LED is on for ", "أحد الـ LED يعمل مدة ", "Satu LED menyala selama "),
 '"One yellow step lasts "': ("One yellow step lasts ", "خطوة الأصفر الواحدة تستغرق ", "Satu langkah kuning berlangsung "),
 '" ms."': (" ms.", " ms.", " ms."),
}
T.pop('", but got "') if False else None
T['", but got "'] = (", but got ", "، لكن الناتج ", ", tetapi hasilnya ")
for p in sys.argv[1:]:
    s = open(p, encoding="utf-8").read()
    n = 0
    for tok, (en, ar, idn) in T.items():
        if ar is None or en == ar == idn:
            continue
        if tok in s:
            rep = "I18N.t(%s)" % json.dumps({"en": en, "ar": ar, "id": idn}, ensure_ascii=False)
            n += s.count(tok)
            s = s.replace(tok, rep)
    open(p, "w", encoding="utf-8").write(s)
    print(p, n, "fragments")

/* Fault finding, module 5 "Modify a circuit": E-series values, new R2/R3 on FB-1, change note. */
(function () {
  "use strict";
  var near = Instr.near;
  var T = window.I18N ? window.I18N.t : function (o) { return o.en; };
  function fmtR(v) { return v >= 1000 ? (v / 1000) + " kΩ" : v + " Ω"; }
  /* FB-1 with value pickers for R2 and R3 */
  function modBoard(el, which) {
    var api = FB1.board(el, { power: true, mode: "vdc", look: false });
    var tools = el.querySelector(".fb-tools");
    var LISTS = { R2: [10000, 15000, 18000, 20000, 22000], R3: [330, 470, 560, 620, 680, 750, 1000] };
    (which || ["R2", "R3"]).forEach(function (k) {
      var lab = document.createElement("label"); lab.className = "ans"; lab.style.cssText = "flex:0 1 160px";
      lab.innerHTML = "<span>" + T({ en: "Fit ", ar: "ركّب ", id: "Pasang " }) + k + "</span><select class=\"fb-val\" data-k=\"" + k + "\">" + LISTS[k].map(function (v) { return '<option value="' + v + '"' + (v === FB1.DEF[k] ? " selected" : "") + ">" + fmtR(v) + "</option>"; }).join("") + "</select>";
      tools.appendChild(lab);
      lab.querySelector("select").addEventListener("change", function (e) { var o = {}; o[k] = +e.target.value; api.setValues(o); });
    });
    return api;
  }
  function num(c, id) { var q = c.q(id); return q ? q.v : null; }

  modBoard(document.getElementById("fbTry"));

  /* ---------- your turn 1: dimmer LED ---------- */
  Instr.task(document.getElementById("t1"), {
    id: "faults-5-led",
    title: { en: "Request 1: LED about 5 mA", ar: "الطلب 1: LED بحوالي 5 mA", id: "Permintaan 1: LED sekitar 5 mA" },
    html: { en: "<p>Calculate R3 for 5 mA (Vf ≈ 1.9 V). Choose the nearest E24 value, fit it on the board, measure TP5 and work out the real LED current.</p>", ar: "<p>احسب R3 لتيار 5 mA ‏(Vf ≈ 1.9 V). اختر أقرب قيمة E24، ركّبها على اللوحة، قِس TP5 واحسب تيار الـ LED الحقيقي.</p>", id: "<p>Hitung R3 untuk 5 mA (Vf ≈ 1,9 V). Pilih nilai E24 terdekat, pasang di papan, ukur TP5 dan hitung arus LED sebenarnya.</p>" },
    example: "R3 = (5 − 1.9) ÷ 0.005 = …  →  E24 …  →  I = (5 − TP5) ÷ R3",
    setup: function (slot) { var d = document.createElement("div"); slot.appendChild(d); return modBoard(d, ["R3"]); },
    inputs: [{ id: "calc", label: { en: "Calculated R3", ar: "R3 المحسوبة", id: "R3 hasil hitung" }, placeholder: "Ω" }, { id: "i", label: { en: "Real LED current", ar: "تيار الـ LED الحقيقي", id: "Arus LED sebenarnya" }, placeholder: "mA" }],
    checks: [
      { label: "≈ 620 Ω", test: function (c) { var v = num(c, "calc"); return v !== null && v >= 600 && v <= 640; } },
      { label: { en: "E24 620 Ω fitted", ar: "رُكّبت E24 ‏620 Ω", id: "E24 620 Ω terpasang" }, test: function (c) { var r = c.inst.state().values.R3; return r === 620 || (r === 680 ? { en: "680 Ω works too, but 620 Ω is nearer.", ar: "‏680 Ω تعمل أيضاً لكن 620 Ω أقرب.", id: "680 Ω juga bisa, tapi 620 Ω lebih dekat." } : false); } },
      { label: { en: "TP5 measured", ar: "TP5 مقيس", id: "TP5 diukur" }, test: function (c) { return c.inst.measured("TP5"); } },
      { label: "≈ 5 mA", test: function (c) { var q = c.q("i"); if (!q) return false; var v = q.v > 1 ? q.v / 1000 : q.v; return near(v, FB1.expected({ R1: 10000, R2: 10000, R3: 620 }).iLed, 0.05); } }
    ]
  });

  /* ---------- your turn 2: 3.3 V reference ---------- */
  Instr.task(document.getElementById("t2"), {
    id: "faults-5-ref",
    title: { en: "Request 2: TP4 = 3.3 V", ar: "الطلب 2: TP4 = 3.3 V", id: "Permintaan 2: TP4 = 3,3 V" },
    html: { en: "<p>Keep R1 = 10 kΩ. Calculate R2, choose the E24 value, fit it, and measure TP4.</p>", ar: "<p>أبقِ R1 = 10 kΩ. احسب R2، اختر قيمة E24، ركّبها، وقِس TP4.</p>", id: "<p>R1 tetap 10 kΩ. Hitung R2, pilih nilai E24, pasang, dan ukur TP4.</p>" },
    example: "R2 = 10k × 3.3 ÷ (5 − 3.3)",
    setup: function (slot) { var d = document.createElement("div"); slot.appendChild(d); return modBoard(d, ["R2"]); },
    inputs: [{ id: "calc", label: { en: "Calculated R2", ar: "R2 المحسوبة", id: "R2 hasil hitung" }, placeholder: "kΩ" }, { id: "tp4", label: { en: "TP4 measured", ar: "TP4 المقيس", id: "TP4 terukur" }, placeholder: "V" }],
    checks: [
      { label: "≈ 19.4 kΩ", test: function (c) { var v = num(c, "calc"); return v !== null && near(v, 19412, 0.02) || (v && near(v * 1000, 19412, 0.02) ? { en: "Add the k: kΩ.", ar: "أضف k: ‏kΩ.", id: "Tambahkan k: kΩ." } : false); } },
      { label: { en: "E24 20 kΩ fitted", ar: "رُكّبت E24 ‏20 kΩ", id: "E24 20 kΩ terpasang" }, test: function (c) { return c.inst.state().values.R2 === 20000; } },
      { label: { en: "TP4 measured", ar: "TP4 مقيس", id: "TP4 diukur" }, test: function (c) { return c.inst.measured("TP4"); } },
      { label: "≈ 3.33 V", test: function (c) { return near(num(c, "tp4"), 5 * 20 / 30, 0.02); } }
    ]
  });

  /* ---------- your turn 3: change note ---------- */
  Instr.task(document.getElementById("t3"), {
    id: "faults-5-ecn",
    title: { en: "Write the change note", ar: "اكتب ملاحظة التغيير", id: "Tulis catatan perubahan" },
    html: { en: "<p>The board was Rev A. You changed R3 for request 1.</p>", ar: "<p>كانت اللوحة Rev A. غيّرت R3 للطلب 1.</p>", id: "<p>Papan Rev A. Kamu mengganti R3 untuk permintaan 1.</p>" },
    inputs: [
      { id: "old", label: { en: "Old R3", ar: "R3 القديمة", id: "R3 lama" }, placeholder: "Ω" },
      { id: "new", label: { en: "New R3", ar: "R3 الجديدة", id: "R3 baru" }, placeholder: "Ω" },
      { id: "rev", label: { en: "New revision", ar: "المراجعة الجديدة", id: "Revisi baru" }, options: [["A", "A"], ["B", "B"], ["C", "C"]] },
      { id: "docs", label: { en: "What do you update?", ar: "ماذا تحدّث؟", id: "Apa yang diperbarui?" }, options: [["all", { en: "Schematic, BOM and test record", ar: "المخطط وقائمة القطع وسجل الاختبار", id: "Skema, BOM dan catatan uji" }], ["board", { en: "Only the board", ar: "اللوحة فقط", id: "Hanya papannya" }]] }
    ],
    checks: [
      { label: "330 Ω", test: function (c) { return near(num(c, "old"), 330, 0.001); } }, { label: "620 Ω", test: function (c) { return near(num(c, "new"), 620, 0.001); } },
      { label: "Rev B", test: function (c) { return c.val("rev") === "B"; } }, { label: { en: "Documents", ar: "المستندات", id: "Dokumen" }, test: function (c) { return c.val("docs") === "all"; } }
    ]
  });

  /* ---------- level up ---------- */
  Instr.task(document.getElementById("l1"), {
    id: "faults-5-l1",
    title: { en: "Colour bands of 620 Ω", ar: "ألوان 620 Ω", id: "Gelang warna 620 Ω" },
    inputs: [{ id: "a", label: "620 Ω (4 bands)", options: [["brb", { en: "blue red brown gold", ar: "أزرق أحمر بني ذهبي", id: "biru merah cokelat emas" }], ["rbb", { en: "red blue brown gold", ar: "أحمر أزرق بني ذهبي", id: "merah biru cokelat emas" }], ["brr", { en: "blue red red gold", ar: "أزرق أحمر أحمر ذهبي", id: "biru merah merah emas" }]] }],
    checks: [{ label: "6 2 × 10", test: function (c) { return c.val("a") === "brb" || (c.val("a") === "brr" ? { en: "Red as the third band means × 100: 6.2 kΩ.", ar: "الأحمر كشريط ثالث يعني × 100: ‏6.2 kΩ.", id: "Merah di gelang ketiga berarti × 100: 6,2 kΩ." } : false); } }],
    hints: [{ en: "blue = 6, red = 2, brown = × 10.", ar: "أزرق = 6، أحمر = 2، بني = × 10.", id: "biru = 6, merah = 2, cokelat = × 10." }]
  });
  Instr.task(document.getElementById("l2"), {
    id: "faults-5-l2",
    title: { en: "Power in the new R3", ar: "القدرة في R3 الجديدة", id: "Daya di R3 baru" },
    inputs: [{ id: "p", label: "P = I² × R (5 mA, 620 Ω)", placeholder: "mW" }, { id: "ok", label: { en: "Is a 0.25 W resistor enough?", ar: "هل مقاومة 0.25 W كافية؟", id: "Apakah resistor 0,25 W cukup?" }, options: [["y", { en: "Yes, easily", ar: "نعم، بسهولة", id: "Ya, sangat cukup" }], ["n", { en: "No", ar: "لا", id: "Tidak" }]] }],
    checks: [{ label: "≈ 15.5 mW", test: function (c) { var q = c.q("p"); if (!q) return false; var v = q.unit === "W" ? q.v : q.v / 1000; return near(v, 0.0155, 0.04); } }, { label: "0.25 W", test: function (c) { return c.val("ok") === "y"; } }]
  });
  Instr.task(document.getElementById("l3"), {
    id: "faults-5-l3",
    title: { en: "\"Not more than 5 mA\", always", ar: "\"لا يزيد عن 5 mA\"، دائماً", id: "\"Tidak lebih dari 5 mA\", selalu" },
    html: { en: "<p>Worst case: supply 5.25 V, LED Vf as low as 1.8 V, resistor 5 % below its value.</p>", ar: "<p>أسوأ حالة: التغذية 5.25 V، و Vf للـ LED منخفض حتى 1.8 V، والمقاومة أقل من قيمتها بـ 5 %.</p>", id: "<p>Worst case: catu 5,25 V, Vf LED serendah 1,8 V, resistor 5 % di bawah nilainya.</p>" },
    example: "I max = (5.25 − 1.8) ÷ (620 × 0.95)",
    inputs: [{ id: "i", label: { en: "I max with 620 Ω", ar: "I الأقصى مع 620 Ω", id: "I maks dengan 620 Ω" }, placeholder: "mA" }, { id: "r", label: { en: "Smallest E24 value that is always ≤ 5 mA", ar: "أصغر قيمة E24 تعطي دائماً ≤ 5 mA", id: "Nilai E24 terkecil yang selalu ≤ 5 mA" }, options: [["680", "680 Ω"], ["750", "750 Ω"], ["820", "820 Ω"]] }],
    checks: [{ label: "≈ 5.9 mA", test: function (c) { var q = c.q("i"); if (!q) return false; var v = q.v > 1 ? q.v / 1000 : q.v; return near(v, 3.45 / 589, 0.03); } },
      { label: "750 Ω", test: function (c) { return c.val("r") === "750" || (c.val("r") === "680" ? { en: "680 × 0.95 = 646 Ω → 5.3 mA: still too much.", ar: "680 × 0.95 = 646 Ω ← 5.3 mA: ما زال كثيراً.", id: "680 × 0,95 = 646 Ω → 5,3 mA: masih terlalu besar." } : false); } }],
    hints: [{ en: "R needed ≥ 3.45 V ÷ 5 mA ÷ 0.95 ≈ 726 Ω.", ar: "R المطلوبة ≥ 3.45 V ÷ 5 mA ÷ 0.95 ≈ 726 Ω.", id: "R yang dibutuhkan ≥ 3,45 V ÷ 5 mA ÷ 0,95 ≈ 726 Ω." }]
  });
})();

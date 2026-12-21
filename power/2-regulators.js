/* Power analog, module 2 "Zener and linear regulators": zener try-it and checked tasks. */
(function () {
  "use strict";
  var T = window.I18N ? window.I18N.t : function (o) { return o.en; };
  var eng = Instr.eng, Q = Bench.checkQ;

  /* ---------- try it: zener regulator ---------- */
  var root = document.getElementById("zenTry");
  var pic = document.createElement("div");
  pic.innerHTML = '<svg class="bench-pic" viewBox="0 0 520 230" role="img" aria-label="Zener regulator: Vin, series resistor Rs, zener diode to ground, load in parallel with the zener." data-label-ar="منظّم زينر: ‏Vin، مقاومة تسلسلية Rs، دايود زينر إلى الأرضي، والحِمل على التوازي مع الزينر." data-label-id="Regulator zener: Vin, resistor seri Rs, dioda zener ke ground, beban paralel dengan zener.">' +
    '<g stroke="#1B2A41" stroke-width="3" fill="none"><path d="M40 60 H110 M190 60 H400 M300 60 V80 M300 150 V200 M400 60 V80 M400 150 V200 M40 200 H400"/></g>' +
    '<rect x="110" y="46" width="80" height="28" fill="#F0EAFA" stroke="#7A4BC2" stroke-width="3"/><text id="zRs" x="150" y="38" font-size="14" font-weight="800" fill="#7A4BC2" text-anchor="middle">Rs</text>' +
    '<path d="M285 80 H315 L300 108 Z M285 108 H315 M285 108 l-6 6 M315 108 l6 -6" fill="#fff" stroke="#1B2A41" stroke-width="3"/><text x="330" y="100" font-size="14" font-weight="800" fill="#1B2A41">5.1 V</text>' +
    '<rect x="385" y="80" width="30" height="70" fill="#fff" stroke="#1B2A41" stroke-width="3"/><text id="zRl" x="430" y="120" font-size="14" font-weight="800" fill="#1B2A41"></text>' +
    '<text id="zVin" x="40" y="48" font-size="14" font-weight="800" fill="#2563C9"></text>' +
    '<text id="zVout" x="260" y="50" font-size="16" font-weight="800" fill="#C62F2F" text-anchor="middle"></text>' +
    '<text id="zHot" x="330" y="140" font-size="13" font-weight="800" fill="#C62F2F"></text></svg>';
  root.appendChild(pic);
  var bench = document.createElement("div"); bench.className = "bench"; root.appendChild(bench);
  var out = Bench.readout(root);
  var sV = Bench.slider(bench, { label: "Vin", min: 7, max: 24, step: 1, value: 12, unit: "V", onInput: draw });
  var sRs = Bench.slider(bench, { label: "Rs", list: Bench.series(Bench.E12, 100, 2200), value: 270, unit: "Ω", onInput: draw });
  var sRl = Bench.slider(bench, { label: { en: "Load R", ar: "مقاومة الحِمل", id: "R beban" }, list: Bench.series(Bench.E12, 47, 100000), value: 1000, unit: "Ω", onInput: draw });

  function draw() {
    var vin = sV.get(), rs = sRs.get(), rl = sRl.get(), vz = 5.1;
    var is = (vin - vz) / rs, il = vz / rl, iz = is - il, vout, cls, txt;
    if (iz < 0.001) { vout = vin * rl / (rs + rl); iz = Math.max(0, iz); cls = "bad"; txt = { en: "Not regulating: the load takes all the current", ar: "لا ينظّم: الحِمل يأخذ كل التيار", id: "Tidak meregulasi: beban mengambil semua arus" }; }
    else { vout = vz; cls = iz < 0.005 ? "warn" : "good"; txt = iz < 0.005 ? { en: "Just holding: Iz under 5 mA", ar: "يثبّت بالكاد: ‏Iz أقل من 5 mA", id: "Nyaris menahan: Iz di bawah 5 mA" } : { en: "Regulating", ar: "ينظّم", id: "Meregulasi" }; }
    var pz = vout === vz ? vz * iz : 0, prs = is * is * rs;
    pic.querySelector("#zRs").textContent = "Rs " + eng(rs, "Ω", 3);
    pic.querySelector("#zRl").textContent = eng(rl, "Ω", 3);
    pic.querySelector("#zVin").textContent = vin + " V";
    pic.querySelector("#zVout").textContent = eng(vout, "V", 3);
    pic.querySelector("#zHot").textContent = pz > 0.4 ? T({ en: "hot!", ar: "ساخن!", id: "panas!" }) : "";
    out.set([
      ["Vout", eng(vout, "V", 3), cls],
      ["Is", eng(is, "A", 3)],
      ["IL", eng(vout / rl, "A", 3)],
      ["Iz", eng(iz, "A", 3)],
      [{ en: "Heat in the zener", ar: "الحرارة في الزينر", id: "Panas di zener" }, eng(pz, "W", 3), pz > 0.4 ? "bad" : ""],
      [{ en: "Heat in Rs", ar: "الحرارة في Rs", id: "Panas di Rs" }, eng(prs, "W", 3), prs > 0.25 ? "warn" : ""],
      [{ en: "State", ar: "الحالة", id: "Keadaan" }, txt, cls]
    ]);
  }
  draw();

  /* ---------- your turn ---------- */
  Instr.task(document.getElementById("t1"), {
    id: "power-2-rs",
    title: { en: "Series resistor for a zener", ar: "المقاومة التسلسلية للزينر", id: "Resistor seri untuk zener" },
    html: { en: "<p>12 V in, a 5.1 V zener, a load of 20 mA. Keep at least 5 mA through the zener. Work out the largest Rs.</p>", ar: "<p>دخل 12 V، زينر 5.1 V، حِمل 20 mA. أبقِ 5 mA على الأقل عبر الزينر. احسب أكبر Rs.</p>", id: "<p>Masukan 12 V, zener 5,1 V, beban 20 mA. Jaga minimal 5 mA lewat zener. Hitung Rs terbesar.</p>" },
    example: "Is = … mA   Rs = … Ω",
    inputs: [{ id: "is", label: "Is", placeholder: "mA" }, { id: "rs", label: "Rs", placeholder: "Ω" }],
    checks: [{ label: "Is = IL + Iz", test: function (c) { return Q(c, "is", 0.025, "A"); } }, { label: "Rs = (Vin − Vz) ÷ Is", test: function (c) { return Q(c, "rs", 276, "Ω", 0.02); } }],
    hints: [{ en: "20 mA + 5 mA = 25 mA.", ar: "‏20 mA + 5 mA = 25 mA.", id: "20 mA + 5 mA = 25 mA." }, { en: "(12 − 5.1) ÷ 25 mA", ar: "‏(12 − 5.1) ÷ 25 mA", id: "(12 − 5,1) ÷ 25 mA" }]
  });

  Instr.task(document.getElementById("t2"), {
    id: "power-2-pz",
    title: { en: "The load is unplugged", ar: "الحِمل مفصول", id: "Beban dilepas" },
    html: { en: "<p>Rs = 270 Ω, Vin = 12 V, Vz = 5.1 V. The load is taken away. How much current goes through the zener, and how much heat does it make?</p>", ar: "<p>‏Rs = 270 Ω و Vin = 12 V و Vz = 5.1 V. أُزيل الحِمل. كم تيار يمر في الزينر وكم حرارة يصنع؟</p>", id: "<p>Rs = 270 Ω, Vin = 12 V, Vz = 5,1 V. Beban dilepas. Berapa arus lewat zener dan berapa panas yang dibuatnya?</p>" },
    example: "Iz = … mA   Pz = … W",
    inputs: [{ id: "iz", label: "Iz", placeholder: "mA" }, { id: "pz", label: "Pz", placeholder: "W" }],
    checks: [{ label: "Iz = (Vin − Vz) ÷ Rs", test: function (c) { return Q(c, "iz", 0.02556, "A", 0.02); } }, { label: "Pz = Vz × Iz", test: function (c) { return Q(c, "pz", 0.1303, "W", 0.03); } }],
    hints: [{ en: "6.9 V ÷ 270 Ω = 25.6 mA.", ar: "‏6.9 V ÷ 270 Ω = 25.6 mA.", id: "6,9 V ÷ 270 Ω = 25,6 mA." }, { en: "A 0.5 W zener is fine.", ar: "زينر 0.5 W يكفي.", id: "Zener 0,5 W cukup." }]
  });

  Instr.task(document.getElementById("t3"), {
    id: "power-2-7805",
    title: { en: "Heat in a 7805", ar: "حرارة في 7805", id: "Panas di 7805" },
    html: { en: "<p>A 7805 takes 12 V and gives 0.5 A at 5 V. Work out the heat in the chip, P = (Vin − Vout) × I.</p>", ar: "<p>الـ 7805 يأخذ 12 V ويعطي 0.5 A عند 5 V. احسب الحرارة في الشريحة، P = (Vin − Vout) × I.</p>", id: "<p>7805 menerima 12 V dan memberi 0,5 A pada 5 V. Hitung panas di chip, P = (Vin − Vout) × I.</p>" },
    example: "P = (12 − 5) × 0.5 = … W",
    inputs: [{ id: "p", label: "P", placeholder: "W" }],
    checks: [{ label: "P = (Vin − Vout) × I", test: function (c) { var r = Q(c, "p", 3.5, "W"); return r === true || (Q(c, "p", 2.5, "W") === true ? { en: "That is the power the load gets. The chip burns the other part: 7 V × 0.5 A.", ar: "هذه قدرة الحِمل. الشريحة تحرق الجزء الآخر: ‏7 V × 0.5 A.", id: "Itu daya beban. Chip membakar bagian lain: 7 V × 0,5 A." } : r); } }],
    hints: [{ en: "The chip drops 12 − 5 = 7 V at 0.5 A.", ar: "الشريحة تُسقط 12 − 5 = 7 V عند 0.5 A.", id: "Chip menurunkan 12 − 5 = 7 V pada 0,5 A." }]
  });

  /* ---------- level up ---------- */
  Instr.task(document.getElementById("l1"), {
    id: "power-2-l1",
    title: { en: "Why not a zener for 500 mA?", ar: "لماذا ليس زينر لـ 500 mA؟", id: "Kenapa bukan zener untuk 500 mA?" },
    html: { en: "<p>A friend wants a 5 V, 500 mA supply from 12 V with a zener and a resistor. What goes wrong?</p>", ar: "<p>صديق يريد مصدراً 5 V و 500 mA من 12 V بزينر ومقاومة. ما المشكلة؟</p>", id: "<p>Temanmu ingin catu 5 V, 500 mA dari 12 V dengan zener dan resistor. Apa masalahnya?</p>" },
    example: "…",
    inputs: [{ id: "a", label: { en: "Problem", ar: "المشكلة", id: "Masalah" }, options: [["a", { en: "The zener must carry the whole current when the load stops: a big hot zener and a big hot resistor", ar: "الزينر يجب أن يحمل كل التيار عندما يتوقف الحِمل: زينر كبير ساخن ومقاومة كبيرة ساخنة", id: "Zener harus menanggung seluruh arus saat beban berhenti: zener besar panas dan resistor besar panas" }], ["b", { en: "Nothing: a zener is perfect for any load", ar: "لا شيء: الزينر ممتاز لأي حِمل", id: "Tidak ada: zener sempurna untuk beban apa pun" }], ["c", { en: "A zener cannot make 5 V", ar: "الزينر لا يصنع 5 V", id: "Zener tidak bisa membuat 5 V" }]] }],
    checks: [{ label: { en: "The zener carries Is when the load is off", ar: "الزينر يحمل Is عندما يُفصل الحِمل", id: "Zener menanggung Is saat beban lepas" }, test: function (c) { return c.val("a") === "a"; } }],
    hints: [{ en: "At 500 mA: Rs ≈ 12 Ω with 3 W in it, and the zener may carry 0.5 A × 5.1 V = 2.5 W.", ar: "عند 500 mA: ‏Rs ≈ 12 Ω وفيها 3 W، وقد يحمل الزينر 0.5 A × 5.1 V = 2.5 W.", id: "Pada 500 mA: Rs ≈ 12 Ω dengan 3 W, dan zener bisa menanggung 0,5 A × 5,1 V = 2,5 W." }]
  });

  Instr.task(document.getElementById("l2"), {
    id: "power-2-l2",
    title: { en: "Smallest input for a 7805", ar: "أصغر دخل لـ 7805", id: "Masukan terkecil untuk 7805" },
    html: { en: "<p>The 7805 needs about 2 V of dropout. A battery pack falls from 9 V to 6 V while it empties. What is the smallest Vin that still gives 5 V? Does the 6 V pack still work?</p>", ar: "<p>الـ 7805 يحتاج نحو 2 V هبوطاً أدنى. حزمة بطاريات تنخفض من 9 V إلى 6 V وهي تفرغ. ما أصغر Vin يعطي 5 V؟ هل ما زالت الحزمة 6 V تعمل؟</p>", id: "<p>7805 butuh dropout sekitar 2 V. Baterai turun dari 9 V ke 6 V saat habis. Berapa Vin terkecil yang masih memberi 5 V? Apakah baterai 6 V masih bekerja?</p>" },
    example: "Vin(min) = … V   6 V: …",
    inputs: [{ id: "v", label: "Vin(min)", placeholder: "V" }, { id: "ok", label: "6 V", options: [["yes", { en: "still works", ar: "ما زالت تعمل", id: "masih bekerja" }], ["no", { en: "output falls under 5 V", ar: "الخرج ينخفض تحت 5 V", id: "keluaran turun di bawah 5 V" }]] }],
    checks: [{ label: "Vin ≥ Vout + dropout", test: function (c) { return Q(c, "v", 7, "V"); } }, { label: { en: "6 V is under the minimum", ar: "‏6 V أقل من الحد الأدنى", id: "6 V di bawah minimum" }, test: function (c) { return c.val("ok") === "no"; } }],
    hints: [{ en: "5 V + 2 V = 7 V. An LDO (0.3 V dropout) would work down to 5.3 V.", ar: "‏5 V + 2 V = 7 V. منظّم LDO (هبوط 0.3 V) يعمل حتى 5.3 V.", id: "5 V + 2 V = 7 V. LDO (dropout 0,3 V) bekerja sampai 5,3 V." }]
  });

  Instr.task(document.getElementById("l3"), {
    id: "power-2-l3",
    title: { en: "Heat and efficiency", ar: "الحرارة والكفاءة", id: "Panas dan efisiensi" },
    html: { en: "<p>A linear regulator turns 12 V into 3.3 V at 300 mA. Work out the heat in the chip and the efficiency (Vout ÷ Vin).</p>", ar: "<p>منظّم خطي يحوّل 12 V إلى 3.3 V عند 300 mA. احسب الحرارة في الشريحة والكفاءة (Vout ÷ Vin).</p>", id: "<p>Regulator linear mengubah 12 V menjadi 3,3 V pada 300 mA. Hitung panas di chip dan efisiensinya (Vout ÷ Vin).</p>" },
    example: "P = … W   η = … %",
    inputs: [{ id: "p", label: "P", placeholder: "W" }, { id: "e", label: "η", placeholder: "%" }],
    checks: [{ label: "P = (12 − 3.3) × 0.3", test: function (c) { return Q(c, "p", 2.61, "W"); } }, { label: "η = 3.3 ÷ 12", test: function (c) { return Q(c, "e", 27.5, "%", 0.03); } }],
    hints: [{ en: "8.7 V × 0.3 A = ? and 3.3 ÷ 12 = 0.275.", ar: "‏8.7 V × 0.3 A = ؟ و 3.3 ÷ 12 = 0.275.", id: "8,7 V × 0,3 A = ? dan 3,3 ÷ 12 = 0,275." }]
  });
})();

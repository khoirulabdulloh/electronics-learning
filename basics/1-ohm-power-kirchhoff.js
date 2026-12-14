/* Basic electronics, module 1 "Ohm's law, power and Kirchhoff": the try-it circuit and the checked tasks. */
(function () {
  "use strict";
  var T = window.I18N ? window.I18N.t : function (o) { return o.en; };
  var eng = Instr.eng, Q = Bench.checkQ;
  var RES = Bench.series(Bench.E12, 100, 10000);
  var RATING = [["0.125", "0.125 W (1/8 W)"], ["0.25", "0.25 W (1/4 W)"], ["0.5", "0.5 W (1/2 W)"], ["1", "1 W"], ["2", "2 W"]];

  /* ---------- try it ---------- */
  var box = document.getElementById("ohmTry");
  var pic = document.createElement("div");
  pic.innerHTML = '<svg class="bench-pic" viewBox="0 0 520 230" role="img" aria-label="Series circuit: supply V, resistor R1 at the top, resistor R2 on the right. The arrows show the current I." data-label-ar="دائرة توالٍ: مصدر V، المقاومة R1 في الأعلى، المقاومة R2 على اليمين. الأسهم تُظهر التيار I." data-label-id="Rangkaian seri: sumber V, resistor R1 di atas, resistor R2 di kanan. Panah menunjukkan arus I.">' +
    '<g stroke="#1B2A41" stroke-width="3" fill="none"><path d="M70 50 H430 V190 H70 Z"/></g>' +
    '<rect x="50" y="98" width="40" height="44" fill="#fff"/><path d="M50 106 H90" stroke="#2563C9" stroke-width="5"/><path d="M60 124 H80" stroke="#2563C9" stroke-width="9"/>' +
    '<text x="40" y="94" font-size="16" font-weight="800" fill="#C62F2F">+</text><text id="tV" x="104" y="126" font-size="17" font-weight="800" fill="#2563C9">V</text>' +
    '<rect id="r1" x="210" y="36" width="90" height="28" fill="#F0EAFA" stroke="#7A4BC2" stroke-width="3"/><text x="255" y="26" font-size="15" font-weight="800" fill="#7A4BC2" text-anchor="middle">R1</text>' +
    '<text id="tV1" x="255" y="92" font-size="15" font-weight="800" fill="#1B2A41" text-anchor="middle">V1</text>' +
    '<rect x="416" y="76" width="28" height="88" fill="#F0EAFA" stroke="#7A4BC2" stroke-width="3"/><text x="456" y="70" font-size="15" font-weight="800" fill="#7A4BC2">R2</text>' +
    '<text id="tV2" x="404" y="126" font-size="15" font-weight="800" fill="#1B2A41" text-anchor="end">V2</text>' +
    '<g id="arrows" fill="#D9621E"><path d="M150 50 l-12 -7 v14 z"/><path d="M360 50 l-12 -7 v14 z"/><path d="M250 190 l12 -7 v14 z"/></g>' +
    '<text id="tI" x="250" y="218" font-size="15" font-weight="800" fill="#D9621E" text-anchor="middle">I</text></svg>';
  box.appendChild(pic);
  var bench = document.createElement("div"); bench.className = "bench"; box.appendChild(bench);
  var out = Bench.readout(box);
  var sV = Bench.slider(bench, { label: "V", min: 0, max: 12, step: 0.5, value: 9, unit: "V", fmt: function (v) { return v.toFixed(1) + " V"; }, onInput: draw });
  var s1 = Bench.slider(bench, { label: "R1", list: RES, value: 470, unit: "Ω", onInput: draw });
  var s2 = Bench.slider(bench, { label: "R2", list: RES, value: 1000, unit: "Ω", onInput: draw });
  function draw() {
    var V = sV.get(), R1 = s1.get(), R2 = s2.get(), I = V / (R1 + R2), V1 = I * R1, V2 = I * R2, P1 = I * V1, P2 = I * V2;
    pic.querySelector("#tV").textContent = V.toFixed(1) + " V";
    pic.querySelector("#tV1").textContent = "V1 = " + eng(V1, "V", 3);
    pic.querySelector("#tV2").textContent = "V2 = " + eng(V2, "V", 3);
    pic.querySelector("#tI").textContent = "I = " + eng(I, "A", 3);
    var hot = P1 > 0.25 ? "#F2B8B8" : P1 > 0.125 ? "#FFE0B8" : "#F0EAFA";
    pic.querySelector("#r1").setAttribute("fill", hot);
    pic.querySelector("#arrows").setAttribute("opacity", Math.min(1, 0.2 + I * 40));
    out.set([
      ["I", eng(I, "A", 3)],
      ["V1 + V2", eng(V1, "V", 3) + " + " + eng(V2, "V", 3) + " = " + eng(V1 + V2, "V", 3)],
      [{ en: "P in R1", ar: "P في R1", id: "P di R1" }, eng(P1, "W", 3), P1 > 0.25 ? "bad" : P1 > 0.125 ? "warn" : "good"],
      [{ en: "P in R2", ar: "P في R2", id: "P di R2" }, eng(P2, "W", 3), P2 > 0.25 ? "bad" : P2 > 0.125 ? "warn" : "good"]
    ]);
  }
  draw();

  /* ---------- your turn ---------- */
  Instr.task(document.getElementById("t1"), {
    id: "basics-1-ohm",
    title: { en: "Current, power, rating", ar: "التيار والقدرة والقدرة المقنّنة", id: "Arus, daya, rating" },
    html: { en: "<p>A 470 Ω resistor is connected to a 9 V battery. Work out the current and the power. Then choose the power rating with a margin of ×2.</p>", ar: "<p>مقاومة 470 Ω موصولة ببطارية 9 V. احسب التيار والقدرة. ثم اختر القدرة المقنّنة بهامش ×2.</p>", id: "<p>Resistor 470 Ω disambung ke baterai 9 V. Hitung arus dan dayanya. Lalu pilih rating daya dengan margin ×2.</p>" },
    example: "I = 19.1 mA   P = 0.172 W   rating: …",
    inputs: [
      { id: "i", label: "I", placeholder: "mA" },
      { id: "p", label: "P", placeholder: "W" },
      { id: "r", label: { en: "Rating", ar: "القدرة المقنّنة", id: "Rating" }, options: RATING }
    ],
    checks: [
      { label: "I = V ÷ R", test: function (c) { return Q(c, "i", 9 / 470, "A"); } },
      { label: "P = V × I", test: function (c) { return Q(c, "p", 81 / 470, "W", 0.03); } },
      { label: { en: "Rating with margin ×2", ar: "القدرة المقنّنة بهامش ×2", id: "Rating dengan margin ×2" }, test: function (c) { var v = c.val("r"); return v === "0.5" || (v === "0.25" ? { en: "0.172 W × 2 = 0.34 W. That is more than 0.25 W.", ar: "‏0.172 W × 2 = 0.34 W. هذا أكثر من 0.25 W.", id: "0,172 W × 2 = 0,34 W. Itu lebih dari 0,25 W." } : false); } }
    ],
    hints: [{ en: "9 V ÷ 470 Ω = 0.0191 A = 19.1 mA.", ar: "‏9 V ÷ 470 Ω = 0.0191 A = 19.1 mA.", id: "9 V ÷ 470 Ω = 0,0191 A = 19,1 mA." }, { en: "P = 9 V × 0.0191 A. Double it, then take the next bigger rating.", ar: "P = 9 V × 0.0191 A. ضاعفها، ثم خذ القدرة التالية الأكبر.", id: "P = 9 V × 0,0191 A. Kalikan dua, lalu ambil rating berikutnya yang lebih besar." }]
  });

  Instr.task(document.getElementById("t2"), {
    id: "basics-1-kvl",
    title: { en: "Two resistors in series (KVL)", ar: "مقاومتان على التوالي (KVL)", id: "Dua resistor seri (KVL)" },
    html: { en: "<p>12 V supply. R1 = 1 kΩ and R2 = 2 kΩ in series. Find the current and the voltage on each resistor. Check: V1 + V2 must be 12 V.</p>", ar: "<p>مصدر 12 V. المقاومتان R1 = 1 kΩ و R2 = 2 kΩ على التوالي. أوجد التيار والجهد على كل مقاومة. تحقّق: V1 + V2 يجب أن يساوي 12 V.</p>", id: "<p>Sumber 12 V. R1 = 1 kΩ dan R2 = 2 kΩ seri. Cari arus dan tegangan di setiap resistor. Cek: V1 + V2 harus 12 V.</p>" },
    example: "I = 4 mA   V1 = …   V2 = …",
    inputs: [{ id: "i", label: "I", placeholder: "mA" }, { id: "v1", label: "V1", placeholder: "V" }, { id: "v2", label: "V2", placeholder: "V" }],
    checks: [
      { label: "I", test: function (c) { return Q(c, "i", 0.004, "A"); } },
      { label: "V1", test: function (c) { return Q(c, "v1", 4, "V"); } },
      { label: "V2", test: function (c) { return Q(c, "v2", 8, "V"); } }
    ],
    hints: [{ en: "Total R = 3 kΩ. I = 12 V ÷ 3 kΩ.", ar: "R الكلية = 3 kΩ. ‏I = 12 V ÷ 3 kΩ.", id: "R total = 3 kΩ. I = 12 V ÷ 3 kΩ." }, { en: "V1 = I × R1 = 4 mA × 1 kΩ.", ar: "V1 = I × R1 = 4 mA × 1 kΩ.", id: "V1 = I × R1 = 4 mA × 1 kΩ." }]
  });

  Instr.task(document.getElementById("t3"), {
    id: "basics-1-divider",
    title: { en: "A voltage divider for a sensor input", ar: "مقسّم جهد لمدخل حسّاس", id: "Pembagi tegangan untuk input sensor" },
    html: { en: "<p>Vin = 5 V. R1 = 10 kΩ (top), R2 = 4.7 kΩ (bottom, to GND). Nothing is connected to the middle point. What is Vout?</p>", ar: "<p>Vin = 5 V. ‏R1 = 10 kΩ (في الأعلى)، R2 = 4.7 kΩ (في الأسفل، إلى GND). لا شيء موصول بالنقطة الوسطى. كم Vout؟</p>", id: "<p>Vin = 5 V. R1 = 10 kΩ (atas), R2 = 4,7 kΩ (bawah, ke GND). Tidak ada yang tersambung ke titik tengah. Berapa Vout?</p>" },
    example: "Vout = 1.60 V",
    inputs: [{ id: "v", label: "Vout", placeholder: "V" }],
    checks: [{ label: "Vout = Vin × R2 ÷ (R1 + R2)", test: function (c) { return Q(c, "v", 5 * 4.7 / 14.7, "V"); } }],
    hints: [{ en: "5 V × 4.7 ÷ 14.7 = ?", ar: "‏5 V × 4.7 ÷ 14.7 = ؟", id: "5 V × 4,7 ÷ 14,7 = ?" }]
  });

  Instr.task(document.getElementById("t4"), {
    id: "basics-1-kcl",
    title: { en: "Current at a node (KCL)", ar: "التيار عند عقدة (KCL)", id: "Arus di sebuah node (KCL)" },
    html: { en: "<p>50 mA flows into a node. Three wires go out. Two of them carry 20 mA and 12 mA. How much flows in the third wire?</p>", ar: "<p>يدخل 50 mA إلى عقدة. تخرج منها ثلاثة أسلاك. اثنان منها يحملان 20 mA و 12 mA. كم يمر في السلك الثالث؟</p>", id: "<p>50 mA mengalir masuk ke sebuah node. Tiga kabel keluar. Dua di antaranya membawa 20 mA dan 12 mA. Berapa arus di kabel ketiga?</p>" } ,
    example: "I3 = … mA",
    inputs: [{ id: "i", label: "I3", placeholder: "mA" }],
    checks: [{ label: { en: "Current in = current out", ar: "التيار الداخل = التيار الخارج", id: "Arus masuk = arus keluar" }, test: function (c) { return Q(c, "i", 0.018, "A"); } }],
    hints: [{ en: "50 = 20 + 12 + I3.", ar: "‏50 = 20 + 12 + I3.", id: "50 = 20 + 12 + I3." }]
  });

  /* ---------- level up ---------- */
  Instr.task(document.getElementById("l1"), {
    id: "basics-1-l1",
    title: { en: "Double the push", ar: "ضاعف الدفع", id: "Dorongan dua kali" },
    html: { en: "<p>A 1.2 kΩ resistor is on a 6 V supply. Work out the current. Then: you change the supply to 12 V. What happens to the current?</p>", ar: "<p>مقاومة 1.2 kΩ على مصدر 6 V. احسب التيار. ثم: تغيّر المصدر إلى 12 V. ماذا يحدث للتيار؟</p>", id: "<p>Resistor 1,2 kΩ pada sumber 6 V. Hitung arusnya. Lalu: sumber diganti 12 V. Apa yang terjadi pada arus?</p>" },
    example: "I = 5 mA",
    inputs: [{ id: "i", label: "I (6 V)", placeholder: "mA" }, { id: "d", label: { en: "At 12 V the current …", ar: "عند 12 V التيار …", id: "Pada 12 V arusnya …" }, options: [["half", { en: "halves", ar: "ينخفض إلى النصف", id: "jadi setengah" }], ["same", { en: "stays the same", ar: "يبقى كما هو", id: "tetap sama" }], ["double", { en: "doubles", ar: "يتضاعف", id: "jadi dua kali" }]] }],
    checks: [
      { label: "I = V ÷ R", test: function (c) { return Q(c, "i", 0.005, "A"); } },
      { label: { en: "Twice the voltage", ar: "ضعف الجهد", id: "Tegangan dua kali" }, test: function (c) { return c.val("d") === "double"; } }
    ],
    hints: [{ en: "6 V ÷ 1.2 kΩ = 5 mA. Same R, twice the push: twice the flow.", ar: "‏6 V ÷ 1.2 kΩ = 5 mA. نفس R وضعف الدفع: ضعف التدفق.", id: "6 V ÷ 1,2 kΩ = 5 mA. R sama, dorongan dua kali: aliran dua kali." }]
  });

  Instr.task(document.getElementById("l2"), {
    id: "basics-1-l2",
    title: { en: "The divider with a load", ar: "المقسّم مع حِمل", id: "Pembagi dengan beban" },
    html: { en: "<p>Vin = 12 V, R1 = R2 = 10 kΩ. First without a load. Then a load of 10 kΩ is connected from Vout to GND. Work out Vout both times.</p>", ar: "<p>Vin = 12 V، و R1 = R2 = 10 kΩ. أولاً بدون حِمل. ثم يوصل حِمل 10 kΩ من Vout إلى GND. احسب Vout في الحالتين.</p>", id: "<p>Vin = 12 V, R1 = R2 = 10 kΩ. Pertama tanpa beban. Lalu beban 10 kΩ disambung dari Vout ke GND. Hitung Vout di kedua keadaan.</p>" },
    example: "without load: 6 V   with load: … V",
    inputs: [{ id: "a", label: { en: "Vout, no load", ar: "Vout بدون حِمل", id: "Vout tanpa beban" }, placeholder: "V" }, { id: "b", label: { en: "Vout, with load", ar: "Vout مع حِمل", id: "Vout dengan beban" }, placeholder: "V" }],
    checks: [
      { label: { en: "No load", ar: "بدون حِمل", id: "Tanpa beban" }, test: function (c) { return Q(c, "a", 6, "V"); } },
      { label: { en: "With load (R2 ∥ load)", ar: "مع حِمل (R2 ∥ الحِمل)", id: "Dengan beban (R2 ∥ beban)" }, test: function (c) { return Q(c, "b", 4, "V") === true || (Q(c, "b", 6, "V") === true ? { en: "The load is in parallel with R2. 10 kΩ ∥ 10 kΩ = 5 kΩ.", ar: "الحِمل على التوازي مع R2. ‏10 kΩ ∥ 10 kΩ = 5 kΩ.", id: "Beban paralel dengan R2. 10 kΩ ∥ 10 kΩ = 5 kΩ." } : Q(c, "b", 4, "V")); } }
    ],
    hints: [{ en: "New bottom resistor: 5 kΩ. Vout = 12 V × 5 ÷ (10 + 5).", ar: "المقاومة السفلية الجديدة: 5 kΩ. ‏Vout = 12 V × 5 ÷ (10 + 5).", id: "Resistor bawah yang baru: 5 kΩ. Vout = 12 V × 5 ÷ (10 + 5)." }]
  });

  Instr.task(document.getElementById("l3"), {
    id: "basics-1-l3",
    title: { en: "Mixed circuit and power budget", ar: "دائرة مختلطة وميزانية القدرة", id: "Rangkaian campuran dan anggaran daya" },
    html: { en: "<p>12 V supply. R1 = 100 Ω in series with a parallel pair: R2 = 220 Ω ∥ R3 = 330 Ω. Find the total resistance, the supply current, the power in R1, and the rating for R1 (margin ×2).</p>", ar: "<p>مصدر 12 V. المقاومة R1 = 100 Ω على التوالي مع زوج على التوازي: R2 = 220 Ω ∥ R3 = 330 Ω. أوجد المقاومة الكلية، وتيار المصدر، والقدرة في R1، والقدرة المقنّنة لـ R1 (هامش ×2).</p>", id: "<p>Sumber 12 V. R1 = 100 Ω seri dengan pasangan paralel: R2 = 220 Ω ∥ R3 = 330 Ω. Cari hambatan total, arus sumber, daya di R1, dan rating R1 (margin ×2).</p>" },
    example: "R = 232 Ω   I = …   P1 = …",
    inputs: [{ id: "r", label: { en: "Total R", ar: "R الكلية", id: "R total" }, placeholder: "Ω" }, { id: "i", label: "I", placeholder: "mA" }, { id: "p", label: "P1", placeholder: "W" }, { id: "w", label: { en: "R1 rating", ar: "قدرة R1 المقنّنة", id: "Rating R1" }, options: RATING }],
    checks: [
      { label: { en: "Total resistance", ar: "المقاومة الكلية", id: "Hambatan total" }, test: function (c) { return Q(c, "r", 232, "Ω", 0.01); } },
      { label: { en: "Supply current", ar: "تيار المصدر", id: "Arus sumber" }, test: function (c) { return Q(c, "i", 12 / 232, "A"); } },
      { label: { en: "Power in R1", ar: "القدرة في R1", id: "Daya di R1" }, test: function (c) { return Q(c, "p", Math.pow(12 / 232, 2) * 100, "W", 0.03); } },
      { label: { en: "Rating", ar: "القدرة المقنّنة", id: "Rating" }, test: function (c) { return c.val("w") === "1" || (c.val("w") === "0.5" ? { en: "0.27 W × 2 = 0.54 W. That is more than 0.5 W.", ar: "‏0.27 W × 2 = 0.54 W. هذا أكثر من 0.5 W.", id: "0,27 W × 2 = 0,54 W. Itu lebih dari 0,5 W." } : false); } }
    ],
    hints: [{ en: "220 × 330 ÷ 550 = 132 Ω. Then add R1.", ar: "‏220 × 330 ÷ 550 = 132 Ω. ثم أضف R1.", id: "220 × 330 ÷ 550 = 132 Ω. Lalu tambah R1." }, { en: "P1 = I² × R1.", ar: "P1 = I² × R1.", id: "P1 = I² × R1." }]
  });
})();

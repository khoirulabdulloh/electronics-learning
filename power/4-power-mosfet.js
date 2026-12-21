/* Power analog, module 4 "Power MOSFET and heat": heat try-it and checked tasks. */
(function () {
  "use strict";
  var T = window.I18N ? window.I18N.t : function (o) { return o.en; };
  var eng = Instr.eng, Q = Bench.checkQ;

  /* ---------- try it: MOSFET heat ---------- */
  var root = document.getElementById("mosTry");
  var pic = document.createElement("div");
  pic.innerHTML = '<svg class="bench-pic" viewBox="0 0 520 200" role="img" aria-label="A bar that shows the junction temperature against the 125 degree limit." data-label-ar="شريط يبيّن حرارة الوصلة مقابل حد 125 درجة." data-label-id="Batang yang menunjukkan suhu junction terhadap batas 125 derajat.">' +
    '<rect x="60" y="40" width="400" height="34" rx="6" fill="#fff" stroke="#1B2A41" stroke-width="2"/>' +
    '<rect id="mBar" x="60" y="40" width="0" height="34" rx="6" fill="#1E8C5A"/>' +
    '<path d="M360 30 V84" stroke="#C62F2F" stroke-width="3" stroke-dasharray="5 4"/><text x="360" y="22" font-size="13" font-weight="800" fill="#C62F2F" text-anchor="middle">125 °C</text>' +
    '<text x="60" y="100" font-size="12" fill="#4A5A72">25 °C</text><text x="460" y="100" font-size="12" fill="#4A5A72" text-anchor="end">150 °C</text>' +
    '<text id="mTj" x="260" y="150" font-size="26" font-weight="800" fill="#1B2A41" text-anchor="middle"></text>' +
    '<text id="mMsg" x="260" y="182" font-size="14" font-weight="800" text-anchor="middle" fill="#1B2A41"></text></svg>';
  root.appendChild(pic);
  var bench = document.createElement("div"); bench.className = "bench"; root.appendChild(bench);
  var out = Bench.readout(root);
  var sI = Bench.slider(bench, { label: { en: "Current", ar: "التيار", id: "Arus" }, min: 1, max: 30, step: 1, value: 15, unit: "A", onInput: draw });
  var sR = Bench.slider(bench, { label: "RDS(on)", list: [0.005, 0.01, 0.02, 0.04, 0.1], value: 0.02, unit: "Ω", onInput: draw });
  var sH = Bench.slider(bench, { label: { en: "Heatsink", ar: "المشتت", id: "Heatsink" }, list: [62, 20, 8, 4], value: 62, fmt: function (v) { return v === 62 ? T({ en: "none (62 °C/W)", ar: "بلا (62 °C/W)", id: "tanpa (62 °C/W)" }) : v + " °C/W"; }, onInput: draw });
  var sA = Bench.slider(bench, { label: { en: "Room", ar: "الغرفة", id: "Ruangan" }, min: 20, max: 60, step: 5, value: 40, fmt: function (v) { return v + " °C"; }, onInput: draw });

  function draw() {
    var i = sI.get(), r = sR.get(), th = sH.get(), ta = sA.get();
    var p = i * i * r, tj = ta + p * th, cls = tj > 125 ? "bad" : tj > 100 ? "warn" : "good";
    var w = Math.max(0, Math.min(1, (tj - 25) / 125)) * 400;
    var bar = pic.querySelector("#mBar");
    bar.setAttribute("width", w.toFixed(0));
    bar.setAttribute("fill", cls === "bad" ? "#C62F2F" : cls === "warn" ? "#E0A400" : "#1E8C5A");
    pic.querySelector("#mTj").textContent = "Tj = " + Math.round(tj) + " °C";
    var msg = tj > 150 ? { en: "Over the maximum: the part will die", ar: "فوق الحد الأقصى: ستتلف القطعة", id: "Di atas maksimum: komponen akan rusak" } : tj > 125 ? { en: "Too hot: add a heatsink or a smaller RDS(on)", ar: "ساخن جداً: أضف مشتتاً أو RDS(on) أصغر", id: "Terlalu panas: tambah heatsink atau RDS(on) lebih kecil" } : tj > 100 ? { en: "Hot but allowed. No safety margin", ar: "ساخن لكن مسموح. بلا هامش أمان", id: "Panas tapi boleh. Tanpa margin aman" } : { en: "Fine", ar: "جيد", id: "Aman" };
    pic.querySelector("#mMsg").textContent = T(msg);
    out.set([
      [{ en: "Heat P = I² × RDS(on)", ar: "الحرارة P = I² × RDS(on)", id: "Panas P = I² × RDS(on)" }, eng(p, "W", 3)],
      ["Tj", Math.round(tj) + " °C", cls],
      [{ en: "Biggest P allowed", ar: "أكبر P مسموح", id: "P terbesar yang boleh" }, eng(Math.max(0, (125 - ta) / th), "W", 3)],
      [{ en: "State", ar: "الحالة", id: "Keadaan" }, msg, cls]
    ]);
  }
  draw();

  /* ---------- your turn ---------- */
  Instr.task(document.getElementById("t1"), {
    id: "power-4-rth",
    title: { en: "Total thermal resistance", ar: "المقاومة الحرارية الكلية", id: "Hambatan termal total" },
    html: { en: "<p>Junction to case 1.5 °C/W, case to heatsink 0.5 °C/W (the thermal pad), heatsink to air 6 °C/W. Add them to get Rθ.</p>", ar: "<p>من الوصلة إلى العلبة 1.5 °C/W، ومن العلبة إلى المشتت 0.5 °C/W (الوسادة الحرارية)، ومن المشتت إلى الهواء 6 °C/W. اجمعها لتحصل على Rθ.</p>", id: "<p>Junction ke case 1,5 °C/W, case ke heatsink 0,5 °C/W (pad termal), heatsink ke udara 6 °C/W. Jumlahkan untuk mendapat Rθ.</p>" },
    example: "Rθ = 1.5 + 0.5 + 6 = … °C/W",
    inputs: [{ id: "r", label: "Rθ", placeholder: "°C/W" }],
    checks: [{ label: "Rθ = Rθjc + Rθcs + Rθsa", test: function (c) { var n = parseFloat(String(c.val("r")).replace(",", ".")); return Math.abs(n - 8) < 0.05; } }],
    hints: [{ en: "They are in a row, like resistors in series: just add.", ar: "هي على التوالي مثل المقاومات: اجمعها فقط.", id: "Mereka berderet, seperti resistor seri: tinggal dijumlahkan." }]
  });

  Instr.task(document.getElementById("t2"), {
    id: "power-4-tj",
    title: { en: "Junction temperature", ar: "حرارة الوصلة", id: "Suhu junction" },
    html: { en: "<p>The MOSFET has RDS(on) = 0.02 Ω and carries 15 A. Rθ = 8 °C/W, room 40 °C. Work out P and Tj.</p>", ar: "<p>للـ MOSFET ‏RDS(on) = 0.02 Ω ويحمل 15 A. ‏Rθ = 8 °C/W والغرفة 40 °C. احسب P و Tj.</p>", id: "<p>MOSFET punya RDS(on) = 0,02 Ω dan membawa 15 A. Rθ = 8 °C/W, ruangan 40 °C. Hitung P dan Tj.</p>" },
    example: "P = … W   Tj = … °C",
    inputs: [{ id: "p", label: "P", placeholder: "W" }, { id: "t", label: { en: "Tj, number in °C", ar: "Tj، رقم بالـ °C", id: "Tj, angka dalam °C" }, placeholder: "°C" }],
    checks: [{ label: "P = I² × RDS(on)", test: function (c) { return Q(c, "p", 4.5, "W"); } }, { label: "Tj = Tamb + P × Rθ", test: function (c) { var n = parseFloat(String(c.val("t")).replace(",", ".")); return Math.abs(n - 76) <= 1.5 || false; } }],
    hints: [{ en: "15 × 15 × 0.02 = 4.5 W. Then 40 + 4.5 × 8.", ar: "‏15 × 15 × 0.02 = 4.5 W. ثم 40 + 4.5 × 8.", id: "15 × 15 × 0,02 = 4,5 W. Lalu 40 + 4,5 × 8." }]
  });

  Instr.task(document.getElementById("t3"), {
    id: "power-4-gate",
    title: { en: "Gate current and switching time", ar: "تيار البوابة وزمن التشغيل", id: "Arus gate dan waktu switching" },
    html: { en: "<p>A 12 V gate driver and a gate resistor Rg = 10 Ω. The MOSFET has Qg = 30 nC. Work out the gate current Ig = Vdrive ÷ Rg and the switching time t ≈ Qg ÷ Ig.</p>", ar: "<p>مشغّل بوابة 12 V ومقاومة بوابة Rg = 10 Ω. للـ MOSFET ‏Qg = 30 nC. احسب تيار البوابة Ig = Vdrive ÷ Rg وزمن التشغيل t ≈ Qg ÷ Ig.</p>", id: "<p>Gate driver 12 V dan resistor gate Rg = 10 Ω. MOSFET punya Qg = 30 nC. Hitung arus gate Ig = Vdrive ÷ Rg dan waktu switching t ≈ Qg ÷ Ig.</p>" },
    example: "Ig = … A   t = … ns",
    inputs: [{ id: "ig", label: "Ig", placeholder: "A" }, { id: "t", label: "t", placeholder: "ns" }],
    checks: [{ label: "Ig = 12 ÷ 10", test: function (c) { return Q(c, "ig", 1.2, "A"); } }, { label: "t = Qg ÷ Ig", test: function (c) { var q = Instr.parseQ(String(c.val("t")).replace(",", ".")); return q && q.unit === "s" && Instr.near(q.v, 25e-9, 0.03) ? true : (q && q.unit === "s" ? false : { en: "Write the unit: ns.", ar: "اكتب الوحدة: ns.", id: "Tulis satuannya: ns." }); } }],
    hints: [{ en: "30 nC ÷ 1.2 A = 25 ns.", ar: "‏30 nC ÷ 1.2 A = 25 ns.", id: "30 nC ÷ 1,2 A = 25 ns." }]
  });

  /* ---------- level up ---------- */
  var MOS = [["a", { en: "A: RDS(on) 0.02 Ω at VGS = 10 V only", ar: "A: ‏RDS(on) 0.02 Ω عند VGS = 10 V فقط", id: "A: RDS(on) 0,02 Ω hanya pada VGS = 10 V" }], ["b", { en: "B: logic-level, 0.025 Ω at VGS = 4.5 V", ar: "B: ‏logic-level، ‏0.025 Ω عند VGS = 4.5 V", id: "B: logic-level, 0,025 Ω pada VGS = 4,5 V" }], ["c", { en: "C: logic-level, 0.5 Ω at VGS = 4.5 V", ar: "C: ‏logic-level، ‏0.5 Ω عند VGS = 4.5 V", id: "C: logic-level, 0,5 Ω pada VGS = 4,5 V" }]];
  Instr.task(document.getElementById("l1"), {
    id: "power-4-l1",
    title: { en: "Which MOSFET for a 5 V pin?", ar: "أي MOSFET لطرف 5 V؟", id: "MOSFET mana untuk pin 5 V?" },
    html: { en: "<p>A 5 V pin drives the gate. The load takes 10 A. Choose the part.</p>", ar: "<p>طرف 5 V يقود البوابة. الحِمل يأخذ 10 A. اختر القطعة.</p>", id: "<p>Pin 5 V menggerakkan gate. Beban mengambil 10 A. Pilih komponennya.</p>" },
    example: "…",
    inputs: [{ id: "m", label: "MOSFET", options: MOS }],
    checks: [{ label: { en: "Fully ON at 5 V and small RDS(on)", ar: "يعمل بالكامل عند 5 V و RDS(on) صغيرة", id: "ON penuh di 5 V dan RDS(on) kecil" }, test: function (c) { var v = c.val("m"); return v === "b" || (v === "a" ? { en: "A is only rated at 10 V.", ar: "‏A مقنّن عند 10 V فقط.", id: "A hanya dirating pada 10 V." } : v === "c" ? { en: "C is logic-level but 0.5 Ω × 100 = 50 W.", ar: "‏C من النوع المنطقي لكن 0.5 Ω × 100 = 50 W.", id: "C logic-level tetapi 0,5 Ω × 100 = 50 W." } : false); } }],
    hints: [{ en: "You need both: a 5 V gate rating and a small RDS(on).", ar: "تحتاج الاثنين: تقنين بوابة 5 V و RDS(on) صغيرة.", id: "Butuh keduanya: rating gate 5 V dan RDS(on) kecil." }]
  });

  Instr.task(document.getElementById("l2"), {
    id: "power-4-l2",
    title: { en: "How much heat can it take?", ar: "كم حرارة يتحمل؟", id: "Berapa panas yang sanggup?" },
    html: { en: "<p>Rθ = 8 °C/W, room 40 °C, keep Tj at or below 125 °C. What is the biggest P? Then the biggest current if RDS(on) = 0.02 Ω (I = √(P ÷ R)).</p>", ar: "<p>‏Rθ = 8 °C/W والغرفة 40 °C، أبقِ Tj عند 125 °C أو أقل. ما أكبر P؟ ثم أكبر تيار إذا RDS(on) = 0.02 Ω (I = √(P ÷ R)).</p>", id: "<p>Rθ = 8 °C/W, ruangan 40 °C, jaga Tj paling tinggi 125 °C. Berapa P terbesar? Lalu arus terbesar jika RDS(on) = 0,02 Ω (I = √(P ÷ R)).</p>" },
    example: "P = … W   I = … A",
    inputs: [{ id: "p", label: "P", placeholder: "W" }, { id: "i", label: "I", placeholder: "A" }],
    checks: [{ label: "P = (125 − 40) ÷ 8", test: function (c) { return Q(c, "p", 10.6, "W", 0.02); } }, { label: "I = √(P ÷ RDS(on))", test: function (c) { return Q(c, "i", 23, "A", 0.03); } }],
    hints: [{ en: "85 ÷ 8 = 10.6 W. Then 10.6 ÷ 0.02 = 531, and the square root is 23.", ar: "‏85 ÷ 8 = 10.6 W. ثم 10.6 ÷ 0.02 = 531 والجذر التربيعي 23.", id: "85 ÷ 8 = 10,6 W. Lalu 10,6 ÷ 0,02 = 531, akar kuadratnya 23." }]
  });

  Instr.task(document.getElementById("l3"), {
    id: "power-4-l3",
    title: { en: "A hot MOSFET", ar: "‏MOSFET ساخن", id: "MOSFET yang panas" },
    html: { en: "<p>When the chip is hot, RDS(on) is 1.5 times bigger: 0.02 Ω becomes 0.03 Ω. At 15 A, work out the new P. With Rθ = 8 °C/W and room 40 °C, is Tj still under 125 °C?</p>", ar: "<p>عندما تسخن الشريحة تصبح RDS(on) أكبر 1.5 مرة: ‏0.02 Ω تصبح 0.03 Ω. عند 15 A احسب P الجديدة. مع Rθ = 8 °C/W وغرفة 40 °C، هل ما زالت Tj تحت 125 °C؟</p>", id: "<p>Saat chip panas, RDS(on) menjadi 1,5 kali: 0,02 Ω menjadi 0,03 Ω. Pada 15 A hitung P yang baru. Dengan Rθ = 8 °C/W dan ruangan 40 °C, apakah Tj masih di bawah 125 °C?</p>" },
    example: "P = … W   Tj = … °C   OK?",
    inputs: [{ id: "p", label: "P", placeholder: "W" }, { id: "t", label: { en: "Tj, number in °C", ar: "Tj، رقم بالـ °C", id: "Tj, angka dalam °C" }, placeholder: "°C" }, { id: "ok", label: { en: "Under 125 °C?", ar: "تحت 125 °C؟", id: "Di bawah 125 °C?" }, options: [["yes", { en: "yes", ar: "نعم", id: "ya" }], ["no", { en: "no", ar: "لا", id: "tidak" }]] }],
    checks: [{ label: "P = 15² × 0.03", test: function (c) { return Q(c, "p", 6.75, "W"); } }, { label: "Tj = 40 + P × 8", test: function (c) { var n = parseFloat(String(c.val("t")).replace(",", ".")); return Math.abs(n - 94) <= 1.5 || false; } }, { label: { en: "94 °C is under 125 °C", ar: "‏94 °C أقل من 125 °C", id: "94 °C di bawah 125 °C" }, test: function (c) { return c.val("ok") === "yes"; } }],
    hints: [{ en: "225 × 0.03 = 6.75 W. 6.75 × 8 = 54. 40 + 54 = 94 °C.", ar: "‏225 × 0.03 = 6.75 W. ‏6.75 × 8 = 54. ‏40 + 54 = 94 °C.", id: "225 × 0,03 = 6,75 W. 6,75 × 8 = 54. 40 + 54 = 94 °C." }]
  });
})();

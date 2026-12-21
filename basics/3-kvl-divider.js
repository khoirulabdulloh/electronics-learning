/* Basic electronics, module 3 "KVL and the voltage divider": the try-it divider and the checked tasks. */
(function () {
  "use strict";
  var eng = Instr.eng, Q = Bench.checkQ;
  function X(en, ar, id) { return { en: en, ar: ar, id: id }; }
  var RES = Bench.series(Bench.E12, 100, 100000);

  /* ---------- try it ---------- */
  var box = document.getElementById("kvlTry");
  var pic = document.createElement("div");
  pic.innerHTML = '<svg class="bench-pic" viewBox="0 0 520 260" role="img" aria-label="A voltage divider: supply V, R1 on top, R2 to GND, the output Vout in the middle and an optional load." data-label-ar="مقسّم جهد: مصدر V و R1 في الأعلى و R2 إلى GND والخرج Vout في المنتصف وحِمل اختياري." data-label-id="Pembagi tegangan: sumber V, R1 di atas, R2 ke GND, keluaran Vout di tengah dan beban opsional.">' +
    '<g stroke="#1B2A41" stroke-width="3" fill="none"><path d="M120 30 H260 V60 M260 120 V150 M260 210 V240 H120 M120 30 V90"/><path d="M120 150 V240"/><path d="M260 135 H400"/></g>' +
    '<rect x="100" y="90" width="40" height="40" fill="#fff"/><path d="M100 98 H140" stroke="#2563C9" stroke-width="5"/><path d="M110 114 H130" stroke="#2563C9" stroke-width="9"/>' +
    '<rect x="244" y="60" width="32" height="60" fill="#F0EAFA" stroke="#7A4BC2" stroke-width="3"/><rect x="244" y="150" width="32" height="60" fill="#F0EAFA" stroke="#7A4BC2" stroke-width="3"/>' +
    '<circle cx="260" cy="135" r="6" fill="#1B2A41"/>' +
    '<g id="ld"><rect x="384" y="150" width="32" height="60" fill="#FFF4E5" stroke="#D9621E" stroke-width="3"/><path d="M400 135 V150 M400 210 V240 H260" stroke="#1B2A41" stroke-width="3" fill="none"/><text x="432" y="186" font-size="14" font-weight="800" fill="#D9621E" id="tL">R_load</text></g>' +
    '<text id="kt1" x="290" y="96" font-size="14" font-weight="800" fill="#7A4BC2">R1</text><text id="kt2" x="290" y="186" font-size="14" font-weight="800" fill="#7A4BC2">R2</text>' +
    '<text id="tVo" x="290" y="130" font-size="16" font-weight="800" fill="#D9621E">Vout</text><text id="tV" x="20" y="116" font-size="16" font-weight="800" fill="#2563C9">V</text></svg>';
  box.appendChild(pic);
  var bench = document.createElement("div"); bench.className = "bench"; box.appendChild(bench);
  var out = Bench.readout(box);
  var sV = Bench.slider(bench, { label: "V", min: 1, max: 12, step: 0.5, value: 10, unit: "V", fmt: function (v) { return v.toFixed(1) + " V"; }, onInput: draw });
  var s1 = Bench.slider(bench, { label: "R1", list: RES, value: 4700, unit: "Ω", onInput: draw });
  var s2 = Bench.slider(bench, { label: "R2", list: RES, value: 4700, unit: "Ω", onInput: draw });
  var tg = Bench.toggle(bench, { label: X("Load", "الحِمل", "Beban"), on: false, onText: "ON", offText: "OFF", onInput: draw });
  var sL = Bench.slider(bench, { label: "R_load", list: RES.concat([220000, 470000, 1000000]), value: 4700, unit: "Ω", onInput: draw });
  function draw() {
    var V = sV.get(), R1 = s1.get(), R2 = s2.get(), on = tg.get(), RL = sL.get();
    var R2e = on ? R2 * RL / (R2 + RL) : R2, I = V / (R1 + R2e), V1 = I * R1, Vo = I * R2e, ideal = V * R2 / (R1 + R2);
    pic.querySelector("#ld").style.display = on ? "" : "none";
    pic.querySelector("#tV").textContent = V.toFixed(1) + " V";
    pic.querySelector("#kt1").textContent = "R1 = " + eng(R1, "Ω", 3) + "  V1 = " + eng(V1, "V", 3);
    pic.querySelector("#kt2").textContent = "R2 = " + eng(R2, "Ω", 3);
    pic.querySelector("#tVo").textContent = "Vout = " + eng(Vo, "V", 3);
    pic.querySelector("#tL").textContent = "R_load = " + eng(RL, "Ω", 3);
    out.set([["V1 + Vout", eng(V1, "V", 3) + " + " + eng(Vo, "V", 3) + " = " + eng(V1 + Vo, "V", 3)], ["Vout", eng(Vo, "V", 3)], [X("Vout without load", "Vout بدون حِمل", "Vout tanpa beban"), eng(ideal, "V", 3)], [X("Loss from the load", "الفقد بسبب الحِمل", "Susut karena beban"), eng(ideal - Vo, "V", 3), ideal - Vo > 0.05 * ideal ? "bad" : "good"]]);
  }
  draw();

  /* ---------- your turn ---------- */
  Instr.task(document.getElementById("t1"), {
    id: "basics-3-kvl",
    title: X("Three resistors in a loop (KVL)", "ثلاث مقاومات في حلقة (KVL)", "Tiga resistor dalam loop (KVL)"),
    html: X("<p>12 V supply. R1 = 1 kΩ, R2 = 2 kΩ and R3 = 3 kΩ in series. Find the current and the voltage on R3. Check: V1 + V2 + V3 must be 12 V.</p>", "<p>مصدر 12 V. المقاومات R1 = 1 kΩ و R2 = 2 kΩ و R3 = 3 kΩ على التوالي. أوجد التيار والجهد على R3. تحقّق: V1 + V2 + V3 يجب أن يساوي 12 V.</p>", "<p>Sumber 12 V. R1 = 1 kΩ, R2 = 2 kΩ dan R3 = 3 kΩ seri. Cari arus dan tegangan di R3. Cek: V1 + V2 + V3 harus 12 V.</p>"),
    example: "I = 2 mA   V3 = …",
    inputs: [{ id: "i", label: "I", placeholder: "mA" }, { id: "v", label: "V3", placeholder: "V" }],
    checks: [{ label: "I", test: function (c) { return Q(c, "i", 0.002, "A"); } }, { label: "V3 = I × R3", test: function (c) { return Q(c, "v", 6, "V"); } }],
    hints: [X("Total R = 6 kΩ. I = 12 V ÷ 6 kΩ.", "‏R الكلية = 6 kΩ. ‏I = 12 V ÷ 6 kΩ.", "R total = 6 kΩ. I = 12 V ÷ 6 kΩ.")]
  });
  Instr.task(document.getElementById("t2"), {
    id: "basics-3-missing",
    title: X("The missing voltage", "الجهد المفقود", "Tegangan yang hilang"),
    html: X("<p>A 9 V battery feeds three parts in series. A meter shows 3.5 V across the first and 2.2 V across the second. How much is across the third?</p>", "<p>بطارية 9 V تغذي ثلاث قطع على التوالي. الجهاز يعرض 3.5 V على الأولى و 2.2 V على الثانية. كم على الثالثة؟</p>", "<p>Baterai 9 V memberi daya tiga komponen seri. Meter menunjukkan 3,5 V di yang pertama dan 2,2 V di yang kedua. Berapa di yang ketiga?</p>"),
    example: "V3 = … V",
    inputs: [{ id: "v", label: "V3", placeholder: "V" }],
    checks: [{ label: X("KVL: the drops add up to the supply", "KVL: الهبوط مجموعه يساوي المصدر", "KVL: tegangan jatuh berjumlah sama dengan sumber"), test: function (c) { return Q(c, "v", 3.3, "V"); } }],
    hints: [X("9 − 3.5 − 2.2 = ?", "‏9 − 3.5 − 2.2 = ؟", "9 − 3,5 − 2,2 = ?")]
  });
  Instr.task(document.getElementById("t3"), {
    id: "basics-3-divider",
    title: X("A voltage divider for a sensor input", "مقسّم جهد لمدخل حسّاس", "Pembagi tegangan untuk input sensor"),
    html: X("<p>Vin = 5 V. R1 = 10 kΩ (top), R2 = 4.7 kΩ (bottom, to GND). Nothing is connected to the middle point. What is Vout?</p>", "<p>Vin = 5 V. ‏R1 = 10 kΩ (في الأعلى)، R2 = 4.7 kΩ (في الأسفل، إلى GND). لا شيء موصول بالنقطة الوسطى. كم Vout؟</p>", "<p>Vin = 5 V. R1 = 10 kΩ (atas), R2 = 4,7 kΩ (bawah, ke GND). Tidak ada yang tersambung ke titik tengah. Berapa Vout?</p>"),
    example: "Vout = 1.60 V",
    inputs: [{ id: "v", label: "Vout", placeholder: "V" }],
    checks: [{ label: "Vout = Vin × R2 ÷ (R1 + R2)", test: function (c) { return Q(c, "v", 5 * 4.7 / 14.7, "V"); } }],
    hints: [X("5 V × 4.7 ÷ 14.7 = ?", "‏5 V × 4.7 ÷ 14.7 = ؟", "5 V × 4,7 ÷ 14,7 = ?")]
  });
  Instr.task(document.getElementById("t4"), {
    id: "basics-3-loaded",
    title: X("The divider with a load", "المقسّم مع حِمل", "Pembagi dengan beban"),
    html: X("<p>Vin = 12 V, R1 = R2 = 10 kΩ. First without a load. Then a load of 10 kΩ is connected from Vout to GND. Work out Vout both times.</p>", "<p>Vin = 12 V، و R1 = R2 = 10 kΩ. أولاً بدون حِمل. ثم يوصل حِمل 10 kΩ من Vout إلى GND. احسب Vout في الحالتين.</p>", "<p>Vin = 12 V, R1 = R2 = 10 kΩ. Pertama tanpa beban. Lalu beban 10 kΩ disambung dari Vout ke GND. Hitung Vout di kedua keadaan.</p>"),
    example: "no load: 6 V   with load: … V",
    inputs: [{ id: "a", label: X("Vout, no load", "Vout بدون حِمل", "Vout tanpa beban"), placeholder: "V" }, { id: "b", label: X("Vout, with load", "Vout مع حِمل", "Vout dengan beban"), placeholder: "V" }],
    checks: [{ label: X("No load", "بدون حِمل", "Tanpa beban"), test: function (c) { return Q(c, "a", 6, "V"); } },
      { label: X("With load (R2 ∥ load)", "مع حِمل (R2 ∥ الحِمل)", "Dengan beban (R2 ∥ beban)"), test: function (c) { var r = Q(c, "b", 4, "V"); return r === true ? true : (Q(c, "b", 6, "V") === true ? X("The load is in parallel with R2. 10 kΩ ∥ 10 kΩ = 5 kΩ.", "الحِمل على التوازي مع R2. ‏10 kΩ ∥ 10 kΩ = 5 kΩ.", "Beban paralel dengan R2. 10 kΩ ∥ 10 kΩ = 5 kΩ.") : r); } }],
    hints: [X("New bottom resistor: 5 kΩ. Vout = 12 V × 5 ÷ (10 + 5).", "المقاومة السفلية الجديدة: 5 kΩ. ‏Vout = 12 V × 5 ÷ (10 + 5).", "Resistor bawah yang baru: 5 kΩ. Vout = 12 V × 5 ÷ (10 + 5).")]
  });

  /* ---------- level up ---------- */
  Instr.task(document.getElementById("l1"), {
    id: "basics-3-l1",
    title: X("Which resistor drops more?", "أي مقاومة تهبط أكثر؟", "Resistor mana yang jatuh lebih besar?"),
    html: X("<p>R1 = 1 kΩ and R2 = 4.7 kΩ in series on 9 V. Which one has the bigger voltage? How much is it?</p>", "<p>R1 = 1 kΩ و R2 = 4.7 kΩ على التوالي على 9 V. أيهما جهدها أكبر؟ كم هو؟</p>", "<p>R1 = 1 kΩ dan R2 = 4,7 kΩ seri pada 9 V. Mana yang tegangannya lebih besar? Berapa nilainya?</p>"),
    example: "bigger: …   V = … V",
    inputs: [{ id: "w", label: X("Bigger voltage on", "الجهد الأكبر على", "Tegangan lebih besar di"), options: [["r1", "R1"], ["r2", "R2"]] }, { id: "v", label: "V", placeholder: "V" }],
    checks: [{ label: X("The bigger resistor", "المقاومة الأكبر", "Resistor yang lebih besar"), test: function (c) { return c.val("w") === "r2"; } }, { label: "V = 9 V × 4.7 ÷ 5.7", test: function (c) { return Q(c, "v", 9 * 4.7 / 5.7, "V"); } }],
    hints: [X("Same current. Bigger R means bigger V.", "نفس التيار. R أكبر تعني V أكبر.", "Arus sama. R lebih besar berarti V lebih besar.")]
  });
  Instr.task(document.getElementById("l2"), {
    id: "basics-3-l2",
    title: X("Pick R2 for 3.3 V", "اختر R2 لجهد 3.3 V", "Pilih R2 untuk 3,3 V"),
    html: X("<p>You want 3.3 V from 5 V. R1 = 10 kΩ. First work out the R2 you need. Then pick the nearest E12 value and give the real Vout.</p>", "<p>تريد 3.3 V من 5 V. ‏R1 = 10 kΩ. احسب أولاً R2 اللازمة. ثم اختر أقرب قيمة E12 وأعطِ Vout الحقيقي.</p>", "<p>Kamu ingin 3,3 V dari 5 V. R1 = 10 kΩ. Hitung dulu R2 yang diperlukan. Lalu pilih nilai E12 terdekat dan beri Vout yang sebenarnya.</p>"),
    example: "R2 = 19.4 kΩ   E12 = …   Vout = …",
    inputs: [{ id: "r", label: "R2", placeholder: "kΩ" }, { id: "e", label: "E12", placeholder: "kΩ" }, { id: "v", label: "Vout", placeholder: "V" }],
    checks: [{ label: "R2 = R1 × Vout ÷ (Vin − Vout)", test: function (c) { return Q(c, "r", 10000 * 3.3 / 1.7, "Ω", 0.02); } }, { label: X("Nearest E12", "أقرب E12", "E12 terdekat"), test: function (c) { return Q(c, "e", 18000, "Ω", 0.005); } }, { label: X("Real Vout", "Vout الحقيقي", "Vout sebenarnya"), test: function (c) { return Q(c, "v", 5 * 18 / 28, "V", 0.01); } }],
    hints: [X("Vin − Vout = 1.7 V across R1. I = 1.7 V ÷ 10 kΩ = 0.17 mA. R2 = 3.3 V ÷ 0.17 mA.", "‏Vin − Vout = 1.7 V على R1. ‏I = 1.7 V ÷ 10 kΩ = 0.17 mA. ‏R2 = 3.3 V ÷ 0.17 mA.", "Vin − Vout = 1,7 V di R1. I = 1,7 V ÷ 10 kΩ = 0,17 mA. R2 = 3,3 V ÷ 0,17 mA.")]
  });
  Instr.task(document.getElementById("l3"), {
    id: "basics-3-l3",
    title: X("An ADC input loads the divider", "مدخل ADC يحمّل المقسّم", "Input ADC membebani pembagi"),
    html: X("<p>A 5 V divider has R1 = R2 = 10 kΩ. An ADC input of 100 kΩ is connected to the middle. Find the real Vout and the error against 2.5 V.</p>", "<p>مقسّم 5 V فيه R1 = R2 = 10 kΩ. مدخل ADC بمقاومة 100 kΩ موصول بالمنتصف. أوجد Vout الحقيقي والخطأ عن 2.5 V.</p>", "<p>Pembagi 5 V dengan R1 = R2 = 10 kΩ. Input ADC 100 kΩ tersambung ke tengah. Cari Vout sebenarnya dan galatnya terhadap 2,5 V.</p>"),
    example: "Vout = … V   error = … mV",
    inputs: [{ id: "v", label: "Vout", placeholder: "V" }, { id: "e", label: X("Error", "الخطأ", "Galat"), placeholder: "mV" }],
    checks: [{ label: "R2 ∥ 100 kΩ = 9.09 kΩ", test: function (c) { return Q(c, "v", 5 * 9.0909 / 19.0909, "V", 0.01); } }, { label: X("Error", "الخطأ", "Galat"), test: function (c) { return Q(c, "e", 2.5 - 5 * 9.0909 / 19.0909, "V", 0.05); } }],
    hints: [X("10 k × 100 k ÷ 110 k = 9.09 kΩ. Then Vout = 5 × 9.09 ÷ 19.09.", "‏10 k × 100 k ÷ 110 k = 9.09 kΩ. ثم Vout = 5 × 9.09 ÷ 19.09.", "10 k × 100 k ÷ 110 k = 9,09 kΩ. Lalu Vout = 5 × 9,09 ÷ 19,09.")]
  });
})();

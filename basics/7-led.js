/* Basic electronics, module 7 "The LED": the try-it circuit and the checked tasks. */
(function () {
  "use strict";
  var eng = Instr.eng, Q = Bench.checkQ;
  function X(en, ar, id) { return { en: en, ar: ar, id: id }; }
  var RES = Bench.series(Bench.E12, 100, 100000);
  var COL = [["red", X("red", "أحمر", "merah"), 2.0, "#C62F2F"], ["yellow", X("yellow", "أصفر", "kuning"), 2.1, "#F2C744"], ["green", X("green", "أخضر", "hijau"), 2.2, "#2E9E4F"], ["blue", X("blue", "أزرق", "biru"), 3.0, "#2563C9"], ["white", X("white", "أبيض", "putih"), 3.1, "#9AA7B8"]];

  /* ---------- try it ---------- */
  var box = document.getElementById("ledTry");
  var pic = document.createElement("div");
  pic.innerHTML = '<svg class="bench-pic" viewBox="0 0 520 200" role="img" aria-label="A supply, a resistor and an LED in series. The LED glow shows the current." data-label-ar="مصدر ومقاومة و LED على التوالي. توهج الـ LED يبيّن التيار." data-label-id="Sumber, resistor dan LED seri. Cahaya LED menunjukkan arus.">' +
    '<path d="M40 100 H140 M260 100 H330 M410 100 H480 M40 100 V170 H480 V100" stroke="#1B2A41" stroke-width="3" fill="none"/>' +
    '<rect x="140" y="86" width="120" height="28" fill="#F0EAFA" stroke="#7A4BC2" stroke-width="3"/><text id="tR" x="200" y="76" font-size="15" font-weight="800" fill="#7A4BC2" text-anchor="middle">R</text>' +
    '<circle id="glow" cx="370" cy="100" r="46" fill="#C62F2F" opacity="0"/>' +
    '<path d="M345 74 V126 L385 100 Z" id="tri" fill="#fff" stroke="#1B2A41" stroke-width="3"/><path d="M385 74 V126" stroke="#1B2A41" stroke-width="3"/>' +
    '<g stroke="#D9621E" stroke-width="3" fill="none"><path d="M392 66 l16 -16 m-6 1 l6 -1 l-1 6"/><path d="M404 78 l16 -16 m-6 1 l6 -1 l-1 6"/></g>' +
    '<text id="tI" x="260" y="150" font-size="16" font-weight="800" fill="#D9621E" text-anchor="middle">I</text></svg>';
  box.appendChild(pic);
  var bench = document.createElement("div"); bench.className = "bench"; box.appendChild(bench);
  var row = document.createElement("div"); row.className = "bench-row"; row.style.gridTemplateColumns = "minmax(90px,160px) 1fr";
  row.innerHTML = '<label for="ledCol"></label><select id="ledCol"></select>';
  row.querySelector("label").textContent = Bench.L(X("LED colour", "لون الـ LED", "Warna LED"));
  bench.appendChild(row);
  var sel = row.querySelector("select");
  COL.forEach(function (c, i) { var o = document.createElement("option"); o.value = i; o.textContent = Bench.L(c[1]) + " (Vf " + c[2] + " V)"; sel.appendChild(o); });
  var out = Bench.readout(box);
  var sV = Bench.slider(bench, { label: "V", min: 3, max: 12, step: 0.5, value: 5, unit: "V", fmt: function (v) { return v.toFixed(1) + " V"; }, onInput: draw });
  var sR = Bench.slider(bench, { label: "R", list: RES, value: 100, unit: "Ω", onInput: draw });
  sel.addEventListener("change", draw);
  function draw() {
    var c = COL[+sel.value], V = sV.get(), R = sR.get(), I = Math.max(0, (V - c[2]) / R), P = I * I * R;
    var cls = I > 0.02 ? "bad" : I >= 0.002 ? "good" : "warn";
    pic.querySelector("#glow").setAttribute("fill", c[3]);
    pic.querySelector("#glow").setAttribute("opacity", I > 0.02 ? 0.55 : Math.min(0.5, I / 0.02 * 0.5));
    pic.querySelector("#tri").setAttribute("fill", I > 0 ? c[3] : "#fff");
    pic.querySelector("#tR").textContent = "R = " + eng(R, "Ω", 3);
    pic.querySelector("#tI").textContent = "I = " + eng(I, "A", 3);
    var msg = V <= c[2] ? X("The supply is below Vf: no light", "المصدر أقل من Vf: لا ضوء", "Sumber di bawah Vf: tidak menyala") : I > 0.02 ? X("Too much: the LED can die", "زيادة: قد يموت الـ LED", "Berlebih: LED bisa mati") : I >= 0.002 ? X("Good", "جيد", "Bagus") : X("Very dim", "خافت جداً", "Sangat redup");
    out.set([["I", eng(I, "A", 3), cls], [X("Status", "الحالة", "Status"), msg, cls], ["V(R) = V − Vf", eng(Math.max(0, V - c[2]), "V", 3)], [X("P in R", "P في R", "P di R"), eng(P, "W", 3)]]);
  }
  draw();

  /* ---------- your turn ---------- */
  Instr.task(document.getElementById("t1"), {
    id: "basics-7-resistor",
    title: X("Resistor for a red LED", "مقاومة لـ LED أحمر", "Resistor untuk LED merah"),
    html: X("<p>A red LED (Vf = 2 V) runs from a 5 V supply. You want 15 mA. Work out R, take the next E12 value up, and work out the real current with it.</p>", "<p>LED أحمر (Vf = 2 V) يعمل من مصدر 5 V. تريد 15 mA. احسب R، وخذ قيمة E12 التالية الأعلى، واحسب التيار الحقيقي بها.</p>", "<p>LED merah (Vf = 2 V) dari sumber 5 V. Kamu ingin 15 mA. Hitung R, ambil nilai E12 di atasnya, lalu hitung arus sebenarnya.</p>"),
    example: "R = 200 Ω   E12 = …   I = …",
    inputs: [{ id: "r", label: "R", placeholder: "Ω" }, { id: "e", label: X("E12 value", "قيمة E12", "Nilai E12"), options: [["180", "180 Ω"], ["220", "220 Ω"], ["270", "270 Ω"]] }, { id: "i", label: "I", placeholder: "mA" }],
    checks: [{ label: "R = (V − Vf) ÷ I", test: function (c) { return Q(c, "r", 200, "Ω"); } }, { label: X("Next E12 value up", "قيمة E12 التالية الأعلى", "Nilai E12 berikutnya ke atas"), test: function (c) { var v = c.val("e"); return v === "220" || (v === "180" ? X("180 Ω gives more than 15 mA. Go up.", "‏180 Ω تعطي أكثر من 15 mA. اصعد.", "180 Ω memberi lebih dari 15 mA. Naik.") : false); } }, { label: X("Current with 220 Ω", "التيار مع 220 Ω", "Arus dengan 220 Ω"), test: function (c) { return Q(c, "i", 3 / 220, "A"); } }],
    hints: [X("(5 − 2) V ÷ 15 mA = 0.2 kΩ.", "‏(5 − 2) V ÷ 15 mA = 0.2 kΩ.", "(5 − 2) V ÷ 15 mA = 0,2 kΩ."), X("I = 3 V ÷ 220 Ω.", "‏I = 3 V ÷ 220 Ω.", "I = 3 V ÷ 220 Ω.")]
  });
  Instr.task(document.getElementById("t2"), {
    id: "basics-7-series",
    title: X("Two LEDs in series", "LED اثنان على التوالي", "Dua LED seri"),
    html: X("<p>Two red LEDs (Vf = 2 V each) are in series on 9 V. You want 15 mA. Work out R and take the next E12 value up. Then the real current.</p>", "<p>LED أحمران (Vf = 2 V لكل منهما) على التوالي على 9 V. تريد 15 mA. احسب R وخذ قيمة E12 التالية الأعلى. ثم التيار الحقيقي.</p>", "<p>Dua LED merah (Vf = 2 V tiap LED) seri pada 9 V. Kamu ingin 15 mA. Hitung R dan ambil nilai E12 di atasnya. Lalu arus sebenarnya.</p>"),
    example: "R = 333 Ω   E12 = …   I = …",
    inputs: [{ id: "r", label: "R", placeholder: "Ω" }, { id: "e", label: "E12", placeholder: "Ω" }, { id: "i", label: "I", placeholder: "mA" }],
    checks: [{ label: "R = (V − 2 × Vf) ÷ I", test: function (c) { return Q(c, "r", 333, "Ω", 0.01); } }, { label: X("Next E12 value up", "قيمة E12 التالية الأعلى", "Nilai E12 berikutnya ke atas"), test: function (c) { var r = Q(c, "e", 390, "Ω", 0.005); if (r === true) return true; return Q(c, "e", 330, "Ω", 0.005) === true ? X("330 Ω gives a little more than 15 mA. The safe rule is to round up: 390 Ω.", "‏330 Ω تعطي أكثر قليلاً من 15 mA. القاعدة الآمنة هي التقريب للأعلى: 390 Ω.", "330 Ω memberi sedikit lebih dari 15 mA. Aturan aman: bulatkan ke atas, 390 Ω.") : r; } }, { label: X("Current with 390 Ω", "التيار مع 390 Ω", "Arus dengan 390 Ω"), test: function (c) { return Q(c, "i", 5 / 390, "A", 0.02); } }],
    hints: [X("9 − 2 − 2 = 5 V across R. 5 V ÷ 15 mA = 333 Ω.", "‏9 − 2 − 2 = 5 V على R. ‏5 V ÷ 15 mA = 333 Ω.", "9 − 2 − 2 = 5 V di R. 5 V ÷ 15 mA = 333 Ω."), X("E12 values: 330, 390.", "قيم E12: 330، 390.", "Nilai E12: 330, 390.")]
  });
  Instr.task(document.getElementById("t3"), {
    id: "basics-7-power",
    title: X("Heat in the resistor", "الحرارة في المقاومة", "Panas di resistor"),
    html: X("<p>The red LED circuit from task 1 uses 220 Ω and carries 13.6 mA. Work out the power in the resistor. Which leg of the LED goes to the + side?</p>", "<p>دائرة الـ LED الأحمر من المهمة 1 تستعمل 220 Ω وفيها 13.6 mA. احسب القدرة في المقاومة. أي ساق من الـ LED تذهب إلى جهة +؟</p>", "<p>Rangkaian LED merah dari tugas 1 memakai 220 Ω dan membawa 13,6 mA. Hitung daya di resistor. Kaki LED mana yang ke sisi +?</p>"),
    example: "P = 41 mW   leg: …",
    inputs: [{ id: "p", label: "P", placeholder: "mW" }, { id: "l", label: X("+ side", "جهة +", "Sisi +"), options: [["long", X("long leg (anode)", "الساق الطويلة (المصعد)", "kaki panjang (anoda)")], ["short", X("short leg (cathode)", "الساق القصيرة (المهبط)", "kaki pendek (katoda)")]] }],
    checks: [{ label: "P = I² × R", test: function (c) { return Q(c, "p", 0.0136 * 0.0136 * 220, "W", 0.03); } }, { label: X("Anode to +", "المصعد إلى +", "Anoda ke +"), test: function (c) { return c.val("l") === "long"; } }],
    hints: [X("0.0136 × 0.0136 × 220 = 0.0407 W.", "‏0.0136 × 0.0136 × 220 = 0.0407 W.", "0,0136 × 0,0136 × 220 = 0,0407 W.")]
  });

  /* ---------- level up ---------- */
  Instr.task(document.getElementById("l1"), {
    id: "basics-7-l1",
    title: X("A blue LED on a 9 V battery", "LED أزرق على بطارية 9 V", "LED biru pada baterai 9 V"),
    html: X("<p>A blue LED has Vf = 3 V. It runs from 9 V at about 10 mA. Work out R. Choose the E12 value. What is the real current?</p>", "<p>LED أزرق Vf = 3 V. يعمل من 9 V عند نحو 10 mA. احسب R. اختر قيمة E12. كم التيار الحقيقي؟</p>", "<p>LED biru Vf = 3 V. Berjalan dari 9 V pada sekitar 10 mA. Hitung R. Pilih nilai E12. Berapa arus sebenarnya?</p>"),
    example: "R = 600 Ω   E12 = …   I = …",
    inputs: [{ id: "r", label: "R", placeholder: "Ω" }, { id: "e", label: "E12", placeholder: "Ω" }, { id: "i", label: "I", placeholder: "mA" }],
    checks: [{ label: "R = (9 − 3) ÷ 10 mA", test: function (c) { return Q(c, "r", 600, "Ω"); } }, { label: X("E12 up", "E12 الأعلى", "E12 ke atas"), test: function (c) { return Q(c, "e", 680, "Ω", 0.005); } }, { label: "I", test: function (c) { return Q(c, "i", 6 / 680, "A", 0.02); } }],
    hints: [X("600 Ω is not in E12. The next up is 680 Ω.", "‏600 Ω ليست في E12. التالية الأعلى 680 Ω.", "600 Ω tidak ada di E12. Berikutnya ke atas 680 Ω.")]
  });
  Instr.task(document.getElementById("l2"), {
    id: "basics-7-l2",
    title: X("Three LEDs on 5 V", "ثلاثة LED على 5 V", "Tiga LED pada 5 V"),
    html: X("<p>Three red LEDs (Vf = 2 V) are in parallel, each with its own resistor of 220 Ω, on 5 V. Work out the total current from the supply and the total power taken from the supply.</p>", "<p>ثلاثة LED حمراء (Vf = 2 V) على التوازي، لكل واحد مقاومته 220 Ω، على 5 V. احسب التيار الكلي من المصدر والقدرة الكلية المسحوبة من المصدر.</p>", "<p>Tiga LED merah (Vf = 2 V) paralel, masing-masing dengan resistor 220 Ω sendiri, pada 5 V. Hitung arus total dari sumber dan daya total yang diambil dari sumber.</p>"),
    example: "I = … mA   P = … W",
    inputs: [{ id: "i", label: X("Total I", "التيار الكلي", "I total"), placeholder: "mA" }, { id: "p", label: X("Total P", "القدرة الكلية", "P total"), placeholder: "W" }],
    checks: [{ label: "I = 3 × 13.6 mA", test: function (c) { return Q(c, "i", 3 * 3 / 220, "A", 0.02); } }, { label: "P = V × I", test: function (c) { return Q(c, "p", 5 * 3 * 3 / 220, "W", 0.03); } }],
    hints: [X("Each branch: 3 V ÷ 220 Ω = 13.6 mA. KCL: add the three.", "كل فرع: 3 V ÷ 220 Ω = 13.6 mA. KCL: اجمع الثلاثة.", "Tiap cabang: 3 V ÷ 220 Ω = 13,6 mA. KCL: jumlahkan ketiganya.")]
  });
  Instr.task(document.getElementById("l3"), {
    id: "basics-7-l3",
    title: X("A battery that runs down", "بطارية تنفد", "Baterai yang menurun"),
    html: X("<p>A Li-ion cell gives 4.2 V when full and 3.0 V when nearly empty. A red LED (Vf = 2 V) must have 10 mA when the cell is full. Find R (use the exact value). Then find the LED current when the cell is at 3.0 V.</p>", "<p>خلية ليثيوم أيون تعطي 4.2 V وهي ممتلئة و 3.0 V وهي شبه فارغة. LED أحمر (Vf = 2 V) يجب أن يأخذ 10 mA عندما تكون الخلية ممتلئة. أوجد R (القيمة الدقيقة). ثم أوجد تيار الـ LED عندما تكون الخلية عند 3.0 V.</p>", "<p>Sel Li-ion memberi 4,2 V saat penuh dan 3,0 V saat hampir habis. LED merah (Vf = 2 V) harus 10 mA saat sel penuh. Cari R (nilai tepat). Lalu cari arus LED saat sel 3,0 V.</p>"),
    example: "R = 220 Ω   I(3.0 V) = … mA",
    inputs: [{ id: "r", label: "R", placeholder: "Ω" }, { id: "i", label: "I (3.0 V)", placeholder: "mA" }],
    checks: [{ label: "R = (4.2 − 2) ÷ 10 mA", test: function (c) { return Q(c, "r", 220, "Ω"); } }, { label: X("A lower supply gives much less current", "مصدر أقل يعطي تياراً أقل بكثير", "Sumber lebih rendah memberi arus jauh lebih kecil"), test: function (c) { return Q(c, "i", 1 / 220, "A", 0.02); } }],
    hints: [X("(3.0 − 2.0) V ÷ 220 Ω = 4.5 mA. The LED loses more than half its current.", "‏(3.0 − 2.0) V ÷ 220 Ω = 4.5 mA. يفقد الـ LED أكثر من نصف تياره.", "(3,0 − 2,0) V ÷ 220 Ω = 4,5 mA. LED kehilangan lebih dari setengah arusnya.")]
  });
})();

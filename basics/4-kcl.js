/* Basic electronics, module 4 "KCL": the try-it node and the checked tasks. */
(function () {
  "use strict";
  var eng = Instr.eng, Q = Bench.checkQ;
  function X(en, ar, id) { return { en: en, ar: ar, id: id }; }
  var RES = Bench.series(Bench.E12, 100, 100000);

  /* ---------- try it ---------- */
  var box = document.getElementById("kclTry");
  var pic = document.createElement("div");
  pic.innerHTML = '<svg class="bench-pic" viewBox="0 0 620 250" role="img" aria-label="A supply feeding three parallel resistors. The total current I1 splits into I2, I3 and I4 at the nodes." data-label-ar="مصدر يغذي ثلاث مقاومات على التوازي. التيار الكلي I1 ينقسم إلى I2 و I3 و I4 عند العقدتين." data-label-id="Sumber memberi daya tiga resistor paralel. Arus total I1 terbagi menjadi I2, I3 dan I4 di node.">' +
    '<g stroke="#1B2A41" stroke-width="3" fill="none"><path d="M70 30 H500 M70 220 H500 M70 30 V90 M70 150 V220 M200 30 V70 M200 190 V220 M350 30 V70 M350 190 V220 M500 30 V70 M500 190 V220"/></g>' +
    '<rect x="50" y="90" width="40" height="40" fill="#fff"/><path d="M50 98 H90" stroke="#2563C9" stroke-width="5"/><path d="M60 114 H80" stroke="#2563C9" stroke-width="9"/>' +
    '<g fill="#F0EAFA" stroke="#7A4BC2" stroke-width="3"><rect x="184" y="70" width="32" height="120"/><rect x="334" y="70" width="32" height="120"/><rect x="484" y="70" width="32" height="120"/></g>' +
    '<circle cx="200" cy="30" r="6" fill="#1B2A41"/><circle cx="350" cy="30" r="6" fill="#1B2A41"/>' +
    '<g fill="#D9621E"><path d="M130 30 l-12 -7 v14 z"/><path d="M193 44 h14 l-7 12 z"/><path d="M343 44 h14 l-7 12 z"/><path d="M493 44 h14 l-7 12 z"/></g>' +
    '<g font-size="14" font-weight="800" fill="#D9621E"><text id="k1" x="90" y="22">I1</text><text id="k2" x="214" y="56">I2</text><text id="k3" x="364" y="56">I3</text><text id="k4" x="514" y="56">I4</text></g>' +
    '<g font-size="14" font-weight="800" fill="#7A4BC2"><text id="r2" x="200" y="244" text-anchor="middle"></text><text id="r3" x="350" y="244" text-anchor="middle"></text><text id="r4" x="500" y="244" text-anchor="middle"></text></g></svg>';
  box.appendChild(pic);
  var bench = document.createElement("div"); bench.className = "bench"; box.appendChild(bench);
  var out = Bench.readout(box);
  var sV = Bench.slider(bench, { label: "V", min: 1, max: 12, step: 0.5, value: 12, unit: "V", fmt: function (v) { return v.toFixed(1) + " V"; }, onInput: draw });
  var sa = Bench.slider(bench, { label: "R2", list: RES, value: 1000, unit: "Ω", onInput: draw });
  var sb = Bench.slider(bench, { label: "R3", list: RES, value: 2200, unit: "Ω", onInput: draw });
  var sc = Bench.slider(bench, { label: "R4", list: RES, value: 4700, unit: "Ω", onInput: draw });
  function draw() {
    var V = sV.get(), a = V / sa.get(), b = V / sb.get(), c = V / sc.get(), t = a + b + c;
    pic.querySelector("#k1").textContent = "I1 = " + eng(t, "A", 3);
    pic.querySelector("#k2").textContent = "I2 = " + eng(a, "A", 3);
    pic.querySelector("#k3").textContent = "I3 = " + eng(b, "A", 3);
    pic.querySelector("#k4").textContent = "I4 = " + eng(c, "A", 3);
    pic.querySelector("#r2").textContent = "R2";
    pic.querySelector("#r3").textContent = "R3";
    pic.querySelector("#r4").textContent = "R4";
    out.set([["I1", eng(t, "A", 3)], ["I2 + I3 + I4", eng(a, "A", 3) + " + " + eng(b, "A", 3) + " + " + eng(c, "A", 3)], [X("Biggest branch", "أكبر فرع", "Cabang terbesar"), "R" + (a >= b && a >= c ? 2 : b >= c ? 3 : 4)]]);
  }
  draw();

  /* ---------- your turn ---------- */
  Instr.task(document.getElementById("t1"), {
    id: "basics-4-node",
    title: X("Current at a node (KCL)", "التيار عند عقدة (KCL)", "Arus di sebuah node (KCL)"),
    html: X("<p>50 mA flows into a node. Three wires go out. Two of them carry 20 mA and 12 mA. How much flows in the third wire?</p>", "<p>يدخل 50 mA إلى عقدة. تخرج منها ثلاثة أسلاك. اثنان منها يحملان 20 mA و 12 mA. كم يمر في السلك الثالث؟</p>", "<p>50 mA mengalir masuk ke sebuah node. Tiga kabel keluar. Dua di antaranya membawa 20 mA dan 12 mA. Berapa arus di kabel ketiga?</p>"),
    example: "I3 = … mA",
    inputs: [{ id: "i", label: "I3", placeholder: "mA" }],
    checks: [{ label: X("Current in = current out", "التيار الداخل = التيار الخارج", "Arus masuk = arus keluar"), test: function (c) { return Q(c, "i", 0.018, "A"); } }],
    hints: [X("50 = 20 + 12 + I3.", "‏50 = 20 + 12 + I3.", "50 = 20 + 12 + I3.")]
  });
  Instr.task(document.getElementById("t2"), {
    id: "basics-4-branches",
    title: X("Three branches on 12 V", "ثلاثة فروع على 12 V", "Tiga cabang pada 12 V"),
    html: X("<p>12 V is connected to 1 kΩ, 2 kΩ and 3 kΩ in parallel. Find the current in each branch and the total current of the supply.</p>", "<p>12 V موصولة بمقاومات 1 kΩ و 2 kΩ و 3 kΩ على التوازي. أوجد التيار في كل فرع والتيار الكلي للمصدر.</p>", "<p>12 V disambung ke 1 kΩ, 2 kΩ dan 3 kΩ paralel. Cari arus di tiap cabang dan arus total sumber.</p>"),
    example: "12 mA   …   …   total …",
    inputs: [{ id: "a", label: "I(1 kΩ)", placeholder: "mA" }, { id: "b", label: "I(2 kΩ)", placeholder: "mA" }, { id: "c", label: "I(3 kΩ)", placeholder: "mA" }, { id: "t", label: X("Total", "الكلي", "Total"), placeholder: "mA" }],
    checks: [{ label: "1 kΩ", test: function (c) { return Q(c, "a", 0.012, "A"); } }, { label: "2 kΩ", test: function (c) { return Q(c, "b", 0.006, "A"); } }, { label: "3 kΩ", test: function (c) { return Q(c, "c", 0.004, "A"); } }, { label: X("Total = sum of the branches", "الكلي = مجموع الفروع", "Total = jumlah cabang"), test: function (c) { return Q(c, "t", 0.022, "A"); } }],
    hints: [X("Each branch has the full 12 V: I = 12 V ÷ R.", "كل فرع عليه الـ 12 V كاملة: I = 12 V ÷ R.", "Setiap cabang mendapat 12 V penuh: I = 12 V ÷ R.")]
  });
  Instr.task(document.getElementById("t3"), {
    id: "basics-4-divider",
    title: X("A current divider", "مقسّم تيار", "Pembagi arus"),
    html: X("<p>30 mA arrives at two parallel resistors, 1 kΩ and 2 kΩ. How much current goes through the 1 kΩ resistor, and how much through the 2 kΩ?</p>", "<p>يصل 30 mA إلى مقاومتين على التوازي 1 kΩ و 2 kΩ. كم يمر في مقاومة الـ 1 kΩ وكم في الـ 2 kΩ؟</p>", "<p>30 mA tiba di dua resistor paralel, 1 kΩ dan 2 kΩ. Berapa arus melalui 1 kΩ, dan berapa melalui 2 kΩ?</p>"),
    example: "I(1 kΩ) = 20 mA   I(2 kΩ) = …",
    inputs: [{ id: "a", label: "I(1 kΩ)", placeholder: "mA" }, { id: "b", label: "I(2 kΩ)", placeholder: "mA" }],
    checks: [{ label: "I(1 kΩ)", test: function (c) { return Q(c, "a", 0.02, "A"); } }, { label: "I(2 kΩ)", test: function (c) { return Q(c, "b", 0.01, "A"); } }],
    hints: [X("The smaller resistor takes the bigger current. I1 = 30 × 2 ÷ 3.", "المقاومة الأصغر تأخذ التيار الأكبر. ‏I1 = 30 × 2 ÷ 3.", "Resistor yang lebih kecil mengambil arus lebih besar. I1 = 30 × 2 ÷ 3.")]
  });

  /* ---------- level up ---------- */
  Instr.task(document.getElementById("l1"), {
    id: "basics-4-l1",
    title: X("A node with three wires", "عقدة بثلاثة أسلاك", "Node dengan tiga kabel"),
    html: X("<p>At a node, 10 mA comes in on wire A and 5 mA comes in on wire B. Wire C is the only other wire. Which way does the current go in C, and how much?</p>", "<p>عند عقدة، يدخل 10 mA من السلك A و 5 mA من السلك B. السلك C هو الوحيد الآخر. في أي اتجاه يمر التيار في C وكم هو؟</p>", "<p>Di sebuah node, 10 mA masuk lewat kabel A dan 5 mA masuk lewat kabel B. Kabel C satu-satunya kabel lain. Ke arah mana arus di C, dan berapa besarnya?</p>"),
    example: "C: out of the node, … mA",
    inputs: [{ id: "d", label: X("In C the current goes", "في C التيار", "Di C arus"), options: [["out", X("out of the node", "خارج العقدة", "keluar dari node")], ["in", X("into the node", "داخل العقدة", "masuk ke node")]] }, { id: "i", label: "I(C)", placeholder: "mA" }],
    checks: [{ label: X("Direction", "الاتجاه", "Arah"), test: function (c) { return c.val("d") === "out"; } }, { label: "I(C)", test: function (c) { return Q(c, "i", 0.015, "A"); } }],
    hints: [X("In: 10 + 5. Out must be the same.", "الداخل: 10 + 5. الخارج يجب أن يساويه.", "Masuk: 10 + 5. Keluar harus sama.")]
  });
  Instr.task(document.getElementById("l2"), {
    id: "basics-4-l2",
    title: X("Total current of a supply", "التيار الكلي لمصدر", "Arus total sebuah sumber"),
    html: X("<p>A 5 V supply feeds 100 Ω, 220 Ω and 330 Ω in parallel. Work out the total current. Can a supply that gives at most 80 mA run all three?</p>", "<p>مصدر 5 V يغذي 100 Ω و 220 Ω و 330 Ω على التوازي. احسب التيار الكلي. هل يستطيع مصدر أقصى تيار له 80 mA تشغيل الثلاثة؟</p>", "<p>Sumber 5 V memberi daya 100 Ω, 220 Ω dan 330 Ω paralel. Hitung arus totalnya. Bisakah sumber yang maksimal 80 mA menjalankan ketiganya?</p>"),
    example: "I = … mA   80 mA: …",
    inputs: [{ id: "i", label: X("Total I", "التيار الكلي", "I total"), placeholder: "mA" }, { id: "o", label: X("An 80 mA supply", "مصدر 80 mA", "Sumber 80 mA"), options: [["yes", X("is enough", "يكفي", "cukup")], ["no", X("is too small", "صغير جداً", "terlalu kecil")]] }],
    checks: [{ label: "I", test: function (c) { return Q(c, "i", 5 / 100 + 5 / 220 + 5 / 330, "A", 0.02); } }, { label: X("Enough or not", "يكفي أم لا", "Cukup atau tidak"), test: function (c) { return c.val("o") === "no"; } }],
    hints: [X("50 + 22.7 + 15.2 mA.", "‏50 + 22.7 + 15.2 mA.", "50 + 22,7 + 15,2 mA.")]
  });
  Instr.task(document.getElementById("l3"), {
    id: "basics-4-l3",
    title: X("The node voltage", "جهد العقدة", "Tegangan node"),
    html: X("<p>A node N has three resistors: 1 kΩ to a 10 V source, 2 kΩ to a 5 V source, and 2 kΩ to GND. Use KCL at N (currents in = currents out) to find the voltage at N.</p>", "<p>عقدة N فيها ثلاث مقاومات: 1 kΩ إلى مصدر 10 V، و 2 kΩ إلى مصدر 5 V، و 2 kΩ إلى GND. استعمل KCL عند N (التيارات الداخلة = الخارجة) لإيجاد الجهد عند N.</p>", "<p>Node N punya tiga resistor: 1 kΩ ke sumber 10 V, 2 kΩ ke sumber 5 V, dan 2 kΩ ke GND. Pakai KCL di N (arus masuk = arus keluar) untuk mencari tegangan di N.</p>"),
    example: "V(N) = … V",
    inputs: [{ id: "v", label: "V(N)", placeholder: "V" }],
    checks: [{ label: "(10 − V) ÷ 1 k + (5 − V) ÷ 2 k = V ÷ 2 k", test: function (c) { return Q(c, "v", 6.25, "V", 0.01); } }],
    hints: [X("Multiply by 2 kΩ: 2 × (10 − V) + (5 − V) = V.", "اضرب في 2 kΩ: 2 × (10 − V) + (5 − V) = V.", "Kalikan 2 kΩ: 2 × (10 − V) + (5 − V) = V."), X("25 = 4 V.", "‏25 = 4 V.", "25 = 4 V.")]
  });
})();

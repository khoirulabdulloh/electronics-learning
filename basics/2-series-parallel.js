/* Basic electronics, module 2 "Resistors in series and parallel": the try-it circuit and the checked tasks. */
(function () {
  "use strict";
  var eng = Instr.eng, Q = Bench.checkQ;
  function X(en, ar, id) { return { en: en, ar: ar, id: id }; }
  var RES = Bench.series(Bench.E12, 100, 100000);

  /* ---------- try it ---------- */
  var box = document.getElementById("spTry");
  var pic = document.createElement("div");
  pic.innerHTML = '<svg class="bench-pic" viewBox="0 0 520 220" role="img" aria-label="Two resistors R1 and R2, drawn in series or in parallel, with the total resistance." data-label-ar="مقاومتان R1 و R2 على التوالي أو التوازي مع المقاومة الكلية." data-label-id="Dua resistor R1 dan R2, seri atau paralel, dengan hambatan total.">' +
    '<g id="ser" stroke="#1B2A41" stroke-width="3"><path d="M40 110 H130 M230 110 H290 M390 110 H480"/><rect x="130" y="94" width="100" height="32" fill="#F0EAFA" stroke="#7A4BC2"/><rect x="290" y="94" width="100" height="32" fill="#F0EAFA" stroke="#7A4BC2"/>' +
    '<text id="s1" x="180" y="84" font-size="15" font-weight="800" fill="#7A4BC2" stroke="none" text-anchor="middle">R1</text><text id="s2" x="340" y="84" font-size="15" font-weight="800" fill="#7A4BC2" stroke="none" text-anchor="middle">R2</text></g>' +
    '<g id="par" stroke="#1B2A41" stroke-width="3"><path d="M40 110 H150 M370 110 H480 M150 60 V160 M370 60 V160"/><rect x="150" y="44" width="220" height="32" fill="#F0EAFA" stroke="#7A4BC2"/><rect x="150" y="144" width="220" height="32" fill="#F0EAFA" stroke="#7A4BC2"/>' +
    '<text id="p1" x="260" y="36" font-size="15" font-weight="800" fill="#7A4BC2" stroke="none" text-anchor="middle">R1</text><text id="p2" x="260" y="196" font-size="15" font-weight="800" fill="#7A4BC2" stroke="none" text-anchor="middle">R2</text></g>' +
    '<text id="tot" x="260" y="214" font-size="16" font-weight="800" fill="#D9621E" text-anchor="middle"></text></svg>';
  box.appendChild(pic);
  var bench = document.createElement("div"); bench.className = "bench"; box.appendChild(bench);
  var out = Bench.readout(box);
  var tg = Bench.toggle(bench, { label: X("Connection", "التوصيل", "Sambungan"), on: false, onText: X("parallel", "توازٍ", "paralel"), offText: X("series", "توالٍ", "seri"), onInput: draw });
  var s1 = Bench.slider(bench, { label: "R1", list: RES, value: 1000, unit: "Ω", onInput: draw });
  var s2 = Bench.slider(bench, { label: "R2", list: RES, value: 2200, unit: "Ω", onInput: draw });
  function draw() {
    var a = s1.get(), b = s2.get(), par = tg.get(), R = par ? a * b / (a + b) : a + b, small = Math.min(a, b);
    pic.querySelector("#ser").style.display = par ? "none" : "";
    pic.querySelector("#par").style.display = par ? "" : "none";
    ["s1", "p1"].forEach(function (i) { pic.querySelector("#" + i).textContent = "R1 = " + eng(a, "Ω", 3); });
    ["s2", "p2"].forEach(function (i) { pic.querySelector("#" + i).textContent = "R2 = " + eng(b, "Ω", 3); });
    pic.querySelector("#tot").textContent = "R = " + eng(R, "Ω", 3);
    out.set([[X("Total R", "R الكلية", "R total"), eng(R, "Ω", 3)], [X("Smallest", "الأصغر", "Terkecil"), eng(small, "Ω", 3)], [X("Total vs smallest", "الكلي مقابل الأصغر", "Total vs terkecil"), R < small ? X("smaller", "أصغر", "lebih kecil") : X("bigger", "أكبر", "lebih besar"), R < small ? "good" : ""]]);
  }
  draw();

  /* ---------- your turn ---------- */
  Instr.task(document.getElementById("t1"), {
    id: "basics-2-series",
    title: X("Three resistors in series", "ثلاث مقاومات على التوالي", "Tiga resistor seri"),
    html: X("<p>1 kΩ, 2.2 kΩ and 4.7 kΩ are in series. What is the total?</p>", "<p>المقاومات 1 kΩ و 2.2 kΩ و 4.7 kΩ على التوالي. كم المجموع؟</p>", "<p>1 kΩ, 2,2 kΩ dan 4,7 kΩ dipasang seri. Berapa totalnya?</p>"),
    example: "R = 7.9 kΩ",
    inputs: [{ id: "r", label: "R", placeholder: "kΩ" }],
    checks: [{ label: "R1 + R2 + R3", test: function (c) { return Q(c, "r", 7900, "Ω"); } }],
    hints: [X("Add: 1 + 2.2 + 4.7.", "اجمع: 1 + 2.2 + 4.7.", "Jumlahkan: 1 + 2,2 + 4,7.")]
  });
  Instr.task(document.getElementById("t2"), {
    id: "basics-2-parallel",
    title: X("Two resistors in parallel", "مقاومتان على التوازي", "Dua resistor paralel"),
    html: X("<p>220 Ω and 330 Ω are in parallel. What is the total?</p>", "<p>المقاومتان 220 Ω و 330 Ω على التوازي. كم المجموع؟</p>", "<p>220 Ω dan 330 Ω dipasang paralel. Berapa totalnya?</p>"),
    example: "R = 132 Ω",
    inputs: [{ id: "r", label: "R", placeholder: "Ω" }],
    checks: [{ label: "R1 × R2 ÷ (R1 + R2)", test: function (c) { return Q(c, "r", 132, "Ω"); } }],
    hints: [X("220 × 330 = 72 600. 220 + 330 = 550.", "‏220 × 330 = 72 600. ‏220 + 330 = 550.", "220 × 330 = 72 600. 220 + 330 = 550.")]
  });
  Instr.task(document.getElementById("t3"), {
    id: "basics-2-code",
    title: X("Read three codes", "اقرأ ثلاثة أكواد", "Baca tiga kode"),
    html: X("<p>The gold band is on the right. Write each value in Ω or kΩ.<br>a) yellow, violet, red &nbsp; b) orange, orange, brown &nbsp; c) SMD code <code>103</code></p>", "<p>الشريط الذهبي على اليمين. اكتب كل قيمة بـ Ω أو kΩ.<br>أ) أصفر، بنفسجي، أحمر &nbsp; ب) برتقالي، برتقالي، بني &nbsp; ج) كود SMD <code>103</code></p>", "<p>Gelang emas ada di kanan. Tulis setiap nilai dalam Ω atau kΩ.<br>a) kuning, ungu, merah &nbsp; b) oranye, oranye, cokelat &nbsp; c) kode SMD <code>103</code></p>"),
    example: "a = 4.7 kΩ   b = …   c = …",
    inputs: [{ id: "a", label: "a", placeholder: "kΩ" }, { id: "b", label: "b", placeholder: "Ω" }, { id: "c", label: "c", placeholder: "kΩ" }],
    checks: [{ label: "a", test: function (c) { return Q(c, "a", 4700, "Ω"); } }, { label: "b", test: function (c) { return Q(c, "b", 330, "Ω"); } }, { label: "c", test: function (c) { return Q(c, "c", 10000, "Ω"); } }],
    hints: [X("Yellow 4, violet 7, red = 2 zeros: 4700 Ω.", "أصفر 4، بنفسجي 7، أحمر = صفران: 4700 Ω.", "Kuning 4, ungu 7, merah = 2 nol: 4700 Ω."), X("Brown = 1 zero. 103 = 10 and 3 zeros.", "بني = صفر واحد. ‏103 = 10 وثلاثة أصفار.", "Cokelat = 1 nol. 103 = 10 dan 3 nol.")]
  });

  /* ---------- level up ---------- */
  Instr.task(document.getElementById("l1"), {
    id: "basics-2-l1",
    title: X("Which is smaller?", "أيهما أصغر؟", "Mana yang lebih kecil?"),
    html: X("<p>You put two resistors in parallel: 100 Ω and 10 kΩ. Is the total smaller than 100 Ω, between 100 Ω and 10 kΩ, or bigger than 10 kΩ? Then work out the value.</p>", "<p>وضعت مقاومتين على التوازي: 100 Ω و 10 kΩ. هل المجموع أصغر من 100 Ω أم بينهما أم أكبر من 10 kΩ؟ ثم احسب القيمة.</p>", "<p>Kamu memasang dua resistor paralel: 100 Ω dan 10 kΩ. Apakah totalnya lebih kecil dari 100 Ω, di antara keduanya, atau lebih besar dari 10 kΩ? Lalu hitung nilainya.</p>"),
    example: "smaller than 100 Ω   R = 99 Ω",
    inputs: [{ id: "w", label: X("The total is …", "المجموع …", "Totalnya …"), options: [["less", X("smaller than 100 Ω", "أصغر من 100 Ω", "lebih kecil dari 100 Ω")], ["between", X("between 100 Ω and 10 kΩ", "بين 100 Ω و 10 kΩ", "di antara 100 Ω dan 10 kΩ")], ["more", X("bigger than 10 kΩ", "أكبر من 10 kΩ", "lebih besar dari 10 kΩ")]] }, { id: "r", label: "R", placeholder: "Ω" }],
    checks: [{ label: X("Smaller than the smallest", "أصغر من الأصغر", "Lebih kecil dari yang terkecil"), test: function (c) { return c.val("w") === "less"; } }, { label: "R", test: function (c) { return Q(c, "r", 100 * 10000 / 10100, "Ω", 0.02); } }],
    hints: [X("100 × 10 000 ÷ 10 100 = 99 Ω.", "‏100 × 10 000 ÷ 10 100 = 99 Ω.", "100 × 10 000 ÷ 10 100 = 99 Ω.")]
  });
  Instr.task(document.getElementById("l2"), {
    id: "basics-2-l2",
    title: X("Make 150 Ω from E12 parts", "اصنع 150 Ω من قطع E12", "Buat 150 Ω dari komponen E12"),
    html: X("<p>You have a 100 Ω resistor. Which E12 resistor in series gives about 150 Ω? Write its value and the total you get.</p>", "<p>عندك مقاومة 100 Ω. أي مقاومة E12 على التوالي معها تعطي نحو 150 Ω؟ اكتب قيمتها والمجموع الذي تحصل عليه.</p>", "<p>Kamu punya resistor 100 Ω. Resistor E12 mana yang diseri dengannya untuk mendapat sekitar 150 Ω? Tulis nilainya dan totalnya.</p>"),
    example: "R = … Ω   total = … Ω",
    inputs: [{ id: "r", label: "R", placeholder: "Ω" }, { id: "t", label: X("Total", "المجموع", "Total"), placeholder: "Ω" }],
    checks: [{ label: X("E12 value nearest to 50 Ω", "قيمة E12 الأقرب إلى 50 Ω", "Nilai E12 terdekat ke 50 Ω"), test: function (c) { return Q(c, "r", 47, "Ω", 0.005); } }, { label: X("Total", "المجموع", "Total"), test: function (c) { return Q(c, "t", 147, "Ω", 0.005); } }],
    hints: [X("150 − 100 = 50 Ω. Look in E12: 47 and 56 are the neighbours.", "‏150 − 100 = 50 Ω. انظر في E12: الجاران هما 47 و 56.", "150 − 100 = 50 Ω. Lihat E12: tetangganya 47 dan 56.")]
  });
  Instr.task(document.getElementById("l3"), {
    id: "basics-2-l3",
    title: X("Worst case with tolerance", "أسوأ حالة مع التفاوت", "Kasus terburuk dengan toleransi"),
    html: X("<p>Two resistors in series: 1 kΩ ±5 % and 2.2 kΩ ±5 %. What is the biggest total the pair can have?</p>", "<p>مقاومتان على التوالي: 1 kΩ ±5 % و 2.2 kΩ ±5 %. ما أكبر مجموع يمكن أن يكون للزوج؟</p>", "<p>Dua resistor seri: 1 kΩ ±5 % dan 2,2 kΩ ±5 %. Berapa total terbesar yang mungkin dari pasangan ini?</p>"),
    example: "R_max = … kΩ",
    inputs: [{ id: "r", label: "R_max", placeholder: "kΩ" }],
    checks: [{ label: "3.2 kΩ × 1.05", test: function (c) { return Q(c, "r", 3360, "Ω", 0.005); } }],
    hints: [X("Both are 5 % high, so the total is 5 % high: 3.2 kΩ × 1.05.", "كلتاهما أعلى بـ 5 %، فالمجموع أعلى بـ 5 %: 3.2 kΩ × 1.05.", "Keduanya 5 % lebih tinggi, jadi total 5 % lebih tinggi: 3,2 kΩ × 1,05.")]
  });
})();

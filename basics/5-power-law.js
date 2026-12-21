/* Basic electronics, module 5 "The power law": the try-it resistor and the checked tasks. */
(function () {
  "use strict";
  var eng = Instr.eng, Q = Bench.checkQ;
  function X(en, ar, id) { return { en: en, ar: ar, id: id }; }
  var RES = Bench.series(Bench.E12, 10, 10000);
  var RATING = [["0.125", "0.125 W (1/8 W)"], ["0.25", "0.25 W (1/4 W)"], ["0.5", "0.5 W (1/2 W)"], ["1", "1 W"], ["2", "2 W"]];

  /* ---------- try it ---------- */
  var box = document.getElementById("pwTry");
  var pic = document.createElement("div");
  pic.innerHTML = '<svg class="bench-pic" viewBox="0 0 520 200" role="img" aria-label="A resistor on a supply. Its colour shows how hot it is for the chosen rating." data-label-ar="مقاومة على مصدر. لونها يبيّن مدى سخونتها بالنسبة للقدرة المقنّنة المختارة." data-label-id="Resistor pada sumber. Warnanya menunjukkan seberapa panas untuk rating yang dipilih.">' +
    '<path d="M40 110 H190 M330 110 H480" stroke="#1B2A41" stroke-width="3"/><rect id="rr" x="190" y="86" width="140" height="48" rx="6" fill="#E9F7EF" stroke="#7A4BC2" stroke-width="4"/>' +
    '<g id="heat" stroke="#D9621E" stroke-width="3" fill="none" opacity="0"><path d="M225 74 q-6 -10 0 -20 q6 -10 0 -20"/><path d="M260 74 q-6 -10 0 -20 q6 -10 0 -20"/><path d="M295 74 q-6 -10 0 -20 q6 -10 0 -20"/></g>' +
    '<text id="tR" x="260" y="116" font-size="16" font-weight="800" fill="#1B2A41" text-anchor="middle">R</text><text id="tP" x="260" y="170" font-size="18" font-weight="800" fill="#D9621E" text-anchor="middle">P</text></svg>';
  box.appendChild(pic);
  var bench = document.createElement("div"); bench.className = "bench"; box.appendChild(bench);
  var out = Bench.readout(box);
  var sV = Bench.slider(bench, { label: "V", min: 1, max: 24, step: 0.5, value: 12, unit: "V", fmt: function (v) { return v.toFixed(1) + " V"; }, onInput: draw });
  var sR = Bench.slider(bench, { label: "R", list: RES, value: 100, unit: "Ω", onInput: draw });
  var RAT = [0.125, 0.25, 0.5, 1, 2];
  var sW = Bench.slider(bench, { label: X("Rating", "القدرة المقنّنة", "Rating"), list: RAT, value: 0.25, unit: "W", onInput: draw });
  function draw() {
    var V = sV.get(), R = sR.get(), W = sW.get(), I = V / R, P = V * I, ratio = P / W;
    var col = ratio > 1 ? "#F2B8B8" : ratio > 0.5 ? "#FFE0B8" : "#E9F7EF";
    pic.querySelector("#rr").setAttribute("fill", col);
    pic.querySelector("#heat").setAttribute("opacity", Math.min(1, ratio));
    pic.querySelector("#tR").textContent = eng(R, "Ω", 3);
    pic.querySelector("#tP").textContent = "P = " + eng(P, "W", 3);
    var need = RAT.filter(function (x) { return x >= 2 * P; })[0];
    out.set([["I", eng(I, "A", 3)], ["P", eng(P, "W", 3), ratio > 1 ? "bad" : ratio > 0.5 ? "warn" : "good"], [X("P ÷ rating", "P ÷ القدرة المقنّنة", "P ÷ rating"), Math.round(ratio * 100) + " %", ratio > 1 ? "bad" : ratio > 0.5 ? "warn" : "good"], [X("Rating with margin ×2", "القدرة المقنّنة بهامش ×2", "Rating dengan margin ×2"), need ? need + " W" : X("more than 2 W", "أكثر من 2 W", "lebih dari 2 W")]]);
  }
  draw();

  /* ---------- your turn ---------- */
  Instr.task(document.getElementById("t1"), {
    id: "basics-5-rating",
    title: X("Current, power, rating", "التيار والقدرة والقدرة المقنّنة", "Arus, daya, rating"),
    html: X("<p>A 470 Ω resistor is connected to a 9 V battery. Work out the current and the power. Then choose the power rating with a margin of ×2.</p>", "<p>مقاومة 470 Ω موصولة ببطارية 9 V. احسب التيار والقدرة. ثم اختر القدرة المقنّنة بهامش ×2.</p>", "<p>Resistor 470 Ω disambung ke baterai 9 V. Hitung arus dan dayanya. Lalu pilih rating daya dengan margin ×2.</p>"),
    example: "I = 19.1 mA   P = 0.172 W   rating: …",
    inputs: [{ id: "i", label: "I", placeholder: "mA" }, { id: "p", label: "P", placeholder: "W" }, { id: "r", label: X("Rating", "القدرة المقنّنة", "Rating"), options: RATING }],
    checks: [{ label: "I = V ÷ R", test: function (c) { return Q(c, "i", 9 / 470, "A"); } }, { label: "P = V × I", test: function (c) { return Q(c, "p", 81 / 470, "W", 0.03); } },
      { label: X("Rating with margin ×2", "القدرة المقنّنة بهامش ×2", "Rating dengan margin ×2"), test: function (c) { var v = c.val("r"); return v === "0.5" || (v === "0.25" ? X("0.172 W × 2 = 0.34 W. That is more than 0.25 W.", "‏0.172 W × 2 = 0.34 W. هذا أكثر من 0.25 W.", "0,172 W × 2 = 0,34 W. Itu lebih dari 0,25 W.") : false); } }],
    hints: [X("9 V ÷ 470 Ω = 0.0191 A = 19.1 mA.", "‏9 V ÷ 470 Ω = 0.0191 A = 19.1 mA.", "9 V ÷ 470 Ω = 0,0191 A = 19,1 mA."), X("P = 9 V × 0.0191 A. Double it, then take the next bigger rating.", "P = 9 V × 0.0191 A. ضاعفها، ثم خذ القدرة التالية الأكبر.", "P = 9 V × 0,0191 A. Kalikan dua, lalu ambil rating berikutnya yang lebih besar.")]
  });
  Instr.task(document.getElementById("t2"), {
    id: "basics-5-i2r",
    title: X("Power from current and resistance", "القدرة من التيار والمقاومة", "Daya dari arus dan hambatan"),
    html: X("<p>20 mA flows through a 220 Ω resistor. What is the power in the resistor?</p>", "<p>يمر 20 mA في مقاومة 220 Ω. كم القدرة في المقاومة؟</p>", "<p>Arus 20 mA mengalir melalui resistor 220 Ω. Berapa daya di resistor?</p>"),
    example: "P = 88 mW",
    inputs: [{ id: "p", label: "P", placeholder: "mW" }],
    checks: [{ label: "P = I² × R", test: function (c) { return Q(c, "p", 0.088, "W", 0.03); } }],
    hints: [X("I = 0.02 A. P = 0.02 × 0.02 × 220.", "‏I = 0.02 A. ‏P = 0.02 × 0.02 × 220.", "I = 0,02 A. P = 0,02 × 0,02 × 220.")]
  });
  Instr.task(document.getElementById("t3"), {
    id: "basics-5-battery",
    title: X("How long does the battery last?", "كم تدوم البطارية؟", "Berapa lama baterai bertahan?"),
    html: X("<p>A battery has 1200 mAh. The circuit takes 60 mA. How many hours does it last? Type only the number of hours.</p>", "<p>بطارية 1200 mAh. الدائرة تسحب 60 mA. كم ساعة تدوم؟ اكتب عدد الساعات فقط.</p>", "<p>Baterai 1200 mAh. Rangkaian menarik 60 mA. Berapa jam baterai bertahan? Tulis jumlah jamnya saja.</p>"),
    example: "20",
    inputs: [{ id: "h", label: X("Hours", "ساعات", "Jam"), placeholder: "h" }],
    checks: [{ label: "t = mAh ÷ mA", test: function (c) { return Q(c, "h", 20, ""); } }],
    hints: [X("1200 ÷ 60.", "‏1200 ÷ 60.", "1200 ÷ 60.")]
  });

  /* ---------- level up ---------- */
  Instr.task(document.getElementById("l1"), {
    id: "basics-5-l1",
    title: X("Which one gets hotter?", "أيهما يسخن أكثر؟", "Mana yang lebih panas?"),
    html: X("<p>Two resistors are in series, 100 Ω and 1 kΩ, on 11 V. Which one gets hotter? Work out the power in each.</p>", "<p>مقاومتان على التوالي، 100 Ω و 1 kΩ، على 11 V. أيهما تسخن أكثر؟ احسب القدرة في كل منهما.</p>", "<p>Dua resistor seri, 100 Ω dan 1 kΩ, pada 11 V. Mana yang lebih panas? Hitung daya di masing-masing.</p>"),
    example: "hotter: …   P(100 Ω) = …   P(1 kΩ) = …",
    inputs: [{ id: "w", label: X("Hotter", "الأسخن", "Lebih panas"), options: [["a", "100 Ω"], ["b", "1 kΩ"]] }, { id: "a", label: "P(100 Ω)", placeholder: "mW" }, { id: "b", label: "P(1 kΩ)", placeholder: "mW" }],
    checks: [{ label: X("Same current: bigger R, more heat", "نفس التيار: R أكبر، حرارة أكثر", "Arus sama: R lebih besar, panas lebih"), test: function (c) { return c.val("w") === "b"; } }, { label: "P(100 Ω)", test: function (c) { return Q(c, "a", 0.01, "W", 0.03); } }, { label: "P(1 kΩ)", test: function (c) { return Q(c, "b", 0.1, "W", 0.03); } }],
    hints: [X("I = 11 V ÷ 1.1 kΩ = 10 mA. P = I² × R.", "‏I = 11 V ÷ 1.1 kΩ = 10 mA. ‏P = I² × R.", "I = 11 V ÷ 1,1 kΩ = 10 mA. P = I² × R.")]
  });
  Instr.task(document.getElementById("l2"), {
    id: "basics-5-l2",
    title: X("Two resistors in series", "مقاومتان على التوالي", "Dua resistor seri"),
    html: X("<p>12 V on two 100 Ω resistors in series. Find the power in each resistor and the rating you would choose for each (margin ×2).</p>", "<p>12 V على مقاومتين 100 Ω على التوالي. أوجد القدرة في كل مقاومة والقدرة المقنّنة التي ستختارها لكل واحدة (هامش ×2).</p>", "<p>12 V pada dua resistor 100 Ω seri. Cari daya di tiap resistor dan rating yang kamu pilih untuk masing-masing (margin ×2).</p>"),
    example: "P = … W each   rating: …",
    inputs: [{ id: "p", label: X("P in each", "P في كل واحدة", "P di tiap resistor"), placeholder: "W" }, { id: "r", label: X("Rating", "القدرة المقنّنة", "Rating"), options: RATING }],
    checks: [{ label: "P = I² × R", test: function (c) { return Q(c, "p", 0.36, "W", 0.03); } }, { label: X("Rating with margin ×2", "القدرة المقنّنة بهامش ×2", "Rating dengan margin ×2"), test: function (c) { var v = c.val("r"); return v === "1" || (v === "0.5" ? X("0.36 W × 2 = 0.72 W. That is more than 0.5 W.", "‏0.36 W × 2 = 0.72 W. هذا أكثر من 0.5 W.", "0,36 W × 2 = 0,72 W. Itu lebih dari 0,5 W.") : false); } }],
    hints: [X("I = 12 V ÷ 200 Ω = 60 mA. Each resistor: 0.06² × 100.", "‏I = 12 V ÷ 200 Ω = 60 mA. كل مقاومة: 0.06² × 100.", "I = 12 V ÷ 200 Ω = 60 mA. Tiap resistor: 0,06² × 100.")]
  });
  Instr.task(document.getElementById("l3"), {
    id: "basics-5-l3",
    title: X("A dropper wastes power", "مخفّض الجهد يهدر القدرة", "Resistor penurun membuang daya"),
    html: X("<p>You make 5 V from 12 V with a series resistor for a 200 mA load. Find the resistor, the power in it, and the efficiency (useful power ÷ power from the supply).</p>", "<p>تصنع 5 V من 12 V بمقاومة على التوالي لحِمل 200 mA. أوجد المقاومة والقدرة فيها والكفاءة (القدرة المفيدة ÷ القدرة من المصدر).</p>", "<p>Kamu membuat 5 V dari 12 V dengan resistor seri untuk beban 200 mA. Cari resistornya, daya di dalamnya, dan efisiensinya (daya berguna ÷ daya dari sumber).</p>"),
    example: "R = … Ω   P = … W   η = … %",
    inputs: [{ id: "r", label: "R", placeholder: "Ω" }, { id: "p", label: X("P in R", "P في R", "P di R"), placeholder: "W" }, { id: "e", label: "η", placeholder: "%" }],
    checks: [{ label: "R = (12 − 5) ÷ 0.2 A", test: function (c) { return Q(c, "r", 35, "Ω"); } }, { label: "P = 7 V × 0.2 A", test: function (c) { return Q(c, "p", 1.4, "W", 0.03); } }, { label: "η = 5 ÷ 12", test: function (c) { return Q(c, "e", 41.7, "%", 0.03); } }],
    hints: [X("7 V is dropped in the resistor at 200 mA.", "يهبط 7 V في المقاومة عند 200 mA.", "7 V jatuh di resistor pada 200 mA."), X("Useful: 5 V × 0.2 A = 1 W. From supply: 12 V × 0.2 A = 2.4 W.", "المفيدة: 5 V × 0.2 A = 1 W. من المصدر: 12 V × 0.2 A = 2.4 W.", "Berguna: 5 V × 0,2 A = 1 W. Dari sumber: 12 V × 0,2 A = 2,4 W.")]
  });
})();

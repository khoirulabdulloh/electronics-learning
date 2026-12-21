/* Basic electronics, module 1 "Ohm's law": the try-it circuit and the checked tasks. */
(function () {
  "use strict";
  var eng = Instr.eng, Q = Bench.checkQ;
  function X(en, ar, id) { return { en: en, ar: ar, id: id }; }
  var RES = Bench.series(Bench.E12, 100, 100000);

  /* ---------- try it ---------- */
  var box = document.getElementById("ohmTry");
  var pic = document.createElement("div");
  pic.innerHTML = '<svg class="bench-pic" viewBox="0 0 520 230" role="img" aria-label="Circuit: supply V and one resistor R. The arrows show the current I." data-label-ar="دائرة: مصدر V ومقاومة واحدة R. الأسهم تبيّن التيار I." data-label-id="Rangkaian: sumber V dan satu resistor R. Panah menunjukkan arus I.">' +
    '<g stroke="#1B2A41" stroke-width="3" fill="none"><path d="M70 50 H430 V190 H70 Z"/></g>' +
    '<rect x="50" y="98" width="40" height="44" fill="#fff"/><path d="M50 106 H90" stroke="#2563C9" stroke-width="5"/><path d="M60 124 H80" stroke="#2563C9" stroke-width="9"/>' +
    '<text x="40" y="94" font-size="16" font-weight="800" fill="#C62F2F">+</text><text id="tV" x="104" y="126" font-size="17" font-weight="800" fill="#2563C9">V</text>' +
    '<rect x="210" y="36" width="100" height="28" fill="#F0EAFA" stroke="#7A4BC2" stroke-width="3"/><text id="tR" x="260" y="26" font-size="15" font-weight="800" fill="#7A4BC2" text-anchor="middle">R</text>' +
    '<g id="arrows" fill="#D9621E"><path d="M150 50 l-12 -7 v14 z"/><path d="M370 50 l-12 -7 v14 z"/><path d="M250 190 l12 -7 v14 z"/></g>' +
    '<text id="tI" x="250" y="218" font-size="16" font-weight="800" fill="#D9621E" text-anchor="middle">I</text></svg>';
  box.appendChild(pic);
  var bench = document.createElement("div"); bench.className = "bench"; box.appendChild(bench);
  var out = Bench.readout(box);
  var sV = Bench.slider(bench, { label: "V", min: 0, max: 12, step: 0.5, value: 6, unit: "V", fmt: function (v) { return v.toFixed(1) + " V"; }, onInput: draw });
  var sR = Bench.slider(bench, { label: "R", list: RES, value: 1000, unit: "Ω", onInput: draw });
  function draw() {
    var V = sV.get(), R = sR.get(), I = V / R;
    pic.querySelector("#tV").textContent = V.toFixed(1) + " V";
    pic.querySelector("#tR").textContent = "R = " + eng(R, "Ω", 3);
    pic.querySelector("#tI").textContent = "I = " + eng(I, "A", 3);
    pic.querySelector("#arrows").setAttribute("opacity", Math.min(1, 0.2 + I * 60));
    out.set([["I = V ÷ R", eng(I, "A", 3)], ["V = I × R", eng(I * R, "V", 3)], ["R = V ÷ I", I > 0 ? eng(V / I, "Ω", 3) : "–"]]);
  }
  draw();

  /* ---------- your turn ---------- */
  Instr.task(document.getElementById("t1"), {
    id: "basics-1-current",
    title: X("Find the current", "أوجد التيار", "Cari arusnya"),
    html: X("<p>A 2.2 kΩ resistor is connected to a 12 V supply. What is the current?</p>", "<p>مقاومة 2.2 kΩ موصولة بمصدر 12 V. كم التيار؟</p>", "<p>Resistor 2,2 kΩ disambung ke sumber 12 V. Berapa arusnya?</p>"),
    example: "I = 5.45 mA",
    inputs: [{ id: "i", label: "I", placeholder: "mA" }],
    checks: [{ label: "I = V ÷ R", test: function (c) { return Q(c, "i", 12 / 2200, "A"); } }],
    hints: [X("12 V ÷ 2.2 kΩ. Volt ÷ kΩ gives mA.", "‏12 V ÷ 2.2 kΩ. فولت ÷ kΩ يعطي mA.", "12 V ÷ 2,2 kΩ. Volt ÷ kΩ memberi mA.")]
  });
  Instr.task(document.getElementById("t2"), {
    id: "basics-1-resistance",
    title: X("Find the resistor", "أوجد المقاومة", "Cari resistornya"),
    html: X("<p>You want 20 mA from a 5 V supply. Which resistance do you need?</p>", "<p>تريد 20 mA من مصدر 5 V. ما المقاومة اللازمة؟</p>", "<p>Kamu ingin 20 mA dari sumber 5 V. Berapa hambatan yang diperlukan?</p>"),
    example: "R = 250 Ω",
    inputs: [{ id: "r", label: "R", placeholder: "Ω" }],
    checks: [{ label: "R = V ÷ I", test: function (c) { return Q(c, "r", 250, "Ω"); } }],
    hints: [X("5 V ÷ 20 mA = 0.25 kΩ.", "‏5 V ÷ 20 mA = 0.25 kΩ.", "5 V ÷ 20 mA = 0,25 kΩ.")]
  });
  Instr.task(document.getElementById("t3"), {
    id: "basics-1-voltage",
    title: X("Find the voltage", "أوجد الجهد", "Cari tegangannya"),
    html: X("<p>The current through a 4.7 kΩ resistor is 3.2 mA. What is the voltage across it?</p>", "<p>التيار في مقاومة 4.7 kΩ يساوي 3.2 mA. كم الجهد عليها؟</p>", "<p>Arus melalui resistor 4,7 kΩ adalah 3,2 mA. Berapa tegangan di resistor itu?</p>"),
    example: "V = 15.04 V",
    inputs: [{ id: "v", label: "V", placeholder: "V" }],
    checks: [{ label: "V = I × R", test: function (c) { return Q(c, "v", 0.0032 * 4700, "V"); } }],
    hints: [X("3.2 mA × 4.7 kΩ. mA × kΩ gives V.", "‏3.2 mA × 4.7 kΩ. ‏mA × kΩ يعطي V.", "3,2 mA × 4,7 kΩ. mA × kΩ memberi V.")]
  });

  /* ---------- level up ---------- */
  Instr.task(document.getElementById("l1"), {
    id: "basics-1-l1",
    title: X("Double the push", "ضاعف الدفع", "Dorongan dua kali"),
    html: X("<p>A 1.2 kΩ resistor is on a 6 V supply. Work out the current. Then you change the supply to 12 V. What happens to the current?</p>", "<p>مقاومة 1.2 kΩ على مصدر 6 V. احسب التيار. ثم تغيّر المصدر إلى 12 V. ماذا يحدث للتيار؟</p>", "<p>Resistor 1,2 kΩ pada sumber 6 V. Hitung arusnya. Lalu sumber diganti 12 V. Apa yang terjadi pada arus?</p>"),
    example: "I = 5 mA",
    inputs: [{ id: "i", label: "I (6 V)", placeholder: "mA" }, { id: "d", label: X("At 12 V the current …", "عند 12 V التيار …", "Pada 12 V arusnya …"), options: [["half", X("halves", "ينخفض إلى النصف", "jadi setengah")], ["same", X("stays the same", "يبقى كما هو", "tetap sama")], ["double", X("doubles", "يتضاعف", "jadi dua kali")]] }],
    checks: [{ label: "I = V ÷ R", test: function (c) { return Q(c, "i", 0.005, "A"); } }, { label: X("Twice the voltage", "ضعف الجهد", "Tegangan dua kali"), test: function (c) { return c.val("d") === "double"; } }],
    hints: [X("6 V ÷ 1.2 kΩ = 5 mA. Same R, twice the push: twice the flow.", "‏6 V ÷ 1.2 kΩ = 5 mA. نفس R وضعف الدفع: ضعف التدفق.", "6 V ÷ 1,2 kΩ = 5 mA. R sama, dorongan dua kali: aliran dua kali.")]
  });
  Instr.task(document.getElementById("l2"), {
    id: "basics-1-l2",
    title: X("Find an unknown resistor", "أوجد مقاومة مجهولة", "Cari resistor yang tidak diketahui"),
    html: X("<p>The ammeter shows 3 mA when the voltmeter shows 2.1 V across a resistor with a worn-out code. What is R? Which E12 value is it?</p>", "<p>الأميتر يعرض 3 mA والفولتميتر يعرض 2.1 V على مقاومة كودها ممسوح. كم R؟ وأي قيمة E12 هي؟</p>", "<p>Amperemeter menunjukkan 3 mA dan voltmeter 2,1 V pada resistor yang kodenya sudah pudar. Berapa R? Nilai E12 yang mana?</p>"),
    example: "R = 700 Ω   E12: …",
    inputs: [{ id: "r", label: "R", placeholder: "Ω" }, { id: "e", label: X("Nearest E12", "أقرب E12", "E12 terdekat"), options: [["680", "680 Ω"], ["750", "750 Ω"], ["820", "820 Ω"]] }],
    checks: [{ label: "R = V ÷ I", test: function (c) { return Q(c, "r", 700, "Ω"); } }, { label: X("Nearest E12 value", "أقرب قيمة E12", "Nilai E12 terdekat"), test: function (c) { var v = c.val("e"); return v === "680" || (v === "750" ? X("750 Ω is not in E12. The list has 680 and 820.", "‏750 Ω ليست في E12. القائمة فيها 680 و 820.", "750 Ω tidak ada di E12. Daftarnya punya 680 dan 820.") : false); } }],
    hints: [X("2.1 V ÷ 3 mA = 0.7 kΩ.", "‏2.1 V ÷ 3 mA = 0.7 kΩ.", "2,1 V ÷ 3 mA = 0,7 kΩ.")]
  });
  Instr.task(document.getElementById("l3"), {
    id: "basics-1-l3",
    title: X("A real supply sags", "مصدر حقيقي ينخفض جهده", "Sumber nyata turun tegangannya"),
    html: X("<p>A battery has 12 V and an inside resistance of 2 Ω. You connect a 10 Ω load. Find the current and the voltage across the load. (The 2 Ω and the 10 Ω are in series.)</p>", "<p>بطارية 12 V ومقاومتها الداخلية 2 Ω. توصل حِملاً 10 Ω. أوجد التيار والجهد على الحِمل. (المقاومتان 2 Ω و 10 Ω على التوالي.)</p>", "<p>Baterai 12 V dengan hambatan dalam 2 Ω. Kamu pasang beban 10 Ω. Cari arus dan tegangan di beban. (2 Ω dan 10 Ω seri.)</p>"),
    example: "I = 1 A   V_load = 10 V",
    inputs: [{ id: "i", label: "I", placeholder: "A" }, { id: "v", label: "V_load", placeholder: "V" }],
    checks: [{ label: "I", test: function (c) { return Q(c, "i", 1, "A"); } }, { label: "V_load", test: function (c) { return Q(c, "v", 10, "V"); } }],
    hints: [X("Total R = 12 Ω. I = 12 V ÷ 12 Ω.", "‏R الكلية = 12 Ω. ‏I = 12 V ÷ 12 Ω.", "R total = 12 Ω. I = 12 V ÷ 12 Ω."), X("V_load = I × 10 Ω.", "‏V_load = I × 10 Ω.", "V_load = I × 10 Ω.")]
  });
})();

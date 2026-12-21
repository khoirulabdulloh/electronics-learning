/* Basic electronics, module 8 "Diodes": the try-it diode, the diode OR and the checked tasks. */
(function () {
  "use strict";
  var eng = Instr.eng, Q = Bench.checkQ;
  function X(en, ar, id) { return { en: en, ar: ar, id: id }; }
  var RES = Bench.series(Bench.E12, 100, 100000);

  /* ---------- try it: diode + resistor ---------- */
  var box = document.getElementById("diTry");
  var pic = document.createElement("div");
  pic.innerHTML = '<svg class="bench-pic" viewBox="0 0 520 170" role="img" aria-label="An input voltage, a diode and a resistor in series. The arrow shows the current when the diode conducts." data-label-ar="جهد دخل ودايود ومقاومة على التوالي. السهم يبيّن التيار عندما يوصّل الدايود." data-label-id="Tegangan input, dioda dan resistor seri. Panah menunjukkan arus saat dioda menghantar.">' +
    '<path d="M30 80 H150 M206 80 H310 M410 80 H490 M30 80 V140 H490 V80" stroke="#1B2A41" stroke-width="3" fill="none"/>' +
    '<path d="M150 52 V108 L206 80 Z" id="dt" fill="#fff" stroke="#7A4BC2" stroke-width="3"/><path d="M206 52 V108" stroke="#7A4BC2" stroke-width="4"/>' +
    '<rect x="310" y="66" width="100" height="28" fill="#F0EAFA" stroke="#7A4BC2" stroke-width="3"/>' +
    '<path id="arr" d="M270 58 l-12 -7 v14 z" fill="#D9621E"/>' +
    '<text id="tD" x="178" y="40" font-size="14" font-weight="800" fill="#7A4BC2" text-anchor="middle"></text><text id="tIn" x="60" y="70" font-size="15" font-weight="800" fill="#2563C9"></text><text id="tI" x="260" y="160" font-size="16" font-weight="800" fill="#D9621E" text-anchor="middle"></text></svg>';
  box.appendChild(pic);
  var bench = document.createElement("div"); bench.className = "bench"; box.appendChild(bench);
  var row = document.createElement("div"); row.className = "bench-row"; row.style.gridTemplateColumns = "minmax(90px,160px) 1fr";
  row.innerHTML = '<label for="diKind"></label><select id="diKind"><option value="0.7">Silicon (1N4148): Vf 0.7 V</option><option value="0.3">Schottky: Vf 0.3 V</option></select>';
  row.querySelector("label").textContent = Bench.L(X("Diode", "الدايود", "Dioda"));
  bench.appendChild(row);
  var out = Bench.readout(box);
  var sV = Bench.slider(bench, { label: "Vin", min: -12, max: 12, step: 0.1, value: 5, unit: "V", fmt: function (v) { return v.toFixed(1) + " V"; }, onInput: draw });
  var sR = Bench.slider(bench, { label: "R", list: RES, value: 1000, unit: "Ω", onInput: draw });
  row.querySelector("select").addEventListener("change", draw);
  function draw() {
    var Vf = +row.querySelector("select").value, V = sV.get(), R = sR.get(), on = V > Vf, I = on ? (V - Vf) / R : 0;
    pic.querySelector("#dt").setAttribute("fill", on ? "#E9F7EF" : "#fff");
    pic.querySelector("#arr").setAttribute("opacity", on ? 1 : 0);
    pic.querySelector("#tD").textContent = on ? "Vf = " + Vf.toFixed(1) + " V" : "";
    pic.querySelector("#tIn").textContent = "Vin = " + V.toFixed(1) + " V";
    pic.querySelector("#tI").textContent = "I = " + eng(I, "A", 3);
    out.set([[X("State", "الحالة", "Keadaan"), on ? X("conducts (forward)", "يوصّل (أمامي)", "menghantar (maju)") : V < 0 ? X("blocks (reverse)", "يمنع (عكسي)", "menahan (mundur)") : X("blocks (below Vf)", "يمنع (تحت Vf)", "menahan (di bawah Vf)"), on ? "good" : "warn"], ["I", eng(I, "A", 3)], ["V(diode)", eng(on ? Vf : V, "V", 3)], ["V(R)", eng(I * R, "V", 3)]]);
  }
  draw();

  /* ---------- try it: diode OR ---------- */
  var box2 = document.createElement("div"); box2.className = "lab"; box2.style.marginTop = "14px";
  box2.innerHTML = "<h3></h3>"; box2.querySelector("h3").textContent = Bench.L(X("Diode OR gate (logic HIGH = 5 V, LOW = 0 V)", "بوابة OR بدايود (HIGH = 5 V، LOW = 0 V)", "Gerbang OR dioda (HIGH = 5 V, LOW = 0 V)"));
  box.appendChild(box2);
  var pic2 = document.createElement("div");
  pic2.innerHTML = '<svg class="bench-pic" viewBox="0 0 520 190" role="img" aria-label="Two diodes: inputs A and B on the left, joined at output Y, with a resistor from Y to ground." data-label-ar="دايودان: المدخلان A و B على اليسار يلتقيان عند الخرج Y مع مقاومة من Y إلى الأرضي." data-label-id="Dua dioda: input A dan B di kiri, bertemu di output Y, dengan resistor dari Y ke ground.">' +
    '<g stroke="#1B2A41" stroke-width="3" fill="none"><path d="M40 50 H130 M40 140 H130 M200 50 H300 V140 H200 M300 95 H440 M370 95 V120 M370 160 V176 H350 M390 176 H350"/></g>' +
    '<g fill="#F0EAFA" stroke="#7A4BC2" stroke-width="3"><path d="M130 28 V72 L170 50 Z"/><path d="M130 118 V162 L170 140 Z"/></g><g stroke="#7A4BC2" stroke-width="4"><path d="M170 28 V72"/><path d="M170 118 V162"/></g><path d="M170 50 H200 M170 140 H200" stroke="#1B2A41" stroke-width="3"/>' +
    '<rect x="354" y="120" width="32" height="40" fill="#F0EAFA" stroke="#7A4BC2" stroke-width="3"/>' +
    '<circle cx="300" cy="95" r="5" fill="#1B2A41"/>' +
    '<text x="30" y="40" font-size="16" font-weight="800" fill="#2563C9">A</text><text x="30" y="130" font-size="16" font-weight="800" fill="#2563C9">B</text><text id="oY" x="450" y="88" font-size="16" font-weight="800" fill="#D9621E">Y</text></svg>';
  box2.appendChild(pic2);
  var bench2 = document.createElement("div"); bench2.className = "bench"; box2.appendChild(bench2);
  var out2 = Bench.readout(box2);
  var tA = Bench.toggle(bench2, { label: "A", on: true, onText: "HIGH", offText: "LOW", onInput: draw2 });
  var tB = Bench.toggle(bench2, { label: "B", on: false, onText: "HIGH", offText: "LOW", onInput: draw2 });
  function draw2() {
    var a = tA.get() ? 5 : 0, b = tB.get() ? 5 : 0, y = Math.max(0, Math.max(a, b) - 0.7) * (a || b ? 1 : 0), hi = y > 2.5;
    pic2.querySelector("#oY").textContent = "Y = " + y.toFixed(1) + " V";
    out2.set([["Y", y.toFixed(1) + " V", hi ? "good" : ""], [X("Logic", "المنطق", "Logika"), hi ? "HIGH" : "LOW", hi ? "good" : ""], ["Y = A OR B", (tA.get() || tB.get()) ? "1" : "0"]]);
  }
  draw2();

  /* ---------- your turn ---------- */
  Instr.task(document.getElementById("t1"), {
    id: "basics-8-forward",
    title: X("Forward current", "التيار الأمامي", "Arus maju"),
    html: X("<p>5 V, a silicon diode (Vf = 0.7 V) and a 1 kΩ resistor are in series, the diode forward. Find the current and the voltage across the resistor.</p>", "<p>‏5 V ودايود سيليكون (Vf = 0.7 V) ومقاومة 1 kΩ على التوالي، والدايود أمامي. أوجد التيار والجهد على المقاومة.</p>", "<p>5 V, dioda silikon (Vf = 0,7 V) dan resistor 1 kΩ seri, dioda arah maju. Cari arus dan tegangan di resistor.</p>"),
    example: "I = 4.3 mA   V(R) = …",
    inputs: [{ id: "i", label: "I", placeholder: "mA" }, { id: "v", label: "V(R)", placeholder: "V" }],
    checks: [{ label: "I = (V − Vf) ÷ R", test: function (c) { return Q(c, "i", 0.0043, "A"); } }, { label: "V(R)", test: function (c) { return Q(c, "v", 4.3, "V"); } }],
    hints: [X("5 − 0.7 = 4.3 V is left for the resistor.", "‏5 − 0.7 = 4.3 V يبقى للمقاومة.", "5 − 0,7 = 4,3 V tersisa untuk resistor.")]
  });
  Instr.task(document.getElementById("t2"), {
    id: "basics-8-reverse",
    title: X("Forward or reverse?", "أمامي أم عكسي؟", "Maju atau mundur?"),
    html: X("<p>The same circuit, but the supply is turned round: −5 V on the input. Does the diode conduct? What is the current? What is the voltage across the diode?</p>", "<p>نفس الدائرة، لكن المصدر معكوس: −5 V على الدخل. هل يوصّل الدايود؟ كم التيار؟ وكم الجهد على الدايود؟</p>", "<p>Rangkaian sama, tetapi sumber dibalik: −5 V pada input. Apakah dioda menghantar? Berapa arusnya? Berapa tegangan di dioda?</p>"),
    example: "blocks   I = 0   V(diode) = …",
    inputs: [{ id: "s", label: X("The diode", "الدايود", "Dioda"), options: [["on", X("conducts", "يوصّل", "menghantar")], ["off", X("blocks", "يمنع", "menahan")]] }, { id: "i", label: "I", placeholder: "mA" }, { id: "v", label: "V(diode)", placeholder: "V" }],
    checks: [{ label: X("Reverse: blocks", "عكسي: يمنع", "Mundur: menahan"), test: function (c) { return c.val("s") === "off"; } }, { label: "I ≈ 0", test: function (c) { return Q(c, "i", 0, "A"); } }, { label: X("All the voltage is across the diode", "كل الجهد على الدايود", "Semua tegangan ada di dioda"), test: function (c) { return Q(c, "v", -5, "V"); } }],
    hints: [X("No current, so no voltage on the resistor (V = I × R = 0). KVL: all −5 V is on the diode.", "لا تيار، فلا جهد على المقاومة (V = I × R = 0). حسب KVL: كل −5 V على الدايود.", "Tanpa arus, tidak ada tegangan di resistor (V = I × R = 0). Menurut KVL: seluruh −5 V ada di dioda.")]
  });
  Instr.task(document.getElementById("t3"), {
    id: "basics-8-or",
    title: X("A diode OR gate", "بوابة OR بدايود", "Gerbang OR dioda"),
    html: X("<p>A diode OR gate (silicon diodes, pull-down resistor to GND). HIGH = 5 V. Find Y when A = 5 V and B = 0 V. Find Y when A = 0 V and B = 0 V.</p>", "<p>بوابة OR بدايودات سيليكون ومقاومة سحب للأسفل إلى GND. ‏HIGH = 5 V. أوجد Y عندما A = 5 V و B = 0 V. وأوجد Y عندما A = 0 V و B = 0 V.</p>", "<p>Gerbang OR dioda (dioda silikon, resistor pull-down ke GND). HIGH = 5 V. Cari Y saat A = 5 V dan B = 0 V. Cari Y saat A = 0 V dan B = 0 V.</p>"),
    example: "Y(HIGH, LOW) = … V   Y(LOW, LOW) = … V",
    inputs: [{ id: "a", label: "Y (A = 5 V, B = 0 V)", placeholder: "V" }, { id: "b", label: "Y (A = 0 V, B = 0 V)", placeholder: "V" }],
    checks: [{ label: X("The higher input minus Vf", "الدخل الأعلى ناقص Vf", "Input tertinggi dikurangi Vf"), test: function (c) { return Q(c, "a", 4.3, "V"); } }, { label: X("Both LOW: pulled to 0 V", "الاثنان LOW: يُسحب إلى 0 V", "Keduanya LOW: ditarik ke 0 V"), test: function (c) { return Q(c, "b", 0, "V"); } }],
    hints: [X("5 − 0.7 = 4.3 V. The diode from B is reverse biased (its anode is at 0 V, below Y).", "‏5 − 0.7 = 4.3 V. دايود B عكسي (مصعده عند 0 V أقل من Y).", "5 − 0,7 = 4,3 V. Dioda dari B bias mundur (anodanya 0 V, di bawah Y).")]
  });

  /* ---------- level up ---------- */
  Instr.task(document.getElementById("l1"), {
    id: "basics-8-l1",
    title: X("Which way does the stripe point?", "إلى أين يشير الشريط؟", "Ke mana garis menunjuk?"),
    html: X("<p>A diode is in a line from the + supply to a load. The current must flow through the diode towards the load. Which end is the anode? Which end gets the stripe?</p>", "<p>دايود في خط من المصدر + إلى الحِمل. يجب أن يمر التيار عبر الدايود نحو الحِمل. أي طرف هو المصعد؟ وأي طرف عليه الشريط؟</p>", "<p>Sebuah dioda ada di jalur dari sumber + ke beban. Arus harus melewati dioda menuju beban. Ujung mana anoda? Ujung mana yang bergaris?</p>"),
    example: "anode: …   stripe: …",
    inputs: [{ id: "a", label: X("Anode (A) is at", "المصعد عند", "Anoda di"), options: [["src", X("the supply side", "جهة المصدر", "sisi sumber")], ["load", X("the load side", "جهة الحِمل", "sisi beban")]] }, { id: "k", label: X("The stripe (K) is at", "الشريط (K) عند", "Garis (K) di"), options: [["src", X("the supply side", "جهة المصدر", "sisi sumber")], ["load", X("the load side", "جهة الحِمل", "sisi beban")]] }],
    checks: [{ label: X("Anode: where the current comes from", "المصعد: من حيث يأتي التيار", "Anoda: asal arus"), test: function (c) { return c.val("a") === "src"; } }, { label: X("The stripe: where the current goes", "الشريط: إلى حيث يذهب التيار", "Garis: tujuan arus"), test: function (c) { return c.val("k") === "load"; } }],
    hints: [X("The triangle points the way of the current, to the bar. The bar is the stripe.", "المثلث يشير إلى اتجاه التيار نحو الشريط. والشريط هو K.", "Segitiga menunjuk arah arus, ke garis. Garis itu adalah K.")]
  });
  Instr.task(document.getElementById("l2"), {
    id: "basics-8-l2",
    title: X("Reverse protection", "الحماية من العكس", "Perlindungan polaritas"),
    html: X("<p>A 9 V battery feeds a 1 kΩ load through a series diode (Vf = 0.7 V). Find the load voltage and current. Then the battery is put in backwards: what is the load current?</p>", "<p>بطارية 9 V تغذي حِملاً 1 kΩ عبر دايود على التوالي (Vf = 0.7 V). أوجد جهد الحِمل وتياره. ثم توضع البطارية بالعكس: كم تيار الحِمل؟</p>", "<p>Baterai 9 V memberi daya beban 1 kΩ lewat dioda seri (Vf = 0,7 V). Cari tegangan dan arus beban. Lalu baterai dipasang terbalik: berapa arus beban?</p>"),
    example: "V = 8.3 V   I = …   backwards: …",
    inputs: [{ id: "v", label: X("Load V", "جهد الحِمل", "V beban"), placeholder: "V" }, { id: "i", label: X("Load I", "تيار الحِمل", "I beban"), placeholder: "mA" }, { id: "r", label: X("Backwards, load I", "معكوس، تيار الحِمل", "Terbalik, I beban"), placeholder: "mA" }],
    checks: [{ label: "V = 9 − 0.7", test: function (c) { return Q(c, "v", 8.3, "V"); } }, { label: "I", test: function (c) { return Q(c, "i", 0.0083, "A"); } }, { label: X("Backwards: no current", "معكوس: لا تيار", "Terbalik: tanpa arus"), test: function (c) { return Q(c, "r", 0, "A"); } }],
    hints: [X("8.3 V ÷ 1 kΩ = 8.3 mA.", "‏8.3 V ÷ 1 kΩ = 8.3 mA.", "8,3 V ÷ 1 kΩ = 8,3 mA.")]
  });
  Instr.task(document.getElementById("l3"), {
    id: "basics-8-l3",
    title: X("Schottky or silicon?", "شوتكي أم سيليكون؟", "Schottky atau silikon?"),
    html: X("<p>A 3.3 V supply feeds a load of 33 Ω through a diode. Work out the load voltage and the power wasted in the diode for a silicon diode (0.7 V) and for a Schottky diode (0.3 V).</p>", "<p>مصدر 3.3 V يغذي حِملاً 33 Ω عبر دايود. احسب جهد الحِمل والقدرة المهدورة في الدايود لدايود سيليكون (0.7 V) ولدايود شوتكي (0.3 V).</p>", "<p>Sumber 3,3 V memberi daya beban 33 Ω lewat dioda. Hitung tegangan beban dan daya terbuang di dioda untuk dioda silikon (0,7 V) dan Schottky (0,3 V).</p>"),
    example: "V(Si) = …   P(Si) = …   V(Sch) = …   P(Sch) = …",
    inputs: [{ id: "a", label: "V (Si)", placeholder: "V" }, { id: "b", label: "P (Si)", placeholder: "mW" }, { id: "c", label: "V (Schottky)", placeholder: "V" }, { id: "d", label: "P (Schottky)", placeholder: "mW" }],
    checks: [{ label: "V (Si) = 3.3 − 0.7", test: function (c) { return Q(c, "a", 2.6, "V"); } }, { label: "P (Si) = Vf × I", test: function (c) { return Q(c, "b", 0.7 * 2.6 / 33, "W", 0.03); } }, { label: "V (Schottky)", test: function (c) { return Q(c, "c", 3.0, "V"); } }, { label: "P (Schottky)", test: function (c) { return Q(c, "d", 0.3 * 3.0 / 33, "W", 0.03); } }],
    hints: [X("I = V(load) ÷ 33 Ω: 78.8 mA (Si), 90.9 mA (Schottky). P = Vf × I.", "‏I = V(الحِمل) ÷ 33 Ω: ‏78.8 mA (Si)، ‏90.9 mA (شوتكي). ‏P = Vf × I.", "I = V(beban) ÷ 33 Ω: 78,8 mA (Si), 90,9 mA (Schottky). P = Vf × I.")]
  });
})();

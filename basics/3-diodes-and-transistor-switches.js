/* Basic electronics, module 3 "Diodes, LEDs and transistor switches": LED and NPN switch try-its, checked tasks. */
(function () {
  "use strict";
  var T = window.I18N ? window.I18N.t : function (o) { return o.en; };
  var eng = Instr.eng, Q = Bench.checkQ;

  /* ---------- try it 1: LED ---------- */
  var LEDS = [{ n: { en: "red", ar: "أحمر", id: "merah" }, vf: 2.0, c: "#E2412E" }, { n: { en: "green", ar: "أخضر", id: "hijau" }, vf: 2.2, c: "#2E9E4F" }, { n: { en: "blue", ar: "أزرق", id: "biru" }, vf: 3.0, c: "#2563C9" }];
  var lb = document.getElementById("ledTry");
  var lp = document.createElement("div");
  lp.innerHTML = '<svg class="bench-pic" viewBox="0 0 520 200" role="img" aria-label="Supply, resistor R and an LED in a loop." data-label-ar="مصدر ومقاومة R و LED في حلقة." data-label-id="Sumber, resistor R dan LED dalam satu loop.">' +
    '<g stroke="#1B2A41" stroke-width="3" fill="none"><path d="M70 40 H190 M270 40 H400 V80 M400 110 V170 H70 V40"/></g>' +
    '<rect x="50" y="80" width="40" height="40" fill="#fff"/><path d="M50 88 H90" stroke="#2563C9" stroke-width="5"/><path d="M60 106 H80" stroke="#2563C9" stroke-width="9"/>' +
    '<text id="lVs" x="100" y="110" font-size="16" font-weight="800" fill="#2563C9">5 V</text>' +
    '<rect x="190" y="28" width="80" height="24" fill="#F0EAFA" stroke="#7A4BC2" stroke-width="3"/><text id="lR" x="230" y="76" font-size="15" font-weight="800" fill="#7A4BC2" text-anchor="middle">R</text>' +
    '<circle id="glow" cx="400" cy="95" r="34" fill="#E2412E" opacity="0"/>' +
    '<path id="ledTri" d="M384 80 H416 L400 110 Z" fill="#F2B8B8" stroke="#1B2A41" stroke-width="2.5"/><path d="M384 110 H416" stroke="#1B2A41" stroke-width="3"/>' +
    '<g stroke="#1B2A41" stroke-width="2" fill="#1B2A41"><path d="M422 88 L440 76"/><path d="M440 76 l-8 1 l4 6 z"/><path d="M424 102 L442 90"/><path d="M442 90 l-8 1 l4 6 z"/></g>' +
    '<text id="lI" x="235" y="160" font-size="16" font-weight="800" fill="#D9621E" text-anchor="middle">I</text></svg>';
  lb.appendChild(lp);
  var lbench = document.createElement("div"); lbench.className = "bench"; lb.appendChild(lbench);
  var lout = Bench.readout(lb);
  var sCol = Bench.slider(lbench, { label: { en: "LED colour", ar: "لون الـ LED", id: "Warna LED" }, list: [0, 1, 2], value: 0, fmt: function (i) { return T(LEDS[i].n) + " " + LEDS[i].vf.toFixed(1) + " V"; }, onInput: drawLed });
  var sVs = Bench.slider(lbench, { label: "Vs", min: 3, max: 12, step: 0.5, value: 5, fmt: function (v) { return v.toFixed(1) + " V"; }, onInput: drawLed });
  var sR = Bench.slider(lbench, { label: "R", list: Bench.series(Bench.E12, 47, 2200), value: 220, unit: "Ω", onInput: drawLed });
  function drawLed() {
    var L = LEDS[sCol.get()], vs = sVs.get(), r = sR.get(), i = Math.max(0, (vs - L.vf) / r);
    lp.querySelector("#lVs").textContent = vs.toFixed(1) + " V";
    lp.querySelector("#lR").textContent = "R = " + eng(r, "Ω", 3);
    lp.querySelector("#lI").textContent = "I = " + eng(i, "A", 3);
    var g = lp.querySelector("#glow"), burnt = i > 0.03;
    g.setAttribute("fill", L.c); g.setAttribute("opacity", burnt ? 0 : Math.min(0.8, i / 0.02 * 0.6));
    lp.querySelector("#ledTri").setAttribute("fill", burnt ? "#5A6B82" : L.c);
    var st = i > 0.03 ? ["bad", { en: "Too much: the LED burns out", ar: "كثير جداً: الـ LED يحترق", id: "Terlalu besar: LED terbakar" }] : i > 0.02 ? ["warn", { en: "Bright, but above 20 mA", ar: "ساطع، لكن فوق 20 mA", id: "Terang, tapi di atas 20 mA" }] : i < 0.002 ? ["warn", { en: "Very dim", ar: "خافت جداً", id: "Sangat redup" }] : ["good", { en: "Good: 2 to 20 mA", ar: "جيد: من 2 إلى 20 mA", id: "Bagus: 2 sampai 20 mA" }];
    lout.set([["I = (Vs − VF) ÷ R", eng(i, "A", 3), st[0]], [{ en: "Result", ar: "النتيجة", id: "Hasil" }, st[1], st[0]], ["P (R)", eng(i * i * r, "W", 3)]]);
  }
  drawLed();

  /* ---------- try it 2: NPN switch ---------- */
  var bb = document.getElementById("bjtTry");
  var bp = document.createElement("div");
  bp.innerHTML = '<svg class="bench-pic" viewBox="0 0 520 230" role="img" aria-label="Low-side NPN switch: 12 V, lamp, collector; emitter to GND; base through RB from a 5 V input." data-label-ar="مفتاح NPN في الجهة المنخفضة: ‏12 V، المصباح، المجمّع؛ الباعث إلى GND؛ القاعدة عبر RB من مدخل 5 V." data-label-id="Saklar NPN low-side: 12 V, lampu, kolektor; emitor ke GND; basis lewat RB dari input 5 V.">' +
    '<text x="330" y="20" font-size="14" font-weight="800" fill="#C62F2F" text-anchor="middle">+12 V</text>' +
    '<g stroke="#1B2A41" stroke-width="3" fill="none"><path d="M330 28 V48 M330 92 V120 M330 180 V210 M290 210 H370 M90 150 H140 M200 150 H290"/></g>' +
    '<circle id="lampGlow" cx="330" cy="70" r="36" fill="#F5D90A" opacity="0"/><circle cx="330" cy="70" r="22" fill="#fff" stroke="#1B2A41" stroke-width="3"/><path d="M314 54 L346 86 M346 54 L314 86" stroke="#1B2A41" stroke-width="2.5"/>' +
    '<text x="362" y="74" font-size="13" font-weight="700" fill="#1B2A41">100 mA</text>' +
    '<circle cx="320" cy="150" r="34" fill="#F5F9FD" stroke="#1B2A41" stroke-width="3"/><path d="M304 128 V172" stroke="#1B2A41" stroke-width="5"/><path d="M290 150 H304"/>' +
    '<path d="M304 138 L330 120 M304 162 L330 180" stroke="#1B2A41" stroke-width="3"/><path d="M330 180 l-12 -2 l5 -9 z" fill="#1B2A41"/>' +
    '<rect x="140" y="138" width="60" height="24" fill="#F0EAFA" stroke="#7A4BC2" stroke-width="3"/><text id="bR" x="170" y="128" font-size="14" font-weight="800" fill="#7A4BC2" text-anchor="middle">RB</text>' +
    '<rect id="inBox" x="22" y="134" width="68" height="32" rx="6" fill="#E3E8EF" stroke="#1B2A41" stroke-width="2"/><text id="inTxt" x="56" y="155" font-size="13" font-weight="800" fill="#1B2A41" text-anchor="middle">0 V</text>' +
    '<text x="330" y="226" font-size="12" font-weight="700" fill="#1B2A41" text-anchor="middle">GND</text>' +
    '<text id="tHot" x="372" y="160" font-size="13" font-weight="800" fill="#C62F2F"></text></svg>';
  bb.appendChild(bp);
  var bbench = document.createElement("div"); bbench.className = "bench"; bb.appendChild(bbench);
  var row = document.createElement("div"); row.className = "lab-row"; bbench.appendChild(row);
  var bout = Bench.readout(bb);
  var sw = Bench.toggle(row, { label: { en: "Input", ar: "المدخل", id: "Input" }, on: false, onText: "5 V", offText: "0 V", onInput: drawBjt });
  var sRb = Bench.slider(bbench, { label: "RB", list: Bench.series(Bench.E12, 100, 100000), value: 22000, unit: "Ω", onInput: drawBjt });
  function drawBjt() {
    var on = sw.get(), rb = sRb.get(), ib = on ? (5 - 0.7) / rb : 0, need = 0.1, ic, vce, cls, txt;
    if (!on) { ic = 0; vce = 12; cls = ""; txt = { en: "OFF", ar: "مفصول", id: "MATI" }; }
    else if (ib >= need / 10) { ic = need; vce = 0.1; cls = "good"; txt = { en: "Fully ON (saturated)", ar: "يعمل بالكامل (مشبع)", id: "Menyala penuh (saturasi)" }; }
    else if (ib * 100 >= need) { ic = need; vce = 0.35; cls = "warn"; txt = { en: "ON, but only just: another transistor may not be", ar: "يعمل بالكاد: ترانزستور آخر قد لا يعمل", id: "Menyala pas-pasan: transistor lain mungkin tidak" }; }
    else { ic = ib * 100; vce = 12 - ic * 120; cls = "bad"; txt = { en: "Half ON: lamp dim, transistor hot", ar: "نصف تشغيل: المصباح خافت والترانزستور ساخن", id: "Setengah menyala: lampu redup, transistor panas" }; }
    var pin = ib > 0.02;
    bp.querySelector("#lampGlow").setAttribute("opacity", (ic / need * 0.85).toFixed(2));
    bp.querySelector("#bR").textContent = "RB = " + eng(rb, "Ω", 3);
    bp.querySelector("#inBox").setAttribute("fill", on ? "#FFE8A3" : "#E3E8EF");
    bp.querySelector("#inTxt").textContent = on ? "5 V" : "0 V";
    bp.querySelector("#tHot").textContent = vce * ic > 0.25 ? T({ en: "hot!", ar: "ساخن!", id: "panas!" }) : "";
    bout.set([
      ["IB", eng(ib, "A", 3), pin ? "bad" : ""],
      ["IC", eng(ic, "A", 3)],
      ["VCE", eng(vce, "V", 3)],
      [{ en: "Heat in the transistor", ar: "الحرارة في الترانزستور", id: "Panas di transistor" }, eng(vce * ic, "W", 3), vce * ic > 0.25 ? "bad" : ""],
      [{ en: "State", ar: "الحالة", id: "Keadaan" }, pin ? { en: "IB above 20 mA: too much for a chip pin", ar: "‏IB فوق 20 mA: كثير على طرف الشريحة", id: "IB di atas 20 mA: terlalu besar untuk pin chip" } : txt, pin ? "bad" : cls]
    ]);
  }
  drawBjt();

  /* ---------- your turn ---------- */
  Instr.task(document.getElementById("t1"), {
    id: "basics-3-led",
    title: { en: "Resistor for a red LED", ar: "مقاومة لـ LED أحمر", id: "Resistor untuk LED merah" },
    html: { en: "<p>Supply 5 V. Red LED, V<sub>F</sub> = 2.0 V. You want 15 mA. Work out R. Then choose an E12 value: go <b>up</b> to the next value, so the current is a little smaller. What is the current with that value?</p>", ar: "<p>المصدر 5 V. ‏LED أحمر، V<sub>F</sub> = 2.0 V. تريد 15 mA. احسب R. ثم اختر قيمة E12: اصعد <b>للأعلى</b> إلى القيمة التالية، ليكون التيار أصغر قليلاً. كم التيار بتلك القيمة؟</p>", id: "<p>Sumber 5 V. LED merah, V<sub>F</sub> = 2,0 V. Kamu ingin 15 mA. Hitung R. Lalu pilih nilai E12: naik ke nilai <b>berikutnya</b>, supaya arusnya sedikit lebih kecil. Berapa arusnya dengan nilai itu?</p>" },
    example: "R = 200 Ω → E12: … → I = …",
    inputs: [{ id: "r", label: { en: "R (calculated)", ar: "R (محسوبة)", id: "R (hitungan)" }, placeholder: "Ω" }, { id: "e", label: "E12", options: [["180", "180 Ω"], ["220", "220 Ω"], ["270", "270 Ω"], ["330", "330 Ω"]] }, { id: "i", label: { en: "I with E12", ar: "I مع E12", id: "I dengan E12" }, placeholder: "mA" }],
    checks: [
      { label: "R = (Vs − VF) ÷ I", test: function (c) { return Q(c, "r", 200, "Ω"); } },
      { label: { en: "Next E12 value up", ar: "قيمة E12 التالية للأعلى", id: "Nilai E12 berikutnya ke atas" }, test: function (c) { var v = c.val("e"); return v === "220" || (v === "180" ? { en: "180 Ω gives more than 15 mA. Go up.", ar: "‏180 Ω تعطي أكثر من 15 mA. اصعد للأعلى.", id: "180 Ω memberi lebih dari 15 mA. Naik." } : false); } },
      { label: { en: "Current with 220 Ω", ar: "التيار مع 220 Ω", id: "Arus dengan 220 Ω" }, test: function (c) { return Q(c, "i", 3 / 220, "A"); } }
    ],
    hints: [{ en: "(5 − 2) ÷ 0.015 = 200 Ω.", ar: "‏(5 − 2) ÷ 0.015 = 200 Ω.", id: "(5 − 2) ÷ 0,015 = 200 Ω." }, { en: "3 V ÷ 220 Ω = ?", ar: "‏3 V ÷ 220 Ω = ؟", id: "3 V ÷ 220 Ω = ?" }]
  });

  Instr.task(document.getElementById("t2"), {
    id: "basics-3-bjt",
    title: { en: "Base resistor for a relay", ar: "مقاومة القاعدة لمُرحّل", id: "Resistor basis untuk relay" },
    html: { en: "<p>A 5 V pin switches a relay coil of 100 mA with an NPN transistor (h<sub>FE</sub> about 100). Use the rule I<sub>B</sub> = I<sub>C</sub> ÷ 10 and V<sub>BE</sub> = 0.7 V.</p>", ar: "<p>طرف 5 V يشغّل ملف مُرحّل 100 mA بترانزستور NPN ‏(h<sub>FE</sub> حوالي 100). استخدم القاعدة I<sub>B</sub> = I<sub>C</sub> ÷ 10 و V<sub>BE</sub> = 0.7 V.</p>", id: "<p>Pin 5 V menyalakan kumparan relay 100 mA dengan transistor NPN (h<sub>FE</sub> sekitar 100). Pakai aturan I<sub>B</sub> = I<sub>C</sub> ÷ 10 dan V<sub>BE</sub> = 0,7 V.</p>" },
    example: "IB = 10 mA   RB = … Ω",
    inputs: [{ id: "ib", label: "IB", placeholder: "mA" }, { id: "rb", label: "RB", placeholder: "Ω" }],
    checks: [
      { label: "IB = IC ÷ 10", test: function (c) { var r = Q(c, "ib", 0.01, "A"); return r === true || (Q(c, "ib", 0.001, "A") === true ? { en: "IC ÷ hFE is only just enough. Use IC ÷ 10.", ar: "‏IC ÷ hFE يكفي بالكاد. استخدم IC ÷ 10.", id: "IC ÷ hFE hanya pas-pasan. Pakai IC ÷ 10." } : r); } },
      { label: "RB = (5 − 0.7) ÷ IB", test: function (c) { return Q(c, "rb", 430, "Ω"); } }
    ],
    hints: [{ en: "100 mA ÷ 10 = 10 mA.", ar: "‏100 mA ÷ 10 = 10 mA.", id: "100 mA ÷ 10 = 10 mA." }, { en: "4.3 V ÷ 10 mA = ?", ar: "‏4.3 V ÷ 10 mA = ؟", id: "4,3 V ÷ 10 mA = ?" }]
  });

  var MOS = [["a", { en: "A: RDS(on) 0.04 Ω at VGS = 10 V only, VGS(th) 2 to 4 V", ar: "A: ‏RDS(on) 0.04 Ω عند VGS = 10 V فقط، VGS(th) من 2 إلى 4 V", id: "A: RDS(on) 0,04 Ω hanya pada VGS = 10 V, VGS(th) 2 sampai 4 V" }], ["b", { en: "B: logic-level, RDS(on) 0.03 Ω at VGS = 4.5 V", ar: "B: ‏logic-level، RDS(on) 0.03 Ω عند VGS = 4.5 V", id: "B: logic-level, RDS(on) 0,03 Ω pada VGS = 4,5 V" }], ["c", { en: "C: RDS(on) 0.5 Ω at VGS = 4.5 V", ar: "C: ‏RDS(on) 0.5 Ω عند VGS = 4.5 V", id: "C: RDS(on) 0,5 Ω pada VGS = 4,5 V" }]];
  Instr.task(document.getElementById("t3"), {
    id: "basics-3-mosfet",
    title: { en: "Choose a MOSFET for 2 A", ar: "اختر MOSFET لـ 2 A", id: "Pilih MOSFET untuk 2 A" },
    html: { en: "<p>A 5 V pin drives the gate. The load takes 2 A. Choose the best MOSFET, then work out its heat P = I² × R<sub>DS(on)</sub>.</p>", ar: "<p>طرف 5 V يقود البوابة. الحِمل يأخذ 2 A. اختر أفضل MOSFET، ثم احسب حرارته P = I² × R<sub>DS(on)</sub>.</p>", id: "<p>Pin 5 V menggerakkan gate. Beban mengambil 2 A. Pilih MOSFET terbaik, lalu hitung panasnya P = I² × R<sub>DS(on)</sub>.</p>" },
    example: "MOSFET: …   P = … W",
    inputs: [{ id: "m", label: "MOSFET", options: MOS }, { id: "p", label: "P", placeholder: "W" }],
    checks: [
      { label: { en: "Fully ON at 5 V, small RDS(on)", ar: "يعمل بالكامل عند 5 V، و RDS(on) صغيرة", id: "Menyala penuh di 5 V, RDS(on) kecil" }, test: function (c) { var v = c.val("m"); return v === "b" || (v === "a" ? { en: "A is only rated at 10 V. At 5 V it may be half ON.", ar: "A مقنّن فقط عند 10 V. عند 5 V قد يعمل نصف تشغيل.", id: "A hanya diukur pada 10 V. Di 5 V mungkin setengah menyala." } : v === "c" ? { en: "C works, but 0.5 Ω × 2² = 2 W: too hot.", ar: "C يعمل، لكن 0.5 Ω × 2² = 2 W: ساخن جداً.", id: "C bekerja, tapi 0,5 Ω × 2² = 2 W: terlalu panas." } : false); } },
      { label: "P = I² × RDS(on)", test: function (c) { return Q(c, "p", 0.12, "W"); } }
    ],
    hints: [{ en: "Only one line matches a 5 V gate and is small.", ar: "سطر واحد فقط يطابق بوابة 5 V وقيمته صغيرة.", id: "Hanya satu baris yang cocok untuk gate 5 V dan kecil." }, { en: "2 × 2 × 0.03 = ?", ar: "‏2 × 2 × 0.03 = ؟", id: "2 × 2 × 0,03 = ?" }]
  });

  Instr.task(document.getElementById("t4"), {
    id: "basics-3-flyback",
    title: { en: "Where does the flyback diode go?", ar: "أين يوضع دايود الحماية؟", id: "Di mana dioda flyback dipasang?" },
    html: { en: "<p>A low-side MOSFET switches a 12 V motor (like the picture in step 4). Where do you put the diode, and what does it stop?</p>", ar: "<p>‏MOSFET في الجهة المنخفضة يشغّل محركاً 12 V (مثل الصورة في الخطوة 4). أين تضع الدايود، وماذا يوقف؟</p>", id: "<p>MOSFET low-side menyalakan motor 12 V (seperti gambar di langkah 4). Di mana dioda dipasang, dan apa yang ditahannya?</p>" },
    inputs: [
      { id: "w", label: { en: "Place", ar: "المكان", id: "Tempat" }, options: [["series", { en: "In series with the motor", ar: "على التوالي مع المحرك", id: "Seri dengan motor" }], ["acrossUp", { en: "Across the motor, stripe to +12 V", ar: "على طرفي المحرك، الشريط إلى +12 V", id: "Di kedua ujung motor, garis ke +12 V" }], ["acrossDown", { en: "Across the motor, stripe to the drain", ar: "على طرفي المحرك، الشريط إلى المصرف", id: "Di kedua ujung motor, garis ke drain" }]] },
      { id: "s", label: { en: "It stops", ar: "يوقف", id: "Ia menahan" }, options: [["rev", { en: "the battery the wrong way round", ar: "البطارية المقلوبة", id: "baterai terbalik" }], ["spike", { en: "the spike when the motor is switched off", ar: "القفزة عند فصل المحرك", id: "lonjakan saat motor diputus" }], ["noise", { en: "noise on the gate", ar: "الضجيج على البوابة", id: "derau di gate" }]] }
    ],
    checks: [
      { label: { en: "Place", ar: "المكان", id: "Tempat" }, test: function (c) { var v = c.val("w"); return v === "acrossUp" || (v === "acrossDown" ? { en: "That way round it is a short circuit when the MOSFET is ON.", ar: "بهذا الاتجاه تصبح دائرة قصر عندما يعمل الـ MOSFET.", id: "Dengan arah itu terjadi korsleting saat MOSFET menyala." } : false); } },
      { label: { en: "What it stops", ar: "ماذا يوقف", id: "Yang ditahan" }, test: function (c) { return c.val("s") === "spike"; } }
    ],
    hints: [{ en: "In normal use the diode must NOT conduct. It only conducts the coil current after switch-off.", ar: "في الاستخدام العادي يجب ألا يوصل الدايود. يوصل تيار الملف فقط بعد الفصل.", id: "Saat normal dioda TIDAK boleh menghantar. Ia hanya menghantar arus kumparan setelah diputus." }]
  });

  /* ---------- level up ---------- */
  Instr.task(document.getElementById("l1"), {
    id: "basics-3-l1",
    title: { en: "A blue LED on 9 V", ar: "‏LED أزرق على 9 V", id: "LED biru pada 9 V" },
    html: { en: "<p>Blue LED: V<sub>F</sub> = 3.0 V, 20 mA. Battery 9 V. Work out R. Which leg of the LED goes to +?</p>", ar: "<p>‏LED أزرق: V<sub>F</sub> = 3.0 V، و 20 mA. بطارية 9 V. احسب R. أي رِجل من الـ LED تذهب إلى +؟</p>", id: "<p>LED biru: V<sub>F</sub> = 3,0 V, 20 mA. Baterai 9 V. Hitung R. Kaki LED yang mana ke +?</p>" },
    example: "R = … Ω",
    inputs: [{ id: "r", label: "R", placeholder: "Ω" }, { id: "l", label: { en: "To +", ar: "إلى +", id: "Ke +" }, options: [["long", { en: "long leg (anode)", ar: "الرِجل الطويلة (المصعد)", id: "kaki panjang (anoda)" }], ["short", { en: "short leg (cathode)", ar: "الرِجل القصيرة (المهبط)", id: "kaki pendek (katoda)" }]] }],
    checks: [
      { label: "R = (9 − 3) ÷ 20 mA", test: function (c) { return Q(c, "r", 300, "Ω"); } },
      { label: { en: "Polarity", ar: "القطبية", id: "Polaritas" }, test: function (c) { return c.val("l") === "long"; } }
    ],
    hints: [{ en: "6 V ÷ 0.02 A = ?", ar: "‏6 V ÷ 0.02 A = ؟", id: "6 V ÷ 0,02 A = ?" }]
  });

  Instr.task(document.getElementById("l2"), {
    id: "basics-3-l2",
    title: { en: "Zener reference", ar: "مرجع زينر", id: "Acuan zener" },
    html: { en: "<p>12 V in. A 5.1 V zener makes 5.1 V for a load of 10 mA. The zener itself needs 5 mA. Work out the series resistor and its power.</p>", ar: "<p>الدخل 12 V. دايود زينر 5.1 V يصنع 5.1 V لحِمل 10 mA. الزينر نفسه يحتاج 5 mA. احسب مقاومة التوالي وقدرتها.</p>", id: "<p>Masuk 12 V. Zener 5,1 V membuat 5,1 V untuk beban 10 mA. Zener sendiri butuh 5 mA. Hitung resistor seri dan dayanya.</p>" },
    example: "R = … Ω   P = … W",
    inputs: [{ id: "r", label: "R", placeholder: "Ω" }, { id: "p", label: "P (R)", placeholder: "W" }],
    checks: [
      { label: "R = (12 − 5.1) ÷ (10 + 5) mA", test: function (c) { return Q(c, "r", 6.9 / 0.015, "Ω"); } },
      { label: "P = V × I", test: function (c) { return Q(c, "p", 6.9 * 0.015, "W", 0.03); } }
    ],
    hints: [{ en: "The resistor carries both currents: 15 mA. It has 12 − 5.1 = 6.9 V on it.", ar: "المقاومة تحمل التيارين معاً: 15 mA. وعليها 12 − 5.1 = 6.9 V.", id: "Resistor membawa kedua arus: 15 mA. Tegangannya 12 − 5,1 = 6,9 V." }]
  });

  Instr.task(document.getElementById("l3"), {
    id: "basics-3-l3",
    title: { en: "MOSFET temperature", ar: "حرارة الـ MOSFET", id: "Suhu MOSFET" },
    html: { en: "<p>R<sub>DS(on)</sub> = 0.02 Ω. No heatsink: R<sub>θJA</sub> = 62 °C/W. Room 25 °C. Junction maximum 150 °C, but keep it below 125 °C. Work out P and the junction temperature at 5 A. Then at 10 A: is it OK without a heatsink?</p>", ar: "<p>R<sub>DS(on)</sub> = 0.02 Ω. بدون مشتت حرارة: R<sub>θJA</sub> = 62 °C/W. الغرفة 25 °C. أقصى حرارة للوصلة 150 °C، لكن أبقها تحت 125 °C. احسب P وحرارة الوصلة عند 5 A. ثم عند 10 A: هل هو مقبول بدون مشتت؟</p>", id: "<p>R<sub>DS(on)</sub> = 0,02 Ω. Tanpa heatsink: R<sub>θJA</sub> = 62 °C/W. Ruangan 25 °C. Junction maksimum 150 °C, tapi jaga di bawah 125 °C. Hitung P dan suhu junction pada 5 A. Lalu pada 10 A: apakah aman tanpa heatsink?</p>" },
    example: "P = 0.5 W   Tj = 25 + P × 62 = … °C",
    inputs: [{ id: "p", label: "P (5 A)", placeholder: "W" }, { id: "t", label: { en: "Tj (5 A), number in °C", ar: "Tj (5 A)، رقم بالـ °C", id: "Tj (5 A), angka dalam °C" }, placeholder: "°C" }, { id: "ok", label: { en: "10 A without heatsink?", ar: "‏10 A بدون مشتت؟", id: "10 A tanpa heatsink?" }, options: [["ok", { en: "OK", ar: "مقبول", id: "Aman" }], ["no", { en: "Too hot: add a heatsink", ar: "ساخن جداً: أضف مشتتاً", id: "Terlalu panas: tambah heatsink" }]] }],
    checks: [
      { label: "P = 5² × 0.02", test: function (c) { return Q(c, "p", 0.5, "W"); } },
      { label: "Tj = 25 + P × 62", test: function (c) { var n = parseFloat(String(c.val("t")).replace(",", ".")); return Math.abs(n - 56) <= 1.5 || false; } },
      { label: { en: "10 A: 2 W × 62 = 124 °C rise", ar: "‏10 A: ‏2 W × 62 = ارتفاع 124 °C", id: "10 A: 2 W × 62 = naik 124 °C" }, test: function (c) { return c.val("ok") === "no"; } }
    ],
    hints: [{ en: "Twice the current gives four times the heat: I².", ar: "ضعف التيار يعطي أربعة أضعاف الحرارة: I².", id: "Arus dua kali memberi panas empat kali: I²." }, { en: "At 10 A: 25 + 124 = 149 °C.", ar: "عند 10 A: ‏25 + 124 = 149 °C.", id: "Pada 10 A: 25 + 124 = 149 °C." }]
  });
})();

/* Basic electronics, module 6 "The capacitor": charge curve and the checked tasks. */
(function () {
  "use strict";
  var eng = Instr.eng, Q = Bench.checkQ;
  function X(en, ar, id) { return { en: en, ar: ar, id: id }; }

  /* ---------- try it: charge curve, fixed 0..10 s axis ---------- */
  var box = document.getElementById("rcTry");
  var X0 = 50, X1 = 500, Y0 = 200, Y1 = 30, TMAX = 10, VS = 9;
  var pic = document.createElement("div");
  var grid = "";
  for (var s = 0; s <= TMAX; s += 1) { var gx = X0 + s / TMAX * (X1 - X0); grid += '<path d="M' + gx + " " + Y0 + " V" + Y1 + '" stroke="#E3E8EF"/><text x="' + gx + '" y="' + (Y0 + 18) + '" font-size="12" fill="#5A6B82" text-anchor="middle">' + s + "</text>"; }
  pic.innerHTML = '<svg class="bench-pic" viewBox="0 0 520 240" role="img" aria-label="Graph of the capacitor voltage against time, 0 to 10 seconds. The curve rises fast, then slower, towards 9 V." data-label-ar="رسم جهد المكثف مقابل الزمن من 0 إلى 10 ثوانٍ. المنحنى يرتفع بسرعة ثم ببطء نحو 9 V." data-label-id="Grafik tegangan kapasitor terhadap waktu, 0 sampai 10 detik. Kurva naik cepat, lalu melambat, menuju 9 V.">' +
    grid + '<path d="M' + X0 + " " + Y1 + " H" + X1 + '" stroke="#9AA7B8" stroke-dasharray="5 4"/>' +
    '<path d="M' + X0 + " " + Y0 + " H" + X1 + " M" + X0 + " " + Y0 + " V" + (Y1 - 10) + '" stroke="#1B2A41" stroke-width="2"/>' +
    '<text x="' + (X0 - 8) + '" y="' + (Y1 + 4) + '" font-size="12" font-weight="700" fill="#1B2A41" text-anchor="end">9 V</text><text x="' + (X0 - 8) + '" y="' + (Y0 + 4) + '" font-size="12" font-weight="700" fill="#1B2A41" text-anchor="end">0</text>' +
    '<text x="' + X1 + '" y="' + (Y0 + 36) + '" font-size="12" font-weight="700" fill="#5A6B82" text-anchor="end">t (s)</text>' +
    '<path id="tauLine" stroke="#D9621E" stroke-width="2" stroke-dasharray="6 4" fill="none"/><text id="tauTxt" font-size="13" font-weight="800" fill="#D9621E" text-anchor="middle">τ</text>' +
    '<path id="curve" stroke="#2563C9" stroke-width="4" fill="none"/><circle id="dot" r="7" fill="#D9621E" stroke="#fff" stroke-width="2"/></svg>';
  box.appendChild(pic);
  var bench = document.createElement("div"); bench.className = "bench"; box.appendChild(bench);
  var out = Bench.readout(box);
  var sR = Bench.slider(bench, { label: "R", list: Bench.series(Bench.E12, 1000, 100000), value: 10000, unit: "Ω", onInput: draw });
  var sC = Bench.slider(bench, { label: "C", list: [1e-6, 2.2e-6, 4.7e-6, 10e-6, 22e-6, 47e-6, 100e-6, 220e-6, 470e-6], value: 100e-6, unit: "F", onInput: draw });
  var sT = Bench.slider(bench, { label: { en: "Time t", ar: "الزمن t", id: "Waktu t" }, min: 0, max: TMAX, step: 0.05, value: 1, fmt: function (v) { return v.toFixed(2) + " s"; }, onInput: draw });
  function px(t) { return X0 + Math.min(t, TMAX) / TMAX * (X1 - X0); }
  function py(v) { return Y0 - v / VS * (Y0 - Y1); }
  function draw() {
    var tau = sR.get() * sC.get(), t = sT.get(), d = "M" + X0 + " " + Y0;
    for (var k = 1; k <= 200; k++) { var tt = k / 200 * TMAX; d += " L" + px(tt).toFixed(1) + " " + py(VS * (1 - Math.exp(-tt / tau))).toFixed(1); }
    pic.querySelector("#curve").setAttribute("d", d);
    var v = VS * (1 - Math.exp(-t / tau));
    var dot = pic.querySelector("#dot"); dot.setAttribute("cx", px(t)); dot.setAttribute("cy", py(v));
    var tl = pic.querySelector("#tauLine"), tt2 = pic.querySelector("#tauTxt");
    if (tau <= TMAX) { var x = px(tau); tl.setAttribute("d", "M" + x + " " + Y0 + " V" + py(VS * 0.632) + " H" + X0); tt2.setAttribute("x", x); tt2.setAttribute("y", Y0 - 6); tt2.textContent = "τ"; }
    else { tl.setAttribute("d", ""); tt2.textContent = ""; }
    out.set([
      ["τ = R × C", eng(tau, "s", 3)],
      ["5 τ", eng(5 * tau, "s", 3)],
      ["t ÷ τ", (t / tau).toFixed(2)],
      ["Vc", eng(v, "V", 3) + " (" + Math.round(v / VS * 100) + " %)", Math.abs(t / tau - 1) < 0.03 ? "good" : ""]
    ]);
  }
  draw();

  
  /* ---------- your turn ---------- */
  Instr.task(document.getElementById("t1"), {
    id: "basics-6-tau",
    title: X("Time constant", "ثابت الزمن", "Konstanta waktu"),
    html: X("<p>9 V charges a 100 µF capacitor through 10 kΩ. Find τ, the time to be (almost) full, and the voltage after 1 τ.</p>", "<p>‏9 V تشحن مكثفاً 100 µF عبر 10 kΩ. أوجد τ، والزمن ليمتلئ (تقريباً)، والجهد بعد 1 τ.</p>", "<p>9 V mengisi kapasitor 100 µF lewat 10 kΩ. Cari τ, waktu sampai (hampir) penuh, dan tegangan setelah 1 τ.</p>"),
    example: "τ = 1 s   5 τ = …   V(1 τ) = …",
    inputs: [{ id: "t", label: "τ", placeholder: "s" }, { id: "f", label: "5 τ", placeholder: "s" }, { id: "v", label: "V (1 τ)", placeholder: "V" }],
    checks: [{ label: "τ = R × C", test: function (c) { return Q(c, "t", 1, "s"); } }, { label: X("Full after 5 τ", "ممتلئ بعد 5 τ", "Penuh setelah 5 τ"), test: function (c) { return Q(c, "f", 5, "s"); } }, { label: X("63 % of 9 V", "‏63 % من 9 V", "63 % dari 9 V"), test: function (c) { return Q(c, "v", 9 * (1 - Math.exp(-1)), "V", 0.015); } }],
    hints: [X("10 kΩ × 100 µF = 1000 ms.", "‏10 kΩ × 100 µF = 1000 ms.", "10 kΩ × 100 µF = 1000 ms."), X("0.632 × 9 V = ?", "‏0.632 × 9 V = ؟", "0,632 × 9 V = ?")]
  });
  Instr.task(document.getElementById("t2"), {
    id: "basics-6-values",
    title: X("Capacitor values", "قيم المكثفات", "Nilai kapasitor"),
    html: X("<p>a) A chip capacitor is marked <code>104</code> (pF). b) 10 µF and 22 µF are in parallel. c) Two 10 µF are in series. Give each value.</p>", "<p>أ) مكثف شريحة مكتوب عليه <code>104</code> (pF). ب) مكثفان 10 µF و 22 µF على التوازي. ج) مكثفان 10 µF على التوالي. أعطِ كل قيمة.</p>", "<p>a) Kapasitor chip bertanda <code>104</code> (pF). b) 10 µF dan 22 µF paralel. c) Dua 10 µF seri. Beri tiap nilai.</p>"),
    example: "a = 100 nF   b = …   c = …",
    inputs: [{ id: "a", label: "a", placeholder: "nF" }, { id: "b", label: "b", placeholder: "µF" }, { id: "c", label: "c", placeholder: "µF" }],
    checks: [{ label: "a", test: function (c) { return Q(c, "a", 100e-9, "F", 0.001); } }, { label: "b = C1 + C2", test: function (c) { return Q(c, "b", 32e-6, "F", 0.001); } }, { label: "c", test: function (c) { return Q(c, "c", 5e-6, "F", 0.001); } }],
    hints: [X("104 = 10 and 4 zeros = 100 000 pF = 100 nF.", "‏104 = 10 و 4 أصفار = 100 000 pF = 100 nF.", "104 = 10 dan 4 nol = 100 000 pF = 100 nF."), X("Series capacitors act like parallel resistors.", "المكثفات على التوالي تتصرف مثل المقاومات على التوازي.", "Kapasitor seri berperilaku seperti resistor paralel.")]
  });
  Instr.task(document.getElementById("t3"), {
    id: "basics-6-filter",
    title: X("RC low-pass filter", "مرشح RC للتمرير المنخفض", "Filter RC low-pass"),
    html: X("<p>R = 1.6 kΩ, C = 100 nF. Find the cut-off frequency. Then: a 10 kHz noise signal comes in. Does it pass, or does it get smaller?</p>", "<p>‏R = 1.6 kΩ، و C = 100 nF. أوجد تردد القطع. ثم: تدخل إشارة ضجيج 10 kHz. هل تمر أم تصغر؟</p>", "<p>R = 1,6 kΩ, C = 100 nF. Cari frekuensi cut-off. Lalu: sinyal derau 10 kHz masuk. Apakah lewat, atau mengecil?</p>"),
    example: "fc ≈ 1 kHz",
    inputs: [{ id: "f", label: "fc", placeholder: "Hz" }, { id: "n", label: "10 kHz", options: [["pass", X("passes", "تمر", "lewat")], ["small", X("gets smaller", "تصغر", "mengecil")]] }],
    checks: [{ label: "fc = 1 ÷ (2π R C)", test: function (c) { return Q(c, "f", 1 / (2 * Math.PI * 1600 * 100e-9), "Hz", 0.03); } }, { label: X("10 kHz is above fc", "‏10 kHz فوق fc", "10 kHz di atas fc"), test: function (c) { return c.val("n") === "small"; } }],
    hints: [X("2 × 3.14 × 1600 × 0.0000001 = 0.001. 1 ÷ 0.001 = ?", "‏2 × 3.14 × 1600 × 0.0000001 = 0.001. ‏1 ÷ 0.001 = ؟", "2 × 3,14 × 1600 × 0,0000001 = 0,001. 1 ÷ 0,001 = ?")]
  });

  /* ---------- level up ---------- */
  Instr.task(document.getElementById("l1"), {
    id: "basics-6-l1",
    title: X("Pick a safe capacitor", "اختر مكثفاً آمناً", "Pilih kapasitor yang aman"),
    html: X("<p>The circuit runs on 12 V. You need a 100 µF electrolytic. Which voltage rating do you buy? Where does the stripe go?</p>", "<p>الدائرة تعمل على 12 V. تحتاج مكثفاً إلكتروليتياً 100 µF. أي جهد مقنّن تشتري؟ إلى أين يذهب الشريط؟</p>", "<p>Rangkaian bekerja pada 12 V. Kamu perlu kapasitor elektrolit 100 µF. Rating tegangan berapa yang dibeli? Ke mana garisnya?</p>"),
    example: "25 V, stripe to GND",
    inputs: [{ id: "v", label: X("Voltage rating", "الجهد المقنّن", "Rating tegangan"), options: [["6", "6.3 V"], ["10", "10 V"], ["16", "16 V"], ["25", "25 V"]] }, { id: "s", label: X("Stripe (−) goes to", "الشريط (−) يذهب إلى", "Garis (−) ke"), options: [["gnd", "GND (0 V)"], ["12", "+12 V"]] }],
    checks: [{ label: X("At least 1.5 × 12 V", "على الأقل 1.5 × 12 V", "Minimal 1,5 × 12 V"), test: function (c) { var v = c.val("v"); return v === "25" || (v === "16" ? X("16 V is only 1.33 × 12 V. Take the next one.", "‏16 V هي 1.33 × 12 V فقط. خذ التالية.", "16 V hanya 1,33 × 12 V. Ambil yang berikutnya.") : false); } }, { label: X("Polarity", "القطبية", "Polaritas"), test: function (c) { return c.val("s") === "gnd"; } }],
    hints: [X("1.5 × 12 V = 18 V. Which rating is the first one above 18 V?", "‏1.5 × 12 V = 18 V. ما أول جهد مقنّن فوق 18 V؟", "1,5 × 12 V = 18 V. Rating mana yang pertama di atas 18 V?")]
  });
  Instr.task(document.getElementById("l2"), {
    id: "basics-6-l2",
    title: X("Empty a capacitor safely", "فرّغ مكثفاً بأمان", "Kosongkan kapasitor dengan aman"),
    html: X("<p>A 220 µF capacitor holds 10 V. You empty it through a 4.7 kΩ resistor. Find τ. What voltage is left after 2 τ?</p>", "<p>مكثف 220 µF فيه 10 V. تفرّغه عبر مقاومة 4.7 kΩ. أوجد τ. كم يبقى من الجهد بعد 2 τ؟</p>", "<p>Kapasitor 220 µF menyimpan 10 V. Kamu mengosongkannya lewat resistor 4,7 kΩ. Cari τ. Berapa tegangan tersisa setelah 2 τ?</p>"),
    example: "τ ≈ 1 s   V(2 τ) = … V",
    inputs: [{ id: "t", label: "τ", placeholder: "s" }, { id: "v", label: "V (2 τ)", placeholder: "V" }],
    checks: [{ label: "τ", test: function (c) { return Q(c, "t", 4700 * 220e-6, "s"); } }, { label: X("14 % left after 2 τ", "يبقى 14 % بعد 2 τ", "Tersisa 14 % setelah 2 τ"), test: function (c) { return Q(c, "v", 10 * Math.exp(-2), "V", 0.04); } }],
    hints: [X("4.7 kΩ × 220 µF = 1034 ms.", "‏4.7 kΩ × 220 µF = 1034 ms.", "4,7 kΩ × 220 µF = 1034 ms."), X("Discharging: after 2 τ, 13.5 % is left.", "التفريغ: بعد 2 τ يبقى 13.5 %.", "Mengosongkan: setelah 2 τ, tersisa 13,5 %.")]
  });
  var Rx = 1 / (2 * Math.PI * 1000 * 10e-9);
  Instr.task(document.getElementById("l3"), {
    id: "basics-6-l3",
    title: X("Design a 1 kHz low-pass filter", "صمّم مرشح تمرير منخفض 1 kHz", "Rancang filter low-pass 1 kHz"),
    html: X("<p>You want fc = 1 kHz. You have C = 10 nF. Work out the exact R. Choose the nearest E12 value. Work out the real fc with that value.</p>", "<p>تريد fc = 1 kHz. لديك C = 10 nF. احسب R الدقيقة. اختر أقرب قيمة E12. احسب fc الحقيقي بتلك القيمة.</p>", "<p>Kamu ingin fc = 1 kHz. Kamu punya C = 10 nF. Hitung R yang tepat. Pilih nilai E12 terdekat. Hitung fc sebenarnya dengan nilai itu.</p>"),
    example: "R = 15.9 kΩ → E12: … → fc = …",
    inputs: [{ id: "r", label: X("Exact R", "R الدقيقة", "R tepat"), placeholder: "kΩ" }, { id: "e", label: "E12", placeholder: "kΩ" }, { id: "f", label: X("Real fc", "fc الحقيقي", "fc sebenarnya"), placeholder: "Hz" }],
    checks: [{ label: "R = 1 ÷ (2π fc C)", test: function (c) { return Q(c, "r", Rx, "Ω", 0.02); } }, { label: X("Nearest E12 value", "أقرب قيمة E12", "Nilai E12 terdekat"), test: function (c) { return Q(c, "e", 15000, "Ω", 0.001); } }, { label: X("fc with the E12 value", "fc بقيمة E12", "fc dengan nilai E12"), test: function (c) { return Q(c, "f", 1 / (2 * Math.PI * 15000 * 10e-9), "Hz", 0.02); } }],
    hints: [X("R = 1 ÷ (6.283 × 1000 × 0.00000001) = 15 915 Ω.", "‏R = 1 ÷ (6.283 × 1000 × 0.00000001) = 15 915 Ω.", "R = 1 ÷ (6,283 × 1000 × 0,00000001) = 15 915 Ω."), X("E12 near 15.9: 15 or 18. 15 is closer.", "قيم E12 قرب 15.9: 15 أو 18. الـ 15 أقرب.", "E12 dekat 15,9: 15 atau 18. 15 lebih dekat.")]
  });
})();

// Capacitor lab (moved in from capacitor-lab.html)
(function () {
  var SVGNS = "http://www.w3.org/2000/svg";
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function fmt(n) {
    if (!isFinite(n)) return "–";
    return parseFloat(n.toPrecision(12)).toLocaleString("en-US", { maximumFractionDigits: 15 });
  }

  var cpMode = "charge", cpQ = 0, cpOffset = 0, cpLast = null;
  var cpC = document.getElementById("cp-c");
  var cpBlade = document.getElementById("cp-blade");
  var cpDotsG = document.getElementById("cp-dots");
  var cpPlus = document.getElementById("cp-plus"), cpMinus = document.getElementById("cp-minus");
  var cpWater = document.getElementById("cp-water"), cpTank = document.getElementById("cp-tank");
  var cpGlow = document.getElementById("cp-glow"), cpLed = document.getElementById("cp-led");
  var cpBar = document.getElementById("cp-bar"), cpSay = document.getElementById("cp-say");
  var cpBtnC = document.getElementById("cp-charge"), cpBtnD = document.getElementById("cp-discharge");
  // Current paths, each starting where conventional current leaves the + side.
  var cpPaths = {
    charge: [[80, 250], [80, 50], [270, 50], [320, 80], [320, 250], [80, 250]],
    discharge: [[320, 250], [320, 80], [370, 50], [560, 50], [560, 250], [320, 250]]
  };
  function pathLen(pts) {
    var L = 0;
    for (var i = 0; i < pts.length - 1; i++) L += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    return L;
  }
  function pathPoint(pts, d, L) {
    d = ((d % L) + L) % L;
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[i], b = pts[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (d <= len) { var t = d / len; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
      d -= len;
    }
    return pts[0];
  }
  var cpDots = [];
  for (var j = 0; j < 30; j++) {
    var cd = document.createElementNS(SVGNS, "circle");
    cd.setAttribute("r", "5");
    cpDotsG.appendChild(cd);
    cpDots.push(cd);
  }
  function cpTau() { return parseInt(cpC.value, 10) / 1000 * 5; } // seconds: bigger capacitor, slower
  function cpDrawDots(flow) {
    var pts = cpPaths[cpMode], L = pathLen(pts), gap = L / cpDots.length;
    for (var i = 0; i < cpDots.length; i++) {
      var p = pathPoint(pts, cpOffset + i * gap, L);
      var hidden = flow < 0.03 ||
        (p[0] === 80 && p[1] > 108 && p[1] < 192) ||      // inside the battery
        (p[0] === 320 && p[1] > 132 && p[1] < 168);        // between the plates
      cpDots[i].setAttribute("cx", p[0].toFixed(1));
      cpDots[i].setAttribute("cy", p[1].toFixed(1));
      cpDots[i].setAttribute("opacity", hidden ? 0 : Math.min(1, 0.25 + flow).toFixed(2));
    }
  }
  function cpDraw(flow) {
    var C = parseInt(cpC.value, 10);
    var tw = 30 + C / 1000 * 50;
    cpTank.setAttribute("width", tw.toFixed(0));
    cpTank.setAttribute("x", (460 - tw / 2).toFixed(0));
    cpWater.setAttribute("x", (463 - tw / 2).toFixed(0));
    cpWater.setAttribute("width", (tw - 6).toFixed(0));
    cpWater.setAttribute("height", (cpQ * 94).toFixed(1));
    cpWater.setAttribute("y", (204 - cpQ * 94).toFixed(1));
    // charges sitting on the plates: a bigger capacitor holds more of them
    var marks = Math.round(cpQ * C / 100), plus = "", minus = "";
    for (var i = 0; i < marks; i++) {
      var x = 264 + (i + 0.5) * (112 / Math.max(marks, 4));
      plus += '<text x="' + x.toFixed(1) + '" y="130">+</text>';
      minus += '<text x="' + x.toFixed(1) + '" y="182">−</text>';
    }
    cpPlus.innerHTML = plus; cpMinus.innerHTML = minus;
    var V = cpQ * 6;
    var led = cpMode === "discharge" ? cpQ : 0;
    cpGlow.setAttribute("opacity", (led * 0.8).toFixed(2));
    cpLed.setAttribute("fill", led > 0.08 ? "#FFE45C" : "#EFEBD2");
    document.getElementById("cp-ledtext").textContent = led > 0.6 ? I18N.t({en:"bright",ar:"ساطع",id:"terang"}) : led > 0.25 ? I18N.t({en:"on",ar:"مضاء",id:"nyala"}) : led > 0.08 ? I18N.t({en:"dim",ar:"خافت",id:"redup"}) : I18N.t({en:"off",ar:"مطفأ",id:"mati"});
    cpBar.style.width = (cpQ * 100).toFixed(0) + "%";
    var pct = Math.round(cpQ * 100), msg;
    if (cpMode === "charge") msg = pct >= 99 ? I18N.t({"en":"<mark>Full!</mark> The capacitor now holds 6 V, like the battery.","ar":"<mark>ممتلئ!</mark> يحمل المكثف الآن 6 فولت، مثل البطارية.","id":"<mark>Penuh!</mark> Kapasitor sekarang menyimpan 6 V, seperti baterai."}) : I18N.f({en:"Charging… <mark>{p}% full</mark>, {v} V",ar:"جارٍ الشحن… <mark>{p}% ممتلئ</mark>، {v} فولت",id:"Mengisi… <mark>{p}% penuh</mark>, {v} V"},{p:pct,v:fmt(Math.round(V * 10) / 10)});
    else msg = pct <= 1 ? I18N.t({"en":"<mark>Empty.</mark> All the stored charge has been used.","ar":"<mark>فارغ.</mark> استُخدمت كل الشحنة المخزنة.","id":"<mark>Kosong.</mark> Semua muatan yang tersimpan sudah terpakai."}) : I18N.f({en:"Discharging… the stored charge lights the LED: <mark>{p}% left</mark>, {v} V",ar:"جارٍ التفريغ… الشحنة المخزنة تضيء LED: <mark>{p}% متبقٍّ</mark>، {v} فولت",id:"Mengosongkan… muatan tersimpan menyalakan LED: <mark>{p}% tersisa</mark>, {v} V"},{p:pct,v:fmt(Math.round(V * 10) / 10)});
    cpSay.innerHTML = msg;
    cpDrawDots(flow);
  }
  function cpTick(t) {
    var dt = cpLast === null ? 0 : Math.min(0.05, (t - cpLast) / 1000);
    cpLast = t;
    var tau = cpTau();
    if (cpMode === "charge") cpQ += (1 - cpQ) * (dt / tau);
    else cpQ -= cpQ * (dt / tau);
    if (cpQ > 0.995) cpQ = 1;
    if (cpQ < 0.005) cpQ = 0;
    var flow = cpMode === "charge" ? 1 - cpQ : cpQ; // current is biggest at the start
    if (!reduceMotion) cpOffset += (30 + 250 * flow) * dt;
    cpDraw(reduceMotion ? 0 : flow);
    requestAnimationFrame(cpTick);
  }
  function cpSet(mode) {
    cpMode = mode;
    cpBtnC.setAttribute("aria-pressed", mode === "charge");
    cpBtnD.setAttribute("aria-pressed", mode === "discharge");
    cpBlade.setAttribute("x2", mode === "charge" ? 270 : 370);
    cpOffset = 0;
  }
  cpBtnC.addEventListener("click", function () { cpSet("charge"); });
  cpBtnD.addEventListener("click", function () { cpSet("discharge"); });
  cpC.addEventListener("input", function () {
    document.getElementById("cp-cval").textContent = cpC.value + " µF";
    document.getElementById("cp-ctext").textContent = cpC.value + " µF";
  });
  cpSet("charge");
  requestAnimationFrame(cpTick);
})();

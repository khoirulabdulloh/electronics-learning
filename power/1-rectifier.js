/* Power analog, module 1 "Rectifier and filter": rectifier try-it and checked tasks. */
(function () {
  "use strict";
  var T = window.I18N ? window.I18N.t : function (o) { return o.en; };
  var eng = Instr.eng, Q = Bench.checkQ;

  /* ---------- try it: rectifier with a filter capacitor ---------- */
  var root = document.getElementById("rectTry");
  var pic = document.createElement("div");
  pic.innerHTML = '<svg class="bench-pic" viewBox="0 0 520 220" role="img" aria-label="Output voltage of a rectifier with a filter capacitor over two mains cycles." data-label-ar="جهد خرج مقوّم مع مكثف ترشيح خلال دورتين." data-label-id="Tegangan keluaran penyearah dengan kapasitor filter selama dua siklus.">' +
    '<rect x="40" y="10" width="460" height="180" fill="#fff" stroke="#D3DFEC"/>' +
    '<path d="M40 100 H500" stroke="#D3DFEC"/>' +
    '<path id="rcIn" d="" fill="none" stroke="#9DB3CC" stroke-width="2" stroke-dasharray="5 4"/>' +
    '<path id="rcOut" d="" fill="none" stroke="#C62F2F" stroke-width="3"/>' +
    '<text x="34" y="190" font-size="12" text-anchor="end" fill="#4A5A72">0 V</text>' +
    '<text id="rcTop" x="34" y="24" font-size="12" text-anchor="end" fill="#4A5A72"></text>' +
    '<text x="270" y="210" font-size="12" font-weight="700" text-anchor="middle" fill="#4A5A72">40 ms</text></svg>';
  root.appendChild(pic);
  var bench = document.createElement("div"); bench.className = "bench"; root.appendChild(bench);
  var row = document.createElement("div"); row.className = "lab-row"; bench.appendChild(row);
  var out = Bench.readout(root);
  var tg = Bench.toggle(row, { label: { en: "Rectifier", ar: "المقوّم", id: "Penyearah" }, on: true, onText: { en: "bridge", ar: "قنطرة", id: "bridge" }, offText: { en: "half-wave", ar: "نصف موجة", id: "setengah gelombang" }, onInput: draw });
  var sV = Bench.slider(bench, { label: "Vac", list: [6, 9, 12, 15, 24], value: 12, unit: "V", onInput: draw });
  var sC = Bench.slider(bench, { label: "C", list: [100e-6, 220e-6, 470e-6, 1000e-6, 2200e-6, 4700e-6, 10000e-6], value: 1000e-6, unit: "F", onInput: draw });
  var sR = Bench.slider(bench, { label: "R", list: [10, 22, 47, 100, 220, 470, 1000], value: 100, unit: "Ω", onInput: draw });

  function draw() {
    var bridge = tg.get(), vac = sV.get(), C = sC.get(), R = sR.get();
    var vp = vac * Math.SQRT2, drop = bridge ? 1.4 : 0.7, f = 50, dt = 0.0001, n = Math.round(0.08 / dt);
    var vc = 0, pts = [], ins = [], lo = 1e9, hi = 0, tail = Math.round(0.04 / dt);
    for (var i = 0; i < n; i++) {
      var t = i * dt, s = vp * Math.sin(2 * Math.PI * f * t), src = (bridge ? Math.abs(s) : Math.max(s, 0)) - drop;
      if (src > vc) vc = src; else vc -= vc / (R * C) * dt;
      if (i >= n - tail) {
        var x = 40 + (i - (n - tail)) / tail * 460;
        pts.push((pts.length ? "L" : "M") + x.toFixed(1) + " " + (190 - vc / (vp * 1.05) * 180).toFixed(1));
        ins.push((ins.length ? "L" : "M") + x.toFixed(1) + " " + (100 - s / (vp * 1.05) * 90).toFixed(1));
        lo = Math.min(lo, vc); hi = Math.max(hi, vc);
      }
    }
    pic.querySelector("#rcOut").setAttribute("d", pts.join(" "));
    pic.querySelector("#rcIn").setAttribute("d", ins.join(" "));
    pic.querySelector("#rcTop").textContent = eng(vp * 1.05, "V", 2);
    var vr = hi - lo, avg = (hi + lo) / 2, i0 = avg / R, fr = bridge ? 100 : 50, vrf = i0 / (fr * C);
    var pct = vr / hi * 100, cls = pct > 20 ? "bad" : pct > 10 ? "warn" : "good";
    out.set([
      [{ en: "Peak after the diodes", ar: "الذروة بعد الدايودات", id: "Puncak setelah dioda" }, eng(vp - drop, "V", 3)],
      [{ en: "Lowest voltage", ar: "أدنى جهد", id: "Tegangan terendah" }, eng(lo, "V", 3)],
      [{ en: "Ripple (simulated)", ar: "التموج (محاكاة)", id: "Riak (simulasi)" }, eng(vr, "V", 3) + "  (" + pct.toFixed(0) + " %)", cls],
      [{ en: "Ripple by I ÷ (f × C)", ar: "التموج بالقانون I ÷ (f × C)", id: "Riak dengan I ÷ (f × C)" }, eng(vrf, "V", 3)],
      [{ en: "Load current", ar: "تيار الحِمل", id: "Arus beban" }, eng(i0, "A", 3)]
    ]);
  }
  draw();

  /* ---------- your turn ---------- */
  Instr.task(document.getElementById("t1"), {
    id: "power-1-peak",
    title: { en: "Peak voltage of a bridge", ar: "جهد ذروة القنطرة", id: "Tegangan puncak bridge" },
    html: { en: "<p>A 12 Vac transformer feeds a bridge of silicon diodes (0.7 V each). Work out the DC peak after the bridge, with the capacitor and no load. Peak of the AC = Vac × 1.414.</p>", ar: "<p>محوّل 12 Vac يغذي قنطرة من دايودات السيليكون (0.7 V لكل منها). احسب ذروة الجهد المستمر بعد القنطرة مع المكثف وبلا حِمل. ذروة التيار المتناوب = Vac × 1.414.</p>", id: "<p>Trafo 12 Vac memberi daya ke bridge dioda silikon (0,7 V masing-masing). Hitung puncak DC setelah bridge, dengan kapasitor dan tanpa beban. Puncak AC = Vac × 1,414.</p>" },
    example: "Vpk = 12 × 1.414 − … = … V",
    inputs: [{ id: "v", label: "Vpk", placeholder: "V" }],
    checks: [{ label: "Vpk = Vac × 1.414 − 2 × 0.7", test: function (c) { var r = Q(c, "v", 15.57, "V", 0.02); return r === true || (Q(c, "v", 16.97, "V", 0.02) === true ? { en: "In a bridge two diodes are in the path: take off 2 × 0.7 V.", ar: "في القنطرة دايودان في المسار: اطرح 2 × 0.7 V.", id: "Di bridge ada dua dioda di jalur: kurangi 2 × 0,7 V." } : r); } }],
    hints: [{ en: "12 × 1.414 = 16.97 V. Then take off the two diodes.", ar: "‏12 × 1.414 = 16.97 V. ثم اطرح الدايودين.", id: "12 × 1,414 = 16,97 V. Lalu kurangi dua dioda." }]
  });

  Instr.task(document.getElementById("t2"), {
    id: "power-1-ripple",
    title: { en: "Ripple of a power supply", ar: "تموج مزوّد طاقة", id: "Riak catu daya" },
    html: { en: "<p>A bridge on 50 Hz mains gives 100 Hz ripple. The load takes 0.5 A and the capacitor is 2200 µF. Work out the ripple Vr = I ÷ (f × C).</p>", ar: "<p>قنطرة على شبكة 50 Hz تعطي تموجاً 100 Hz. الحِمل يأخذ 0.5 A والمكثف 2200 µF. احسب التموج Vr = I ÷ (f × C).</p>", id: "<p>Bridge pada listrik 50 Hz memberi riak 100 Hz. Beban mengambil 0,5 A dan kapasitor 2200 µF. Hitung riak Vr = I ÷ (f × C).</p>" },
    example: "Vr = 0.5 ÷ (100 × 0.0022) = … V",
    inputs: [{ id: "vr", label: "Vr", placeholder: "V" }],
    checks: [{ label: "Vr = I ÷ (f × C)", test: function (c) { return Q(c, "vr", 2.27, "V", 0.02); } }],
    hints: [{ en: "Change 2200 µF into 0.0022 F first.", ar: "حوّل 2200 µF إلى 0.0022 F أولاً.", id: "Ubah dulu 2200 µF menjadi 0,0022 F." }, { en: "100 × 0.0022 = 0.22. Then 0.5 ÷ 0.22.", ar: "‏100 × 0.0022 = 0.22. ثم 0.5 ÷ 0.22.", id: "100 × 0,0022 = 0,22. Lalu 0,5 ÷ 0,22." }]
  });

  Instr.task(document.getElementById("t3"), {
    id: "power-1-cap",
    title: { en: "Size the capacitor", ar: "حدّد حجم المكثف", id: "Tentukan ukuran kapasitor" },
    html: { en: "<p>You want a ripple of only 1 V at 0.5 A from a bridge on 50 Hz. Work out the capacitor, then say if a 4700 µF part is enough.</p>", ar: "<p>تريد تموجاً 1 V فقط عند 0.5 A من قنطرة على 50 Hz. احسب المكثف، ثم قل هل يكفي مكثف 4700 µF.</p>", id: "<p>Kamu ingin riak hanya 1 V pada 0,5 A dari bridge di 50 Hz. Hitung kapasitornya, lalu katakan apakah 4700 µF cukup.</p>" },
    example: "C = … µF   4700 µF: …",
    inputs: [{ id: "c", label: "C", placeholder: "µF" }, { id: "ok", label: { en: "Is 4700 µF enough?", ar: "هل 4700 µF كافٍ؟", id: "Apakah 4700 µF cukup?" }, options: [["yes", { en: "yes", ar: "نعم", id: "ya" }], ["no", { en: "no, it must be bigger", ar: "لا، يجب أن يكون أكبر", id: "tidak, harus lebih besar" }]] }],
    checks: [
      { label: "C = I ÷ (f × Vr)", test: function (c) { return Q(c, "c", 0.005, "F", 0.02); } },
      { label: { en: "Compare with 4700 µF", ar: "قارن مع 4700 µF", id: "Bandingkan dengan 4700 µF" }, test: function (c) { return c.val("ok") === "no"; } }
    ],
    hints: [{ en: "C = 0.5 ÷ (100 × 1) = 0.005 F. Write it as 5000 µF.", ar: "‏C = 0.5 ÷ (100 × 1) = 0.005 F. اكتبها 5000 µF.", id: "C = 0,5 ÷ (100 × 1) = 0,005 F. Tulis sebagai 5000 µF." }]
  });

  /* ---------- level up ---------- */
  Instr.task(document.getElementById("l1"), {
    id: "power-1-l1",
    title: { en: "Which circuit uses both halves?", ar: "أي دائرة تستخدم النصفين؟", id: "Rangkaian mana memakai kedua separuh?" },
    html: { en: "<p>You need a smooth DC with the smallest capacitor. Which rectifier do you choose, and what is the ripple frequency on 50 Hz mains?</p>", ar: "<p>تريد تياراً مستمراً ناعماً بأصغر مكثف. أي مقوّم تختار، وما تردد التموج على شبكة 50 Hz؟</p>", id: "<p>Kamu butuh DC halus dengan kapasitor terkecil. Penyearah mana yang dipilih, dan berapa frekuensi riak di listrik 50 Hz?</p>" },
    example: "…, … Hz",
    inputs: [{ id: "r", label: { en: "Rectifier", ar: "المقوّم", id: "Penyearah" }, options: [["half", { en: "half-wave (1 diode)", ar: "نصف موجة (دايود واحد)", id: "setengah gelombang (1 dioda)" }], ["bridge", { en: "bridge (4 diodes)", ar: "قنطرة (4 دايودات)", id: "bridge (4 dioda)" }]] }, { id: "f", label: "f", placeholder: "Hz" }],
    checks: [{ label: { en: "Both halves of the wave", ar: "نصفا الموجة", id: "Kedua separuh gelombang" }, test: function (c) { return c.val("r") === "bridge"; } }, { label: { en: "Ripple frequency", ar: "تردد التموج", id: "Frekuensi riak" }, test: function (c) { return Q(c, "f", 100, "Hz"); } }],
    hints: [{ en: "A bridge makes two peaks in every mains cycle.", ar: "القنطرة تصنع قمتين في كل دورة شبكة.", id: "Bridge membuat dua puncak di setiap siklus listrik." }]
  });

  Instr.task(document.getElementById("l2"), {
    id: "power-1-l2",
    title: { en: "Diode voltage rating", ar: "الجهد المقنّن للدايود", id: "Rating tegangan dioda" },
    html: { en: "<p>A 24 Vac transformer feeds a bridge with a filter capacitor. Work out the peak, then choose the diode reverse voltage (PIV) rule: at least 2 times the peak. Which part is the smallest that is safe?</p>", ar: "<p>محوّل 24 Vac يغذي قنطرة مع مكثف ترشيح. احسب الذروة، ثم طبّق قاعدة الجهد العكسي (PIV): ضعف الذروة على الأقل. ما أصغر قطعة آمنة؟</p>", id: "<p>Trafo 24 Vac memberi daya ke bridge dengan kapasitor filter. Hitung puncaknya, lalu terapkan aturan tegangan balik (PIV): minimal 2 kali puncak. Komponen terkecil yang aman yang mana?</p>" },
    example: "Vpk = … V   diode: …",
    inputs: [{ id: "v", label: "Vpk", placeholder: "V" }, { id: "d", label: { en: "Diode", ar: "الدايود", id: "Dioda" }, options: [["a", { en: "A: 50 V", ar: "A: ‏50 V", id: "A: 50 V" }], ["b", { en: "B: 100 V", ar: "B: ‏100 V", id: "B: 100 V" }], ["c", { en: "C: 30 V", ar: "C: ‏30 V", id: "C: 30 V" }]] }],
    checks: [{ label: "Vpk = 24 × 1.414", test: function (c) { return Q(c, "v", 33.9, "V", 0.03); } }, { label: { en: "At least 2 × Vpk = 68 V", ar: "على الأقل 2 × Vpk = 68 V", id: "Minimal 2 × Vpk = 68 V" }, test: function (c) { var v = c.val("d"); return v === "b" || (v === "a" ? { en: "50 V is under 68 V.", ar: "‏50 V أقل من 68 V.", id: "50 V di bawah 68 V." } : false); } }],
    hints: [{ en: "24 × 1.414 = 33.9 V. Twice that is 68 V.", ar: "‏24 × 1.414 = 33.9 V. ضعفها 68 V.", id: "24 × 1,414 = 33,9 V. Dua kalinya 68 V." }]
  });

  Instr.task(document.getElementById("l3"), {
    id: "power-1-l3",
    title: { en: "Half-wave against bridge", ar: "نصف موجة مقابل قنطرة", id: "Setengah gelombang lawan bridge" },
    html: { en: "<p>The same 2200 µF capacitor and 0.5 A load, but a half-wave rectifier on 50 Hz. Work out the ripple. How many times bigger is it than the bridge (2.27 V)?</p>", ar: "<p>المكثف نفسه 2200 µF والحِمل 0.5 A، لكن مقوّم نصف موجة على 50 Hz. احسب التموج. كم مرة أكبر من القنطرة (2.27 V)؟</p>", id: "<p>Kapasitor 2200 µF dan beban 0,5 A yang sama, tetapi penyearah setengah gelombang di 50 Hz. Hitung riaknya. Berapa kali lebih besar dari bridge (2,27 V)?</p>" },
    example: "Vr = … V   … times",
    inputs: [{ id: "vr", label: "Vr", placeholder: "V" }, { id: "x", label: { en: "Times bigger", ar: "كم مرة أكبر", id: "Berapa kali lebih besar" }, placeholder: "×" }],
    checks: [{ label: "Vr = I ÷ (50 × C)", test: function (c) { return Q(c, "vr", 4.55, "V", 0.02); } }, { label: { en: "Twice as many peaks in a bridge", ar: "القنطرة لها ضعف القمم", id: "Bridge punya dua kali puncak" }, test: function (c) { return Q(c, "x", 2, "", 0.03); } }],
    hints: [{ en: "f is 50 Hz now, not 100 Hz.", ar: "‏f الآن 50 Hz لا 100 Hz.", id: "f sekarang 50 Hz, bukan 100 Hz." }]
  });
})();

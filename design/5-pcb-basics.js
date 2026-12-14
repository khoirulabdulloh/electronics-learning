/* Circuit design, module 5 "PCB basics": IPC-2221 track width, find layout errors, footprints, layers. */
(function () {
  "use strict";
  var near = Instr.near, T = window.I18N ? window.I18N.t : function (o) { return o.en; };
  /* IPC-2221: I = k * dT^0.44 * A^0.725 (A in mil^2); width in mm */
  function width(I, dT, oz, inner) {
    var k = inner ? 0.024 : 0.048, A = Math.pow(I / (k * Math.pow(dT, 0.44)), 1 / 0.725), th = 1.378 * oz;
    return A / th * 0.0254;
  }

  /* ---------- try it: calculator ---------- */
  var tw = document.getElementById("twTry");
  tw.innerHTML =
    '<div class="sc-line"><label class="ans" style="flex:1 1 200px"><span>' + T({ en: "Current", ar: "التيار", id: "Arus" }) + ' <b class="o-i"></b></span><input type="range" class="r-i" min="0.1" max="5" step="0.1" value="1"></label>' +
    '<label class="ans" style="flex:1 1 200px"><span>' + T({ en: "Allowed heating ΔT", ar: "التسخين المسموح ΔT", id: "Pemanasan yang boleh ΔT" }) + ' <b class="o-t"></b></span><input type="range" class="r-t" min="5" max="40" step="5" value="10"></label>' +
    '<label class="ans" style="flex:1 1 200px"><span>' + T({ en: "Copper", ar: "النحاس", id: "Tembaga" }) + ' <b class="o-c"></b></span><input type="range" class="r-c" min="0.5" max="2" step="0.5" value="1"></label></div>' +
    '<svg viewBox="0 0 600 120" style="display:block;width:100%;height:auto;background:#1F6E43;border-radius:12px;margin-top:10px"><rect class="w-tr" x="20" y="60" width="560" height="10" fill="#D9B54A"/><text class="w-tx" x="300" y="34" fill="#fff" font-size="18" font-weight="800" text-anchor="middle"></text></svg>';
  function upd() {
    var I = +tw.querySelector(".r-i").value, dT = +tw.querySelector(".r-t").value, oz = +tw.querySelector(".r-c").value, w = width(I, dT, oz);
    tw.querySelector(".o-i").textContent = I.toFixed(1) + " A"; tw.querySelector(".o-t").textContent = dT + " °C"; tw.querySelector(".o-c").textContent = oz + " oz (" + Math.round(35 * oz) + " µm)";
    var px = Math.max(2, Math.min(90, w * 40));
    var r = tw.querySelector(".w-tr"); r.setAttribute("height", px.toFixed(1)); r.setAttribute("y", (75 - px / 2).toFixed(1));
    tw.querySelector(".w-tx").textContent = T({ en: "outer layer: at least ", ar: "الطبقة الخارجية: على الأقل ", id: "layer luar: minimal " }) + w.toFixed(2) + " mm";
  }
  tw.querySelectorAll("input").forEach(function (i) { i.addEventListener("input", upd); });
  upd();

  /* ---------- your turn 1 ---------- */
  Instr.task(document.getElementById("t1"), {
    id: "design-5-width",
    title: { en: "Width for 1 A", ar: "العرض لـ 1 A", id: "Lebar untuk 1 A" },
    html: { en: "<p>A power track carries <b>1 A</b>. It may warm up by <b>10 °C</b>. Copper is <b>1 oz</b>, outer layer. Use the formula in step 4 (or the calculator) and type the minimum width in mm.</p>", ar: "<p>مسار تغذية يحمل <b>1 A</b>. يمكن أن يسخن <b>10 °C</b>. النحاس <b>1 oz</b>، طبقة خارجية. استخدم المعادلة في الخطوة 4 (أو الحاسبة) واكتب أصغر عرض بالـ mm.</p>", id: "<p>Jalur daya membawa <b>1 A</b>. Boleh hangat <b>10 °C</b>. Tembaga <b>1 oz</b>, layer luar. Pakai rumus di langkah 4 (atau kalkulator) dan ketik lebar minimum dalam mm.</p>" },
    example: "A = 16.3 mil²  →  width = 0.30 mm",
    inputs: [{ id: "w", label: { en: "Minimum width", ar: "أصغر عرض", id: "Lebar minimum" }, placeholder: "mm", text: true }],
    checks: [{ label: "≈ 0.30 mm", test: function (c) { var t = c.val("w").replace(",", ".").replace(/\s*mm$/i, ""), v = parseFloat(t); if (!isFinite(v)) return { en: "Type a number in mm, like 0.30", ar: "اكتب رقماً بالـ mm، مثل 0.30", id: "Ketik angka dalam mm, seperti 0.30" }; if (near(v, 11.8, 0.06)) return { en: "That is in mil. Multiply by 0.0254 for mm.", ar: "هذا بالـ mil. اضرب في 0.0254 لتحصل على mm.", id: "Itu dalam mil. Kalikan 0,0254 untuk mm." }; return near(v, width(1, 10, 1), 0.06); } }],
    hints: [{ en: "A = (1 ÷ (0.048 × 10^0.44))^(1 ÷ 0.725) ≈ 16.3 mil².", ar: "A = (1 ÷ (0.048 × 10^0.44))^(1 ÷ 0.725) ≈ 16.3 mil².", id: "A = (1 ÷ (0,048 × 10^0,44))^(1 ÷ 0,725) ≈ 16,3 mil²." }, { en: "width = 16.3 ÷ 1.378 = 11.8 mil = 0.30 mm.", ar: "العرض = 16.3 ÷ 1.378 = 11.8 mil = 0.30 mm.", id: "lebar = 16,3 ÷ 1,378 = 11,8 mil = 0,30 mm." }]
  });

  /* ---------- your turn 2: find the layout errors ---------- */
  function pcb() {
    var cu = "#D9B54A", silk = "#FFFFFF";
    var s = '<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="PCB layout with errors" data-label-ar="تصميم لوحة فيه أخطاء" data-label-id="Layout PCB dengan kesalahan"><rect width="640" height="360" fill="#fff"/><rect x="20" y="20" width="600" height="320" rx="10" fill="#1F6E43"/>';
    /* tracks */
    s += '<g stroke="' + cu + '" fill="none" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M50 150 H150 V110 H190" stroke-width="2"/>' +                     /* thin power track */
      '<path d="M50 190 H270 V210 H290" stroke-width="8"/>' +                     /* GND wide */
      '<path d="M210 110 H260 L282 150 H290" stroke-width="3"/>' +
      '<path d="M350 150 H420 H480 L440 80 H400" stroke-width="3"/>' +            /* acute angle at 480,150 */
      '<path d="M350 170 H380 V250" stroke-width="3"/>' +
      '<path d="M380 312 H500" stroke-width="3"/><path d="M380 319 H500" stroke-width="3"/>' + /* too close */
      '<path d="M500 200 H460 V190 H350" stroke-width="3"/>' +
      '<path d="M120 300 H200 L250 250" stroke-width="3"/>' +
      "</g>";
    /* ratsnest */
    s += '<path d="M350 210 L452 262" stroke="#F5D90A" stroke-width="1.5" stroke-dasharray="4 4"/>';
    /* pads */
    s += '<g fill="' + cu + '"><rect x="39" y="139" width="22" height="22"/><circle cx="50" cy="190" r="11"/>' +
      '<rect x="182" y="103" width="12" height="14"/><rect x="206" y="103" width="12" height="14"/>' +
      [150, 170, 190, 210].map(function (y) { return '<rect x="282" y="' + (y - 5) + '" width="16" height="10"/><rect x="342" y="' + (y - 5) + '" width="16" height="10"/>'; }).join("") +
      '<rect x="492" y="193" width="12" height="14"/><rect x="516" y="193" width="12" height="14"/>' +
      '<rect x="552" y="296" width="12" height="14"/><rect x="576" y="296" width="12" height="14"/>' +
      '<rect x="446" y="256" width="12" height="14"/><circle cx="120" cy="300" r="10"/><circle cx="380" cy="250" r="7"/><circle cx="250" cy="250" r="7"/></g>';
    s += '<circle cx="250" cy="250" r="3" fill="#0F1722"/><circle cx="380" cy="250" r="3" fill="#0F1722"/><circle cx="590" cy="50" r="9" fill="#fff" stroke="#9AA7B8" stroke-width="3"/>';
    /* silkscreen */
    s += '<g fill="none" stroke="' + silk + '" stroke-width="1.5"><rect x="300" y="138" width="40" height="84"/></g><circle cx="307" cy="146" r="2.5" fill="' + silk + '"/>' +
      '<g font-size="13" font-weight="700" fill="' + silk + '"><text x="40" y="128">J1</text><text x="320" y="132" text-anchor="middle">U1</text><text x="200" y="96" text-anchor="middle">R1</text><text x="498" y="205">R2</text><text x="570" y="290" text-anchor="middle">C1</text><text x="104" y="330">TP1</text><text x="76" y="138">+9V</text></g>';
    return s + "</svg>";
  }
  var BAD = ["thin", "acute", "close", "silk", "rats", "far"];
  var REG = [
    { id: "thin", rect: [62, 138, 96, 24] }, { id: "acute", x: 474, y: 140, r: 22 }, { id: "close", rect: [376, 302, 130, 26] }, { id: "silk", rect: [488, 188, 44, 26] }, { id: "rats", x: 400, y: 236, r: 16 }, { id: "far", rect: [544, 284, 52, 32] },
    { id: "okJ", rect: [32, 120, 40, 84] }, { id: "okU", rect: [278, 124, 84, 100] }, { id: "okR", rect: [176, 82, 48, 40] }, { id: "okV", x: 250, y: 250, r: 14 }, { id: "okH", x: 590, y: 50, r: 16 }, { id: "okT", x: 120, y: 300, r: 16 }
  ];
  var TIPS = {
    thin: { en: "Compare the +9V power track with the GND track.", ar: "قارن مسار التغذية ‎+9V بمسار GND.", id: "Bandingkan jalur daya +9V dengan jalur GND." },
    acute: { en: "Look for a corner sharper than 90°.", ar: "ابحث عن زاوية أحدّ من 90°.", id: "Cari sudut yang lebih tajam dari 90°." },
    close: { en: "Two tracks almost touch.", ar: "مساران يكادان يتلامسان.", id: "Dua jalur hampir bersentuhan." },
    silk: { en: "White text lies on copper.", ar: "نص أبيض فوق النحاس.", id: "Teks putih di atas tembaga." },
    rats: { en: "A thin dashed yellow line: a connection with no copper.", ar: "خط أصفر متقطع رفيع: توصيل بلا نحاس.", id: "Garis kuning putus-putus tipis: sambungan tanpa tembaga." },
    far: { en: "Where is the decoupling capacitor of U1?", ar: "أين مكثف الفصل للشريحة U1؟", id: "Di mana kapasitor decoupling U1?" }
  };
  Instr.task(document.getElementById("t2"), {
    id: "design-5-drc",
    title: { en: "Find the six layout errors", ar: "اعثر على أخطاء التصميم الستة", id: "Temukan enam kesalahan layout" },
    html: { en: "<p>Click every place that breaks a rule from step 4. C1 is the decoupling capacitor of U1.</p>", ar: "<p>انقر على كل مكان يخالف قاعدة من الخطوة 4. ‏C1 هو مكثف الفصل للشريحة U1.</p>", id: "<p>Klik setiap tempat yang melanggar aturan di langkah 4. C1 adalah kapasitor decoupling U1.</p>" },
    example: { en: "Marked: 6", ar: "المعلَّم: 6", id: "Ditandai: 6" },
    setup: function (slot) { var d = document.createElement("div"); slot.appendChild(d); return Practice.spot(d, { svg: pcb(), regions: REG }); },
    checks: BAD.map(function (b, i) { return { label: { en: "Error " + (i + 1), ar: "الخطأ " + (i + 1), id: "Kesalahan " + (i + 1) }, test: function (c) { return c.inst.state().marked.indexOf(b) >= 0; } }; })
      .concat([{ label: { en: "Nothing good marked", ar: "لا شيء سليم معلَّم", id: "Tidak ada yang benar ditandai" }, test: function (c) { var x = c.inst.state().marked.filter(function (m) { return BAD.indexOf(m) < 0; }); return !x.length || { en: x.length + " mark(s) on good places. A via, a hole and a test point are fine.", ar: x.length + " علامة على أماكن سليمة. الثقب الموصل وثقب التثبيت ونقطة الاختبار سليمة.", id: x.length + " tanda di tempat yang benar. Via, lubang dan titik uji itu benar." }; } }]),
    hints: BAD.map(function (b) { return TIPS[b]; })
  });

  /* ---------- your turn 3: footprints ---------- */
  var PITCH = [["2.54", "2.54 mm"], ["1.27", "1.27 mm"], ["0.65", "0.65 mm"], ["5.08", "5.08 mm"]];
  Instr.task(document.getElementById("t3"), {
    id: "design-5-fp",
    title: { en: "Pick the right footprint", ar: "اختر البصمة الصحيحة", id: "Pilih footprint yang benar" },
    inputs: [
      { id: "a", label: { en: "NE555 in a DIP-8 package: pin pitch", ar: "NE555 في حزمة DIP-8: المسافة بين الأطراف", id: "NE555 kemasan DIP-8: jarak kaki" }, options: PITCH },
      { id: "b", label: { en: "LM358 in a SOIC-8 package: pin pitch", ar: "LM358 في حزمة SOIC-8: المسافة بين الأطراف", id: "LM358 kemasan SOIC-8: jarak kaki" }, options: PITCH },
      { id: "c", label: { en: "A resistor 2.0 × 1.25 mm is size", ar: "مقاومة 2.0 × 1.25 mm مقاسها", id: "Resistor 2,0 × 1,25 mm berukuran" }, options: [["0603", "0603"], ["0805", "0805"], ["1206", "1206"]] },
      { id: "d", label: { en: "A footprint pad is too small for the real pin. Who wins?", ar: "وسادة البصمة أصغر من الطرف الحقيقي. من يفوز؟", id: "Pad footprint terlalu kecil untuk kaki asli. Siapa yang menang?" }, options: [["ds", { en: "The datasheet drawing of the part", ar: "رسم الـ datasheet للقطعة", id: "Gambar datasheet komponen" }], ["lib", { en: "The library footprint", ar: "بصمة المكتبة", id: "Footprint library" }]] }
    ],
    checks: [
      { label: "DIP", test: function (c) { return c.val("a") === "2.54"; } }, { label: "SOIC", test: function (c) { return c.val("b") === "1.27"; } },
      { label: "0805", test: function (c) { return c.val("c") === "0805" || (c.val("c") ? { en: "The name is the size in hundredths of an inch: 0.08 × 0.05 inch.", ar: "الاسم هو المقاس بأجزاء من مئة من البوصة: 0.08 × 0.05 inch.", id: "Namanya ukuran dalam per seratus inci: 0,08 × 0,05 inci." } : false); } },
      { label: { en: "Datasheet", ar: "الـ datasheet", id: "Datasheet" }, test: function (c) { return c.val("d") === "ds"; } }
    ]
  });

  /* ---------- level up ---------- */
  var LAY = [["top", { en: "top copper", ar: "النحاس العلوي", id: "tembaga atas" }], ["mask", { en: "solder mask", ar: "قناع اللحام", id: "solder mask" }], ["silk", { en: "silkscreen", ar: "الطباعة الحريرية", id: "silkscreen" }], ["drill", { en: "drill file", ar: "ملف الثقوب", id: "file drill" }]];
  var LQ = [
    { q: { en: "The white text \"R1\"", ar: "النص الأبيض \"R1\"", id: "Teks putih \"R1\"" }, a: "silk" },
    { q: { en: "The green paint that stops solder from flowing", ar: "الطلاء الأخضر الذي يمنع اللحام من السيلان", id: "Cat hijau yang mencegah solder mengalir" }, a: "mask" },
    { q: { en: "The tracks you see on the component side", ar: "المسارات التي تراها على جهة القطع", id: "Jalur yang terlihat di sisi komponen" }, a: "top" },
    { q: { en: "Positions and sizes of all holes", ar: "مواضع ومقاسات كل الثقوب", id: "Posisi dan ukuran semua lubang" }, a: "drill" }
  ];
  Instr.task(document.getElementById("l1"), {
    id: "design-5-l1",
    title: { en: "Name the layer", ar: "سمِّ الطبقة", id: "Sebutkan layer-nya" },
    inputs: LQ.map(function (q, i) { return { id: "q" + i, label: q.q, options: LAY }; }),
    checks: LQ.map(function (q, i) { return { label: q.q, test: function (c) { return c.val("q" + i) === q.a; } }; })
  });
  Instr.task(document.getElementById("l2"), {
    id: "design-5-l2",
    title: { en: "The same 1 A on an inner layer", ar: "نفس 1 A على طبقة داخلية", id: "1 A yang sama di layer dalam" },
    html: { en: "<p>Inner layers cannot lose heat to the air, so k = 0.024. Same 1 A, 10 °C, 1 oz. Minimum width in mm?</p>", ar: "<p>الطبقات الداخلية لا تفقد الحرارة للهواء، لذا k = 0.024. نفس 1 A و 10 °C و 1 oz. أصغر عرض بالـ mm؟</p>", id: "<p>Layer dalam tidak bisa membuang panas ke udara, jadi k = 0,024. Sama 1 A, 10 °C, 1 oz. Lebar minimum dalam mm?</p>" },
    example: "≈ 0.78 mm",
    inputs: [{ id: "w", label: { en: "Width", ar: "العرض", id: "Lebar" }, placeholder: "mm", text: true }],
    checks: [{ label: "≈ 0.78 mm", test: function (c) { var v = parseFloat(c.val("w").replace(",", ".")); return isFinite(v) && near(v, width(1, 10, 1, true), 0.06); } }],
    hints: [{ en: "Half the k does not mean double the width: the power is 0.725.", ar: "نصف k لا يعني ضعف العرض: الأس 0.725.", id: "Setengah k bukan berarti dua kali lebar: pangkatnya 0,725." }]
  });
  var REP = [
    { t: "Clearance 0.25 mm between GND pour and +5V track", a: "bad" },
    { t: "Track width 0.8 mm on net +9V", a: "ok" },
    { t: "Track width 0.2 mm on net TP4", a: "bad" },
    { t: "Unconnected item: R3 pad 2", a: "bad" },
    { t: "Silkscreen clipped by solder mask (warning) near J1", a: "ok" }
  ];
  Instr.task(document.getElementById("l3"), {
    id: "design-5-l3",
    title: { en: "OK for the task, or must you fix it?", ar: "مقبول للمهمة أم يجب إصلاحه؟", id: "OK untuk soal, atau harus diperbaiki?" },
    html: { en: "<p>The task says: signal ≥ 0.3 mm, power ≥ 0.8 mm, clearance ≥ 0.3 mm, every net routed. Silkscreen warnings are allowed.</p>", ar: "<p>المهمة تقول: الإشارة ≥ 0.3 mm، والتغذية ≥ 0.8 mm، والخلوص ≥ 0.3 mm، وكل شبكة ممدودة. تحذيرات الطباعة مسموحة.</p>", id: "<p>Soal menyebut: sinyal ≥ 0,3 mm, daya ≥ 0,8 mm, clearance ≥ 0,3 mm, semua net dirute. Warning silkscreen boleh.</p>" },
    inputs: REP.map(function (r, i) { return { id: "r" + i, label: "<code>" + r.t + "</code>", options: [["ok", { en: "OK", ar: "مقبول", id: "OK" }], ["bad", { en: "Must fix", ar: "يجب إصلاحه", id: "Harus diperbaiki" }]] }; }),
    checks: REP.map(function (r, i) { return { label: { en: "Line " + (i + 1), ar: "السطر " + (i + 1), id: "Baris " + (i + 1) }, test: function (c) { return c.val("r" + i) === r.a; } }; })
  });
})();

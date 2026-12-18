/* Circuit design, module 7 "PCB 2: ready for production": origins, pour mistakes, Gerber package. */
(function () {
  "use strict";
  var T = window.I18N ? window.I18N.t : function (o) { return o.en; };
  function num(s) { return parseFloat(String(s).replace(/\u2212/g, "-").replace(",", ".").replace(/\s*mm$/i, "")); }
  function eq(c, id, v) { var x = num(c.val(id)); return isFinite(x) && Math.abs(x - v) < 0.06; }
  var W = 50, H = 40;

  /* ---------- try it: two origins ---------- */
  var co = document.getElementById("coTry");
  co.innerHTML =
    '<div class="sc-line"><label class="ans" style="flex:1 1 200px"><span>X <b class="o-x"></b></span><input type="range" class="r-x" min="0" max="' + W + '" step="1" value="12"></label>' +
    '<label class="ans" style="flex:1 1 200px"><span>Y <b class="o-y"></b></span><input type="range" class="r-y" min="0" max="' + H + '" step="1" value="30"></label></div>' +
    '<svg viewBox="0 0 600 340" style="display:block;width:100%;height:auto;background:#fff;border-radius:12px;margin-top:10px;border:1px solid var(--line)" role="img" aria-label="Board 50 by 40 mm" data-label-ar="لوحة 50 × 40 mm" data-label-id="Papan 50 × 40 mm">' +
    '<rect x="100" y="30" width="400" height="280" fill="#1F6E43" rx="6"/>' +
    '<g stroke="#fff" stroke-width="2"><path d="M100 310 V280 M100 310 H130"/><path d="M300 150 V170 M290 160 H310" stroke="#F5D90A"/></g>' +
    '<text x="86" y="326" font-size="13" font-weight="800" fill="#1B2A41" text-anchor="end">0,0</text><text x="300" y="196" font-size="12" font-weight="800" fill="#1B2A41" text-anchor="middle">centre 0,0</text>' +
    '<circle class="o-pt" r="9" fill="#D9621E" stroke="#fff" stroke-width="2"/></svg>' +
    '<p class="o-t1" style="font-weight:700;margin:8px 0 0;direction:ltr;text-align:left"></p><p class="o-t2" style="font-weight:700;margin:2px 0 0;direction:ltr;text-align:left"></p>';
  function upd() {
    var x = +co.querySelector(".r-x").value, y = +co.querySelector(".r-y").value;
    co.querySelector(".o-x").textContent = x + " mm"; co.querySelector(".o-y").textContent = y + " mm";
    var pt = co.querySelector(".o-pt"); pt.setAttribute("cx", 100 + x * 8); pt.setAttribute("cy", 310 - y * 7);
    co.querySelector(".o-t1").textContent = T({ en: "From the bottom-left corner:  X = ", ar: "من الزاوية السفلية اليسرى:  X = ", id: "Dari sudut kiri bawah:  X = " }) + x + ",  Y = " + y;
    co.querySelector(".o-t2").textContent = T({ en: "From the board centre:  X = ", ar: "من مركز اللوحة:  X = ", id: "Dari tengah papan:  X = " }) + (x - W / 2) + ",  Y = " + (y - H / 2);
  }
  co.querySelectorAll("input").forEach(function (i) { i.addEventListener("input", upd); });
  upd();

  /* ---------- your turn 1: convert coordinates ---------- */
  Instr.task(document.getElementById("t1"), {
    id: "design-7-xy",
    title: { en: "The tool uses the board centre", ar: "الأداة تستخدم مركز اللوحة", id: "Alat memakai tengah papan" },
    html: { en: "<p>The board is <b>50 × 40 mm</b>. The task gives positions from the <b>bottom-left corner</b>: J1 at X = 5, Y = 25 and D2 at X = 40, Y = 30. Your tool has its origin at the <b>board centre</b>. Type the numbers you put in the tool.</p>", ar: "<p>اللوحة <b>50 × 40 mm</b>. المهمة تعطي المواضع من <b>الزاوية السفلية اليسرى</b>: ‏J1 عند X = 5 و Y = 25 و D2 عند X = 40 و Y = 30. أداتك نقطة أصلها <b>مركز اللوحة</b>. اكتب الأرقام التي تدخلها في الأداة.</p>", id: "<p>Papan <b>50 × 40 mm</b>. Soal memberi posisi dari <b>sudut kiri bawah</b>: J1 di X = 5, Y = 25 dan D2 di X = 40, Y = 30. Alatmu berpusat di <b>tengah papan</b>. Ketik angka yang kamu masukkan ke alat.</p>" },
    example: "Xc = X − W ÷ 2      Yc = Y − H ÷ 2",
    inputs: [{ id: "jx", label: "J1  X", placeholder: "mm", text: true }, { id: "jy", label: "J1  Y", placeholder: "mm", text: true }, { id: "dx", label: "D2  X", placeholder: "mm", text: true }, { id: "dy", label: "D2  Y", placeholder: "mm", text: true }],
    checks: [{ label: "J1 X = −20", test: function (c) { return eq(c, "jx", -20); } }, { label: "J1 Y = 5", test: function (c) { return eq(c, "jy", 5); } },
      { label: "D2 X = 15", test: function (c) { return eq(c, "dx", 15); } }, { label: "D2 Y = 10", test: function (c) { return eq(c, "dy", 10); } }],
    hints: [{ en: "W ÷ 2 = 25 and H ÷ 2 = 20. Subtract them.", ar: "‏W ÷ 2 = 25 و H ÷ 2 = 20. اطرحهما.", id: "W ÷ 2 = 25 dan H ÷ 2 = 20. Kurangkan." }]
  });

  /* ---------- your turn 2: the file package ---------- */
  var yes = function (id) { return { en: id, ar: id, id: id }; };
  Instr.task(document.getElementById("t2"), {
    id: "design-7-files",
    title: { en: "Check the file package", ar: "افحص حزمة الملفات", id: "Periksa paket file" },
    html: { en: "<p>Your zip holds: <code>.GTL .GBL .GTS .GBS .GTO .GBO .DRL</code>. The board has two copper layers.</p>", ar: "<p>ملف zip يحوي: ‎<code>.GTL .GBL .GTS .GBS .GTO .GBO .DRL</code>. اللوحة بطبقتين نحاسيتين.</p>", id: "<p>Zip kamu berisi: <code>.GTL .GBL .GTS .GBS .GTO .GBO .DRL</code>. Papan punya dua layer tembaga.</p>" },
    inputs: [
      { id: "a", label: { en: "Which file is missing?", ar: "أي ملف ناقص؟", id: "File apa yang kurang?" }, options: [["out", { en: "Board outline (.GKO)", ar: "حدود اللوحة (‎.GKO)", id: "Outline papan (.GKO)" }], ["paste", { en: "Top paste layer", ar: "طبقة المعجون العلوية", id: "Layer paste atas" }], ["net", { en: "Netlist", ar: "قائمة الشبكات", id: "Netlist" }]] },
      { id: "b", label: { en: "What is .GBS?", ar: "ما هو ‎.GBS؟", id: "Apa itu .GBS?" }, options: [["bmask", { en: "Bottom solder mask", ar: "قناع اللحام السفلي", id: "Solder mask bawah" }], ["bsilk", { en: "Bottom silkscreen", ar: "الطباعة السفلية", id: "Silkscreen bawah" }], ["tcu", { en: "Top copper", ar: "النحاس العلوي", id: "Tembaga atas" }]] },
      { id: "c", label: { en: "What does the .DRL file hold?", ar: "ماذا يحوي ملف ‎.DRL؟", id: "Apa isi file .DRL?" }, options: [["holes", { en: "Positions and sizes of the holes", ar: "مواضع وأحجام الثقوب", id: "Posisi dan ukuran lubang" }], ["parts", { en: "Part values", ar: "قيم القطع", id: "Nilai komponen" }], ["tracks", { en: "The tracks", ar: "المسارات", id: "Jalur" }]] },
      { id: "d", label: { en: "In the viewer the text on the top silkscreen is mirrored", ar: "في العارض نص الطباعة العلوية معكوس", id: "Di viewer teks silkscreen atas terbalik" }, options: [["fix", { en: "Wrong mirror setting: export again", ar: "إعداد انعكاس خاطئ: صدّر مرة أخرى", id: "Pengaturan mirror salah: ekspor ulang" }], ["norm", { en: "Normal, send it", ar: "طبيعي، أرسله", id: "Normal, kirim saja" }]] },
      { id: "e", label: { en: "Copper in mm, drill file in inches (not stated)", ar: "النحاس بالـ mm وملف الثقوب بالبوصة (غير مذكور)", id: "Tembaga dalam mm, file drill dalam inci (tidak tertulis)" }, options: [["bad", { en: "Holes land in wrong places or sizes", ar: "الثقوب في أماكن أو أحجام خاطئة", id: "Lubang di tempat atau ukuran yang salah" }], ["fine", { en: "No problem", ar: "لا مشكلة", id: "Tidak masalah" }]] }
    ],
    checks: [{ label: { en: "Missing file", ar: "الملف الناقص", id: "File yang kurang" }, test: function (c) { return c.val("a") === "out"; } }, { label: ".GBS", test: function (c) { return c.val("b") === "bmask"; } },
      { label: ".DRL", test: function (c) { return c.val("c") === "holes"; } }, { label: { en: "Mirrored text", ar: "النص المعكوس", id: "Teks terbalik" }, test: function (c) { return c.val("d") === "fix"; } }, { label: { en: "Units", ar: "الوحدات", id: "Satuan" }, test: function (c) { return c.val("e") === "bad"; } }]
  });

  /* ---------- your turn 3: pour mistakes ---------- */
  function relief(cx, cy, w) {
    return '<circle cx="' + cx + '" cy="' + cy + '" r="27" fill="#1F6E43"/><circle cx="' + cx + '" cy="' + cy + '" r="14" fill="#D9B54A"/>' +
      '<rect x="' + (cx - 27) + '" y="' + (cy - w / 2) + '" width="54" height="' + w + '" fill="#C8A23C"/><rect x="' + (cx - w / 2) + '" y="' + (cy - 27) + '" width="' + w + '" height="54" fill="#C8A23C"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="14" fill="#D9B54A"/><circle cx="' + cx + '" cy="' + cy + '" r="5" fill="#0F1722"/>';
  }
  function pour() {
    var s = '<svg viewBox="0 0 640 340" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Board with a ground pour and mistakes" data-label-ar="لوحة فيها سكب أرضي وأخطاء" data-label-id="Papan dengan ground pour dan kesalahan"><rect width="640" height="340" fill="#fff"/>' +
      '<rect x="20" y="10" width="600" height="320" rx="10" fill="#1F6E43"/><rect x="44" y="34" width="552" height="272" fill="#C8A23C"/>';
    s += '<rect x="20" y="170" width="30" height="50" fill="#C8A23C"/>';                                        /* edge */
    s += relief(130, 90, 9) + '<circle cx="320" cy="90" r="14" fill="#B38F2D"/><circle cx="320" cy="90" r="5" fill="#0F1722"/>' + relief(510, 90, 1.6);
    s += '<rect x="100" y="215" width="84" height="58" fill="#1F6E43"/><rect x="114" y="228" width="56" height="32" fill="#C8A23C"/>';  /* island */
    s += '<path d="M330 185 H560" stroke="#1F6E43" stroke-width="30" stroke-linecap="butt"/><path d="M330 185 H560" stroke="#D9B54A" stroke-width="8"/>';
    s += '<path d="M330 258 H560" stroke="#1F6E43" stroke-width="10"/><path d="M330 258 H560" stroke="#D9B54A" stroke-width="8"/>';
    s += '<g fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="6 5"><rect x="20" y="10" width="600" height="320" rx="10"/></g>';
    return s + "</svg>";
  }
  var BAD = ["direct", "island", "edge", "close", "spoke"];
  var REG = [{ id: "direct", x: 320, y: 90, r: 28 }, { id: "island", rect: [96, 210, 92, 68] }, { id: "edge", rect: [12, 160, 50, 70] }, { id: "close", rect: [320, 244, 250, 28] }, { id: "spoke", x: 510, y: 90, r: 32 },
    { id: "okR", x: 130, y: 90, r: 32 }, { id: "okT", rect: [320, 168, 250, 34] }];
  var TIPS = {
    direct: { en: "A pad in the pour with no gap around it: heat runs away.", ar: "وسادة في السكب بلا فراغ حولها: الحرارة تهرب.", id: "Pad di dalam pour tanpa celah: panas lari." },
    island: { en: "A copper piece that touches nothing.", ar: "قطعة نحاس لا تلمس شيئاً.", id: "Potongan tembaga yang tidak menyentuh apa pun." },
    edge: { en: "Look at the board edge on the left.", ar: "انظر إلى حافة اللوحة على اليسار.", id: "Lihat tepi papan di kiri." },
    close: { en: "Compare the gap around the two tracks.", ar: "قارن الفراغ حول المسارين.", id: "Bandingkan celah di sekeliling dua jalur." },
    spoke: { en: "The bridges to the pad are too thin: they can burn out or not conduct.", ar: "الجسور إلى الوسادة رفيعة جداً: قد تحترق أو لا توصّل.", id: "Jembatan ke pad terlalu tipis: bisa terbakar atau tidak menghantar." }
  };
  Instr.task(document.getElementById("t3"), {
    id: "design-7-pour",
    title: { en: "Find the five pour mistakes", ar: "اعثر على أخطاء السكب الخمسة", id: "Temukan lima kesalahan pour" },
    html: { en: "<p>Gold = GND pour. Click every mistake. The task says: relief with 4 spokes of 0.3 mm, no islands, pour at least 0.3 mm inside the board edge, clearance 0.3 mm or more. <i>The pad on the left is correct.</i></p>", ar: "<p>الذهبي = سكب GND. انقر على كل خطأ. تقول المهمة: تخفيف بأربعة شعاعات 0.3 mm، بلا جزر، السكب داخل حافة اللوحة بمقدار 0.3 mm على الأقل، خلوص 0.3 mm أو أكثر. <i>الوسادة على اليسار صحيحة.</i></p>", id: "<p>Emas = GND pour. Klik setiap kesalahan. Soal bilang: relief 4 spoke 0,3 mm, tanpa island, pour minimal 0,3 mm dari tepi papan, clearance 0,3 mm atau lebih. <i>Pad di kiri sudah benar.</i></p>" },
    example: { en: "Marked: 5", ar: "المعلَّم: 5", id: "Ditandai: 5" },
    setup: function (slot) { var d = document.createElement("div"); slot.appendChild(d); return Practice.spot(d, { svg: pour(), regions: REG }); },
    checks: BAD.map(function (b, i) { return { label: { en: "Error " + (i + 1), ar: "الخطأ " + (i + 1), id: "Kesalahan " + (i + 1) }, test: function (c) { return c.inst.state().marked.indexOf(b) >= 0; } }; })
      .concat([{ label: { en: "Nothing good marked", ar: "لا شيء سليم معلَّم", id: "Tidak ada yang benar ditandai" }, test: function (c) { var x = c.inst.state().marked.filter(function (m) { return BAD.indexOf(m) < 0; }); return !x.length || { en: x.length + " mark(s) on good places.", ar: x.length + " علامة على أماكن سليمة.", id: x.length + " tanda di tempat yang benar." }; } }]),
    hints: BAD.map(function (b) { return TIPS[b]; })
  });

  /* ---------- level up ---------- */
  Instr.task(document.getElementById("l1"), {
    id: "design-7-l1",
    title: { en: "Why a thermal relief?", ar: "لماذا التخفيف الحراري؟", id: "Kenapa thermal relief?" },
    inputs: [
      { id: "a", label: { en: "A pad inside a big pour without relief …", ar: "وسادة داخل سكب كبير بلا تخفيف …", id: "Pad di dalam pour besar tanpa relief …" }, options: [["cold", { en: "loses heat, so the solder joint can stay cold", ar: "تفقد الحرارة فيبقى اللحام بارداً", id: "kehilangan panas, jadi solder bisa dingin" }], ["fast", { en: "heats up faster", ar: "تسخن أسرع", id: "lebih cepat panas" }], ["same", { en: "behaves the same", ar: "تتصرف بنفس الشكل", id: "sama saja" }]] },
      { id: "b", label: { en: "An island is …", ar: "الجزيرة هي …", id: "Island adalah …" }, options: [["float", { en: "copper that is not connected to anything", ar: "نحاس غير موصول بأي شيء", id: "tembaga yang tidak tersambung ke apa pun" }], ["via", { en: "a plated hole", ar: "ثقب مطلي", id: "lubang berlapis" }], ["gnd", { en: "the GND net", ar: "شبكة GND", id: "net GND" }]] }
    ],
    checks: [{ label: "1", test: function (c) { return c.val("a") === "cold"; } }, { label: "2", test: function (c) { return c.val("b") === "float"; } }]
  });
  Instr.task(document.getElementById("l2"), {
    id: "design-7-l2",
    title: { en: "A part turned by 90°", ar: "قطعة مدوّرة 90°", id: "Komponen diputar 90°" },
    html: { en: "<p>An 0805 resistor has its pad centres at X = ±0.9 mm from the middle (local coordinates). It is placed at <b>X = 20, Y = 10</b> and rotated <b>90°</b> counter-clockwise (Y grows upwards). Where are the two pad centres on the board?</p>", ar: "<p>مقاومة 0805 مراكز وساداتها عند X = ‎±0.9 mm من المنتصف (إحداثيات محلية). تُوضع عند <b>X = 20 و Y = 10</b> وتُدوَّر <b>90°</b> عكس عقارب الساعة (Y يزداد للأعلى). أين مركزا الوسادتين على اللوحة؟</p>", id: "<p>Resistor 0805 punya pusat pad di X = ±0,9 mm dari tengah (koordinat lokal). Ditempatkan di <b>X = 20, Y = 10</b> dan diputar <b>90°</b> berlawanan jarum jam (Y naik ke atas). Di mana dua pusat pad pada papan?</p>" },
    example: "x′ = x·cosθ − y·sinθ      y′ = x·sinθ + y·cosθ",
    inputs: [{ id: "x1", label: "pad 1  X", placeholder: "mm", text: true }, { id: "y1", label: "pad 1  Y", placeholder: "mm", text: true }, { id: "x2", label: "pad 2  X", placeholder: "mm", text: true }, { id: "y2", label: "pad 2  Y", placeholder: "mm", text: true }],
    checks: [{ label: "pad 1 = (20, 9.1)", test: function (c) { return eq(c, "x1", 20) && eq(c, "y1", 9.1); } }, { label: "pad 2 = (20, 10.9)", test: function (c) { return eq(c, "x2", 20) && eq(c, "y2", 10.9); } }],
    hints: [{ en: "Pad 1 is at x = −0.9, y = 0. At 90°: cos = 0, sin = 1, so x′ = 0 and y′ = −0.9.", ar: "الوسادة 1 عند x = −0.9 و y = 0. عند 90°: ‏cos = 0 و sin = 1 فيكون x′ = 0 و y′ = −0.9.", id: "Pad 1 di x = −0,9, y = 0. Pada 90°: cos = 0, sin = 1, jadi x′ = 0 dan y′ = −0,9." }]
  });
  var REP = [
    { t: "Outline layer present and closed", a: "ok" },
    { t: "Top silkscreen text crosses the board outline", a: "bad" },
    { t: "Drill file: 112 holes of 0.8 mm and 4 holes of 1.0 mm", a: "ok" },
    { t: "Copper files in mm, drill file in inches", a: "bad" },
    { t: "Pour: copper piece of 2 × 2 mm connected to nothing", a: "bad" }
  ];
  Instr.task(document.getElementById("l3"), {
    id: "design-7-l3",
    title: { en: "OK for the factory, or fix?", ar: "مقبول للمصنع أم يجب الإصلاح؟", id: "OK untuk pabrik, atau perbaiki?" },
    html: { en: "<p>The viewer shows these lines. The task: one unit for all files, no islands, every text inside the board.</p>", ar: "<p>يُظهر العارض هذه الأسطر. المهمة: وحدة واحدة لكل الملفات، بلا جزر، وكل النصوص داخل اللوحة.</p>", id: "<p>Viewer menunjukkan baris-baris ini. Soal: satu satuan untuk semua file, tanpa island, semua teks di dalam papan.</p>" },
    inputs: REP.map(function (r, i) { return { id: "r" + i, label: "<code>" + r.t + "</code>", options: [["ok", { en: "OK", ar: "مقبول", id: "OK" }], ["bad", { en: "Must fix", ar: "يجب إصلاحه", id: "Harus diperbaiki" }]] }; }),
    checks: REP.map(function (r, i) { return { label: { en: "Line " + (i + 1), ar: "السطر " + (i + 1), id: "Baris " + (i + 1) }, test: function (c) { return c.val("r" + i) === r.a; } }; })
  });
})();

/* Assembly, module 6 "Wires, cables and connectors": wire size and drop, crimped cable order, crimp defects. */
(function () {
  "use strict";
  var near = Instr.near, T = window.I18N ? window.I18N.t : function (o) { return o.en; };
  var RHO = 0.0175;
  var SIZES = [[0.25, 3], [0.5, 6], [0.75, 9], [1.0, 11], [1.5, 15], [2.5, 21]];
  function num(s) { return parseFloat(String(s).replace(",", ".").replace(/\s*(V|%|m)$/i, "")); }
  function drop(I, L, A) { return I * 2 * RHO * L / A; }

  /* ---------- try it: wire picker ---------- */
  var el = document.getElementById("wireTry");
  el.innerHTML =
    '<div class="sc-line"><label class="ans" style="flex:1 1 180px"><span>' + T({ en: "Current", ar: "التيار", id: "Arus" }) + ' <b class="o-i"></b></span><input type="range" class="r-i" min="0.5" max="12" step="0.5" value="3"></label>' +
    '<label class="ans" style="flex:1 1 180px"><span>' + T({ en: "Length (one way)", ar: "الطول (اتجاه واحد)", id: "Panjang (satu arah)" }) + ' <b class="o-l"></b></span><input type="range" class="r-l" min="0.2" max="5" step="0.1" value="2"></label>' +
    '<label class="ans" style="flex:1 1 120px"><span>' + T({ en: "Supply", ar: "التغذية", id: "Catu" }) + '</span><select class="r-v"><option>5</option><option selected>12</option><option>24</option></select></label></div>' +
    '<div class="scroll"><table class="w-tab" style="min-width:420px"></table></div><p class="w-out" style="font-weight:700;margin:8px 0 0"></p>';
  function upd() {
    var I = +el.querySelector(".r-i").value, L = +el.querySelector(".r-l").value, V = +el.querySelector(".r-v").value;
    el.querySelector(".o-i").textContent = I + " A"; el.querySelector(".o-l").textContent = L.toFixed(1) + " m";
    var best = null, rows = "<thead><tr><th>mm²</th><th>" + T({ en: "Limit", ar: "الحد", id: "Batas" }) + "</th><th>" + T({ en: "Drop", ar: "الهبوط", id: "Jatuh" }) + "</th><th>3 %</th></tr></thead><tbody>";
    SIZES.forEach(function (s) {
      var d = drop(I, L, s[0]), pc = d / V * 100, okI = I <= s[1], okD = pc <= 3, good = okI && okD;
      if (good && !best) best = s[0];
      rows += "<tr" + (best === s[0] && good ? ' style="background:#E9F6EE"' : "") + "><td>" + s[0] + "</td><td>" + (okI ? "✓ " : "✗ ") + s[1] + " A</td><td>" + d.toFixed(2) + " V (" + pc.toFixed(1) + " %)</td><td>" + (okD ? "✓" : "✗") + "</td></tr>";
    });
    el.querySelector(".w-tab").innerHTML = rows + "</tbody>";
    el.querySelector(".w-out").textContent = best ? T({ en: "Smallest wire that passes both: ", ar: "أصغر سلك يجتاز الاثنين: ", id: "Kabel terkecil yang lolos keduanya: " }) + best + " mm²" : T({ en: "No size in the list passes. Shorten the wire or use a higher voltage.", ar: "لا مقاس في القائمة يجتاز. اقصر السلك أو ارفع الجهد.", id: "Tidak ada ukuran yang lolos. Pendekkan kabel atau naikkan tegangan." });
  }
  el.querySelectorAll("input,select").forEach(function (e) { e.addEventListener("input", upd); e.addEventListener("change", upd); });
  upd();

  /* ---------- your turn 1: voltage drop ---------- */
  Instr.task(document.getElementById("t1"), {
    id: "assembly-6-drop",
    title: { en: "Is 0.5 mm² enough?", ar: "هل 0.5 mm² تكفي؟", id: "Apakah 0,5 mm² cukup?" },
    html: { en: "<p>A 12 V motor takes <b>2 A</b> through a <b>3 m</b> wire (one way) of <b>0.5 mm²</b>. Allowed drop: <b>3 %</b>. Use the formulas in step 4.</p>", ar: "<p>محرك 12 V يسحب <b>2 A</b> عبر سلك طوله <b>3 m</b> (اتجاه واحد) ومقطعه <b>0.5 mm²</b>. الهبوط المسموح: <b>3 %</b>. استخدم المعادلات في الخطوة 4.</p>", id: "<p>Motor 12 V menarik <b>2 A</b> lewat kabel <b>3 m</b> (satu arah) <b>0,5 mm²</b>. Jatuh tegangan yang boleh: <b>3 %</b>. Pakai rumus di langkah 4.</p>" },
    example: "R = 0.0175 × 3 ÷ 0.5 = …     V drop = 2 × R × 2 = …",
    inputs: [{ id: "v", label: { en: "Voltage drop", ar: "هبوط الجهد", id: "Jatuh tegangan" }, placeholder: "V", text: true }, { id: "p", label: { en: "In percent", ar: "بالنسبة المئوية", id: "Dalam persen" }, placeholder: "%", text: true },
      { id: "s", label: { en: "Smallest size from the table that passes", ar: "أصغر مقاس من الجدول يجتاز", id: "Ukuran terkecil dari tabel yang lolos" }, options: [["0.5", "0.5 mm²"], ["0.75", "0.75 mm²"], ["1.0", "1.0 mm²"], ["1.5", "1.5 mm²"]] }],
    checks: [
      { label: "≈ 0.42 V", test: function (c) { var v = num(c.val("v")); return near(v, 0.42, 0.04) || (near(v, 0.21, 0.04) ? { en: "That is one wire. The current goes there and back: × 2.", ar: "هذا سلك واحد. التيار يذهب ويعود: × 2.", id: "Itu satu kabel. Arus pergi dan pulang: × 2." } : false); } },
      { label: "≈ 3.5 %", test: function (c) { return near(num(c.val("p")), 3.5, 0.04); } },
      { label: "0.75 mm²", test: function (c) { return c.val("s") === "0.75" || (c.val("s") === "0.5" ? { en: "0.5 mm² gives 3.5 %: too much.", ar: "‏0.5 mm² تعطي 3.5 %: كثير.", id: "0,5 mm² memberi 3,5 %: terlalu besar." } : (c.val("s") ? { en: "That works, but a smaller size also passes.", ar: "تعمل لكن مقاساً أصغر يجتاز أيضاً.", id: "Itu bisa, tapi ukuran lebih kecil juga lolos." } : false)); } }
    ],
    hints: [{ en: "R = 0.0175 × 3 ÷ 0.5 = 0.105 Ω. Drop = 2 A × 0.105 Ω × 2 = 0.42 V. 0.42 ÷ 12 = 3.5 %.", ar: "‏R = 0.0175 × 3 ÷ 0.5 = 0.105 Ω. الهبوط = 2 A × 0.105 Ω × 2 = 0.42 V. ‏0.42 ÷ 12 = 3.5 %.", id: "R = 0,0175 × 3 ÷ 0,5 = 0,105 Ω. Jatuh = 2 A × 0,105 Ω × 2 = 0,42 V. 0,42 ÷ 12 = 3,5 %." }]
  });

  /* ---------- your turn 2: order ---------- */
  var STEPS = [
    { id: "cut", text: { en: "Measure and cut the wire to length.", ar: "قس واقطع السلك بالطول.", id: "Ukur dan potong kabel sesuai panjang." } },
    { id: "boot", text: { en: "Slide on the boot or heat shrink.", ar: "أدخل الغطاء أو الأنبوب الحراري.", id: "Masukkan boot atau heat shrink." } },
    { id: "strip", text: { en: "Strip to the length on the contact data sheet.", ar: "عرِّ بالطول المذكور في ورقة بيانات الموصل.", id: "Kupas sesuai panjang di datasheet kontak." } },
    { id: "check", text: { en: "Check the strands: none cut, none bent out.", ar: "افحص الخيوط: لا مقطوعة ولا منحنية للخارج.", id: "Cek serabut: tidak ada yang putus atau melebar." } },
    { id: "crimp", text: { en: "Crimp the contact with the right tool.", ar: "اكبس الموصل بالأداة الصحيحة.", id: "Crimp kontak dengan alat yang tepat." } },
    { id: "pull", text: { en: "Pull test, then look at the crimp.", ar: "اختبار الشد ثم انظر إلى الكبس.", id: "Uji tarik, lalu lihat crimp-nya." } },
    { id: "insert", text: { en: "Push the contact into the housing until it clicks. Check polarity.", ar: "ادفع الموصل في الغلاف حتى ينقر. افحص القطبية.", id: "Dorong kontak ke housing sampai klik. Cek polaritas." } },
    { id: "meter", text: { en: "Test every wire with the meter.", ar: "اختبر كل سلك بالمقياس.", id: "Uji setiap kabel dengan meter." } }
  ];
  Instr.task(document.getElementById("t2"), {
    id: "assembly-6-order",
    title: { en: "Make the cable: the right order", ar: "اصنع الكابل: الترتيب الصحيح", id: "Membuat kabel: urutan yang benar" },
    html: { en: "<p>Put the eight steps in order. Think about what you can no longer do after the crimp.</p>", ar: "<p>رتّب الخطوات الثماني. فكّر فيما لا يمكنك فعله بعد الكبس.</p>", id: "<p>Urutkan delapan langkah. Pikirkan apa yang tidak bisa lagi dilakukan setelah crimp.</p>" },
    example: { en: "cut → boot → strip → check → crimp → …", ar: "قص ← غطاء ← تعرية ← فحص ← كبس ← …", id: "potong → boot → kupas → cek → crimp → …" },
    setup: function (slot) { var d = document.createElement("div"); slot.appendChild(d); return Practice.order(d, { items: STEPS, start: ["meter", "crimp", "cut", "insert", "check", "pull", "strip", "boot"] }); },
    checks: [
      { label: { en: "Boot before the crimp", ar: "الغطاء قبل الكبس", id: "Boot sebelum crimp" }, test: function (c) { var o = c.inst.state().order; return o.indexOf("boot") < o.indexOf("crimp") || { en: "The boot cannot pass over a crimped contact.", ar: "الغطاء لا يمر فوق موصل مكبوس.", id: "Boot tidak bisa lewat di atas kontak yang sudah di-crimp." }; } },
      { label: { en: "Cut, strip, check, then crimp", ar: "قص، تعرية، فحص ثم كبس", id: "Potong, kupas, cek, lalu crimp" }, test: function (c) { var o = c.inst.state().order; return o.indexOf("cut") < o.indexOf("strip") && o.indexOf("strip") < o.indexOf("check") && o.indexOf("check") < o.indexOf("crimp"); } },
      { label: { en: "Pull test right after the crimp", ar: "اختبار الشد بعد الكبس مباشرة", id: "Uji tarik tepat setelah crimp" }, test: function (c) { var o = c.inst.state().order; return o.indexOf("pull") === o.indexOf("crimp") + 1; } },
      { label: { en: "Insert, then meter last", ar: "إدخال ثم المقياس أخيراً", id: "Masukkan, lalu meter terakhir" }, test: function (c) { var o = c.inst.state().order; return o[6] === "insert" && o[7] === "meter"; } }
    ]
  });

  /* ---------- your turn 3: crimp defects ---------- */
  function pic() {
    var s = '<svg viewBox="0 0 640 340" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Four crimped wire ends" data-label-ar="أربع أطراف أسلاك مكبوسة" data-label-id="Empat ujung kabel yang di-crimp"><rect width="640" height="340" fill="#fff"/>';
    var rows = [40, 120, 200, 280];
    function terminal(y) { return '<rect x="300" y="' + (y - 14) + '" width="52" height="28" rx="3" fill="#C8CDD3" stroke="#7D8590" stroke-width="2"/><rect x="246" y="' + (y - 16) + '" width="40" height="32" rx="3" fill="#C8CDD3" stroke="#7D8590" stroke-width="2"/><rect x="352" y="' + (y - 6) + '" width="80" height="12" fill="#C8CDD3" stroke="#7D8590" stroke-width="2"/>'; }
    var ink = "#2563C9";
    /* 1 good */
    var y = rows[0]; s += '<rect x="30" y="' + (y - 11) + '" width="230" height="22" rx="5" fill="' + ink + '"/><rect x="258" y="' + (y - 5) + '" width="48" height="10" fill="#C87533"/>' + terminal(y) + '<rect x="352" y="' + (y - 5) + '" width="12" height="10" fill="#C87533"/>';
    s += '<text x="470" y="' + (y + 5) + '" font-size="14" font-weight="700" fill="#1B2A41">1</text>';
    /* 2 too much bare copper */
    y = rows[1]; s += '<rect x="30" y="' + (y - 11) + '" width="110" height="22" rx="5" fill="' + ink + '"/><rect x="138" y="' + (y - 5) + '" width="170" height="10" fill="#C87533"/>' + terminal(y);
    s += '<text x="470" y="' + (y + 5) + '" font-size="14" font-weight="700" fill="#1B2A41">2</text>';
    /* 3 insulation in the conductor barrel */
    y = rows[2]; s += '<rect x="30" y="' + (y - 11) + '" width="320" height="22" rx="5" fill="' + ink + '"/>' + terminal(y).replace('<rect x="352"', '<rect x="360"');
    s += '<text x="470" y="' + (y + 5) + '" font-size="14" font-weight="700" fill="#1B2A41">3</text>';
    /* 4 loose strands */
    y = rows[3]; s += '<rect x="30" y="' + (y - 11) + '" width="230" height="22" rx="5" fill="' + ink + '"/><rect x="258" y="' + (y - 5) + '" width="48" height="10" fill="#C87533"/>' + terminal(y) + '<g stroke="#C87533" stroke-width="2" fill="none"><path d="M290 ' + (y - 14) + ' q8 -26 30 -30"/><path d="M296 ' + (y - 14) + ' q22 -14 40 -10"/><path d="M286 ' + (y + 14) + ' q6 24 26 28"/></g>';
    s += '<text x="470" y="' + (y + 5) + '" font-size="14" font-weight="700" fill="#1B2A41">4</text>';
    return s + "</svg>";
  }
  var BAD = ["bare", "ins", "strand"];
  var REG = [{ id: "bare", rect: [136, 100, 170, 40] }, { id: "ins", rect: [236, 180, 130, 40] }, { id: "strand", rect: [270, 236, 90, 80] }, { id: "ok", rect: [30, 20, 410, 40] }];
  var TIPS = {
    bare: { en: "Too much bare copper is visible between the insulation and the contact.", ar: "نحاس عارٍ كثير ظاهر بين العزل والموصل.", id: "Terlalu banyak tembaga telanjang terlihat antara isolasi dan kontak." },
    ins: { en: "Where does the insulation end? It must not go under the conductor barrel.", ar: "أين ينتهي العزل؟ يجب ألا يدخل تحت أسطوانة الموصل.", id: "Di mana isolasi berakhir? Tidak boleh masuk ke bawah tabung konduktor." },
    strand: { en: "Some strands stick out of the barrel.", ar: "بعض الخيوط تبرز من الأسطوانة.", id: "Beberapa serabut mencuat dari tabung." }
  };
  Instr.task(document.getElementById("t3"), {
    id: "assembly-6-crimp",
    title: { en: "Find the three crimp defects", ar: "اعثر على عيوب الكبس الثلاثة", id: "Temukan tiga cacat crimp" },
    html: { en: "<p>Four crimped ends, side view. Cable 1 is good. Click the problem on the others.</p>", ar: "<p>أربعة أطراف مكبوسة، منظر جانبي. الكابل 1 سليم. انقر على المشكلة في الباقي.</p>", id: "<p>Empat ujung yang di-crimp, tampak samping. Kabel 1 sudah baik. Klik masalah di yang lain.</p>" },
    example: { en: "Marked: 3", ar: "المعلَّم: 3", id: "Ditandai: 3" },
    setup: function (slot) { var d = document.createElement("div"); slot.appendChild(d); return Practice.spot(d, { svg: pic(), regions: REG }); },
    checks: BAD.map(function (b, i) { return { label: { en: "Defect " + (i + 1), ar: "العيب " + (i + 1), id: "Cacat " + (i + 1) }, test: function (c) { return c.inst.state().marked.indexOf(b) >= 0; } }; })
      .concat([{ label: { en: "Nothing good marked", ar: "لا شيء سليم معلَّم", id: "Tidak ada yang benar ditandai" }, test: function (c) { var x = c.inst.state().marked.filter(function (m) { return BAD.indexOf(m) < 0; }); return !x.length || { en: "Cable 1 is good.", ar: "الكابل 1 سليم.", id: "Kabel 1 sudah baik." }; } }]),
    hints: BAD.map(function (b) { return TIPS[b]; })
  });

  /* ---------- level up ---------- */
  Instr.task(document.getElementById("l1"), {
    id: "assembly-6-l1",
    title: { en: "Smallest wire for the current", ar: "أصغر سلك للتيار", id: "Kabel terkecil untuk arus" },
    html: { en: "<p>Use the limits in the table (step 4). Choose the smallest size that carries the current.</p>", ar: "<p>استخدم الحدود في الجدول (الخطوة 4). اختر أصغر مقاس يحمل التيار.</p>", id: "<p>Pakai batas di tabel (langkah 4). Pilih ukuran terkecil yang kuat membawa arus.</p>" },
    inputs: [[2, "a"], [5, "b"], [10, "c"]].map(function (x) { return { id: x[1], label: x[0] + " A", options: [["0.25", "0.25 mm²"], ["0.5", "0.5 mm²"], ["0.75", "0.75 mm²"], ["1.0", "1.0 mm²"], ["1.5", "1.5 mm²"]] }; }),
    checks: [{ label: "2 A", test: function (c) { return c.val("a") === "0.25"; } }, { label: "5 A", test: function (c) { return c.val("b") === "0.5"; } }, { label: "10 A", test: function (c) { return c.val("c") === "1.0"; } }]
  });
  Instr.task(document.getElementById("l2"), {
    id: "assembly-6-l2",
    title: { en: "The longest wire", ar: "أطول سلك", id: "Kabel terpanjang" },
    html: { en: "<p>12 V supply, <b>0.75 mm²</b>, <b>3 A</b>, allowed drop <b>3 %</b>. How long may the wire be (one way)?</p>", ar: "<p>تغذية 12 V، مقطع <b>0.75 mm²</b>، تيار <b>3 A</b>، هبوط مسموح <b>3 %</b>. ما أطول سلك مسموح (اتجاه واحد)؟</p>", id: "<p>Catu 12 V, <b>0,75 mm²</b>, <b>3 A</b>, jatuh yang boleh <b>3 %</b>. Seberapa panjang kabel boleh (satu arah)?</p>" },
    example: "L = drop × A ÷ (2 × ρ × I)",
    inputs: [{ id: "l", label: { en: "Length", ar: "الطول", id: "Panjang" }, placeholder: "m", text: true }],
    checks: [{ label: "≈ 2.57 m", test: function (c) { return near(num(c.val("l")), 0.36 * 0.75 / (2 * RHO * 3), 0.03); } }],
    hints: [{ en: "3 % of 12 V = 0.36 V. Then L = 0.36 × 0.75 ÷ (2 × 0.0175 × 3).", ar: "‏3 % من 12 V = 0.36 V. ثم L = 0.36 × 0.75 ÷ (2 × 0.0175 × 3).", id: "3 % dari 12 V = 0,36 V. Lalu L = 0,36 × 0,75 ÷ (2 × 0,0175 × 3)." }]
  });
  var REP = [
    { t: "Red wire 0.5 mm² carries 8 A", a: "bad" },
    { t: "Ferrule crimped on the stranded wire before the screw terminal", a: "ok" },
    { t: "Pull test done on every crimp, none pulled out", a: "ok" },
    { t: "Heat shrink put on after the joint was soldered", a: "bad" },
    { t: "Cable bends sharply 5 mm behind the connector, no strain relief", a: "bad" }
  ];
  Instr.task(document.getElementById("l3"), {
    id: "assembly-6-l3",
    title: { en: "Review the harness", ar: "راجع حزمة الأسلاك", id: "Review harness" },
    html: { en: "<p>Use the limits from step 4 and the rules for a good cable.</p>", ar: "<p>استخدم الحدود من الخطوة 4 وقواعد الكابل الجيد.</p>", id: "<p>Pakai batas dari langkah 4 dan aturan kabel yang baik.</p>" },
    inputs: REP.map(function (r, i) { return { id: "r" + i, label: "<code>" + r.t + "</code>", options: [["ok", { en: "OK", ar: "مقبول", id: "OK" }], ["bad", { en: "Must fix", ar: "يجب إصلاحه", id: "Harus diperbaiki" }]] }; }),
    checks: REP.map(function (r, i) { return { label: { en: "Line " + (i + 1), ar: "السطر " + (i + 1), id: "Baris " + (i + 1) }, test: function (c) { return c.val("r" + i) === r.a; } }; })
  });
})();

/* Circuit design, module 6 "Footprints from a datasheet": pad coordinates, find footprint errors, hole sizes. */
(function () {
  "use strict";
  var near = Instr.near, T = window.I18N ? window.I18N.t : function (o) { return o.en; };
  function num(s) { return parseFloat(String(s).replace(",", ".").replace(/\s*mm$/i, "")); }
  function sel(id, label, options) { return { id: id, label: label, options: options }; }

  /* ---------- try it: footprint builder ---------- */
  var PK = { DIP: { pitch: 2.54, row: 7.62, pad: 1.6, hole: 0.8 }, SOIC: { pitch: 1.27, row: 5.2, pw: 1.5, ph: 0.6 } };
  var fp = document.getElementById("fpTry");
  fp.innerHTML =
    '<div class="sc-line">' +
    '<label class="ans" style="flex:1 1 150px"><span>' + T({ en: "Package", ar: "الحزمة", id: "Kemasan" }) + '</span><select class="f-pk"><option value="DIP">DIP (through hole)</option><option value="SOIC">SOIC (surface mount)</option></select></label>' +
    '<label class="ans" style="flex:1 1 150px"><span>' + T({ en: "Pins", ar: "الأطراف", id: "Pin" }) + '</span><select class="f-n"><option>8</option><option>14</option><option>16</option></select></label>' +
    '<label class="ans" style="flex:1 1 220px"><span>' + T({ en: "Show pin", ar: "أظهر الطرف", id: "Tampilkan pin" }) + ' <b class="f-k"></b></span><input type="range" class="f-r" min="1" max="8" step="1" value="1"></label></div>' +
    '<svg class="f-svg" viewBox="0 0 600 300" style="display:block;width:100%;height:auto;background:#1F6E43;border-radius:12px;margin-top:10px" role="img" aria-label="Footprint" data-label-ar="بصمة" data-label-id="Footprint"></svg>' +
    '<p class="f-out" style="font-weight:700;margin:8px 0 0;direction:ltr;text-align:left"></p>';
  function pos(n, k, p) { var h = n / 2; return k <= h ? { x: 0, y: (k - 1) * p.pitch } : { x: p.row, y: (n - k) * p.pitch }; }
  function drawFp() {
    var kind = fp.querySelector(".f-pk").value, n = +fp.querySelector(".f-n").value, p = PK[kind], r = fp.querySelector(".f-r"), k = Math.min(+r.value, n);
    r.max = n; if (+r.value > n) r.value = n;
    var H = (n / 2 - 1) * p.pitch, s = Math.min(190 / H, 150 / p.row, 60), ox = 300 - p.row * s / 2, oy = 150 - H * s / 2;
    var g = '<rect x="' + (ox + 0.12 * p.row * s) + '" y="' + (oy - p.pitch * s * 0.6) + '" width="' + (p.row * s * 0.76) + '" height="' + (H * s + p.pitch * s * 1.2) + '" rx="4" fill="none" stroke="#fff" stroke-width="2"/>';
    for (var i = 1; i <= n; i++) {
      var q = pos(n, i, p), cx = ox + q.x * s, cy = oy + q.y * s, sel = i === k, col = sel ? "#F5D90A" : "#D9B54A";
      if (kind === "DIP") {
        g += i === 1 ? '<rect x="' + (cx - p.pad * s / 2) + '" y="' + (cy - p.pad * s / 2) + '" width="' + p.pad * s + '" height="' + p.pad * s + '" fill="' + col + '"/>' : '<circle cx="' + cx + '" cy="' + cy + '" r="' + p.pad * s / 2 + '" fill="' + col + '"/>';
        g += '<circle cx="' + cx + '" cy="' + cy + '" r="' + p.hole * s / 2 + '" fill="#0F1722"/>';
      } else g += '<rect x="' + (cx - p.pw * s / 2) + '" y="' + (cy - p.ph * s / 2) + '" width="' + p.pw * s + '" height="' + p.ph * s + '" fill="' + col + '"/>';
      var left = q.x === 0;
      g += '<text x="' + (left ? cx - p.pad * s * 0.9 - 4 : cx + p.pad * s * 0.9 + 4) + '" y="' + (cy + 5) + '" font-size="14" font-weight="800" fill="#fff" text-anchor="' + (left ? "end" : "start") + '">' + i + "</text>";
    }
    g += '<circle cx="' + (ox + 0.3 * p.row * s) + '" cy="' + (oy - p.pitch * s * 0.3) + '" r="4" fill="#fff"/>';
    fp.querySelector(".f-svg").innerHTML = g;
    var c = pos(n, k, p);
    fp.querySelector(".f-k").textContent = k;
    fp.querySelector(".f-out").textContent = T({ en: "Pin ", ar: "الطرف ", id: "Pin " }) + k + ":  X = " + c.x.toFixed(2) + " mm,  Y = " + c.y.toFixed(2) + " mm   (pitch " + p.pitch + ", row " + p.row + ")";
  }
  fp.querySelectorAll("select,input").forEach(function (e) { e.addEventListener("input", drawFp); e.addEventListener("change", drawFp); });
  drawFp();

  /* ---------- your turn 1: coordinates ---------- */
  Instr.task(document.getElementById("t1"), {
    id: "design-6-xy",
    title: { en: "Coordinates of a pad", ar: "إحداثيات وسادة", id: "Koordinat sebuah pad" },
    html: { en: "<p>A DIP-14 chip: pitch 2.54 mm, row spacing 7.62 mm. Pin 1 is at X = 0, Y = 0, and Y grows downwards. Give the position of <b>pin 10</b>, and the number of the pin directly <b>across from pin 4</b>.</p>", ar: "<p>شريحة DIP-14: المسافة 2.54 mm والمسافة بين الصفين 7.62 mm. الطرف 1 عند X = 0 و Y = 0 و Y يزداد نحو الأسفل. أعطِ موضع <b>الطرف 10</b>، ورقم الطرف المقابل مباشرة <b>للطرف 4</b>.</p>", id: "<p>Chip DIP-14: pitch 2,54 mm, jarak baris 7,62 mm. Pin 1 di X = 0, Y = 0, dan Y bertambah ke bawah. Berikan posisi <b>pin 10</b>, dan nomor pin yang tepat <b>di seberang pin 4</b>.</p>" },
    example: "pin 10:  X = …  Y = …\nacross pin 4:  pin …",
    inputs: [{ id: "x", label: "X (mm)", placeholder: "mm", text: true }, { id: "y", label: "Y (mm)", placeholder: "mm", text: true }, { id: "p", label: { en: "Pin across from pin 4", ar: "الطرف المقابل للطرف 4", id: "Pin di seberang pin 4" }, placeholder: "#", text: true }],
    checks: [
      { label: "X = 7.62", test: function (c) { var v = num(c.val("x")); return near(v, 7.62, 0.01) || (near(v, 0, 0.01) || v === 0 ? { en: "Pin 10 is on the right row.", ar: "الطرف 10 على الصف الأيمن.", id: "Pin 10 ada di baris kanan." } : false); } },
      { label: "Y = 10.16", test: function (c) { var v = num(c.val("y")); return near(v, 10.16, 0.01) || (near(v, 22.86, 0.01) ? { en: "Right row: count from the bottom. Y = (N − k) × pitch.", ar: "الصف الأيمن: عُدّ من الأسفل. ‏Y = (N − k) × pitch.", id: "Baris kanan: hitung dari bawah. Y = (N − k) × pitch." } : false); } },
      { label: { en: "Across pin 4 = 11", ar: "المقابل للطرف 4 = 11", id: "Seberang pin 4 = 11" }, test: function (c) { return +c.val("p") === 11; } }
    ],
    hints: [{ en: "Pins 8 to 14 are on the right. Pin 14 is at the top (Y = 0), so pin 10 is 4 pitches down.", ar: "الأطراف 8 إلى 14 على اليمين. الطرف 14 في الأعلى (Y = 0) فالطرف 10 على بعد 4 مسافات للأسفل.", id: "Pin 8 sampai 14 ada di kanan. Pin 14 di atas (Y = 0), jadi pin 10 turun 4 pitch." }, { en: "Across from pin k is pin N + 1 − k.", ar: "المقابل للطرف k هو N + 1 − k.", id: "Seberang pin k adalah pin N + 1 − k." }]
  });

  /* ---------- your turn 2: find errors in a footprint ---------- */
  function drawing() {
    var cu = "#D9B54A", s = '<svg viewBox="0 0 640 340" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="DIP-8 footprint with mistakes" data-label-ar="بصمة DIP-8 فيها أخطاء" data-label-id="Footprint DIP-8 dengan kesalahan"><rect width="640" height="340" fill="#fff"/><rect x="20" y="10" width="600" height="320" rx="10" fill="#1F6E43"/>';
    var ys = [60, 130, 200, 270];
    s += '<rect x="262" y="40" width="116" height="250" fill="none" stroke="#fff" stroke-width="2"/>';
    ys.forEach(function (y, i) {
      var yl = i === 2 ? y + 24 : y;
      s += (i === 0 ? '<circle cx="220" cy="' + yl + '" r="17" fill="' + cu + '"/>' : '<circle cx="220" cy="' + yl + '" r="17" fill="' + cu + '"/>') + '<circle cx="220" cy="' + yl + '" r="7" fill="#0F1722"/>';
      s += '<text x="186" y="' + (yl + 5) + '" font-size="15" font-weight="800" fill="#fff" text-anchor="end">' + (i + 1) + "</text>";
      var r = i === 1 ? 8 : 17, h = i === 1 ? 7 : 7;
      s += '<circle cx="420" cy="' + y + '" r="' + r + '" fill="' + cu + '"/><circle cx="420" cy="' + y + '" r="' + h + '" fill="#0F1722"/>';
      s += '<text x="458" y="' + (y + 5) + '" font-size="15" font-weight="800" fill="#fff">' + (5 + i) + "</text>";
    });
    s += '<path d="M382 200 H452" stroke="#fff" stroke-width="3"/>';
    s += '<g font-size="12" fill="#fff" opacity="0.8"><text x="320" y="320" text-anchor="middle">U1</text></g>';
    return s + "</svg>";
  }
  var BAD = ["shift", "num", "pin1", "tiny", "silk"];
  var REG = [{ id: "shift", x: 220, y: 224, r: 26 }, { id: "num", rect: [446, 40, 40, 250] }, { id: "pin1", x: 220, y: 60, r: 26 }, { id: "tiny", x: 420, y: 130, r: 24 }, { id: "silk", x: 428, y: 200, r: 28 },
    { id: "okB", rect: [256, 100, 130, 80] }, { id: "okP", x: 220, y: 130, r: 24 }, { id: "okN", rect: [160, 40, 40, 60] }];
  var TIPS = {
    shift: { en: "Check the gaps between the pads on the left. Are they all equal to the pitch?", ar: "افحص الفراغات بين الوسادات على اليسار. هل كلها تساوي المسافة؟", id: "Cek jarak antar pad di kiri. Apakah semuanya sama dengan pitch?" },
    num: { en: "Go round the chip counter-clockwise. Where should pin 8 be?", ar: "ادُر حول الشريحة عكس عقارب الساعة. أين يجب أن يكون الطرف 8؟", id: "Putar mengelilingi chip berlawanan jarum jam. Di mana seharusnya pin 8?" },
    pin1: { en: "How can you see which pin is pin 1?", ar: "كيف تعرف أي طرف هو الطرف 1؟", id: "Bagaimana kamu tahu pin mana yang pin 1?" },
    tiny: { en: "Compare the copper ring around the holes.", ar: "قارن حلقة النحاس حول الثقوب.", id: "Bandingkan cincin tembaga di sekeliling lubang." },
    silk: { en: "A white line touches copper.", ar: "خط أبيض يلمس النحاس.", id: "Garis putih menyentuh tembaga." }
  };
  Instr.task(document.getElementById("t2"), {
    id: "design-6-fpcheck",
    title: { en: "Find the five footprint errors", ar: "اعثر على أخطاء البصمة الخمسة", id: "Temukan lima kesalahan footprint" },
    html: { en: "<p>This is a DIP-8 footprint, top view. Click every mistake. Remember the rules in step 4.</p>", ar: "<p>هذه بصمة DIP-8 منظر علوي. انقر على كل خطأ. تذكّر القواعد في الخطوة 4.</p>", id: "<p>Ini footprint DIP-8 tampak atas. Klik setiap kesalahan. Ingat aturan di langkah 4.</p>" },
    example: { en: "Marked: 5", ar: "المعلَّم: 5", id: "Ditandai: 5" },
    setup: function (slot) { var d = document.createElement("div"); slot.appendChild(d); return Practice.spot(d, { svg: drawing(), regions: REG }); },
    checks: BAD.map(function (b, i) { return { label: { en: "Error " + (i + 1), ar: "الخطأ " + (i + 1), id: "Kesalahan " + (i + 1) }, test: function (c) { return c.inst.state().marked.indexOf(b) >= 0; } }; })
      .concat([{ label: { en: "Nothing good marked", ar: "لا شيء سليم معلَّم", id: "Tidak ada yang benar ditandai" }, test: function (c) { var x = c.inst.state().marked.filter(function (m) { return BAD.indexOf(m) < 0; }); return !x.length || { en: x.length + " mark(s) on good places.", ar: x.length + " علامة على أماكن سليمة.", id: x.length + " tanda di tempat yang benar." }; } }]),
    hints: BAD.map(function (b) { return TIPS[b]; })
  });

  /* ---------- your turn 3: hole and pad ---------- */
  Instr.task(document.getElementById("t3"), {
    id: "design-6-hole",
    title: { en: "Hole and pad for a flat lead", ar: "الثقب والوسادة لطرف مسطح", id: "Lubang dan pad untuk kaki pipih" },
    html: { en: "<p>The datasheet says: lead width <b>0.6 mm</b>, lead thickness <b>0.5 mm</b>. Use the rules in step 4 with an annular ring of <b>0.25 mm</b>.</p>", ar: "<p>يقول الـ datasheet: عرض الطرف <b>0.6 mm</b> وسماكته <b>0.5 mm</b>. استخدم القواعد في الخطوة 4 مع حلقة نحاسية <b>0.25 mm</b>.</p>", id: "<p>Datasheet menyebut: lebar kaki <b>0,6 mm</b>, tebal kaki <b>0,5 mm</b>. Pakai aturan di langkah 4 dengan annular ring <b>0,25 mm</b>.</p>" },
    example: "d = √(0.6² + 0.5²) = …   hole = d + 0.2…0.3   pad = hole + 2 × 0.25",
    inputs: [{ id: "d", label: { en: "Lead diagonal d", ar: "قطر الطرف d", id: "Diagonal kaki d" }, placeholder: "mm", text: true },
      sel("h", { en: "Hole size", ar: "حجم الثقب", id: "Ukuran lubang" }, [["0.8", "0.8 mm"], ["1.0", "1.0 mm"], ["1.2", "1.2 mm"], ["1.6", "1.6 mm"]]),
      { id: "pad", label: { en: "Pad diameter", ar: "قطر الوسادة", id: "Diameter pad" }, placeholder: "mm", text: true }],
    checks: [
      { label: "d ≈ 0.78 mm", test: function (c) { return near(num(c.val("d")), Math.sqrt(0.61), 0.04); } },
      { label: { en: "Hole 1.0 mm", ar: "ثقب 1.0 mm", id: "Lubang 1,0 mm" }, test: function (c) { var h = c.val("h"); return h === "1.0" || (h === "0.8" ? { en: "0.8 mm is smaller than the lead diagonal. The part will not go in.", ar: "‏0.8 mm أصغر من قطر الطرف. القطعة لن تدخل.", id: "0,8 mm lebih kecil dari diagonal kaki. Komponen tidak akan masuk." } : (h ? { en: "Too big: the joint will be weak. Use d + 0.2 … 0.3 mm.", ar: "كبير جداً: اللحام سيكون ضعيفاً. استخدم d + 0.2 … 0.3 mm.", id: "Terlalu besar: sambungan lemah. Pakai d + 0,2 … 0,3 mm." } : false)); } },
      { label: { en: "Pad = hole + 0.5 mm", ar: "الوسادة = الثقب + 0.5 mm", id: "Pad = lubang + 0,5 mm" }, test: function (c) { var h = parseFloat(c.val("h")); return isFinite(h) && near(num(c.val("pad")), h + 0.5, 0.02); } }
    ],
    hints: [{ en: "0.36 + 0.25 = 0.61, and the square root of 0.61 is 0.78.", ar: "0.36 + 0.25 = 0.61 والجذر التربيعي لـ 0.61 هو 0.78.", id: "0,36 + 0,25 = 0,61, dan akar 0,61 adalah 0,78." }]
  });

  /* ---------- level up ---------- */
  Instr.task(document.getElementById("l1"), {
    id: "design-6-l1",
    title: { en: "Across the chip", ar: "عبر الشريحة", id: "Di seberang chip" },
    html: { en: "<p>Pin numbers go down the left side and up the right side. Across from pin k is pin N + 1 − k.</p>", ar: "<p>تنزل أرقام الأطراف على اليسار وتصعد على اليمين. المقابل للطرف k هو N + 1 − k.</p>", id: "<p>Nomor pin turun di kiri dan naik di kanan. Seberang pin k adalah pin N + 1 − k.</p>" },
    inputs: [{ id: "a", label: "DIP-14: pin 1", placeholder: "#", text: true }, { id: "b", label: "DIP-14: pin 5", placeholder: "#", text: true }, { id: "c", label: "DIP-8: pin 3", placeholder: "#", text: true }],
    checks: [{ label: "14", test: function (c) { return +c.val("a") === 14; } }, { label: "10", test: function (c) { return +c.val("b") === 10; } }, { label: "6", test: function (c) { return +c.val("c") === 6; } }]
  });
  Instr.task(document.getElementById("l2"), {
    id: "design-6-l2",
    title: { en: "SOIC-8 land pattern", ar: "land pattern لـ SOIC-8", id: "Land pattern SOIC-8" },
    html: { en: "<p>The datasheet gives the lead tips over a width of <b>6.0 mm</b> (outer edge to outer edge). Your pads are <b>1.5 mm</b> long, and each pad reaches <b>0.3 mm</b> beyond the lead tip. How far apart are the <b>centres of the two pad rows</b>?</p>", ar: "<p>يعطي الـ datasheet أطراف الأرجل على عرض <b>6.0 mm</b> (من الحافة الخارجية إلى الخارجية). طول وساداتك <b>1.5 mm</b> وتمتد كل وسادة <b>0.3 mm</b> خلف رأس الطرف. كم المسافة بين <b>مركزَي صفّي الوسادات</b>؟</p>", id: "<p>Datasheet memberi ujung kaki sepanjang <b>6,0 mm</b> (tepi luar ke tepi luar). Pad kamu panjangnya <b>1,5 mm</b>, dan tiap pad menjorok <b>0,3 mm</b> melewati ujung kaki. Berapa jarak antara <b>pusat dua baris pad</b>?</p>" },
    example: "outer edge of a pad = 3.0 + 0.3 = 3.3 mm from the centre line",
    inputs: [{ id: "w", label: { en: "Row spacing", ar: "المسافة بين الصفين", id: "Jarak baris" }, placeholder: "mm", text: true }],
    checks: [{ label: "5.1 mm", test: function (c) { var v = num(c.val("w")); return near(v, 5.1, 0.01) || (near(v, 6.6, 0.01) ? { en: "That is the outer edge to outer edge of the pads. You need the centres.", ar: "هذه من الحافة الخارجية إلى الخارجية للوسادات. تحتاج المراكز.", id: "Itu tepi luar ke tepi luar pad. Kamu butuh pusatnya." } : false); } }],
    hints: [{ en: "Centre of a pad = outer edge − 1.5 ÷ 2 = 3.3 − 0.75 = 2.55 mm from the middle. Two rows: × 2.", ar: "مركز الوسادة = الحافة الخارجية − 1.5 ÷ 2 = 3.3 − 0.75 = 2.55 mm من المنتصف. صفّان: × 2.", id: "Pusat pad = tepi luar − 1,5 ÷ 2 = 3,3 − 0,75 = 2,55 mm dari tengah. Dua baris: × 2." }]
  });
  var REP = [
    { t: "DIP-16: pitch 2.54, row 7.62, hole 0.8 for a 0.5 × 0.25 lead", a: "ok" },
    { t: "SOIC-8: pitch 2.54 mm", a: "bad" },
    { t: "Pin 1: square pad + dot on silkscreen, numbers counter-clockwise from the top", a: "ok" },
    { t: "TO-92: hole 0.6 mm for a 0.5 × 0.4 lead (diagonal 0.64)", a: "bad" },
    { t: "Courtyard of U1 overlaps the courtyard of C1", a: "bad" }
  ];
  Instr.task(document.getElementById("l3"), {
    id: "design-6-l3",
    title: { en: "OK, or must you fix it?", ar: "مقبول أم يجب إصلاحه؟", id: "OK, atau harus diperbaiki?" },
    html: { en: "<p>You review a colleague's new parts. Rules: pitch must match the package, hole = diagonal + 0.2 … 0.3 mm, pin 1 clear, courtyards do not overlap.</p>", ar: "<p>تراجع قطع زميلك الجديدة. القواعد: المسافة تطابق الحزمة، الثقب = القطر + 0.2 … 0.3 mm، الطرف 1 واضح، الأفنية لا تتداخل.</p>", id: "<p>Kamu mereview komponen baru rekanmu. Aturan: pitch harus sesuai kemasan, lubang = diagonal + 0,2 … 0,3 mm, pin 1 jelas, courtyard tidak tumpang tindih.</p>" },
    inputs: REP.map(function (r, i) { return { id: "r" + i, label: "<code>" + r.t + "</code>", options: [["ok", { en: "OK", ar: "مقبول", id: "OK" }], ["bad", { en: "Must fix", ar: "يجب إصلاحه", id: "Harus diperbaiki" }]] }; }),
    checks: REP.map(function (r, i) { return { label: { en: "Line " + (i + 1), ar: "السطر " + (i + 1), id: "Baris " + (i + 1) }, test: function (c) { return c.val("r" + i) === r.a; } }; })
  });
})();

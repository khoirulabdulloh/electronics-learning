/* Fault finding, module 6 "Digital and microcontroller faults": logic levels, symptom cases, I2C waveform, level compatibility. */
(function () {
  "use strict";
  var near = Instr.near, T = window.I18N ? window.I18N.t : function (o) { return o.en; };

  /* ---------- try it: logic levels ---------- */
  var FAM = {
    ttl: { name: "5 V TTL", vcc: 5, vil: 0.8, vih: 2.0 },
    cmos: { name: "5 V CMOS (HC)", vcc: 5, vil: 1.5, vih: 3.5 },
    lv: { name: "3.3 V LVCMOS", vcc: 3.3, vil: 0.8, vih: 2.0 }
  };
  var lv = document.getElementById("lvTry");
  lv.innerHTML = '<div class="sc-line"><label class="ans" style="flex:1 1 200px"><span>' + T({ en: "Family", ar: "العائلة", id: "Keluarga" }) + '</span><select class="l-f"><option value="ttl">5 V TTL</option><option value="cmos">5 V CMOS (HC)</option><option value="lv">3.3 V LVCMOS</option></select></label>' +
    '<label class="ans" style="flex:1 1 240px"><span>' + T({ en: "Input voltage", ar: "جهد المدخل", id: "Tegangan input" }) + ' <b class="l-v"></b></span><input type="range" class="l-r" min="0" max="5" step="0.05" value="1.8"></label></div>' +
    '<svg class="l-svg" viewBox="0 0 600 120" style="display:block;width:100%;height:auto;margin-top:10px;background:#fff;border-radius:12px;border:1px solid var(--line)" role="img" aria-label="Zones" data-label-ar="المناطق" data-label-id="Zona"></svg><p class="l-out" style="font-weight:800;margin:8px 0 0"></p>';
  function upl() {
    var f = FAM[lv.querySelector(".l-f").value], r = lv.querySelector(".l-r"), v = +r.value;
    r.max = f.vcc; if (v > f.vcc) { v = f.vcc; r.value = v; }
    var x = function (u) { return 20 + u / f.vcc * 560; };
    var g = '<rect x="20" y="40" width="' + (x(f.vil) - 20) + '" height="36" fill="#BFE5CE"/><rect x="' + x(f.vil) + '" y="40" width="' + (x(f.vih) - x(f.vil)) + '" height="36" fill="#F7D4D0"/><rect x="' + x(f.vih) + '" y="40" width="' + (580 - x(f.vih)) + '" height="36" fill="#C7DAF5"/>';
    g += '<g font-size="13" font-weight="700" fill="#1B2A41"><text x="' + (20 + (x(f.vil) - 20) / 2) + '" y="63" text-anchor="middle">0</text><text x="' + ((x(f.vil) + x(f.vih)) / 2) + '" y="63" text-anchor="middle">?</text><text x="' + ((x(f.vih) + 580) / 2) + '" y="63" text-anchor="middle">1</text>' +
      '<text x="' + x(f.vil) + '" y="100" text-anchor="middle">VIL ' + f.vil + '</text><text x="' + x(f.vih) + '" y="100" text-anchor="middle">VIH ' + f.vih + '</text></g>';
    g += '<path d="M' + x(v) + ' 24 V92" stroke="#D9621E" stroke-width="4"/><circle cx="' + x(v) + '" cy="24" r="7" fill="#D9621E"/>';
    lv.querySelector(".l-svg").innerHTML = g;
    lv.querySelector(".l-v").textContent = v.toFixed(2) + " V";
    lv.querySelector(".l-out").textContent = (v <= f.vil) ? T({ en: "The chip reads LOW (0).", ar: "الشريحة تقرأ منخفض (0).", id: "Chip membaca LOW (0)." }) : (v >= f.vih ? T({ en: "The chip reads HIGH (1).", ar: "الشريحة تقرأ عالٍ (1).", id: "Chip membaca HIGH (1)." }) : T({ en: "UNDEFINED: the chip may read 0 or 1, or oscillate.", ar: "غير معرّف: قد تقرأ الشريحة 0 أو 1 أو تتذبذب.", id: "TIDAK JELAS: chip bisa membaca 0 atau 1, atau berosilasi." }));
  }
  lv.querySelectorAll("select,input").forEach(function (e) { e.addEventListener("input", upl); e.addEventListener("change", upl); });
  upl();

  /* ---------- your turn 1: six cases ---------- */
  var OPT = [["reset", { en: "Reset pin held low", ar: "طرف reset ممسوك منخفضاً", id: "Pin reset tertahan low" }], ["sda", { en: "I2C line held low by a device or a short", ar: "خط I2C ممسوك منخفضاً بجهاز أو قصر", id: "Jalur I2C tertahan low oleh perangkat atau korsleting" }],
    ["float", { en: "Floating input (no pull-up or pull-down)", ar: "مدخل عائم (بلا مقاومة رفع أو خفض)", id: "Input mengambang (tanpa pull-up atau pull-down)" }], ["clock", { en: "No clock", ar: "لا توجد ساعة", id: "Tidak ada clock" }],
    ["supply", { en: "Supply dips at the chip", ar: "التغذية تهبط عند الشريحة", id: "Catu turun di chip" }], ["pullup", { en: "Missing I2C pull-up resistors", ar: "مقاومات رفع I2C مفقودة", id: "Pull-up I2C hilang" }]];
  var CASES = [
    { id: "a", a: "reset", t: { en: "The program never starts. Vcc = 5.0 V at the chip. RESET pin = 0.1 V and stays there. A clock signal is present.", ar: "البرنامج لا يبدأ أبداً. ‏Vcc = 5.0 V عند الشريحة. طرف RESET = 0.1 V ويبقى هناك. إشارة الساعة موجودة.", id: "Program tidak pernah mulai. Vcc = 5,0 V di chip. Pin RESET = 0,1 V dan tetap di sana. Sinyal clock ada." } },
    { id: "b", a: "sda", t: { en: "An I2C sensor never answers. SCL idle = 4.9 V, SDA idle = 0.2 V. With the sensor unplugged SDA is 4.9 V.", ar: "حساس I2C لا يجيب أبداً. ‏SCL عند الخمول = 4.9 V و SDA = 0.2 V. عند فصل الحساس يصبح SDA ‏4.9 V.", id: "Sensor I2C tidak pernah menjawab. SCL idle = 4,9 V, SDA idle = 0,2 V. Saat sensor dicabut SDA 4,9 V." } },
    { id: "c", a: "float", t: { en: "A button input reads random 0 and 1. With nobody touching it, the pin shows 1.8 V.", ar: "مدخل زر يقرأ 0 و 1 عشوائياً. وبلا لمس يُظهر الطرف 1.8 V.", id: "Input tombol terbaca 0 dan 1 acak. Tanpa disentuh, pin menunjukkan 1,8 V." } },
    { id: "d", a: "supply", t: { en: "The board restarts when the motor starts. The supply shows 5.0 V on the connector, but the chip pin dips to 3.1 V at that moment.", ar: "اللوحة تعيد التشغيل عند بدء المحرك. المزود يظهر 5.0 V عند الموصل لكن طرف الشريحة يهبط إلى 3.1 V في تلك اللحظة.", id: "Papan restart saat motor mulai. Catu menunjukkan 5,0 V di konektor, tapi pin chip turun ke 3,1 V saat itu." } },
    { id: "e", a: "pullup", t: { en: "Sensor unplugged: SDA and SCL both measure about 0.3 V and slowly drift. Nothing on the bus works.", ar: "الحساس مفصول: ‏SDA و SCL كلاهما حوالي 0.3 V ويتحركان ببطء. لا شيء على الناقل يعمل.", id: "Sensor dicabut: SDA dan SCL sama-sama sekitar 0,3 V dan melayang pelan. Tidak ada di bus yang bekerja." } },
    { id: "f", a: "clock", t: { en: "Vcc and RESET are good (5.0 V). The scope shows a flat line on both crystal pins.", ar: "‏Vcc و RESET سليمان (5.0 V). يُظهر الأوسيلوسكوب خطاً مستوياً على طرفي الكريستال.", id: "Vcc dan RESET bagus (5,0 V). Scope menunjukkan garis datar di kedua pin kristal." } }
  ];
  Instr.task(document.getElementById("t1"), {
    id: "faults-6-cases",
    title: { en: "Six symptoms, six causes", ar: "ستة أعراض وستة أسباب", id: "Enam gejala, enam penyebab" },
    html: { en: "<p>For each case choose the most likely cause. Each cause is used once.</p>", ar: "<p>لكل حالة اختر السبب الأرجح. كل سبب يُستخدم مرة واحدة.</p>", id: "<p>Untuk tiap kasus pilih penyebab paling mungkin. Setiap penyebab dipakai sekali.</p>" },
    inputs: CASES.map(function (c) { return { id: c.id, label: c.t, options: OPT }; }),
    checks: CASES.map(function (c, i) { return { label: { en: "Case " + (i + 1), ar: "الحالة " + (i + 1), id: "Kasus " + (i + 1) }, test: function (x) { return x.val(c.id) === c.a; } }; }),
    hints: [{ en: "A meter on a fast clock shows the average, so no clock shows a flat line on the scope.", ar: "المقياس على ساعة سريعة يظهر المتوسط، وعدم وجود ساعة يظهر خطاً مستوياً على الأوسيلوسكوب.", id: "Meter pada clock cepat menunjukkan rata-rata, jadi tanpa clock scope menunjukkan garis datar." }]
  });

  /* ---------- your turn 2: I2C waveform ---------- */
  function wave() {
    var s = '<svg viewBox="0 0 640 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="I2C: SCL on top, SDA below" data-label-ar="I2C: ‏SCL في الأعلى و SDA تحته" data-label-id="I2C: SCL di atas, SDA di bawah"><rect width="640" height="220" fill="#0F1722" rx="10"/>';
    var hi = 50, lo = 90, SH = 140, SL = 180, d = "M20 " + hi + " H70 V" + lo, i;
    for (i = 0; i < 9; i++) d += " H" + (90 + 50 * i) + " V" + hi + " H" + (115 + 50 * i) + " V" + lo;
    d += " H" + (90 + 450) + " V" + hi + " H620";
    s += '<path d="' + d + '" stroke="#F5D90A" stroke-width="2.5" fill="none"/>';
    s += '<path d="M367 ' + lo + ' V58 H371 V' + lo + '" stroke="#F5D90A" stroke-width="2.5" fill="none"/>';                       /* glitch between pulses 5 and 6 */
    var bits = [1, 0, 0, 1, 1, 0, 1, 0], p = "M20 " + SH + " H62 V" + SL, prev = 0;
    bits.forEach(function (b, k) {
      var x = 80 + 50 * k, y = b ? SH : SL;
      if (k === 3) p += " H" + x + " C" + (x + 18) + " " + SL + " " + (x + 28) + " " + (SH + 4) + " " + (x + 40) + " " + SH;      /* slow rise */
      else p += " H" + x + " V" + y;
      prev = y;
    });
    p += " H" + (80 + 400) + " V" + SH + " H" + 560 + " H620";                                                                   /* ACK missing: stays high */
    s += '<path d="' + p + '" stroke="#5BD18F" stroke-width="2.5" fill="none"/>';
    s += '<g font-size="13" font-weight="800" fill="#fff"><text x="24" y="40">SCL</text><text x="24" y="132">SDA</text><text x="500" y="206" font-size="12" fill="#9AA7B8">9</text><text x="36" y="206" font-size="12" fill="#9AA7B8">START</text></g>';
    return s + "</svg>";
  }
  var BAD = ["slow", "nack", "glitch"];
  var REG = [{ id: "slow", rect: [220, 120, 70, 70] }, { id: "nack", rect: [470, 120, 100, 70] }, { id: "glitch", rect: [350, 36, 40, 66] }, { id: "okS", rect: [40, 30, 50, 170] }, { id: "okB", rect: [96, 120, 90, 70] }];
  var TIPS = {
    slow: { en: "One rising edge of SDA is a slow curve. The pull-up is too weak or the line has too much capacitance.", ar: "حافة صعود واحدة لـ SDA منحنية ببطء. مقاومة الرفع ضعيفة أو سعة الخط كبيرة.", id: "Satu tepi naik SDA berupa kurva lambat. Pull-up terlalu lemah atau kapasitansi jalur terlalu besar." },
    nack: { en: "On the 9th clock the receiver must pull SDA low (ACK). Here it stays high.", ar: "في النبضة التاسعة يجب أن يسحب المستقبل SDA للأسفل (ACK). هنا يبقى عالياً.", id: "Pada clock ke-9 penerima harus menarik SDA low (ACK). Di sini tetap high." },
    glitch: { en: "A narrow spike on SCL between two clock pulses.", ar: "نتوء ضيق على SCL بين نبضتي ساعة.", id: "Duri sempit di SCL di antara dua pulsa clock." }
  };
  Instr.task(document.getElementById("t2"), {
    id: "faults-6-i2c",
    title: { en: "Find three problems on the I2C bus", ar: "اعثر على ثلاث مشاكل على ناقل I2C", id: "Temukan tiga masalah di bus I2C" },
    html: { en: "<p>The scope shows SCL (yellow) and SDA (green) of one byte. A good byte: clean edges, 8 data bits, and a <b>low ACK</b> on the 9th clock. Click the three problems. <i>The START and the first bits are good.</i></p>", ar: "<p>يُظهر الأوسيلوسكوب SCL (أصفر) و SDA (أخضر) لبايت واحد. البايت الجيد: حواف نظيفة و8 بتات بيانات و<b>ACK منخفض</b> عند النبضة التاسعة. انقر على المشاكل الثلاث. <i>الـ START والبتات الأولى سليمة.</i></p>", id: "<p>Scope menampilkan SCL (kuning) dan SDA (hijau) untuk satu byte. Byte yang baik: tepi bersih, 8 bit data, dan <b>ACK low</b> pada clock ke-9. Klik tiga masalahnya. <i>START dan bit pertama sudah baik.</i></p>" },
    example: { en: "Marked: 3", ar: "المعلَّم: 3", id: "Ditandai: 3" },
    setup: function (slot) { var d = document.createElement("div"); slot.appendChild(d); return Practice.spot(d, { svg: wave(), regions: REG }); },
    checks: BAD.map(function (b, i) { return { label: { en: "Problem " + (i + 1), ar: "المشكلة " + (i + 1), id: "Masalah " + (i + 1) }, test: function (c) { return c.inst.state().marked.indexOf(b) >= 0; } }; })
      .concat([{ label: { en: "Nothing good marked", ar: "لا شيء سليم معلَّم", id: "Tidak ada yang benar ditandai" }, test: function (c) { var x = c.inst.state().marked.filter(function (m) { return BAD.indexOf(m) < 0; }); return !x.length || { en: x.length + " mark(s) on good places.", ar: x.length + " علامة على أماكن سليمة.", id: x.length + " tanda di tempat yang benar." }; } }]),
    hints: BAD.map(function (b) { return TIPS[b]; })
  });

  /* ---------- your turn 3: level compatibility ---------- */
  var LINES = [
    { t: "A 3.3 V sensor output (VOH ≥ 3.0 V) drives a 5 V TTL input (VIH = 2.0 V)", a: "ok" },
    { t: "A 3.3 V output (VOH ≥ 3.0 V) drives a 5 V CMOS input (VIH = 3.5 V)", a: "bad" },
    { t: "A 5 V output (VOH = 4.5 V) drives the input of a 3.3 V-only chip (max 3.6 V)", a: "bad" },
    { t: "An I2C bus with pull-ups to 3.3 V, with a 3.3 V master and a 3.3 V sensor", a: "ok" }
  ];
  Instr.task(document.getElementById("t3"), {
    id: "faults-6-levels",
    title: { en: "Do the levels fit?", ar: "هل المستويات متوافقة؟", id: "Apakah level-nya cocok?" },
    html: { en: "<p>A connection works when VOH of the driver is above VIH of the receiver, and the voltage never goes above what the receiver allows.</p>", ar: "<p>يعمل التوصيل عندما يكون VOH للمُرسِل فوق VIH للمستقبِل، وألا يتجاوز الجهد ما يسمح به المستقبِل.</p>", id: "<p>Sambungan bekerja kalau VOH pengirim di atas VIH penerima, dan tegangan tidak pernah melebihi yang diizinkan penerima.</p>" },
    inputs: LINES.map(function (r, i) { return { id: "r" + i, label: "<code>" + r.t + "</code>", options: [["ok", { en: "Works", ar: "يعمل", id: "Bekerja" }], ["bad", { en: "Problem", ar: "مشكلة", id: "Masalah" }]] }; })
      .concat([{ id: "fix", label: { en: "Best fix for line 2", ar: "أفضل علاج للسطر 2", id: "Solusi terbaik untuk baris 2" }, options: [["shift", { en: "A level shifter", ar: "مبدّل مستوى (level shifter)", id: "Level shifter" }], ["res", { en: "A resistor in series", ar: "مقاومة على التوالي", id: "Resistor seri" }], ["none", { en: "Nothing, it works", ar: "لا شيء، إنه يعمل", id: "Tidak perlu, sudah bekerja" }]] }]),
    checks: LINES.map(function (r, i) { return { label: { en: "Line " + (i + 1), ar: "السطر " + (i + 1), id: "Baris " + (i + 1) }, test: function (c) { return c.val("r" + i) === r.a; } }; })
      .concat([{ label: { en: "Fix", ar: "العلاج", id: "Solusi" }, test: function (c) { return c.val("fix") === "shift"; } }])
  });

  /* ---------- level up ---------- */
  Instr.task(document.getElementById("l1"), {
    id: "faults-6-l1",
    title: { en: "An input connected to nothing", ar: "مدخل غير موصول بشيء", id: "Input yang tidak tersambung" },
    inputs: [
      { id: "a", label: { en: "The pin reads …", ar: "الطرف يقرأ …", id: "Pin terbaca …" }, options: [["rand", { en: "random, it changes by itself", ar: "عشوائياً، يتغير وحده", id: "acak, berubah sendiri" }], ["zero", { en: "always 0", ar: "دائماً 0", id: "selalu 0" }], ["one", { en: "always 1", ar: "دائماً 1", id: "selalu 1" }]] },
      { id: "b", label: { en: "The fix is …", ar: "العلاج هو …", id: "Solusinya …" }, options: [["pull", { en: "a pull-up or pull-down resistor, for example 10 kΩ", ar: "مقاومة رفع أو خفض، مثلاً 10 kΩ", id: "resistor pull-up atau pull-down, misalnya 10 kΩ" }], ["volt", { en: "a higher supply voltage", ar: "جهد تغذية أعلى", id: "tegangan catu lebih tinggi" }], ["cap", { en: "a bigger capacitor on Vcc", ar: "مكثف أكبر على Vcc", id: "kapasitor lebih besar di Vcc" }]] }
    ],
    checks: [{ label: "1", test: function (c) { return c.val("a") === "rand"; } }, { label: "2", test: function (c) { return c.val("b") === "pull"; } }]
  });
  Instr.task(document.getElementById("l2"), {
    id: "faults-6-l2",
    title: { en: "The I2C pull-up resistor", ar: "مقاومة رفع I2C", id: "Resistor pull-up I2C" },
    html: { en: "<p>Supply <b>3.3 V</b>. A device can pull the line down with <b>3 mA</b> and the low level must stay below <b>0.4 V</b>. The line has <b>100 pF</b> and the rise time may be at most <b>1000 ns</b> (100 kHz).</p><ul><li>Smallest R = (Vcc − 0.4 V) ÷ 3 mA</li><li>Largest R = 1000 ns ÷ (0.8473 × 100 pF)</li></ul>", ar: "<p>التغذية <b>3.3 V</b>. يستطيع الجهاز سحب الخط بـ <b>3 mA</b> ويجب أن يبقى المستوى المنخفض تحت <b>0.4 V</b>. للخط <b>100 pF</b> وزمن الصعود على الأكثر <b>1000 ns</b> (100 kHz).</p><ul><li>أصغر R = (Vcc − 0.4 V) ÷ 3 mA</li><li>أكبر R = 1000 ns ÷ (0.8473 × 100 pF)</li></ul>", id: "<p>Catu <b>3,3 V</b>. Perangkat bisa menarik jalur dengan <b>3 mA</b> dan level low harus di bawah <b>0,4 V</b>. Jalur punya <b>100 pF</b> dan waktu naik paling lama <b>1000 ns</b> (100 kHz).</p><ul><li>R terkecil = (Vcc − 0,4 V) ÷ 3 mA</li><li>R terbesar = 1000 ns ÷ (0,8473 × 100 pF)</li></ul>" },
    example: "Rmin ≈ 970 Ω      Rmax ≈ 11.8 kΩ",
    inputs: [{ id: "lo", label: { en: "Smallest R", ar: "أصغر R", id: "R terkecil" }, placeholder: "Ω", text: true }, { id: "hi", label: { en: "Largest R", ar: "أكبر R", id: "R terbesar" }, placeholder: "kΩ", text: true },
      { id: "pick", label: { en: "A good E12 value between them", ar: "قيمة E12 مناسبة بينهما", id: "Nilai E12 yang cocok di antaranya" }, options: [["330", "330 Ω"], ["4k7", "4.7 kΩ"], ["47k", "47 kΩ"]] }],
    checks: [{ label: "≈ 967 Ω", test: function (c) { var q = c.q("lo"); return !!q && near(q.v, 966.7, 0.03); } }, { label: "≈ 11.8 kΩ", test: function (c) { var q = c.q("hi"); return !!q && near(q.v, 11802, 0.03); } }, { label: { en: "4.7 kΩ", ar: "‏4.7 kΩ", id: "4,7 kΩ" }, test: function (c) { return c.val("pick") === "4k7"; } }],
    hints: [{ en: "(3.3 − 0.4) ÷ 0.003 = 967 Ω. 1000e-9 ÷ (0.8473 × 100e-12) = 11 802 Ω.", ar: "‏(3.3 − 0.4) ÷ 0.003 = 967 Ω. ‏1000e-9 ÷ (0.8473 × 100e-12) = 11 802 Ω.", id: "(3,3 − 0,4) ÷ 0,003 = 967 Ω. 1000e-9 ÷ (0,8473 × 100e-12) = 11 802 Ω." }]
  });
  var NEXT = [["scope", { en: "Look at the crystal pins with the scope", ar: "انظر إلى طرفي الكريستال بالأوسيلوسكوب", id: "Lihat pin kristal dengan scope" }], ["part", { en: "Unplug the sensor and measure SDA again", ar: "افصل الحساس وقِس SDA مرة أخرى", id: "Cabut sensor dan ukur SDA lagi" }], ["cfg", { en: "Check in the code that the pin is set as an output", ar: "افحص في الكود أن الطرف مضبوط كمخرج", id: "Cek di kode bahwa pin diset sebagai output" }], ["swap", { en: "Replace the microcontroller", ar: "استبدل المتحكم", id: "Ganti mikrokontroler" }]];
  var NX = [
    { id: "a", a: "scope", t: { en: "Vcc 5.0 V, RESET 5.0 V, but the program does not run. No clock has been checked yet.", ar: "‏Vcc 5.0 V و RESET ‏5.0 V لكن البرنامج لا يعمل. لم تُفحص الساعة بعد.", id: "Vcc 5,0 V, RESET 5,0 V, tapi program tidak jalan. Clock belum diperiksa." } },
    { id: "b", a: "part", t: { en: "SDA is stuck low with the sensor connected. Pull-ups are in place.", ar: "‏SDA عالق منخفضاً والحساس موصول. مقاومات الرفع موجودة.", id: "SDA macet low saat sensor terpasang. Pull-up sudah ada." } },
    { id: "c", a: "cfg", t: { en: "An output pin should light an LED but reads 2.4 V whatever the code does. The LED is off.", ar: "طرف مخرج يجب أن يضيء LED لكنه يقرأ 2.4 V مهما فعل الكود. الـ LED مطفأ.", id: "Pin output seharusnya menyalakan LED tetapi terbaca 2,4 V apa pun kodenya. LED mati." } }
  ];
  Instr.task(document.getElementById("l3"), {
    id: "faults-6-l3",
    title: { en: "What do you measure next?", ar: "ماذا تقيس بعد ذلك؟", id: "Apa yang kamu ukur berikutnya?" },
    html: { en: "<p>Choose the cheapest test that excludes the most. Do not replace parts yet.</p>", ar: "<p>اختر أرخص فحص يستبعد أكبر عدد. لا تستبدل القطع بعد.</p>", id: "<p>Pilih tes termurah yang menyingkirkan paling banyak kemungkinan. Jangan mengganti komponen dulu.</p>" },
    inputs: NX.map(function (n) { return { id: n.id, label: n.t, options: NEXT }; }),
    checks: NX.map(function (n, i) { return { label: { en: "Case " + (i + 1), ar: "الحالة " + (i + 1), id: "Kasus " + (i + 1) }, test: function (c) { return c.val(n.id) === n.a || (c.val(n.id) === "swap" ? { en: "Replacing is the last step, not the first.", ar: "الاستبدال هو الخطوة الأخيرة لا الأولى.", id: "Mengganti adalah langkah terakhir, bukan pertama." } : false); } }; })
  });
})();

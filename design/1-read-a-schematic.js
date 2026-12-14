/* Circuit design, module 1 "Read a schematic": explore board FB-1, name symbols, designators, nets. */
(function () {
  "use strict";
  var T = window.I18N ? window.I18N.t : function (o) { return o.en; };
  function tpl(id) { var t = document.getElementById(id); return t ? t.innerHTML : ""; }
  var YES_NO = [["yes", { en: "Yes", ar: "نعم", id: "Ya" }], ["no", { en: "No", ar: "لا", id: "Tidak" }]];

  /* ---------- try it: explore FB-1 ---------- */
  var PARTS = [
    { id: "J1", rect: [12, 56, 38, 248], title: { en: "J1 – input connector", ar: "J1 – موصّل الدخل", id: "J1 – konektor input" }, text: { en: "The 9 V supply comes in here. Top pin +9V, bottom pin GND.|Letter J = connector.", ar: "تدخل تغذية 9 V من هنا. الطرف العلوي ‎+9V والسفلي GND.|الحرف J = موصّل.", id: "Catu 9 V masuk di sini. Kaki atas +9V, kaki bawah GND.|Huruf J = konektor." } },
    { id: "D1", x: 130, y: 80, r: 26, title: { en: "D1 – protection diode 1N4001", ar: "D1 – دايود حماية 1N4001", id: "D1 – dioda proteksi 1N4001" }, text: { en: "Current can only flow from left to right (towards the bar). If someone connects the battery the wrong way, nothing breaks.|It drops about 0.7 V: 9 V in, about 8.3 V out.", ar: "يمر التيار فقط من اليسار إلى اليمين (نحو الخط). إذا وصل أحدهم البطارية بالعكس، لا ينكسر شيء.|يُسقط حوالي 0.7 V: يدخل 9 V ويخرج حوالي 8.3 V.", id: "Arus hanya bisa mengalir dari kiri ke kanan (ke arah garis). Kalau baterai terpasang terbalik, tidak ada yang rusak.|Turun sekitar 0,7 V: masuk 9 V, keluar sekitar 8,3 V." } },
    { id: "U1", rect: [228, 48, 116, 80], title: { en: "U1 – 5 V regulator 78L05", ar: "U1 – منظم 5 V من نوع 78L05", id: "U1 – regulator 5 V 78L05" }, text: { en: "A chip (letter U) with 3 pins: IN, OUT, GND. It makes a steady 5 V from the 8.3 V.|Its output is the net +5V.", ar: "شريحة (الحرف U) لها 3 أطراف: IN و OUT و GND. تصنع 5 V ثابتة من 8.3 V.|خرجها هو الشبكة ‎+5V.", id: "Chip (huruf U) dengan 3 kaki: IN, OUT, GND. Membuat 5 V yang stabil dari 8,3 V.|Outputnya adalah net +5V." } },
    { id: "C1", x: 410, y: 184, r: 26, title: { en: "C1 – 100 nF capacitor", ar: "C1 – مكثف 100 nF", id: "C1 – kapasitor 100 nF" }, text: { en: "Between +5V and GND. It keeps the 5 V clean and stops the regulator from oscillating.|A capacitor near a chip like this is called a decoupling capacitor.", ar: "بين ‎+5V و GND. يحافظ على نظافة الـ 5 V ويمنع المنظم من التذبذب.|المكثف القريب من الشريحة هكذا يسمى مكثف فصل (decoupling).", id: "Di antara +5V dan GND. Menjaga 5 V tetap bersih dan mencegah regulator berosilasi.|Kapasitor dekat chip seperti ini disebut kapasitor decoupling." } },
    { id: "R1", rect: [470, 102, 40, 58], title: { en: "R1 – 10 kΩ", ar: "R1 – ‏10 kΩ", id: "R1 – 10 kΩ" }, text: { en: "Top half of a voltage divider. R1 and R2 are equal, so TP4 is half of 5 V.", ar: "النصف العلوي من مقسم الجهد. R1 و R2 متساويتان، لذا TP4 نصف 5 V.", id: "Bagian atas pembagi tegangan. R1 dan R2 sama besar, jadi TP4 setengah dari 5 V." } },
    { id: "R2", rect: [470, 202, 40, 58], title: { en: "R2 – 10 kΩ", ar: "R2 – ‏10 kΩ", id: "R2 – 10 kΩ" }, text: { en: "Bottom half of the divider, from TP4 to GND.", ar: "النصف السفلي من المقسم، من TP4 إلى GND.", id: "Bagian bawah pembagi, dari TP4 ke GND." } },
    { id: "R3", rect: [570, 102, 40, 58], title: { en: "R3 – 330 Ω", ar: "R3 – ‏330 Ω", id: "R3 – 330 Ω" }, text: { en: "Limits the LED current: (5 V − 2 V) ÷ 330 Ω ≈ 9 mA.", ar: "يحدّ تيار الـ LED: ‏(5 V − 2 V) ÷ 330 Ω ≈ 9 mA.", id: "Membatasi arus LED: (5 V − 2 V) ÷ 330 Ω ≈ 9 mA." } },
    { id: "D2", x: 590, y: 222, r: 24, title: { en: "D2 – red LED", ar: "D2 – LED أحمر", id: "D2 – LED merah" }, text: { en: "Shows that +5V is there. Arrows point out: it gives light.|The bar (cathode) goes to GND.", ar: "يُظهر وجود ‎+5V. الأسهم للخارج: يعطي ضوءاً.|الخط (المهبط) يذهب إلى GND.", id: "Menunjukkan +5V ada. Panah keluar: memancarkan cahaya.|Garis (katoda) ke GND." } },
    { id: "TP", rect: [56, 60, 40, 40], title: { en: "TP1…TP5 – test points", ar: "TP1…TP5 – نقاط الاختبار", id: "TP1…TP5 – titik uji" }, text: { en: "Yellow dots: places made for your meter probe.|TP1 +9V, TP2 after D1, TP3 +5V, TP4 the divider, TP5 the LED.", ar: "النقاط الصفراء: أماكن مخصصة لمجس جهازك.|TP1 ‎+9V، TP2 بعد D1، TP3 ‎+5V، TP4 المقسم، TP5 الـ LED.", id: "Titik kuning: tempat untuk probe meter-mu.|TP1 +9V, TP2 setelah D1, TP3 +5V, TP4 pembagi, TP5 LED." } },
    { id: "NET", rect: [430, 56, 46, 22], title: { en: "+5V – a net label", ar: "‎+5V – اسم شبكة", id: "+5V – net label" }, text: { en: "Every wire on this net has 5 V. Anywhere you read +5V, it is the same wire.", ar: "كل سلك على هذه الشبكة عليه 5 V. أينما قرأت ‎+5V فهو السلك نفسه.", id: "Setiap kabel di net ini 5 V. Di mana pun kamu membaca +5V, itu kabel yang sama." } }
  ];
  var ex = Practice.explore(document.getElementById("exTry"), {
    svg: FB1.svg(), regions: PARTS, wide: true,
    onPick: function (id, seen) { document.getElementById("exCount").textContent = T({ en: "Explored: ", ar: "استكشفت: ", id: "Sudah dilihat: " }) + seen.length + " / " + PARTS.length; }
  });
  document.getElementById("exCount").textContent = T({ en: "Explored: ", ar: "استكشفت: ", id: "Sudah dilihat: " }) + "0 / " + PARTS.length;

  /* ---------- your turn 1: name the symbols ---------- */
  var NAMES = [["res", { en: "resistor", ar: "مقاومة", id: "resistor" }], ["cap", { en: "capacitor", ar: "مكثف", id: "kapasitor" }], ["ecap", { en: "electrolytic capacitor", ar: "مكثف إلكتروليتي", id: "kapasitor elektrolit" }],
    ["dio", { en: "diode", ar: "دايود", id: "dioda" }], ["led", { en: "LED", ar: "LED", id: "LED" }], ["npn", { en: "NPN transistor", ar: "ترانزستور NPN", id: "transistor NPN" }], ["gnd", { en: "ground (GND)", ar: "الأرضي (GND)", id: "ground (GND)" }],
    ["ind", { en: "inductor (coil)", ar: "ملف (inductor)", id: "induktor (kumparan)" }], ["fuse", { en: "fuse", ar: "مصهر", id: "sekring" }], ["xtal", { en: "crystal", ar: "بلورة", id: "kristal" }], ["sw", { en: "switch", ar: "مفتاح", id: "saklar" }], ["bat", { en: "battery", ar: "بطارية", id: "baterai" }]];
  var SYM_ANS = ["res", "ecap", "led", "npn", "gnd", "ind", "fuse", "xtal"];
  var SYM_TIP = {
    res: { en: "A zigzag is the ANSI resistor.", ar: "الخط المتعرج هو مقاومة ANSI.", id: "Zigzag adalah resistor ANSI." },
    ecap: { en: "One plate is filled and there is a + sign: it has a polarity.", ar: "لوح ممتلئ وعلامة +: له قطبية.", id: "Satu pelat penuh dan ada tanda +: punya polaritas." },
    led: { en: "Look at the arrows: they point out.", ar: "انظر إلى الأسهم: تشير للخارج.", id: "Lihat panahnya: menunjuk keluar." },
    npn: { en: "Three legs B, C, E and an arrow on E.", ar: "ثلاثة أطراف B و C و E وسهم على E.", id: "Tiga kaki B, C, E dan panah di E." },
    ind: { en: "Bumps like a spring: a coil of wire.", ar: "انحناءات مثل النابض: ملف سلك.", id: "Lengkungan seperti pegas: kumparan kawat." },
    fuse: { en: "A box with a line through it.", ar: "صندوق يمر خلاله خط.", id: "Kotak dengan garis menembus." },
    xtal: { en: "A small box between two plates.", ar: "صندوق صغير بين لوحين.", id: "Kotak kecil di antara dua pelat." }
  };
  Instr.task(document.getElementById("t1"), {
    id: "design-1-symbols",
    title: { en: "Name the eight symbols", ar: "سمِّ الرموز الثمانية", id: "Namai delapan simbol" },
    html: { en: "<p>Some are IEC, some are ANSI. Choose the name for each number.</p>" + tpl("symT1"), ar: "<p>بعضها IEC وبعضها ANSI. اختر الاسم لكل رقم.</p>" + tpl("symT1"), id: "<p>Sebagian IEC, sebagian ANSI. Pilih nama untuk setiap nomor.</p>" + tpl("symT1") },
    example: { en: "1 → resistor   2 → …", ar: "1 → مقاومة   2 → …", id: "1 → resistor   2 → …" },
    inputs: SYM_ANS.map(function (a, i) { return { id: "s" + i, label: String(i + 1), options: NAMES }; }),
    checks: SYM_ANS.map(function (a, i) { return { label: { en: "Symbol " + (i + 1), ar: "الرمز " + (i + 1), id: "Simbol " + (i + 1) }, test: function (c) { var v = c.val("s" + i); return v === a || (v ? (SYM_TIP[a] || false) : false); } }; }),
    hints: [{ en: "Compare with the symbol table in step 2 (New words).", ar: "قارن مع جدول الرموز في الخطوة 2 (كلمات جديدة).", id: "Bandingkan dengan tabel simbol di langkah 2 (Kata baru)." }, { en: "Number 2 has a + sign. Number 3 has arrows.", ar: "الرقم 2 فيه علامة +. الرقم 3 فيه أسهم.", id: "Nomor 2 ada tanda +. Nomor 3 ada panah." }]
  });

  /* ---------- your turn 2: designator letters ---------- */
  var LET = ["R", "C", "L", "D", "Q", "U", "J", "SW", "F", "Y", "K", "TP"].map(function (x) { return [x, x]; });
  var DES = [
    { q: { en: "a BC547 transistor", ar: "ترانزستور BC547", id: "transistor BC547" }, a: "Q" },
    { q: { en: "an ATmega328 chip", ar: "شريحة ATmega328", id: "chip ATmega328" }, a: "U" },
    { q: { en: "a USB socket", ar: "مقبس USB", id: "soket USB" }, a: "J" },
    { q: { en: "a 16 MHz crystal", ar: "بلورة 16 MHz", id: "kristal 16 MHz" }, a: "Y" },
    { q: { en: "a 12 V relay", ar: "مُرحِّل 12 V", id: "relay 12 V" }, a: "K" },
    { q: { en: "a 10 µH coil", ar: "ملف 10 µH", id: "kumparan 10 µH" }, a: "L" }
  ];
  Instr.task(document.getElementById("t2"), {
    id: "design-1-letters",
    title: { en: "Give each part its letter", ar: "أعطِ كل قطعة حرفها", id: "Beri setiap komponen hurufnya" },
    html: { en: "<p>You draw a new schematic. Which designator letter does each part get?</p>", ar: "<p>ترسم مخططاً جديداً. أي حرف مُعرِّف تأخذه كل قطعة؟</p>", id: "<p>Kamu menggambar skema baru. Huruf designator apa untuk setiap komponen?</p>" },
    example: "BC547 → Q   (Q1, Q2, …)",
    inputs: DES.map(function (d, i) { return { id: "d" + i, label: d.q, options: LET }; }),
    checks: DES.map(function (d, i) { return { label: d.q, test: function (c) { return c.val("d" + i) === d.a; } }; }),
    hints: [{ en: "Look at the letter table in step 2.", ar: "انظر إلى جدول الحروف في الخطوة 2.", id: "Lihat tabel huruf di langkah 2." }, { en: "A chip is U (or IC). A connector is J.", ar: "الشريحة U (أو IC). الموصّل J.", id: "Chip itu U (atau IC). Konektor itu J." }]
  });

  /* ---------- your turn 3: the +5V net ---------- */
  var NET5 = ["U1", "C1", "R1", "R3"];
  Instr.task(document.getElementById("t3"), {
    id: "design-1-net",
    title: { en: "Find every part on the +5V net", ar: "اعثر على كل قطعة على الشبكة ‎+5V", id: "Temukan semua komponen di net +5V" },
    html: { en: "<p>Click every part that has a pin on the <b>+5V</b> net. Click again to remove a mark.</p>", ar: "<p>انقر على كل قطعة لها طرف على الشبكة <b>‎+5V</b>. انقر مرة أخرى لإزالة العلامة.</p>", id: "<p>Klik setiap komponen yang punya kaki di net <b>+5V</b>. Klik lagi untuk menghapus tanda.</p>" },
    example: { en: "Marked: 4 parts", ar: "المعلَّم: 4 قطع", id: "Ditandai: 4 komponen" },
    setup: function (slot) {
      var d = document.createElement("div"); slot.appendChild(d);
      return Practice.spot(d, { svg: FB1.svg(), regions: PARTS.filter(function (p) { return /^(J1|D1|U1|C1|R1|R2|R3|D2)$/.test(p.id); }) });
    },
    checks: [
      { label: { en: "All parts on +5V marked", ar: "كل القطع على ‎+5V معلَّمة", id: "Semua komponen di +5V ditandai" }, test: function (c) { var m = c.inst.state().marked, miss = NET5.filter(function (x) { return m.indexOf(x) < 0; }); return !miss.length || { en: "Still missing: " + miss.length + " part(s). Follow the wire from U1 OUT to the right.", ar: "ما زال ناقصاً: " + miss.length + ". تتبّع السلك من U1 OUT إلى اليمين.", id: "Masih kurang: " + miss.length + " komponen. Ikuti kabel dari U1 OUT ke kanan." }; } },
      { label: { en: "No part marked that is not on +5V", ar: "لا قطعة معلَّمة ليست على ‎+5V", id: "Tidak ada komponen yang salah ditandai" }, test: function (c) { var m = c.inst.state().marked, extra = m.filter(function (x) { return NET5.indexOf(x) < 0; }); return !extra.length || { en: extra.join(", ") + " is not on +5V. R2 and D2 only touch +5V through another part.", ar: extra.join("، ") + " ليست على ‎+5V. R2 و D2 تلمسان ‎+5V فقط عبر قطعة أخرى.", id: extra.join(", ") + " tidak di +5V. R2 dan D2 hanya menyentuh +5V lewat komponen lain." }; } }
    ],
    hints: [{ en: "A net ends at a pin of a part. On the other side of the part is another net.", ar: "الشبكة تنتهي عند طرف قطعة. على الجهة الأخرى من القطعة شبكة أخرى.", id: "Net berakhir di kaki komponen. Di sisi lain komponen adalah net lain." }, { en: "U1 has its OUT pin on +5V. Follow the line and the dots.", ar: "طرف OUT للمنظم U1 على ‎+5V. تتبّع الخط والنقاط.", id: "Kaki OUT U1 ada di +5V. Ikuti garis dan titiknya." }]
  });

  /* ---------- level up ---------- */
  var KIND = [["iec", "IEC"], ["ansi", "ANSI"]];
  Instr.task(document.getElementById("l1"), {
    id: "design-1-l1",
    title: { en: "IEC or ANSI? What is it?", ar: "IEC أم ANSI؟ ما هو؟", id: "IEC atau ANSI? Apa ini?" },
    html: { en: "<p>Look at symbols A to D.</p>" + tpl("symL1"), ar: "<p>انظر إلى الرموز من A إلى D.</p>" + tpl("symL1"), id: "<p>Lihat simbol A sampai D.</p>" + tpl("symL1") },
    inputs: [
      { id: "a", label: { en: "A is drawn in", ar: "A مرسوم بنمط", id: "A digambar dengan" }, options: KIND },
      { id: "b", label: { en: "B is drawn in", ar: "B مرسوم بنمط", id: "B digambar dengan" }, options: KIND },
      { id: "c", label: { en: "C is a", ar: "C هو", id: "C adalah" }, options: [["pot", { en: "potentiometer (adjustable resistor)", ar: "مقاومة متغيرة (potentiometer)", id: "potensiometer (resistor variabel)" }], ["fuse", { en: "fuse", ar: "مصهر", id: "sekring" }], ["res", { en: "resistor", ar: "مقاومة", id: "resistor" }]] },
      { id: "d", label: { en: "D is a", ar: "D هو", id: "D adalah" }, options: [["led", "LED"], ["zener", { en: "Zener diode", ar: "دايود زينر", id: "dioda Zener" }], ["dio", { en: "normal diode", ar: "دايود عادي", id: "dioda biasa" }]] }
    ],
    checks: [
      { label: "A", test: function (c) { return c.val("a") === "iec"; } }, { label: "B", test: function (c) { return c.val("b") === "ansi"; } },
      { label: "C", test: function (c) { return c.val("c") === "pot" || (c.val("c") ? { en: "The arrow through the box means you can change the value.", ar: "السهم عبر الصندوق يعني أنك تستطيع تغيير القيمة.", id: "Panah menembus kotak berarti nilainya bisa diubah." } : false); } },
      { label: "D", test: function (c) { return c.val("d") === "zener" || (c.val("d") ? { en: "Look at the bar: it has small bent ends.", ar: "انظر إلى الخط: له أطراف صغيرة منحنية.", id: "Lihat garisnya: ujungnya bengkok kecil." } : false); } }
    ]
  });
  var RKM = [{ t: "4k7", v: 4700, u: "Ω" }, { t: "2R2", v: 2.2, u: "Ω" }, { t: "1M5", v: 1.5e6, u: "Ω" }, { t: "4n7", v: 4.7e-9, u: "F" }, { t: "100n", v: 1e-7, u: "F" }];
  Instr.task(document.getElementById("l2"), {
    id: "design-1-l2",
    title: { en: "Write the values with a unit", ar: "اكتب القيم مع الوحدة", id: "Tulis nilainya dengan satuan" },
    html: { en: "<p>Write each value as a number, a prefix and a unit, like <code>4.7 kΩ</code>. Type Ω as Ω or ohm, µ as u.</p>", ar: "<p>اكتب كل قيمة كرقم وبادئة ووحدة، مثل <code>4.7 kΩ</code>. اكتب Ω كـ Ω أو ohm، و µ كـ u.</p>", id: "<p>Tulis setiap nilai sebagai angka, awalan dan satuan, seperti <code>4.7 kΩ</code>. Ketik Ω sebagai Ω atau ohm, µ sebagai u.</p>" },
    example: "4k7 → 4.7 kΩ",
    inputs: RKM.map(function (r, i) { return { id: "r" + i, label: "<code>" + r.t + "</code>" }; }),
    checks: RKM.map(function (r, i) { return { label: r.t, test: function (c) { var q = c.q("r" + i); if (!q) return false; return (q.unit === r.u && Instr.near(q.v, r.v, 0.001)) || { en: "Not the same value or unit (" + r.u + ").", ar: "ليست القيمة أو الوحدة نفسها (" + r.u + ").", id: "Nilai atau satuannya tidak sama (" + r.u + ")." }; } }; }),
    hints: [{ en: "R means \"the point is here\" with no prefix: 2R2 = 2.2 Ω.", ar: "R تعني \"الفاصلة هنا\" بدون بادئة: 2R2 = 2.2 Ω.", id: "R berarti \"komanya di sini\" tanpa awalan: 2R2 = 2,2 Ω." }]
  });
  Instr.task(document.getElementById("l3"), {
    id: "design-1-l3",
    title: { en: "Connected or not?", ar: "موصول أم لا؟", id: "Tersambung atau tidak?" },
    html: { en: "<p>A big schematic has two sheets. Answer yes or no.</p>", ar: "<p>مخطط كبير فيه ورقتان. أجب بنعم أو لا.</p>", id: "<p>Skema besar punya dua lembar. Jawab ya atau tidak.</p>" },
    inputs: [
      { id: "q1", label: { en: "Sheet 1 has a wire labelled SDA. Sheet 2 has a wire labelled SDA. Connected?", ar: "الورقة 1 فيها سلك اسمه SDA. الورقة 2 فيها سلك اسمه SDA. موصولان؟", id: "Lembar 1 ada kabel berlabel SDA. Lembar 2 ada kabel berlabel SDA. Tersambung?" }, options: YES_NO },
      { id: "q2", label: { en: "A wire labelled SDA and a wire labelled SDA1. Connected?", ar: "سلك اسمه SDA وسلك اسمه SDA1. موصولان؟", id: "Kabel berlabel SDA dan kabel berlabel SDA1. Tersambung?" }, options: YES_NO },
      { id: "q3", label: { en: "Two GND symbols far apart, no line between them. Connected?", ar: "رمزا GND بعيدان، بدون خط بينهما. موصولان؟", id: "Dua simbol GND berjauhan, tanpa garis. Tersambung?" }, options: YES_NO },
      { id: "q4", label: { en: "Two wires cross with no dot. Connected?", ar: "سلكان يتقاطعان بدون نقطة. موصولان؟", id: "Dua kabel bersilang tanpa titik. Tersambung?" }, options: YES_NO }
    ],
    checks: [
      { label: "SDA = SDA", test: function (c) { return c.val("q1") === "yes"; } },
      { label: "SDA ≠ SDA1", test: function (c) { return c.val("q2") === "no" || (c.val("q2") ? { en: "Names must match exactly. One extra character is a different net.", ar: "الأسماء يجب أن تتطابق تماماً. حرف زائد واحد = شبكة أخرى.", id: "Nama harus persis sama. Satu karakter beda = net lain." } : false); } },
      { label: "GND = GND", test: function (c) { return c.val("q3") === "yes"; } },
      { label: { en: "crossing, no dot", ar: "تقاطع بدون نقطة", id: "persilangan tanpa titik" }, test: function (c) { return c.val("q4") === "no"; } }
    ]
  });
})();

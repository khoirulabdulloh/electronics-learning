/* Circuit design, module 2 "Draw a schematic to the standard": a good and a bad drawing of an LED switch, rules and checked tasks. */
(function () {
  "use strict";
  var T = window.I18N ? window.I18N.t : function (o) { return o.en; };
  var INK = "#1B2A41";

  /* LED switch: J1 -> R1 -> Q1 base; +5V -> D1 -> R2 -> Q1 collector; emitter -> GND; C1 decoupling. bad = with six mistakes */
  function sch(bad) {
    var s = '<svg viewBox="0 0 640 340" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="LED switch schematic" data-label-ar="مخطط مفتاح LED" data-label-id="Skema saklar LED"><rect width="640" height="340" fill="#fff"/>';
    var w = function (d) { return '<path d="' + d + '" stroke="' + INK + '" stroke-width="3" fill="none"/>'; };
    /* +5V rail */
    s += '<path d="M520 52 V60 M508 52 H532" stroke="' + INK + '" stroke-width="3"/>';
    s += bad ? w("M300 60 H560 M420 36 V60") : w("M300 60 H560 M380 60 V36");
    s += '<text x="520" y="44" font-size="13" font-weight="800" fill="' + INK + '" text-anchor="middle">+5V</text>';
    /* TP1 above the rail */
    if (bad) s += '<circle cx="420" cy="30" r="7" fill="#FFE45C" stroke="' + INK + '" stroke-width="2"/><text x="432" y="26" font-size="12" font-weight="800" fill="#2563C9">TP1</text><circle cx="420" cy="60" r="5" fill="' + INK + '"/>';
    else s += '<circle cx="380" cy="30" r="7" fill="#FFE45C" stroke="' + INK + '" stroke-width="2"/><text x="392" y="26" font-size="12" font-weight="800" fill="#2563C9">TP1</text><circle cx="380" cy="60" r="5" fill="' + INK + '"/><circle cx="420" cy="60" r="5" fill="' + INK + '"/>';
    /* rail text */
    if (bad) s += '<text x="292" y="65" font-size="15" font-weight="800" fill="#1E8C5A">VCC rail</text>';
    else s += '<text x="302" y="50" font-size="13" font-weight="800" fill="#1E8C5A">+5V</text>';
    /* D1 LED, anode at top */
    s += w("M420 60 V88") + '<path d="M404 88 H436 L420 116 Z" fill="#F2B8B8" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/><path d="M404 118 H436" stroke="' + INK + '" stroke-width="3.5"/>' +
      '<g stroke="#C62F2F" stroke-width="2" fill="#C62F2F"><path d="M440 94 L454 84"/><path d="M454 84 l-7 1 l4 5 z"/><path d="M442 106 L456 96"/><path d="M456 96 l-7 1 l4 5 z"/></g>' +
      '<text x="398" y="100" font-size="13" font-weight="700" fill="' + INK + '" text-anchor="end">D1</text><text x="398" y="116" font-size="12" fill="#4A5A72" text-anchor="end">red</text>';
    /* R2 330 */
    s += w("M420 118 V140 M420 190 V212") + '<rect x="409" y="140" width="22" height="50" rx="2" fill="#F0EAFA" stroke="#7A4BC2" stroke-width="3"/>' +
      '<text x="440" y="160" font-size="13" font-weight="700" fill="' + INK + '">R2</text><text x="440" y="176" font-size="12" fill="#4A5A72">330 Ω</text>';
    /* Q1 */
    s += '<circle cx="410" cy="240" r="26" fill="#fff" stroke="' + INK + '" stroke-width="2.5"/>' + w("M400 222 V258 M400 232 L420 216 V212 M400 248 L420 264 V290") +
      '<path d="M420 264 l-10 -1 l5 -8 z" fill="' + INK + '"/><text x="446" y="236" font-size="13" font-weight="700" fill="' + INK + '">Q1</text><text x="446" y="252" font-size="12" fill="#4A5A72">BC547</text>';
    /* GND under Q1 */
    s += w("M420 290 V300") + '<path d="M404 300 H436 M409 307 H431 M415 314 H425" stroke="' + INK + '" stroke-width="3"/>';
    /* J1 + R1 */
    s += '<rect x="30" y="216" width="30" height="50" rx="4" fill="#F0F2F5" stroke="' + INK + '" stroke-width="2"/><circle cx="45" cy="240" r="6" fill="#fff" stroke="' + INK + '" stroke-width="2.5"/><text x="45" y="290" font-size="13" font-weight="700" fill="' + INK + '" text-anchor="middle">J1 IN</text>';
    s += bad ? w("M51 240 H186 M214 240 H220 M280 240 H400") : w("M51 240 H220 M280 240 H400");
    s += '<rect x="220" y="229" width="60" height="22" rx="2" fill="#F0EAFA" stroke="#7A4BC2" stroke-width="3"/>' +
      '<text x="250" y="220" font-size="13" font-weight="700" fill="' + INK + '" text-anchor="middle">' + (bad ? "R2" : "R1") + '</text><text x="250" y="270" font-size="12" fill="#4A5A72" text-anchor="middle">1 kΩ</text>';
    if (bad) s += '<path d="M214 240 H220" stroke="' + INK + '" stroke-width="3"/>';
    /* C1 */
    s += w("M560 60 V160 M560 172 V" + (bad ? "236" : "290"));
    s += '<path d="M540 160 H580 M540 172 H580" stroke="' + INK + '" stroke-width="4"/><text x="590" y="164" font-size="13" font-weight="700" fill="' + INK + '">C1</text>' + (bad ? "" : '<text x="590" y="180" font-size="12" fill="#4A5A72">100 nF</text>');
    if (bad) s += '<path d="M544 236 H576 M549 229 H571 M555 222 H565" stroke="' + INK + '" stroke-width="3"/>';
    else s += '<path d="M544 290 H576 M549 297 H571 M555 304 H565" stroke="' + INK + '" stroke-width="3"/>';
    /* title block (good only) */
    s += '<rect x="20" y="20" width="170" height="70" fill="#F5F9FD" stroke="' + INK + '" stroke-width="2"/><g font-size="11" fill="' + INK + '"><text x="28" y="38" font-weight="800">LED switch</text><text x="28" y="54">Rev A · 2026-12-14</text><text x="28" y="70">Drawn: A. Student</text><text x="28" y="84">Sheet 1/1</text></g>';
    return s + "</svg>";
  }

  /* ---------- try it ---------- */
  Practice.explore(document.getElementById("exTry"), {
    svg: sch(false), wide: true,
    regions: [
      { id: "flow", rect: [26, 196, 270, 100], title: { en: "Left to right", ar: "من اليسار إلى اليمين", id: "Kiri ke kanan" }, text: { en: "The input J1 is on the left. The signal goes through R1 into the transistor.", ar: "الدخل J1 على اليسار. الإشارة تمر عبر R1 إلى الترانزستور.", id: "Input J1 di kiri. Sinyal lewat R1 masuk ke transistor." } },
      { id: "top", x: 520, y: 44, r: 26, title: { en: "Supply at the top", ar: "التغذية في الأعلى", id: "Catu di atas" }, text: { en: "The +5V power symbol sits on top and the rail runs across.", ar: "رمز التغذية ‎+5V في الأعلى والخط يمتد عرضاً.", id: "Simbol daya +5V di atas dan jalurnya melintang." } },
      { id: "gnd", x: 420, y: 306, r: 22, title: { en: "GND at the bottom, pointing down", ar: "GND في الأسفل ويشير للأسفل", id: "GND di bawah, menghadap ke bawah" }, text: { en: "Every GND symbol points down. You need no long GND wire.", ar: "كل رمز GND يشير للأسفل. لا تحتاج سلك GND طويلاً.", id: "Setiap simbol GND menghadap ke bawah. Tidak perlu kabel GND panjang." } },
      { id: "tee", x: 400, y: 60, r: 26, title: { en: "T-junctions with dots", ar: "وصلات T بنقاط", id: "Pertigaan dengan titik" }, text: { en: "TP1 and D1 join the rail at two separate T-junctions, each with a dot. Never four wires in one point.", ar: "TP1 و D1 يتصلان بالخط في وصلتي T منفصلتين، لكل منهما نقطة. لا تجعل أربعة أسلاك في نقطة واحدة.", id: "TP1 dan D1 bergabung ke jalur di dua pertigaan terpisah, masing-masing bertitik. Jangan empat kabel di satu titik." } },
      { id: "names", rect: [434, 140, 70, 40], title: { en: "Designator + value", ar: "مُعرِّف + قيمة", id: "Designator + nilai" }, text: { en: "R2, 330 Ω. Every part has both, close to the symbol, not on a wire.", ar: "R2، ‏330 Ω. لكل قطعة الاثنان، قرب الرمز وليس على سلك.", id: "R2, 330 Ω. Setiap komponen punya keduanya, dekat simbol, tidak di atas kabel." } },
      { id: "cap", rect: [532, 150, 100, 40], title: { en: "Decoupling next to the supply", ar: "مكثف الفصل قرب التغذية", id: "Decoupling dekat catu" }, text: { en: "C1 100 nF, from +5V to its own GND symbol.", ar: "C1 ‏100 nF، من ‎+5V إلى رمز GND الخاص به.", id: "C1 100 nF, dari +5V ke simbol GND-nya sendiri." } },
      { id: "title", rect: [16, 16, 178, 78], title: { en: "Title block", ar: "جدول العنوان", id: "Title block" }, text: { en: "Title, revision, date, author, sheet. A judge sees at once which version this is.", ar: "العنوان والمراجعة والتاريخ والمؤلف والورقة. الحَكَم يرى فوراً أي إصدار هذا.", id: "Judul, revisi, tanggal, pembuat, lembar. Juri langsung tahu versi yang mana." } }
    ]
  });

  /* ---------- your turn 1: find the mistakes ---------- */
  var BAD = ["e4way", "edup", "eval", "egnd", "egap", "etext"];
  var REG = [
    { id: "e4way", x: 420, y: 52, r: 22 }, { id: "edup", rect: [232, 204, 36, 22] }, { id: "eval", rect: [584, 150, 40, 22] }, { id: "egnd", x: 560, y: 228, r: 20 },
    { id: "egap", x: 200, y: 240, r: 16 }, { id: "etext", rect: [286, 50, 86, 22] },
    { id: "okJ1", rect: [24, 210, 42, 62] }, { id: "okD1", rect: [400, 84, 40, 38] }, { id: "okR", rect: [404, 136, 32, 58] }, { id: "okQ", x: 410, y: 240, r: 28 }, { id: "okG", x: 420, y: 306, r: 18 }, { id: "okV", x: 520, y: 40, r: 18 }
  ];
  var TIPS = {
    e4way: { en: "Look at TP1: four wires meet in one point.", ar: "انظر إلى TP1: أربعة أسلاك تلتقي في نقطة.", id: "Lihat TP1: empat kabel bertemu di satu titik." },
    edup: { en: "Read the designators of the two resistors.", ar: "اقرأ مُعرِّفي المقاومتين.", id: "Baca designator kedua resistor." },
    eval: { en: "One part has a designator but no value.", ar: "قطعة لها مُعرِّف بلا قيمة.", id: "Satu komponen punya designator tapi tanpa nilai." },
    egnd: { en: "One GND symbol is upside down.", ar: "رمز GND مقلوب.", id: "Satu simbol GND terbalik." },
    egap: { en: "Follow the wire from J1: does it really touch R1?", ar: "تتبّع السلك من J1: هل يلمس المقاومة فعلاً؟", id: "Ikuti kabel dari J1: benar-benar menyentuh resistor?" },
    etext: { en: "Some text is written on top of a wire.", ar: "نص مكتوب فوق سلك.", id: "Ada teks yang ditulis di atas kabel." }
  };
  Instr.task(document.getElementById("t1"), {
    id: "design-2-mistakes",
    title: { en: "Find the six mistakes", ar: "اعثر على الأخطاء الستة", id: "Temukan enam kesalahan" },
    html: { en: "<p>This is the same circuit, drawn badly. Click every place that breaks a rule. Click again to remove a mark.</p>", ar: "<p>هذه الدائرة نفسها مرسومة بشكل سيئ. انقر على كل مكان يخالف قاعدة. انقر مرة أخرى لإزالة العلامة.</p>", id: "<p>Ini rangkaian yang sama, digambar dengan buruk. Klik setiap tempat yang melanggar aturan. Klik lagi untuk menghapus tanda.</p>" },
    example: { en: "Marked: 6", ar: "المعلَّم: 6", id: "Ditandai: 6" },
    setup: function (slot) { var d = document.createElement("div"); slot.appendChild(d); return Practice.spot(d, { svg: sch(true), regions: REG }); },
    checks: BAD.map(function (b, i) {
      return { label: { en: "Mistake " + (i + 1), ar: "الخطأ " + (i + 1), id: "Kesalahan " + (i + 1) }, test: function (c) { return c.inst.state().marked.indexOf(b) >= 0 || false; } };
    }).concat([{ label: { en: "Nothing good marked as a mistake", ar: "لا شيء جيد معلَّم كخطأ", id: "Tidak ada bagian benar yang ditandai salah" }, test: function (c) { var x = c.inst.state().marked.filter(function (m) { return BAD.indexOf(m) < 0; }); return !x.length || { en: x.length + " mark(s) on parts that are fine.", ar: x.length + " علامة على أجزاء سليمة.", id: x.length + " tanda pada bagian yang benar." }; } }]),
    hints: BAD.map(function (b) { return TIPS[b]; })
  });

  /* ---------- your turn 2: the order of work in a CAD program ---------- */
  var STEPS = [
    { id: "place", text: { en: "Place all symbols from the library", ar: "ضع كل الرموز من المكتبة", id: "Letakkan semua simbol dari library" } },
    { id: "arrange", text: { en: "Arrange them: left to right, supply up, GND down", ar: "رتّبها: يساراً ليميناً، التغذية أعلى، GND أسفل", id: "Atur: kiri ke kanan, catu atas, GND bawah" } },
    { id: "wire", text: { en: "Draw the wires and net labels", ar: "ارسم الأسلاك وأسماء الشبكات", id: "Gambar kabel dan net label" } },
    { id: "annot", text: { en: "Annotate (R1, R2, …) and type the values", ar: "رقّم القطع (R1 و R2 …) واكتب القيم", id: "Annotate (R1, R2, …) dan ketik nilainya" } },
    { id: "erc", text: { en: "Run ERC and fix every error", ar: "شغّل ERC وأصلح كل خطأ", id: "Jalankan ERC dan perbaiki semua error" } },
    { id: "title", text: { en: "Fill the title block", ar: "املأ جدول العنوان", id: "Isi title block" } },
    { id: "pdf", text: { en: "Export the PDF with the right file name", ar: "صدّر ملف PDF بالاسم الصحيح", id: "Ekspor PDF dengan nama file yang benar" } }
  ];
  var RIGHT = ["place", "arrange", "wire", "annot", "erc", "title", "pdf"];
  Instr.task(document.getElementById("t2"), {
    id: "design-2-order",
    title: { en: "Put the work in order", ar: "رتّب العمل", id: "Urutkan pekerjaannya" },
    html: { en: "<p>Use ▲ and ▼. ERC must come after the wires and the annotation: it checks them.</p>", ar: "<p>استخدم ▲ و ▼. يجب أن يأتي ERC بعد الأسلاك والترقيم: إنه يفحصها.</p>", id: "<p>Pakai ▲ dan ▼. ERC harus setelah kabel dan annotate: ERC mengecek keduanya.</p>" },
    setup: function (slot) { var d = document.createElement("div"); slot.appendChild(d); return Practice.order(d, { items: STEPS, start: ["wire", "pdf", "place", "erc", "annot", "title", "arrange"] }); },
    checks: [
      { label: { en: "Place and arrange first", ar: "الوضع والترتيب أولاً", id: "Letakkan dan atur dulu" }, test: function (c) { var o = c.inst.state().order; return o[0] === "place" && o[1] === "arrange"; } },
      { label: { en: "Wires, then annotate", ar: "الأسلاك ثم الترقيم", id: "Kabel, lalu annotate" }, test: function (c) { var o = c.inst.state().order; return o[2] === "wire" && o[3] === "annot"; } },
      { label: { en: "ERC, title block, PDF last", ar: "ERC ثم جدول العنوان ثم PDF أخيراً", id: "ERC, title block, PDF terakhir" }, test: function (c) { var o = c.inst.state().order; return o[4] === "erc" && o[5] === "title" && o[6] === "pdf"; } }
    ],
    hints: [{ en: "You cannot check wires that are not drawn yet.", ar: "لا تستطيع فحص أسلاك لم تُرسم بعد.", id: "Kamu tidak bisa mengecek kabel yang belum digambar." }]
  });

  /* ---------- your turn 3: rules true or false ---------- */
  var TF = [["t", { en: "True", ar: "صحيح", id: "Benar" }], ["f", { en: "False", ar: "خطأ", id: "Salah" }]];
  var Q3 = [
    { q: { en: "A GND symbol may point up if it saves space.", ar: "يمكن أن يشير رمز GND للأعلى إذا وفّر مساحة.", id: "Simbol GND boleh menghadap ke atas kalau menghemat tempat." }, a: "f" },
    { q: { en: "Two net labels \"+5V\" on the same page are connected.", ar: "اسما شبكة \"‎+5V\" في الصفحة نفسها موصولان.", id: "Dua net label \"+5V\" di halaman yang sama tersambung." }, a: "t" },
    { q: { en: "A wire may pass straight through a resistor symbol.", ar: "يمكن أن يمر سلك مباشرة عبر رمز مقاومة.", id: "Kabel boleh lewat menembus simbol resistor." }, a: "f" },
    { q: { en: "The decoupling capacitor of a chip is drawn close to that chip.", ar: "مكثف الفصل للشريحة يُرسم قريباً منها.", id: "Kapasitor decoupling sebuah chip digambar dekat chip itu." }, a: "t" }
  ];
  Instr.task(document.getElementById("t3"), {
    id: "design-2-tf",
    title: { en: "True or false?", ar: "صحيح أم خطأ؟", id: "Benar atau salah?" },
    inputs: Q3.map(function (q, i) { return { id: "q" + i, label: q.q, options: TF }; }),
    checks: Q3.map(function (q, i) { return { label: { en: "Statement " + (i + 1), ar: "العبارة " + (i + 1), id: "Pernyataan " + (i + 1) }, test: function (c) { return c.val("q" + i) === q.a; } }; }),
    hints: [{ en: "Read the ten rules in step 4 again.", ar: "اقرأ القواعد العشر في الخطوة 4 مرة أخرى.", id: "Baca lagi sepuluh aturan di langkah 4." }]
  });

  /* ---------- level up ---------- */
  Instr.task(document.getElementById("l1"), {
    id: "design-2-l1",
    title: { en: "Choose the right fix", ar: "اختر الإصلاح الصحيح", id: "Pilih perbaikan yang benar" },
    inputs: [
      { id: "a", label: { en: "Four wires meet in one dot.", ar: "أربعة أسلاك تلتقي في نقطة.", id: "Empat kabel bertemu di satu titik." }, options: [["1", { en: "Make two T-junctions a little apart", ar: "اصنع وصلتي T متباعدتين قليلاً", id: "Buat dua pertigaan sedikit berjauhan" }], ["2", { en: "Make the dot bigger", ar: "كبّر النقطة", id: "Perbesar titiknya" }], ["3", { en: "Remove the dot", ar: "احذف النقطة", id: "Hapus titiknya" }]] },
      { id: "b", label: { en: "A long GND wire runs across the whole page.", ar: "سلك GND طويل يعبر الصفحة كلها.", id: "Kabel GND panjang melintasi seluruh halaman." }, options: [["1", { en: "Draw it thicker", ar: "ارسمه أعرض", id: "Gambar lebih tebal" }], ["2", { en: "Use a GND symbol at each part", ar: "استخدم رمز GND عند كل قطعة", id: "Pakai simbol GND di setiap komponen" }], ["3", { en: "Leave it", ar: "اتركه", id: "Biarkan" }]] },
      { id: "c", label: { en: "R5 is between R1 and R2, far from R4.", ar: "R5 بين R1 و R2، بعيدة عن R4.", id: "R5 ada di antara R1 dan R2, jauh dari R4." }, options: [["1", { en: "Annotate again so numbers follow the page", ar: "رقّم من جديد لتتبع الأرقامُ الصفحة", id: "Annotate ulang supaya nomor mengikuti halaman" }], ["2", { en: "Change it to R2", ar: "غيّرها إلى R2", id: "Ganti jadi R2" }], ["3", { en: "Delete R4", ar: "احذف R4", id: "Hapus R4" }]] }
    ],
    checks: [
      { label: { en: "4-way junction", ar: "وصلة رباعية", id: "Perempatan" }, test: function (c) { return c.val("a") === "1"; } },
      { label: { en: "Long GND wire", ar: "سلك GND طويل", id: "Kabel GND panjang" }, test: function (c) { return c.val("b") === "2"; } },
      { label: { en: "Numbering", ar: "الترقيم", id: "Penomoran" }, test: function (c) { return c.val("c") === "1" || (c.val("c") === "2" ? { en: "R2 already exists: two parts would have the same name.", ar: "R2 موجودة: ستحمل قطعتان الاسم نفسه.", id: "R2 sudah ada: dua komponen akan bernama sama." } : false); } }
    ]
  });
  var ERC = [
    { m: "Pin not connected: U2 pin 7", a: "nc", o: [["nc", { en: "Connect the pin, or put a \"no connect\" mark on it if it must stay open", ar: "صِل الطرف، أو ضع عليه علامة \"no connect\" إذا يجب أن يبقى مفتوحاً", id: "Sambungkan kaki, atau beri tanda \"no connect\" kalau memang harus terbuka" }], ["del", { en: "Delete U2", ar: "احذف U2", id: "Hapus U2" }], ["ign", { en: "Ignore it", ar: "تجاهله", id: "Abaikan" }]] },
    { m: "Power input pin not driven: U1 pin 8 (VCC)", a: "flag", o: [["flag", { en: "The supply comes from a connector: add the power flag on that net", ar: "التغذية تأتي من موصّل: أضف علامة التغذية على تلك الشبكة", id: "Catu datang dari konektor: tambahkan power flag di net itu" }], ["res", { en: "Add a resistor", ar: "أضف مقاومة", id: "Tambahkan resistor" }], ["ign", { en: "Ignore it", ar: "تجاهله", id: "Abaikan" }]] },
    { m: "Two output pins connected: U3 pin 3 and U4 pin 3", a: "real", o: [["real", { en: "A real mistake: two outputs fight. Check the drawing", ar: "خطأ حقيقي: مخرجان يتصارعان. افحص الرسم", id: "Kesalahan nyata: dua output bertabrakan. Cek gambarnya" }], ["flag", { en: "Add a power flag", ar: "أضف علامة تغذية", id: "Tambahkan power flag" }], ["ign", { en: "Ignore it", ar: "تجاهله", id: "Abaikan" }]] }
  ];
  Instr.task(document.getElementById("l2"), {
    id: "design-2-l2",
    title: { en: "What does the ERC message mean?", ar: "ماذا تعني رسالة ERC؟", id: "Apa arti pesan ERC?" },
    html: { en: "<p>The words are an example. Every program writes them a little differently.</p>", ar: "<p>الكلمات مثال. كل برنامج يكتبها بشكل مختلف قليلاً.</p>", id: "<p>Kata-katanya contoh. Setiap program menulisnya sedikit berbeda.</p>" },
    inputs: ERC.map(function (e, i) { return { id: "e" + i, label: "<code>" + e.m + "</code>", options: e.o }; }),
    checks: ERC.map(function (e, i) { return { label: { en: "Message " + (i + 1), ar: "الرسالة " + (i + 1), id: "Pesan " + (i + 1) }, test: function (c) { return c.val("e" + i) === e.a; } }; })
  });
  Instr.task(document.getElementById("l3"), {
    id: "design-2-l3",
    title: { en: "You changed R2 from 330 Ω to 560 Ω", ar: "غيّرت R2 من 330 Ω إلى 560 Ω", id: "Kamu mengganti R2 dari 330 Ω ke 560 Ω" },
    html: { en: "<p>The drawing was <b>Rev A</b>. What do you write now?</p>", ar: "<p>كان الرسم <b>Rev A</b>. ماذا تكتب الآن؟</p>", id: "<p>Gambarnya <b>Rev A</b>. Apa yang kamu tulis sekarang?</p>" },
    example: "Rev …   change: R2 … → …",
    inputs: [
      { id: "rev", label: { en: "New revision letter", ar: "حرف المراجعة الجديد", id: "Huruf revisi baru" }, placeholder: "?", text: true },
      { id: "from", label: { en: "Change note: from", ar: "ملاحظة التغيير: من", id: "Catatan perubahan: dari" }, placeholder: "Ω" },
      { id: "to", label: { en: "Change note: to", ar: "ملاحظة التغيير: إلى", id: "Catatan perubahan: ke" }, placeholder: "Ω" },
      { id: "date", label: { en: "Also change the date?", ar: "هل تغيّر التاريخ أيضاً؟", id: "Ganti tanggal juga?" }, options: [["yes", { en: "Yes", ar: "نعم", id: "Ya" }], ["no", { en: "No", ar: "لا", id: "Tidak" }]] }
    ],
    checks: [
      { label: { en: "Revision B", ar: "المراجعة B", id: "Revisi B" }, test: function (c) { return /^b$/i.test(c.val("rev")); } },
      { label: "330 Ω → 560 Ω", test: function (c) { var a = c.q("from"), b = c.q("to"); return !!a && !!b && a.unit === "Ω" && b.unit === "Ω" && Instr.near(a.v, 330, 0.001) && Instr.near(b.v, 560, 0.001); } },
      { label: { en: "Date", ar: "التاريخ", id: "Tanggal" }, test: function (c) { return c.val("date") === "yes"; } }
    ],
    hints: [{ en: "Type 330 Ω as \"330 ohm\" if you have no Ω key.", ar: "اكتب 330 Ω هكذا \"330 ohm\" إذا لم يكن لديك مفتاح Ω.", id: "Ketik 330 Ω sebagai \"330 ohm\" kalau tidak ada tombol Ω." }]
  });
})();

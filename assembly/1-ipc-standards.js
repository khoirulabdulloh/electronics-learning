/* Assembly, module 1 "IPC standards": joint gallery, rate joints, which document, classes. */
(function () {
  "use strict";
  var T = window.I18N ? window.I18N.t : function (o) { return o.en; };
  var KINDS = ["good", "excess", "insufficient", "cold", "bridge", "nonwet", "spike", "lifted", "hole"];
  var NAME = {
    good: { en: "Good joint", ar: "لحام جيد", id: "Sambungan baik" },
    excess: { en: "Too much solder", ar: "لحام زائد", id: "Solder terlalu banyak" },
    insufficient: { en: "Too little solder", ar: "لحام قليل", id: "Solder terlalu sedikit" },
    cold: { en: "Cold joint", ar: "لحام بارد", id: "Cold joint (solder dingin)" },
    bridge: { en: "Solder bridge", ar: "جسر لحام", id: "Jembatan solder" },
    nonwet: { en: "Not wetted", ar: "عدم التبلل", id: "Tidak membasahi" },
    spike: { en: "Solder spike", ar: "شوكة لحام", id: "Duri solder" },
    lifted: { en: "Lifted pad", ar: "وسادة مرفوعة", id: "Pad terangkat" },
    hole: { en: "Pinhole / blowhole", ar: "ثقب في اللحام", id: "Lubang di solder" }
  };
  var TEXT = {
    good: { en: "Target.|Shiny (or smooth for lead-free), concave slope from the pad up the lead. You can still see the shape of the lead. The pad is fully covered.", ar: "مثالي.|لامع (أو أملس للحام بدون رصاص)، منحدر مقعّر من الوسادة إلى الطرف. ما زلت ترى شكل الطرف. الوسادة مغطاة بالكامل.", id: "Target.|Mengkilap (atau halus untuk lead-free), lereng cekung dari pad naik ke kaki. Bentuk kaki masih terlihat. Pad tertutup penuh." },
    excess: { en: "Too much solder: a ball.|You cannot see the lead, so you cannot judge the wetting. It also wastes solder and can touch other parts.", ar: "لحام زائد: كرة.|لا ترى الطرف، فلا يمكنك الحكم على التبلل. كما يهدر اللحام وقد يلمس قطعاً أخرى.", id: "Solder terlalu banyak: bola.|Kaki tidak terlihat, jadi wetting tidak bisa dinilai. Boros solder dan bisa menyentuh komponen lain." },
    insufficient: { en: "Too little solder.|The pad is not covered and the fillet is tiny. The joint is weak and can crack.", ar: "لحام قليل.|الوسادة غير مغطاة والحافة صغيرة جداً. اللحام ضعيف وقد يتشقق.", id: "Solder terlalu sedikit.|Pad tidak tertutup dan fillet sangat kecil. Sambungan lemah dan bisa retak." },
    cold: { en: "Cold joint.|Grey, grainy and rough. The solder did not flow: the joint was not hot enough, or it moved while cooling.", ar: "لحام بارد.|رمادي ومحبب وخشن. اللحام لم يسِل: لم يكن ساخناً بما يكفي، أو تحرك أثناء التبريد.", id: "Cold joint.|Abu-abu, berbutir dan kasar. Solder tidak mengalir: sambungan kurang panas, atau bergerak saat mendingin." },
    bridge: { en: "Solder bridge.|Solder joins two pads that should not be joined: a short circuit. Always a defect.", ar: "جسر لحام.|اللحام يصل وسادتين يجب ألا تتصلا: دائرة قصر. عيب دائماً.", id: "Jembatan solder.|Solder menyambung dua pad yang seharusnya terpisah: korsleting. Selalu defect." },
    nonwet: { en: "Not wetted.|A ball sits on the lead and does not spread on the pad. The angle is over 90°. Dirty or oxidised metal, or the pad was not heated.", ar: "عدم التبلل.|كرة على الطرف لا تنتشر على الوسادة. الزاوية أكبر من 90°. معدن متسخ أو متأكسد، أو لم تُسخَّن الوسادة.", id: "Tidak membasahi.|Bola di kaki dan tidak menyebar ke pad. Sudutnya lebih dari 90°. Logam kotor atau teroksidasi, atau pad tidak dipanaskan." },
    spike: { en: "Solder spike (icicle).|A sharp point when the iron is pulled away slowly or the flux is used up. It can break spacing or height rules.", ar: "شوكة لحام.|رأس حاد عند سحب الكاوية ببطء أو نفاد الفلكس. قد يخالف قواعد المسافة أو الارتفاع.", id: "Duri solder.|Ujung runcing saat solder diangkat pelan atau flux habis. Bisa melanggar aturan jarak atau tinggi." },
    lifted: { en: "Lifted pad.|Too much heat or force pulled the copper pad off the board. A defect: it needs a repair (IPC-7721).", ar: "وسادة مرفوعة.|حرارة أو قوة زائدة نزعت الوسادة النحاسية عن اللوحة. عيب: يحتاج إصلاحاً (IPC-7721).", id: "Pad terangkat.|Panas atau tekanan berlebih mencabut pad tembaga dari papan. Defect: perlu repair (IPC-7721)." },
    hole: { en: "Pinhole or blowhole.|Gas escaped from the hole or flux. A process indicator: fix the process. A defect if the joint is now below the minimum.", ar: "ثقب في اللحام.|غاز خرج من الثقب أو الفلكس. مؤشر عملية: أصلح الطريقة. عيب إذا أصبح اللحام أقل من الحد الأدنى.", id: "Pinhole atau blowhole.|Gas keluar dari lubang atau flux. Indikator proses: perbaiki prosesnya. Defect jika sambungan jadi di bawah minimum." }
  };

  /* ---------- try it: gallery ---------- */
  Practice.explore(document.getElementById("exTry"), {
    svg: document.getElementById("jgrid").innerHTML, wide: true,
    regions: KINDS.map(function (k, i) { return { id: k, rect: [(i % 3) * 160 + 4, Math.floor(i / 3) * 120 + 4, 152, 112], title: NAME[k], text: TEXT[k] }; })
  });

  var OPTS = KINDS.map(function (k) { return [k, NAME[k]]; });

  /* ---------- your turn 1: name six joints ---------- */
  var ANS = ["cold", "good", "bridge", "insufficient", "lifted", "excess"];
  Instr.task(document.getElementById("t1"), {
    id: "assembly-1-rate",
    title: { en: "Name the six joints", ar: "سمِّ اللحامات الستة", id: "Beri nama enam sambungan" },
    html: { en: "<p>Look at joints 1 to 6 above. Choose the IPC name for each one.</p>", ar: "<p>انظر إلى اللحامات من 1 إلى 6 في الأعلى. اختر اسم IPC لكل واحد.</p>", id: "<p>Lihat sambungan 1 sampai 6 di atas. Pilih nama IPC untuk masing-masing.</p>" },
    example: { en: "1 = …, 2 = Good joint, …", ar: "1 = …، 2 = لحام جيد، …", id: "1 = …, 2 = Sambungan baik, …" },
    inputs: ANS.map(function (a, i) { return { id: "j" + (i + 1), label: { en: "Joint " + (i + 1), ar: "اللحام " + (i + 1), id: "Sambungan " + (i + 1) }, options: OPTS }; }),
    checks: ANS.map(function (a, i) {
      return { label: { en: "Joint " + (i + 1), ar: "اللحام " + (i + 1), id: "Sambungan " + (i + 1) }, test: function (c) { return c.val("j" + (i + 1)) === a; } };
    }),
    hints: [{ en: "Ask the three questions: wetted? amount? damage or touching?", ar: "اسأل الأسئلة الثلاثة: تبلل؟ الكمية؟ تلف أو تلامس؟", id: "Ajukan tiga pertanyaan: membasahi? jumlah? rusak atau bersentuhan?" },
      { en: "Joint 5: look at the orange pad. Is it still flat on the board?", ar: "اللحام 5: انظر إلى الوسادة البرتقالية. هل ما زالت مستوية على اللوحة؟", id: "Sambungan 5: lihat pad oranye. Masih rata di papan?" }]
  });

  /* ---------- your turn 2: which document? ---------- */
  var DOCS = [["a610", "IPC-A-610"], ["jstd", "J-STD-001"], ["7711", "IPC-7711/7721"], ["2221", "IPC-2221"]];
  Instr.task(document.getElementById("t2"), {
    id: "assembly-1-doc",
    title: { en: "Which standard do you open?", ar: "أي معيار تفتح؟", id: "Standar mana yang kamu buka?" },
    inputs: [
      { id: "a", label: { en: "You inspect finished boards and decide accept or reject.", ar: "تفحص لوحات منتهية وتقرر القبول أو الرفض.", id: "Kamu memeriksa papan jadi dan memutuskan terima atau tolak." }, options: DOCS },
      { id: "b", label: { en: "You write the soldering process for your workshop: materials, flux, how to solder.", ar: "تكتب طريقة اللحام لورشتك: المواد والفلكس وكيف تلحم.", id: "Kamu menulis proses menyolder untuk bengkel: bahan, flux, cara menyolder." }, options: DOCS },
      { id: "c", label: { en: "A pad lifted. You must remove the part and fix the pad.", ar: "ارتفعت وسادة. يجب أن تزيل القطعة وتصلح الوسادة.", id: "Ada pad terangkat. Kamu harus melepas komponen dan memperbaiki pad." }, options: DOCS },
      { id: "d", label: { en: "You choose the track width on a new PCB.", ar: "تختار عرض المسار في لوحة PCB جديدة.", id: "Kamu memilih lebar jalur di PCB baru." }, options: DOCS }
    ],
    checks: [
      { label: { en: "Inspect", ar: "الفحص", id: "Inspeksi" }, test: function (c) { return c.val("a") === "a610"; } },
      { label: { en: "Make", ar: "الصنع", id: "Membuat" }, test: function (c) { return c.val("b") === "jstd"; } },
      { label: { en: "Repair", ar: "الإصلاح", id: "Memperbaiki" }, test: function (c) { return c.val("c") === "7711"; } },
      { label: { en: "Design", ar: "التصميم", id: "Desain" }, test: function (c) { return c.val("d") === "2221" || (c.val("d") ? { en: "That is a design rule (Circuit design, module 5).", ar: "هذه قاعدة تصميم (تصميم الدوائر، الوحدة 5).", id: "Itu aturan desain (Desain rangkaian, modul 5)." } : false); } }
    ]
  });

  /* ---------- your turn 3: classes ---------- */
  var CL = [["1", "Class 1"], ["2", "Class 2"], ["3", "Class 3"]];
  Instr.task(document.getElementById("t3"), {
    id: "assembly-1-class",
    title: { en: "Which class?", ar: "أي فئة؟", id: "Kelas berapa?" },
    inputs: [
      { id: "a", label: { en: "A toy car", ar: "سيارة لعبة", id: "Mobil mainan" }, options: CL },
      { id: "b", label: { en: "A laptop", ar: "حاسوب محمول", id: "Laptop" }, options: CL },
      { id: "c", label: { en: "A heart pacemaker", ar: "منظم ضربات القلب", id: "Alat pacu jantung" }, options: CL },
      { id: "d", label: { en: "The flight computer of an aircraft", ar: "حاسوب الطيران في طائرة", id: "Komputer penerbangan pesawat" }, options: CL }
    ],
    checks: [
      { label: { en: "Toy", ar: "اللعبة", id: "Mainan" }, test: function (c) { return c.val("a") === "1"; } },
      { label: { en: "Laptop", ar: "الحاسوب", id: "Laptop" }, test: function (c) { return c.val("b") === "2"; } },
      { label: { en: "Pacemaker", ar: "المنظم", id: "Pacu jantung" }, test: function (c) { return c.val("c") === "3"; } },
      { label: { en: "Aircraft", ar: "الطائرة", id: "Pesawat" }, test: function (c) { return c.val("d") === "3"; } }
    ]
  });

  /* ---------- level up ---------- */
  var TF = [["t", { en: "True", ar: "صحيح", id: "Benar" }], ["f", { en: "False", ar: "خطأ", id: "Salah" }]];
  Instr.task(document.getElementById("l1"), {
    id: "assembly-1-l1",
    title: { en: "True or false?", ar: "صحيح أم خطأ؟", id: "Benar atau salah?" },
    inputs: [
      { id: "a", label: { en: "A shiny, smooth, concave joint is the target.", ar: "اللحام اللامع الأملس المقعّر هو المثالي.", id: "Sambungan mengkilap, halus dan cekung adalah target." }, options: TF },
      { id: "b", label: { en: "A big ball of solder is best because it is strong.", ar: "كرة اللحام الكبيرة هي الأفضل لأنها قوية.", id: "Bola solder besar paling baik karena kuat." }, options: TF },
      { id: "c", label: { en: "A bridge between two GND pins is fine.", ar: "الجسر بين طرفي GND مقبول.", id: "Jembatan antara dua kaki GND tidak apa-apa." }, options: TF },
      { id: "d", label: { en: "Grey and grainy means a cold joint.", ar: "الرمادي المحبب يعني لحاماً بارداً.", id: "Abu-abu dan berbutir berarti cold joint." }, options: TF }
    ],
    checks: [{ label: "1", test: function (c) { return c.val("a") === "t"; } }, { label: "2", test: function (c) { return c.val("b") === "f"; } }, { label: "3", test: function (c) { return c.val("c") === "f"; } }, { label: "4", test: function (c) { return c.val("d") === "t"; } }]
  });

  var WA = [["ok", { en: "Good wetting", ar: "تبلل جيد", id: "Wetting baik" }], ["bad", { en: "Non-wetting: defect", ar: "عدم تبلل: عيب", id: "Tidak membasahi: defect" }]];
  Instr.task(document.getElementById("l2"), {
    id: "assembly-1-l2",
    title: { en: "Read the wetting angle", ar: "اقرأ زاوية التبلل", id: "Baca sudut wetting" },
    html: { en: "<p>The wetting angle is between the pad and the edge of the solder. Small angle = solder spreads like water on a clean plate. Over 90° = solder sits like a drop on wax. <span class=\"std\">trainer: check the exceptions in IPC-A-610</span></p>", ar: "<p>زاوية التبلل بين الوسادة وحافة اللحام. زاوية صغيرة = اللحام ينتشر مثل الماء على صحن نظيف. أكبر من 90° = اللحام يجلس مثل قطرة على شمع. <span class=\"std\">المدرب: تحقّق من الاستثناءات في IPC-A-610</span></p>", id: "<p>Sudut wetting ada di antara pad dan tepi solder. Sudut kecil = solder menyebar seperti air di piring bersih. Lebih dari 90° = solder duduk seperti tetesan di lilin. <span class=\"std\">pelatih: cek pengecualian di IPC-A-610</span></p>" },
    inputs: [
      { id: "a", label: { en: "Angle 25°", ar: "الزاوية 25°", id: "Sudut 25°" }, options: WA },
      { id: "b", label: { en: "Angle 70°", ar: "الزاوية 70°", id: "Sudut 70°" }, options: WA },
      { id: "c", label: { en: "Angle 120°", ar: "الزاوية 120°", id: "Sudut 120°" }, options: WA }
    ],
    checks: [{ label: "25°", test: function (c) { return c.val("a") === "ok"; } }, { label: "70°", test: function (c) { return c.val("b") === "ok"; } }, { label: "120°", test: function (c) { return c.val("c") === "bad"; } }]
  });

  var AD = [["acc", { en: "Acceptable", ar: "مقبول", id: "Acceptable" }], ["def", { en: "Defect", ar: "عيب", id: "Defect" }]];
  Instr.task(document.getElementById("l3"), {
    id: "assembly-1-l3",
    title: { en: "Vertical hole fill", ar: "الامتلاء الرأسي للثقب", id: "Isi lubang vertikal" },
    html: { en: "<p>In a plated through-hole, solder should fill the hole from the bottom to the top. For class 2 and class 3, the usual minimum is <b>75 %</b> of the board thickness. <span class=\"std\">trainer: check limits and exceptions in the current IPC-A-610</span></p>", ar: "<p>في الثقب المطلي يجب أن يملأ اللحام الثقب من الأسفل إلى الأعلى. للفئة 2 والفئة 3 الحد الأدنى المعتاد <b>75 %</b> من سماكة اللوحة. <span class=\"std\">المدرب: تحقّق من الحدود والاستثناءات في IPC-A-610 الحالي</span></p>", id: "<p>Di lubang berlapis (PTH), solder harus mengisi lubang dari bawah ke atas. Untuk kelas 2 dan kelas 3, minimum yang umum <b>75 %</b> dari tebal papan. <span class=\"std\">pelatih: cek batas dan pengecualian di IPC-A-610 terbaru</span></p>" },
    example: { en: "Board 1.6 mm, solder rises 1.0 mm → 62 %", ar: "اللوحة 1.6 mm، اللحام يرتفع 1.0 mm ← 62 %", id: "Papan 1,6 mm, solder naik 1,0 mm → 62 %" },
    inputs: [
      { id: "p", label: { en: "Board 1.6 mm. Solder rises 1.0 mm. Fill in %:", ar: "اللوحة 1.6 mm. اللحام يرتفع 1.0 mm. الامتلاء بالـ %:", id: "Papan 1,6 mm. Solder naik 1,0 mm. Isi dalam %:" }, placeholder: "%" },
      { id: "a", label: { en: "That joint on a class 3 product", ar: "هذا اللحام في منتج من الفئة 3", id: "Sambungan itu di produk kelas 3" }, options: AD },
      { id: "b", label: { en: "Class 2 product, solder rises 1.4 mm", ar: "منتج من الفئة 2، اللحام يرتفع 1.4 mm", id: "Produk kelas 2, solder naik 1,4 mm" }, options: AD }
    ],
    checks: [
      { label: "≈ 62 %", test: function (c) { var v = parseFloat(String(c.val("p")).replace(",", ".")); return Instr.near(v, 62.5, 0.03); } },
      { label: { en: "Class 3", ar: "الفئة 3", id: "Kelas 3" }, test: function (c) { return c.val("a") === "def"; } },
      { label: { en: "Class 2", ar: "الفئة 2", id: "Kelas 2" }, test: function (c) { return c.val("b") === "acc" || (c.val("b") ? { en: "1.4 ÷ 1.6 = 87.5 %: more than 75 %.", ar: "1.4 ÷ 1.6 = 87.5 %: أكثر من 75 %.", id: "1,4 ÷ 1,6 = 87,5 %: lebih dari 75 %." } : false); } }
    ],
    hints: [{ en: "1.0 ÷ 1.6 × 100.", ar: "1.0 ÷ 1.6 × 100.", id: "1,0 ÷ 1,6 × 100." }]
  });
})();

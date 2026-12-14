/* Assembly, module 3 "Cleaning": cleaning simulator, steps, find residue, flux questions. */
(function () {
  "use strict";
  var T = window.I18N ? window.I18N.t : function (o) { return o.en; };
  var gt = document.getElementById("jt-good"), good = gt && gt.content.querySelector("svg") ? gt.content.querySelector("svg").innerHTML : "";

  /* ---------- try it: cleaning simulator ---------- */
  var FLUX = [["ro", { en: "Rosin (RO)", ar: "راتنج (RO)", id: "Rosin (RO)" }], ["nc", { en: "No-clean", ar: "بدون تنظيف", id: "No-clean" }], ["oa", { en: "Water-soluble (OA)", ar: "قابل للذوبان في الماء (OA)", id: "Larut air (OA)" }]];
  var HOW = [["none", { en: "Do not clean", ar: "لا تنظّف", id: "Tidak dibersihkan" }], ["dry", { en: "IPA, let it dry on the board", ar: "IPA، اتركه يجف على اللوحة", id: "IPA, dibiarkan kering di papan" }], ["wipe", { en: "IPA + brush + wipe while wet", ar: "IPA + فرشاة + مسح وهو مبلل", id: "IPA + sikat + lap selagi basah" }], ["water", { en: "Wash in warm DI water, then dry", ar: "اغسل بماء منزوع الأيونات دافئ ثم جفّف", id: "Cuci dengan air DI hangat, lalu keringkan" }]];
  /* look: brown | clear | white | none ; ok: true / "maybe" / false */
  var R = {
    ro: { none: ["brown", false, { en: "Brown, sticky residue. Rosin should be cleaned.", ar: "بقايا بنية لزجة. يجب تنظيف الراتنج.", id: "Sisa cokelat lengket. Rosin sebaiknya dibersihkan." }],
          dry: ["white", false, { en: "White film: the rosin dissolved but stayed on the board.", ar: "طبقة بيضاء: ذاب الراتنج لكنه بقي على اللوحة.", id: "Lapisan putih: rosin larut tapi tertinggal di papan." }],
          wipe: ["none", true, { en: "Clean. ✓", ar: "نظيفة. ✓", id: "Bersih. ✓" }],
          water: ["brown", false, { en: "Water does not dissolve rosin. Still brown.", ar: "الماء لا يذيب الراتنج. ما زال بنياً.", id: "Air tidak melarutkan rosin. Masih cokelat." }] },
    nc: { none: ["clear", "maybe", { en: "A little hard, clear residue. OK if the task allows no-clean.", ar: "بقايا قليلة صلبة وشفافة. مقبول إذا سمحت المهمة بـ no-clean.", id: "Sedikit sisa keras dan bening. Boleh jika soal mengizinkan no-clean." }],
          dry: ["white", false, { en: "Worse than before: white film, and the active part is spread around.", ar: "أسوأ من قبل: طبقة بيضاء، والجزء النشط انتشر.", id: "Lebih buruk dari sebelumnya: lapisan putih, dan bagian aktif menyebar." }],
          wipe: ["none", true, { en: "Clean. ✓", ar: "نظيفة. ✓", id: "Bersih. ✓" }],
          water: ["white", false, { en: "Water alone does not remove it. White spots.", ar: "الماء وحده لا يزيله. بقع بيضاء.", id: "Air saja tidak menghilangkannya. Bercak putih." }] },
    oa: { none: ["brown", false, { en: "Danger: active flux left. It will corrode the copper.", ar: "خطر: بقي فلكس نشط. سيأكل النحاس.", id: "Bahaya: flux aktif tertinggal. Akan mengkorosi tembaga." }],
          dry: ["white", false, { en: "Still active residue. Water-soluble flux needs water.", ar: "ما زالت بقايا نشطة. الفلكس القابل للذوبان في الماء يحتاج ماء.", id: "Masih ada sisa aktif. Flux larut air butuh air." }],
          wipe: ["clear", false, { en: "Better, but not enough. Wash it in DI water the same day.", ar: "أفضل لكنه غير كافٍ. اغسله بماء منزوع الأيونات في نفس اليوم.", id: "Lebih baik, tapi belum cukup. Cuci dengan air DI di hari yang sama." }],
          water: ["none", true, { en: "Clean. ✓ Dry it well.", ar: "نظيفة. ✓ جفّفها جيداً.", id: "Bersih. ✓ Keringkan dengan baik." }] }
  };
  function pic(look) {
    var o = { brown: '<ellipse cx="80" cy="77" rx="52" ry="10" fill="#B8862B" opacity="0.6"/><ellipse cx="80" cy="70" rx="30" ry="14" fill="#B8862B" opacity="0.35"/>', clear: '<ellipse cx="80" cy="77" rx="40" ry="6" fill="#E8D9A8" opacity="0.6"/>', white: '<ellipse cx="80" cy="78" rx="56" ry="11" fill="#FFFFFF" opacity="0.85"/><ellipse cx="60" cy="74" rx="10" ry="4" fill="#FFFFFF"/><ellipse cx="104" cy="75" rx="9" ry="4" fill="#FFFFFF"/>', none: "" }[look];
    return '<svg viewBox="0 0 160 120" aria-hidden="true">' + good + o + "</svg>";
  }
  var ct = document.getElementById("clTry");
  function sel(cls, opts) { return '<select class="' + cls + '">' + opts.map(function (o) { return '<option value="' + o[0] + '">' + T(o[1]) + "</option>"; }).join("") + "</select>"; }
  ct.innerHTML = '<div class="sc-line"><label class="ans" style="flex:1 1 200px"><span>' + T({ en: "Flux in your solder", ar: "الفلكس في لحامك", id: "Flux di solder kamu" }) + "</span>" + sel("c-f", FLUX) + "</label>" +
    '<label class="ans" style="flex:1 1 240px"><span>' + T({ en: "How you clean", ar: "كيف تنظّف", id: "Cara membersihkan" }) + "</span>" + sel("c-h", HOW) + "</label></div>" +
    '<div class="lab-row"><button type="button" class="btn primary c-go">' + T({ en: "🧽 Clean", ar: "🧽 نظّف", id: "🧽 Bersihkan" }) + "</button></div>" +
    '<div class="sim-out"><div class="c-pic">' + pic("brown") + '</div><p class="verdict" aria-live="polite">' + T({ en: "Choose, then press Clean.", ar: "اختر ثم اضغط نظّف.", id: "Pilih, lalu tekan Bersihkan." }) + "</p></div>";
  ct.querySelector(".c-go").addEventListener("click", function () {
    var r = R[ct.querySelector(".c-f").value][ct.querySelector(".c-h").value];
    ct.querySelector(".c-pic").innerHTML = pic(r[0]);
    var v = ct.querySelector(".verdict"); v.textContent = T(r[2]); v.className = "verdict " + (r[1] === true ? "ok" : r[1] === "maybe" ? "" : "bad");
  });

  /* ---------- your turn 1: cleaning steps ---------- */
  var STEPS = [
    { id: "cool", text: { en: "Let the board cool, gloves on", ar: "اترك اللوحة تبرد، والبس القفازات", id: "Biarkan papan dingin, pakai sarung tangan" } },
    { id: "dry", text: { en: "Find the parts that must stay dry", ar: "اعثر على القطع التي يجب أن تبقى جافة", id: "Cari komponen yang harus tetap kering" } },
    { id: "brush", text: { en: "Scrub a small area with IPA on a brush", ar: "افرك مساحة صغيرة بـ IPA على فرشاة", id: "Gosok area kecil dengan IPA di sikat" } },
    { id: "wipe", text: { en: "Wipe the residue away while wet", ar: "امسح البقايا وهي مبللة", id: "Lap sisa flux selagi basah" } },
    { id: "repeat", text: { en: "Repeat with clean IPA", ar: "كرّر بـ IPA نظيف", id: "Ulangi dengan IPA bersih" } },
    { id: "airdry", text: { en: "Let it dry", ar: "اتركها تجف", id: "Biarkan kering" } },
    { id: "inspect", text: { en: "Inspect with the loupe", ar: "افحص بالعدسة", id: "Periksa dengan loupe" } }
  ];
  Instr.task(document.getElementById("t1"), {
    id: "assembly-3-order",
    title: { en: "Put the cleaning steps in order", ar: "رتّب خطوات التنظيف", id: "Urutkan langkah membersihkan" },
    setup: function (slot) { var d = document.createElement("div"); slot.appendChild(d); return Practice.order(d, { items: STEPS, start: ["wipe", "inspect", "cool", "airdry", "brush", "repeat", "dry"] }); },
    checks: [
      { label: { en: "Get ready first", ar: "استعد أولاً", id: "Bersiap dulu" }, test: function (c) { var o = c.inst.state().order; return o[0] === "cool" && o[1] === "dry"; } },
      { label: { en: "Scrub, wipe, repeat", ar: "افرك، امسح، كرّر", id: "Gosok, lap, ulangi" }, test: function (c) { var o = c.inst.state().order; return o[2] === "brush" && o[3] === "wipe" && o[4] === "repeat"; } },
      { label: { en: "Dry, then inspect", ar: "جفّف ثم افحص", id: "Keringkan, lalu periksa" }, test: function (c) { var o = c.inst.state().order; return o[5] === "airdry" && o[6] === "inspect"; } }
    ]
  });

  /* ---------- your turn 2: find residue ---------- */
  function board() {
    var s = '<svg viewBox="0 0 640 260" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Solder side of a board with eight joints" data-label-ar="الوجه الملحوم للوحة فيه ثمانية لحامات" data-label-id="Sisi solder papan dengan delapan sambungan"><rect width="640" height="260" fill="#fff"/><rect x="12" y="12" width="616" height="236" rx="12" fill="#1F6E43"/>';
    var X = [80, 150, 220, 290, 360, 430, 500, 570];
    /* residue under the joints */
    s += '<ellipse cx="150" cy="90" rx="34" ry="30" fill="#B8862B" opacity="0.7"/>' +                 /* brown flux around joint 2 */
      '<ellipse cx="430" cy="90" rx="38" ry="30" fill="#FFFFFF" opacity="0.7"/>' +                   /* white residue joint 6 */
      '<path d="M200 170 C 230 150, 250 200, 290 180 S 330 160, 340 190" stroke="#F2F2F2" stroke-width="2" fill="none"/>' +   /* fibre */
      '<circle cx="530" cy="180" r="6" fill="#C8CDD3" stroke="#7D8590" stroke-width="1.5"/>';      /* solder ball */
    X.forEach(function (x, i) {
      s += '<circle cx="' + x + '" cy="90" r="18" fill="#C87533"/><circle cx="' + x + '" cy="90" r="15" fill="#C8CDD3" stroke="#7D8590" stroke-width="1.5"/><circle cx="' + x + '" cy="90" r="4" fill="#9AA7B8"/>' +
        '<text x="' + x + '" y="140" font-size="14" font-weight="800" fill="#fff" text-anchor="middle">' + (i + 1) + "</text>";
    });
    return s + "</svg>";
  }
  var BAD = ["brown", "white", "fibre", "ball"];
  var REG = [{ id: "brown", x: 150, y: 90, r: 34 }, { id: "white", x: 430, y: 90, r: 34 }, { id: "fibre", rect: [196, 150, 150, 50] }, { id: "ball", x: 530, y: 180, r: 16 },
    { id: "ok1", x: 80, y: 90, r: 26 }, { id: "ok3", x: 220, y: 90, r: 26 }, { id: "ok5", x: 360, y: 90, r: 26 }, { id: "ok8", x: 570, y: 90, r: 26 }];
  Instr.task(document.getElementById("t2"), {
    id: "assembly-3-spot",
    title: { en: "Find four cleaning problems", ar: "اعثر على أربع مشكلات تنظيف", id: "Temukan empat masalah kebersihan" },
    html: { en: "<p>Look at the solder side under the loupe. Click everything that must still be removed.</p>", ar: "<p>انظر إلى الوجه الملحوم تحت العدسة. انقر على كل ما يجب إزالته.</p>", id: "<p>Lihat sisi solder di bawah loupe. Klik semua yang masih harus dihilangkan.</p>" },
    example: { en: "Marked: 4", ar: "المعلَّم: 4", id: "Ditandai: 4" },
    setup: function (slot) { var d = document.createElement("div"); slot.appendChild(d); return Practice.spot(d, { svg: board(), regions: REG }); },
    checks: [
      { label: { en: "Brown flux", ar: "فلكس بني", id: "Flux cokelat" }, test: function (c) { return c.inst.state().marked.indexOf("brown") >= 0; } },
      { label: { en: "White residue", ar: "بقايا بيضاء", id: "Residu putih" }, test: function (c) { return c.inst.state().marked.indexOf("white") >= 0; } },
      { label: { en: "Fibre", ar: "ليفة", id: "Serat" }, test: function (c) { return c.inst.state().marked.indexOf("fibre") >= 0; } },
      { label: { en: "Solder ball", ar: "كرة لحام", id: "Bola solder" }, test: function (c) { return c.inst.state().marked.indexOf("ball") >= 0; } },
      { label: { en: "Nothing good marked", ar: "لا شيء سليم معلَّم", id: "Tidak ada yang benar ditandai" }, test: function (c) { var x = c.inst.state().marked.filter(function (m) { return BAD.indexOf(m) < 0; }); return !x.length || { en: x.length + " clean joint(s) marked.", ar: x.length + " لحام نظيف معلَّم.", id: x.length + " sambungan bersih ditandai." }; } }
    ],
    hints: [{ en: "Look between the joints too, not only on them.", ar: "انظر بين اللحامات أيضاً، لا عليها فقط.", id: "Lihat juga di antara sambungan, bukan hanya di atasnya." }]
  });

  /* ---------- your turn 3: flux questions ---------- */
  Instr.task(document.getElementById("t3"), {
    id: "assembly-3-quiz",
    title: { en: "Flux and cleaning rules", ar: "قواعد الفلكس والتنظيف", id: "Aturan flux dan pembersihan" },
    inputs: [
      { id: "a", label: { en: "Water-soluble (OA) flux must be washed off …", ar: "الفلكس القابل للذوبان في الماء يجب غسله …", id: "Flux larut air (OA) harus dicuci …" }, options: [["day", { en: "the same day", ar: "في نفس اليوم", id: "di hari yang sama" }], ["week", { en: "within a week", ar: "خلال أسبوع", id: "dalam seminggu" }], ["never", { en: "never", ar: "أبداً", id: "tidak perlu" }]] },
      { id: "b", label: { en: "Which part must stay dry?", ar: "أي قطعة يجب أن تبقى جافة؟", id: "Komponen mana yang harus tetap kering?" }, options: [["res", { en: "Resistor", ar: "مقاومة", id: "Resistor" }], ["buz", { en: "Buzzer", ar: "طنان", id: "Buzzer" }], ["dio", { en: "Diode", ar: "دايود", id: "Dioda" }]] },
      { id: "c", label: { en: "No-clean flux, half cleaned, is …", ar: "فلكس no-clean نصف منظف هو …", id: "Flux no-clean yang dibersihkan setengah …" }, options: [["worse", { en: "worse than not cleaning", ar: "أسوأ من عدم التنظيف", id: "lebih buruk daripada tidak dibersihkan" }], ["better", { en: "better than not cleaning", ar: "أفضل من عدم التنظيف", id: "lebih baik daripada tidak dibersihkan" }]] },
      { id: "d", label: { en: "IPA for cleaning boards", ar: "IPA لتنظيف اللوحات", id: "IPA untuk membersihkan papan" }, options: [["70", "70 %"], ["99", "99 %"]] }
    ],
    checks: [
      { label: "OA", test: function (c) { return c.val("a") === "day"; } }, { label: { en: "Dry part", ar: "القطعة الجافة", id: "Komponen kering" }, test: function (c) { return c.val("b") === "buz"; } },
      { label: "No-clean", test: function (c) { return c.val("c") === "worse"; } }, { label: "IPA", test: function (c) { return c.val("d") === "99" || (c.val("d") ? { en: "70 % IPA has 30 % water: it dries slowly and leaves spots.", ar: "IPA بتركيز 70 % فيه 30 % ماء: يجف ببطء ويترك بقعاً.", id: "IPA 70 % berisi 30 % air: lambat kering dan meninggalkan bercak." } : false); } }
    ]
  });

  /* ---------- level up ---------- */
  var TF = [["t", { en: "True", ar: "صحيح", id: "Benar" }], ["f", { en: "False", ar: "خطأ", id: "Salah" }]];
  Instr.task(document.getElementById("l1"), {
    id: "assembly-3-l1",
    title: { en: "Safe or not safe?", ar: "آمن أم غير آمن؟", id: "Aman atau tidak?" },
    inputs: [
      { id: "a", label: { en: "Use IPA next to a hot soldering iron.", ar: "استخدام IPA بجانب كاوية ساخنة.", id: "Memakai IPA di samping solder panas." }, options: TF },
      { id: "b", label: { en: "Wear gloves and glasses.", ar: "ارتداء القفازات والنظارات.", id: "Memakai sarung tangan dan kacamata." }, options: TF },
      { id: "c", label: { en: "Dry the IPA fast with a hot air gun.", ar: "تجفيف IPA بسرعة بمسدس هواء ساخن.", id: "Mengeringkan IPA cepat dengan hot air gun." }, options: TF },
      { id: "d", label: { en: "Close the bottle after use.", ar: "إغلاق الزجاجة بعد الاستخدام.", id: "Menutup botol setelah dipakai." }, options: TF }
    ],
    html: { en: "<p>Choose <b>True</b> if it is safe to do.</p>", ar: "<p>اختر <b>صحيح</b> إذا كان آمناً.</p>", id: "<p>Pilih <b>Benar</b> jika aman dilakukan.</p>" },
    checks: [{ label: "1", test: function (c) { return c.val("a") === "f"; } }, { label: "2", test: function (c) { return c.val("b") === "t"; } }, { label: "3", test: function (c) { return c.val("c") === "f"; } }, { label: "4", test: function (c) { return c.val("d") === "t"; } }]
  });
  Instr.task(document.getElementById("l2"), {
    id: "assembly-3-l2",
    title: { en: "Why does white residue appear?", ar: "لماذا تظهر البقايا البيضاء؟", id: "Kenapa muncul residu putih?" },
    inputs: [
      { id: "a", label: { en: "Main reason", ar: "السبب الرئيسي", id: "Penyebab utama" }, options: [["stay", { en: "Flux was dissolved but left to dry on the board", ar: "ذاب الفلكس لكنه تُرك ليجف على اللوحة", id: "Flux larut tapi dibiarkan kering di papan" }], ["solder", { en: "Too much solder", ar: "لحام زائد", id: "Solder terlalu banyak" }], ["cold", { en: "The board was too cold", ar: "اللوحة كانت باردة جداً", id: "Papan terlalu dingin" }]] },
      { id: "b", label: { en: "The fix", ar: "الإصلاح", id: "Perbaikannya" }, options: [["again", { en: "Clean again with fresh IPA and wipe while wet", ar: "نظّف مجدداً بـ IPA جديد وامسح وهو مبلل", id: "Bersihkan lagi dengan IPA baru dan lap selagi basah" }], ["scrape", { en: "Scrape it off with a knife", ar: "اكشطها بسكين", id: "Kerok dengan pisau" }]] }
    ],
    checks: [{ label: { en: "Reason", ar: "السبب", id: "Penyebab" }, test: function (c) { return c.val("a") === "stay"; } }, { label: { en: "Fix", ar: "الإصلاح", id: "Perbaikan" }, test: function (c) { return c.val("b") === "again"; } }]
  });
  Instr.task(document.getElementById("l3"), {
    id: "assembly-3-l3",
    title: { en: "How clean is clean?", ar: "ما مدى النظافة الكافية؟", id: "Seberapa bersih itu bersih?" },
    html: { en: "<p>A ROSE test washes the board and measures the salts that come off, in µg of NaCl (salt) per cm². Older J-STD-001 editions used <b>1.56 µg/cm²</b> as a limit. Newer editions ask the factory to <b>prove</b> its process makes boards clean enough (objective evidence), instead of one number for all. <span class=\"std\">trainer: check the current J-STD-001 and IPC-5704</span></p>", ar: "<p>اختبار ROSE يغسل اللوحة ويقيس الأملاح الخارجة، بالـ µg من NaCl (الملح) لكل cm². الإصدارات القديمة من J-STD-001 استخدمت <b>1.56 µg/cm²</b> حداً. الإصدارات الأحدث تطلب من المصنع أن <b>يثبت</b> أن طريقته تجعل اللوحات نظيفة بما يكفي (دليل موضوعي)، بدل رقم واحد للجميع. <span class=\"std\">المدرب: تحقّق من J-STD-001 الحالي و IPC-5704</span></p>", id: "<p>Uji ROSE mencuci papan dan mengukur garam yang terlepas, dalam µg NaCl (garam) per cm². Edisi lama J-STD-001 memakai batas <b>1,56 µg/cm²</b>. Edisi baru meminta pabrik <b>membuktikan</b> prosesnya membuat papan cukup bersih (bukti objektif), bukan satu angka untuk semua. <span class=\"std\">pelatih: cek J-STD-001 terbaru dan IPC-5704</span></p>" },
    example: { en: "Washed off: 46 µg on 20 cm² → 2.3 µg/cm²", ar: "المغسول: 46 µg على 20 cm² ← 2.3 µg/cm²", id: "Tercuci: 46 µg di 20 cm² → 2,3 µg/cm²" },
    inputs: [
      { id: "v", label: { en: "Board 5 × 4 cm, both sides (40 cm²). 72 µg washed off. µg/cm² =", ar: "لوحة 5 × 4 cm، الوجهان (40 cm²). غُسل 72 µg. ‏µg/cm² =", id: "Papan 5 × 4 cm, dua sisi (40 cm²). Tercuci 72 µg. µg/cm² =" }, placeholder: "µg/cm²" },
      { id: "a", label: { en: "Is that below the old 1.56 limit?", ar: "هل هذا أقل من الحد القديم 1.56؟", id: "Apakah itu di bawah batas lama 1,56?" }, options: [["no", { en: "No, it is above", ar: "لا، إنه أعلى", id: "Tidak, di atas" }], ["yes", { en: "Yes, it is below", ar: "نعم، إنه أقل", id: "Ya, di bawah" }]] },
      { id: "b", label: { en: "Newer J-STD-001 editions ask for …", ar: "إصدارات J-STD-001 الأحدث تطلب …", id: "Edisi J-STD-001 yang lebih baru meminta …" }, options: [["proof", { en: "objective evidence that the process is clean enough", ar: "دليلاً موضوعياً على أن الطريقة نظيفة بما يكفي", id: "bukti objektif bahwa prosesnya cukup bersih" }], ["one", { en: "one fixed number for all boards", ar: "رقماً ثابتاً واحداً لكل اللوحات", id: "satu angka tetap untuk semua papan" }]] }
    ],
    checks: [
      { label: "1.8 µg/cm²", test: function (c) { var v = parseFloat(String(c.val("v")).replace(",", ".")); return Instr.near(v, 1.8, 0.03); } },
      { label: "1.56", test: function (c) { return c.val("a") === "no"; } },
      { label: "J-STD-001", test: function (c) { return c.val("b") === "proof"; } }
    ],
    hints: [{ en: "72 ÷ 40.", ar: "72 ÷ 40.", id: "72 ÷ 40." }]
  });
})();

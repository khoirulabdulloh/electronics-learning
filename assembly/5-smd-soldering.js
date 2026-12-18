/* Assembly, module 5 "SMD soldering": size explorer, two-pad method order, find defects, causes and fixes. */
(function () {
  "use strict";
  var T = window.I18N ? window.I18N.t : function (o) { return o.en; };

  /* ---------- try it: sizes ---------- */
  var SIZES = { "1206": [3.2, 1.6, "easy"], "0805": [2.0, 1.25, "ok"], "0603": [1.6, 0.8, "hard"], "0402": [1.0, 0.5, "very"], "0201": [0.6, 0.3, "no"] };
  var LEVEL = {
    easy: { en: "Easy by hand.", ar: "سهل باليد.", id: "Mudah dengan tangan." },
    ok: { en: "Good for training. The usual size in competitions.", ar: "مناسب للتدريب. المقاس المعتاد في المسابقات.", id: "Cocok untuk latihan. Ukuran yang biasa dipakai di lomba." },
    hard: { en: "Hard. Use tweezers, flux and a magnifier.", ar: "صعب. استخدم ملقطاً وفلكساً ومكبّراً.", id: "Sulit. Pakai pinset, flux dan kaca pembesar." },
    very: { en: "Very hard by hand. A microscope helps.", ar: "صعب جداً باليد. المجهر يساعد.", id: "Sangat sulit dengan tangan. Mikroskop membantu." },
    no: { en: "Practically only with a machine.", ar: "عملياً بالآلة فقط.", id: "Praktisnya hanya dengan mesin." }
  };
  var el = document.getElementById("smdTry");
  el.innerHTML = '<label class="ans" style="max-width:260px"><span>' + T({ en: "Size code", ar: "رمز المقاس", id: "Kode ukuran" }) + '</span><select class="s-sel">' + Object.keys(SIZES).map(function (k) { return '<option' + (k === "0805" ? " selected" : "") + ">" + k + "</option>"; }).join("") + '</select></label>' +
    '<svg class="s-svg" viewBox="0 0 600 220" style="display:block;width:100%;height:auto;background:#1F6E43;border-radius:12px;margin-top:10px" role="img" aria-label="Part size" data-label-ar="مقاس القطعة" data-label-id="Ukuran komponen"></svg><p class="s-out" style="font-weight:700;margin:8px 0 0"></p>';
  function upd() {
    var k = el.querySelector(".s-sel").value, d = SIZES[k], s = 60;               /* 60 px per mm */
    var L = d[0] * s, W = d[1] * s, cx = 200, cy = 110;
    var pw = 0.5 * s * 1.0, g = '';
    g += '<rect x="' + (cx - L / 2 - pw * 0.6) + '" y="' + (cy - W / 2 - 6) + '" width="' + pw * 1.4 + '" height="' + (W + 12) + '" fill="#D9B54A"/><rect x="' + (cx + L / 2 - pw * 0.8) + '" y="' + (cy - W / 2 - 6) + '" width="' + pw * 1.4 + '" height="' + (W + 12) + '" fill="#D9B54A"/>';
    g += '<rect x="' + (cx - L / 2) + '" y="' + (cy - W / 2) + '" width="' + L + '" height="' + W + '" fill="#D8C39A" stroke="#fff" stroke-width="1"/>';
    g += '<rect x="' + (cx - L / 2) + '" y="' + (cy - W / 2) + '" width="' + Math.min(10, L / 4) + '" height="' + W + '" fill="#C8CDD3"/><rect x="' + (cx + L / 2 - Math.min(10, L / 4)) + '" y="' + (cy - W / 2) + '" width="' + Math.min(10, L / 4) + '" height="' + W + '" fill="#C8CDD3"/>';
    g += '<circle cx="470" cy="110" r="' + 0.5 * s + '" fill="#C8CDD3" stroke="#fff" stroke-width="2"/><text x="470" y="190" font-size="14" font-weight="700" fill="#fff" text-anchor="middle">' + T({ en: "1 mm tip", ar: "رأس 1 mm", id: "ujung 1 mm" }) + "</text>";
    g += '<text x="' + cx + '" y="40" font-size="16" font-weight="800" fill="#fff" text-anchor="middle">' + k + "</text>";
    el.querySelector(".s-svg").innerHTML = g;
    el.querySelector(".s-out").textContent = d[0] + " × " + d[1] + " mm.  " + T(LEVEL[d[2]]);
  }
  el.querySelector("select").addEventListener("change", upd); upd();

  /* ---------- your turn 1: order ---------- */
  var STEPS = [
    { id: "flux", text: { en: "Add a little flux on both pads.", ar: "ضع قليلاً من الفلكس على الوسادتين.", id: "Beri sedikit flux di kedua pad." } },
    { id: "tin", text: { en: "Melt a small ball of solder on <b>one</b> pad.", ar: "اصهر كرة صغيرة من اللحام على وسادة <b>واحدة</b>.", id: "Lelehkan satu bola kecil solder di <b>satu</b> pad." } },
    { id: "place", text: { en: "Hold the part with tweezers and put it on the pads.", ar: "أمسك القطعة بالملقط وضعها على الوسادتين.", id: "Pegang komponen dengan pinset dan taruh di atas pad." } },
    { id: "tack", text: { en: "Heat the tinned pad again, keep holding the part: one side is fixed.", ar: "سخّن الوسادة المقصدرة مجدداً وأبقِ القطعة ممسوكة: جانب واحد ثابت.", id: "Panaskan lagi pad yang sudah ditimah, tetap pegang komponen: satu sisi terkunci." } },
    { id: "second", text: { en: "Solder the other side: touch the pad and the part end together, add solder.", ar: "الحم الجانب الآخر: المس الوسادة وطرف القطعة معاً وأضف لحاماً.", id: "Solder sisi lain: sentuh pad dan ujung komponen bersamaan, beri solder." } },
    { id: "retouch", text: { en: "Heat the first side again and fix its fillet if needed.", ar: "سخّن الجانب الأول مرة أخرى وأصلح الـ fillet إن لزم.", id: "Panaskan lagi sisi pertama dan perbaiki fillet kalau perlu." } },
    { id: "clean", text: { en: "Clean the flux with IPA and look with a magnifier.", ar: "نظّف الفلكس بـ IPA وانظر بمكبّر.", id: "Bersihkan flux dengan IPA dan lihat dengan kaca pembesar." } }
  ];
  Instr.task(document.getElementById("t1"), {
    id: "assembly-5-order",
    title: { en: "Solder an 0805 resistor: the right order", ar: "لحام مقاومة 0805: الترتيب الصحيح", id: "Menyolder resistor 0805: urutan yang benar" },
    html: { en: "<p>Put the seven steps in order with the ▲ ▼ buttons.</p>", ar: "<p>رتّب الخطوات السبع بالأزرار ▲ ▼.</p>", id: "<p>Urutkan tujuh langkah dengan tombol ▲ ▼.</p>" },
    example: { en: "flux → tin one pad → place → tack → second side → …", ar: "فلكس ← تقصدير وسادة ← وضع ← تثبيت ← الجانب الثاني ← …", id: "flux → tinning satu pad → taruh → tack → sisi kedua → …" },
    setup: function (slot) { var d = document.createElement("div"); slot.appendChild(d); return Practice.order(d, { items: STEPS, start: ["second", "clean", "place", "flux", "retouch", "tack", "tin"] }); },
    checks: [
      { label: { en: "Flux and tin first", ar: "الفلكس والتقصدير أولاً", id: "Flux dan tinning dulu" }, test: function (c) { var o = c.inst.state().order; return (o[0] === "flux" && o[1] === "tin") || { en: "Prepare the pads first: flux, then tin one pad.", ar: "جهّز الوسادات أولاً: فلكس ثم تقصدير وسادة.", id: "Siapkan pad dulu: flux, lalu timah satu pad." }; } },
      { label: { en: "Place, then tack", ar: "وضع ثم تثبيت", id: "Taruh, lalu tack" }, test: function (c) { var o = c.inst.state().order; return (o.indexOf("place") === 2 && o.indexOf("tack") === 3) || { en: "The part must sit on the pads before you melt the first side.", ar: "يجب أن تجلس القطعة على الوسادات قبل صهر الجانب الأول.", id: "Komponen harus di atas pad sebelum sisi pertama dilelehkan." }; } },
      { label: { en: "Second side after the tack", ar: "الجانب الثاني بعد التثبيت", id: "Sisi kedua setelah tack" }, test: function (c) { var o = c.inst.state().order; return (o.indexOf("second") === 4 && o.indexOf("retouch") === 5) || { en: "If you solder the second side first, the part moves.", ar: "إذا لحمت الجانب الثاني أولاً تتحرك القطعة.", id: "Kalau sisi kedua duluan, komponen bergeser." }; } },
      { label: { en: "Clean last", ar: "التنظيف أخيراً", id: "Bersihkan terakhir" }, test: function (c) { return c.inst.state().order[6] === "clean"; } }
    ]
  });

  /* ---------- your turn 2: defects ---------- */
  function pic() {
    var cu = "#D9B54A", sol = "#C8CDD3", body = "#D8C39A";
    var s = '<svg viewBox="0 0 640 340" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Three 0805 parts and one SOIC-8, top view" data-label-ar="ثلاث قطع 0805 وشريحة SOIC-8 منظر علوي" data-label-id="Tiga komponen 0805 dan satu SOIC-8 tampak atas"><rect width="640" height="340" fill="#fff"/><rect x="14" y="10" width="612" height="320" rx="10" fill="#1F6E43"/>';
    function pads(x, y) { return '<rect x="' + x + '" y="' + y + '" width="40" height="32" fill="' + cu + '"/><rect x="' + (x + 68) + '" y="' + y + '" width="40" height="32" fill="' + cu + '"/>'; }
    /* A: good */
    s += pads(50, 50) + '<rect x="68" y="54" width="72" height="24" fill="' + body + '"/><path d="M60 52 L72 56 V76 L60 80 Z M148 52 L136 56 V76 L148 80 Z" fill="' + sol + '"/>';
    s += '<text x="104" y="104" font-size="12" font-weight="700" fill="#fff" text-anchor="middle">R1</text>';
    /* B: tombstone */
    s += pads(250, 50) + '<g transform="rotate(-62 262 70)"><rect x="262" y="58" width="52" height="24" fill="' + body + '"/></g><path d="M254 52 L268 56 V76 L254 80 Z" fill="' + sol + '"/><path d="M316 70 L338 66 V82 L316 84 Z" fill="' + sol + '" opacity="0.0"/>';
    s += '<text x="304" y="104" font-size="12" font-weight="700" fill="#fff" text-anchor="middle">R2</text>';
    /* C: shifted off the pad */
    s += pads(450, 50) + '<rect x="476" y="84" width="72" height="24" fill="' + body + '"/><path d="M468 82 L480 86 V106 L468 110 Z M556 82 L544 86 V106 L556 110 Z" fill="' + sol + '" opacity="0.9"/>';
    s += '<text x="520" y="132" font-size="12" font-weight="700" fill="#fff" text-anchor="middle">R3</text>';
    /* SOIC */
    var ys = [190, 220, 250, 280];
    ys.forEach(function (y, i) {
      s += '<rect x="190" y="' + (y - 8) + '" width="48" height="16" fill="' + cu + '"/><rect x="402" y="' + (y - 8) + '" width="48" height="16" fill="' + cu + '"/>';
      s += '<rect x="212" y="' + (y - 5) + '" width="30" height="10" fill="#9AA7B8"/><rect x="398" y="' + (y - 5) + '" width="30" height="10" fill="#9AA7B8"/>';
      s += '<path d="M192 ' + (y - 6) + ' L214 ' + (y - 4) + ' V' + (y + 4) + ' L192 ' + (y + 6) + ' Z" fill="' + sol + '"/>';
      if (i !== 2) s += '<path d="M448 ' + (y - 6) + ' L426 ' + (y - 4) + ' V' + (y + 4) + ' L448 ' + (y + 6) + ' Z" fill="' + sol + '"/>';
    });
    s += '<rect x="236" y="168" width="166" height="136" rx="4" fill="#1B2A41"/><circle cx="252" cy="184" r="5" fill="#fff"/>';
    s += '<path d="M192 220 L214 222 L214 248 L192 250 Z" fill="' + sol + '"/><rect x="190" y="226" width="26" height="18" fill="' + sol + '"/>';  /* bridge */
    s += '<circle cx="492" cy="244" r="8" fill="' + sol + '" stroke="#7D8590" stroke-width="1"/>';  /* ball */
    s += '<text x="320" y="246" font-size="14" font-weight="700" fill="#fff" text-anchor="middle">U1</text>';
    return s + "</svg>";
  }
  var BAD = ["tomb", "shift", "bridge", "dry", "ball"];
  var REG = [{ id: "tomb", rect: [240, 12, 110, 100] }, { id: "shift", rect: [456, 80, 110, 40] }, { id: "bridge", rect: [182, 214, 44, 42] }, { id: "dry", rect: [402, 236, 52, 28] }, { id: "ball", x: 492, y: 244, r: 18 },
    { id: "okR", rect: [44, 44, 124, 52] }, { id: "okP", rect: [182, 176, 44, 30] }];
  var TIPS = {
    tomb: { en: "One part is standing on one end.", ar: "قطعة واقفة على طرف واحد.", id: "Ada komponen berdiri di satu ujung." },
    shift: { en: "Look at how one part sits on its pads compared with R1.", ar: "انظر كيف تجلس إحدى القطع على وساداتها مقارنة بـ R1.", id: "Lihat bagaimana satu komponen duduk di padnya dibanding R1." },
    bridge: { en: "Two left pins of U1 are joined by solder.", ar: "طرفان أيسران من U1 موصولان باللحام.", id: "Dua pin kiri U1 tersambung solder." },
    dry: { en: "Compare the right pins: one has no solder fillet.", ar: "قارن الأطراف اليمنى: واحد بلا fillet.", id: "Bandingkan pin kanan: satu tidak punya fillet." },
    ball: { en: "A little silver ball lies near U1.", ar: "كرة فضية صغيرة قرب U1.", id: "Ada bola perak kecil dekat U1." }
  };
  Instr.task(document.getElementById("t2"), {
    id: "assembly-5-defects",
    title: { en: "Find the five defects", ar: "اعثر على العيوب الخمسة", id: "Temukan lima cacat" },
    html: { en: "<p>Look at the board from the top. Click every defect. <i>R1 and the left pin 1 of U1 are good.</i></p>", ar: "<p>انظر إلى اللوحة من الأعلى. انقر على كل عيب. <i>‏R1 والطرف الأيسر 1 من U1 سليمان.</i></p>", id: "<p>Lihat papan dari atas. Klik setiap cacat. <i>R1 dan pin 1 kiri U1 sudah baik.</i></p>" },
    example: { en: "Marked: 5", ar: "المعلَّم: 5", id: "Ditandai: 5" },
    setup: function (slot) { var d = document.createElement("div"); slot.appendChild(d); return Practice.spot(d, { svg: pic(), regions: REG }); },
    checks: BAD.map(function (b, i) { return { label: { en: "Defect " + (i + 1), ar: "العيب " + (i + 1), id: "Cacat " + (i + 1) }, test: function (c) { return c.inst.state().marked.indexOf(b) >= 0; } }; })
      .concat([{ label: { en: "Nothing good marked", ar: "لا شيء سليم معلَّم", id: "Tidak ada yang benar ditandai" }, test: function (c) { var x = c.inst.state().marked.filter(function (m) { return BAD.indexOf(m) < 0; }); return !x.length || { en: x.length + " mark(s) on good places.", ar: x.length + " علامة على أماكن سليمة.", id: x.length + " tanda di tempat yang benar." }; } }]),
    hints: BAD.map(function (b) { return TIPS[b]; })
  });

  /* ---------- your turn 3: cause and fix ---------- */
  Instr.task(document.getElementById("t3"), {
    id: "assembly-5-cause",
    title: { en: "Cause and cure", ar: "السبب والعلاج", id: "Penyebab dan solusi" },
    inputs: [
      { id: "a", label: { en: "An 0805 stands on one end (tombstone). The most likely cause:", ar: "قطعة 0805 تقف على طرف (tombstone). السبب الأرجح:", id: "Sebuah 0805 berdiri di satu ujung (tombstone). Penyebab paling mungkin:" }, options: [["heat", { en: "One side melted first, or one pad had more solder", ar: "أحد الجانبين انصهر أولاً أو على أحد الوسادتين لحام أكثر", id: "Satu sisi meleleh duluan, atau satu pad solder lebih banyak" }], ["flux", { en: "Too much flux", ar: "فلكس كثير", id: "Flux terlalu banyak" }], ["size", { en: "The part is too big", ar: "القطعة كبيرة جداً", id: "Komponen terlalu besar" }]] },
      { id: "b", label: { en: "Two SOIC pins are bridged. Best fix:", ar: "طرفان في SOIC بينهما جسر. أفضل علاج:", id: "Dua pin SOIC terjembatani. Solusi terbaik:" }, options: [["wick", { en: "Add flux, then remove the extra solder with wick", ar: "أضف فلكساً ثم أزل الزائد بالضفيرة", id: "Tambah flux, lalu serap kelebihan solder dengan wick" }], ["more", { en: "Add more solder to flow it away", ar: "أضف لحاماً أكثر ليسيل بعيداً", id: "Tambah solder supaya mengalir pergi" }], ["scrape", { en: "Scrape it with a knife", ar: "اكشطه بسكين", id: "Kerok dengan pisau" }]] },
      { id: "c", label: { en: "The solder forms a ball and will not wet the pad:", ar: "اللحام يصنع كرة ولا يبلّل الوسادة:", id: "Solder membentuk bola dan tidak membasahi pad:" }, options: [["flux", { en: "Clean the pad and add flux", ar: "نظّف الوسادة وأضف فلكساً", id: "Bersihkan pad dan tambah flux" }], ["cold", { en: "Lower the iron temperature", ar: "اخفض حرارة الكاوية", id: "Turunkan suhu solder" }], ["wire", { en: "Use thicker solder", ar: "استخدم لحاماً أسمك", id: "Pakai solder lebih tebal" }]] },
      { id: "d", label: { en: "The part moves when you touch the second pad:", ar: "القطعة تتحرك عندما تلمس الوسادة الثانية:", id: "Komponen bergeser saat kamu menyentuh pad kedua:" }, options: [["tack", { en: "Tack the first side and hold the part with tweezers", ar: "ثبّت الجانب الأول وأمسك القطعة بالملقط", id: "Tack sisi pertama dan tahan komponen dengan pinset" }], ["fing", { en: "Hold the part with a finger", ar: "أمسك القطعة بإصبعك", id: "Tahan komponen dengan jari" }], ["wait", { en: "Wait until it stops", ar: "انتظر حتى تتوقف", id: "Tunggu sampai diam" }]] }
    ],
    checks: [{ label: "1", test: function (c) { return c.val("a") === "heat"; } }, { label: "2", test: function (c) { return c.val("b") === "wick"; } }, { label: "3", test: function (c) { return c.val("c") === "flux"; } }, { label: "4", test: function (c) { return c.val("d") === "tack"; } }]
  });

  /* ---------- level up ---------- */
  Instr.task(document.getElementById("l1"), {
    id: "assembly-5-l1",
    title: { en: "Which is smaller?", ar: "أيهما أصغر؟", id: "Mana yang lebih kecil?" },
    inputs: [
      { id: "a", label: "0805 / 1206", options: [["0805", "0805"], ["1206", "1206"]] },
      { id: "b", label: "0603 / 0402", options: [["0603", "0603"], ["0402", "0402"]] },
      { id: "c", label: { en: "Easiest to solder by hand", ar: "الأسهل لحاماً باليد", id: "Paling mudah disolder dengan tangan" }, options: [["1206", "1206"], ["0603", "0603"], ["0402", "0402"]] }
    ],
    checks: [{ label: "1", test: function (c) { return c.val("a") === "0805"; } }, { label: "2", test: function (c) { return c.val("b") === "0402"; } }, { label: "3", test: function (c) { return c.val("c") === "1206"; } }]
  });
  Instr.task(document.getElementById("l2"), {
    id: "assembly-5-l2",
    title: { en: "The four phases of reflow", ar: "المراحل الأربع لإعادة الصهر", id: "Empat fase reflow" },
    html: { en: "<p>Put the phases of a reflow oven or hot plate in order.</p>", ar: "<p>رتّب مراحل فرن reflow أو الصفيحة الساخنة.</p>", id: "<p>Urutkan fase oven reflow atau hot plate.</p>" },
    setup: function (slot) {
      var d = document.createElement("div"); slot.appendChild(d);
      return Practice.order(d, { items: [
        { id: "pre", text: { en: "<b>Preheat</b>: heat slowly, the board warms up", ar: "<b>تسخين مسبق</b>: سخّن ببطء فتدفأ اللوحة", id: "<b>Preheat</b>: panaskan pelan, papan menghangat" } },
        { id: "soak", text: { en: "<b>Soak</b>: stay warm, the flux cleans the metal", ar: "<b>نقع حراري</b>: ابقَ دافئاً والفلكس ينظف المعدن", id: "<b>Soak</b>: tetap hangat, flux membersihkan logam" } },
        { id: "reflow", text: { en: "<b>Reflow</b>: above the melting point for a short time", ar: "<b>إعادة الصهر</b>: فوق نقطة الانصهار لوقت قصير", id: "<b>Reflow</b>: di atas titik leleh untuk waktu singkat" } },
        { id: "cool", text: { en: "<b>Cool down</b>: the joints freeze, do not touch", ar: "<b>تبريد</b>: تتجمد الوصلات، لا تلمس", id: "<b>Cool down</b>: sambungan membeku, jangan disentuh" } }], start: ["reflow", "cool", "pre", "soak"] });
    },
    checks: [{ label: { en: "Right order", ar: "الترتيب الصحيح", id: "Urutan benar" }, test: function (c) { return c.inst.state().order.join() === "pre,soak,reflow,cool"; } }]
  });
  var REP = [
    { t: "0805: shifted by 10 % of the pad width, shiny fillet on both ends", a: "ok" },
    { t: "SOIC-8: pin 5 and pin 6 joined by solder", a: "bad" },
    { t: "0603: shifted by 40 % of the pad width", a: "bad" },
    { t: "0805: bright, smooth fillets, a very small flux spot beside it", a: "ok" },
    { t: "A solder ball of 0.2 mm lies between two pins", a: "bad" }
  ];
  Instr.task(document.getElementById("l3"), {
    id: "assembly-5-l3",
    title: { en: "Pass or rework?", ar: "نجاح أم إعادة عمل؟", id: "Lulus atau dikerjakan ulang?" },
    html: { en: "<p>The task says: a part may be shifted by <b>at most 25 %</b> of the pad width, no bridges, no solder balls, fillets visible. Flux spots are allowed.</p>", ar: "<p>تقول المهمة: يسمح بإزاحة القطعة <b>25 % على الأكثر</b> من عرض الوسادة، بلا جسور، بلا كرات لحام، الـ fillet ظاهرة. بقع الفلكس مسموحة.</p>", id: "<p>Soal menyebut: komponen boleh bergeser <b>paling banyak 25 %</b> dari lebar pad, tanpa jembatan, tanpa bola solder, fillet terlihat. Bercak flux boleh.</p>" },
    inputs: REP.map(function (r, i) { return { id: "r" + i, label: "<code>" + r.t + "</code>", options: [["ok", { en: "Pass", ar: "ناجح", id: "Lulus" }], ["bad", { en: "Rework", ar: "إعادة عمل", id: "Kerjakan ulang" }]] }; }),
    checks: REP.map(function (r, i) { return { label: { en: "Line " + (i + 1), ar: "السطر " + (i + 1), id: "Baris " + (i + 1) }, test: function (c) { return c.val("r" + i) === r.a; } }; })
  });
})();

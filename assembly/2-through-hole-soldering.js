/* Assembly, module 2 "Through-hole soldering": soldering simulator, steps in order, polarity on a board, settings. */
(function () {
  "use strict";
  var T = window.I18N ? window.I18N.t : function (o) { return o.en; };
  function tpl(k) { var t = document.getElementById("jt-" + k); return '<svg viewBox="0 0 160 120" aria-hidden="true">' + (t ? t.innerHTML : "") + "</svg>"; }

  /* ---------- try it: soldering simulator ---------- */
  var MELT = { pb: 183, free: 218 };
  function result(alloy, temp, time, amount) {
    var m = MELT[alloy];
    if (temp < m + 90) return { k: "cold", ok: false, msg: { en: "Too cold. The solder did not flow: a cold joint. Raise the temperature.", ar: "بارد جداً. اللحام لم يسِل: لحام بارد. ارفع الحرارة.", id: "Terlalu dingin. Solder tidak mengalir: cold joint. Naikkan suhu." } };
    if (temp > 400 || time > 5) return { k: "lifted", ok: false, msg: { en: "Too hot or too long. The flux burnt and the pad lifted. Use less heat or less time.", ar: "حرارة أو وقت زائد. احترق الفلكس وارتفعت الوسادة. قلّل الحرارة أو الوقت.", id: "Terlalu panas atau terlalu lama. Flux gosong dan pad terangkat. Kurangi panas atau waktu." } };
    if (time < 1.5) return { k: "nonwet", ok: false, msg: { en: "Too short. The pad did not get hot, so solder made a ball on the lead.", ar: "وقت قصير جداً. الوسادة لم تسخن فصنع اللحام كرة على الطرف.", id: "Terlalu singkat. Pad belum panas, jadi solder membentuk bola di kaki." } };
    if (amount === "less") return { k: "insufficient", ok: false, msg: { en: "Good heat, but too little solder: the pad is not covered.", ar: "حرارة جيدة لكن اللحام قليل: الوسادة غير مغطاة.", id: "Panas sudah pas, tapi solder terlalu sedikit: pad belum tertutup." } };
    if (amount === "more") return { k: "excess", ok: false, msg: { en: "Good heat, but too much solder: a ball hides the lead.", ar: "حرارة جيدة لكن اللحام زائد: كرة تخفي الطرف.", id: "Panas sudah pas, tapi solder terlalu banyak: bola menutupi kaki." } };
    return { k: "good", ok: true, msg: { en: "A good joint: smooth, concave, the lead is visible. ✓", ar: "لحام جيد: أملس ومقعّر والطرف ظاهر. ✓", id: "Sambungan baik: halus, cekung, kaki terlihat. ✓" } };
  }
  var st = document.getElementById("solTry");
  st.innerHTML =
    '<div class="sc-line">' +
    '<label class="ans" style="flex:1 1 180px"><span>' + T({ en: "Solder wire", ar: "سلك اللحام", id: "Kawat solder" }) + '</span><select class="s-al"><option value="pb">Sn63Pb37 (183 °C)</option><option value="free">SAC305 lead-free (217–220 °C)</option></select></label>' +
    '<label class="ans" style="flex:1 1 180px"><span>' + T({ en: "Tip temperature", ar: "حرارة الرأس", id: "Suhu ujung" }) + ' <b class="o-t"></b></span><input type="range" class="s-t" min="250" max="450" step="10" value="270"></label>' +
    '<label class="ans" style="flex:1 1 180px"><span>' + T({ en: "Time on the joint", ar: "الوقت على اللحام", id: "Waktu di sambungan" }) + ' <b class="o-s"></b></span><input type="range" class="s-s" min="0.5" max="8" step="0.5" value="1"></label>' +
    '<label class="ans" style="flex:1 1 180px"><span>' + T({ en: "Solder amount", ar: "كمية اللحام", id: "Jumlah solder" }) + '</span><select class="s-am"><option value="less">' + T({ en: "a little", ar: "قليل", id: "sedikit" }) + '</option><option value="ok" selected>' + T({ en: "just enough", ar: "كافٍ", id: "secukupnya" }) + '</option><option value="more">' + T({ en: "a lot", ar: "كثير", id: "banyak" }) + "</option></select></label></div>" +
    '<div class="lab-row"><button type="button" class="btn primary s-go">' + T({ en: "🔥 Solder", ar: "🔥 الحم", id: "🔥 Solder" }) + "</button></div>" +
    '<div class="sim-out"><div class="s-pic">' + tpl("good").replace("<svg", '<svg style="opacity:.25"') + '</div><p class="verdict" aria-live="polite">' + T({ en: "Set the iron, then press Solder.", ar: "اضبط الكاوية ثم اضغط الحم.", id: "Atur solder, lalu tekan Solder." }) + "</p></div>";
  function lbl() { st.querySelector(".o-t").textContent = st.querySelector(".s-t").value + " °C"; st.querySelector(".o-s").textContent = st.querySelector(".s-s").value + " s"; }
  st.querySelectorAll("input").forEach(function (i) { i.addEventListener("input", lbl); }); lbl();
  st.querySelector(".s-go").addEventListener("click", function () {
    var r = result(st.querySelector(".s-al").value, +st.querySelector(".s-t").value, +st.querySelector(".s-s").value, st.querySelector(".s-am").value);
    st.querySelector(".s-pic").innerHTML = tpl(r.k);
    var v = st.querySelector(".verdict"); v.textContent = T(r.msg); v.className = "verdict " + (r.ok ? "ok" : "bad");
  });

  /* ---------- your turn 1: eight steps ---------- */
  var STEPS = [
    { id: "clean", text: { en: "Clean the tip on the sponge or brass wool", ar: "نظّف الرأس على الإسفنجة أو الصوف النحاسي", id: "Bersihkan ujung di spons atau kawat kuningan" } },
    { id: "tin", text: { en: "Tin the tip with a little solder", ar: "لبّس الرأس بقليل من اللحام", id: "Tinning ujung dengan sedikit solder" } },
    { id: "heat", text: { en: "Touch pad and lead together", ar: "المس الوسادة والطرف معاً", id: "Sentuh pad dan kaki sekaligus" } },
    { id: "feed", text: { en: "Feed solder to the joint", ar: "أدخل اللحام إلى المفصل", id: "Masukkan solder ke sambungan" } },
    { id: "wire", text: { en: "Take the solder wire away", ar: "أبعد سلك اللحام", id: "Angkat kawat solder" } },
    { id: "iron", text: { en: "Take the iron away", ar: "أبعد الكاوية", id: "Angkat solder" } },
    { id: "still", text: { en: "Do not move it for 2 s", ar: "لا تحرّكها ثانيتين", id: "Jangan digerakkan 2 detik" } },
    { id: "cut", text: { en: "Cut the lead and inspect", ar: "قص الطرف وافحص", id: "Potong kaki dan periksa" } }
  ];
  Instr.task(document.getElementById("t1"), {
    id: "assembly-2-order",
    title: { en: "Put the eight steps in order", ar: "رتّب الخطوات الثماني", id: "Urutkan delapan langkah" },
    html: { en: "<p>Use ▲ ▼ to move the steps.</p>", ar: "<p>استخدم ▲ ▼ لتحريك الخطوات.</p>", id: "<p>Pakai ▲ ▼ untuk memindahkan langkah.</p>" },
    setup: function (slot) { var d = document.createElement("div"); slot.appendChild(d); return Practice.order(d, { items: STEPS, start: ["feed", "clean", "iron", "heat", "cut", "tin", "still", "wire"] }); },
    checks: [
      { label: { en: "Prepare the tip first", ar: "جهّز الرأس أولاً", id: "Siapkan ujung dulu" }, test: function (c) { var o = c.inst.state().order; return o[0] === "clean" && o[1] === "tin"; } },
      { label: { en: "Heat, then feed solder", ar: "سخّن ثم أدخل اللحام", id: "Panaskan, lalu masukkan solder" }, test: function (c) { var o = c.inst.state().order; return o[2] === "heat" && o[3] === "feed" || { en: "Solder goes on a hot joint, so heating comes first.", ar: "اللحام يوضع على مفصل ساخن، لذا التسخين أولاً.", id: "Solder diberikan ke sambungan yang panas, jadi panaskan dulu." }; } },
      { label: { en: "Wire away before the iron", ar: "السلك قبل الكاوية", id: "Kawat diangkat sebelum solder" }, test: function (c) { var o = c.inst.state().order; return o[4] === "wire" && o[5] === "iron"; } },
      { label: { en: "Cool, then cut", ar: "برّد ثم قص", id: "Dinginkan, lalu potong" }, test: function (c) { var o = c.inst.state().order; return o[6] === "still" && o[7] === "cut"; } }
    ]
  });

  /* ---------- your turn 2: polarity on the board ---------- */
  function board() {
    var ink = "#1B2A41", silk = "#FFFFFF";
    var s = '<svg viewBox="0 0 640 330" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Board with parts, top view" data-label-ar="لوحة عليها قطع، منظر علوي" data-label-id="Papan dengan komponen, tampak atas"><rect width="640" height="330" fill="#fff"/><rect x="12" y="12" width="616" height="306" rx="12" fill="#1F6E43"/>';
    /* silkscreen outlines with marks */
    s += '<g fill="none" stroke="' + silk + '" stroke-width="2">' +
      '<rect x="60" y="50" width="120" height="40"/><rect x="60" y="140" width="120" height="40"/><rect x="60" y="230" width="120" height="40"/>' +
      '<circle cx="300" cy="90" r="34"/><path d="M276 215.6 A28 28 0 1 1 276 244.4 Z"/><rect x="420" y="70" width="170" height="80"/><rect x="420" y="200" width="170" height="70"/></g>' +
      '<g fill="' + silk + '"><rect x="160" y="50" width="8" height="40"/>' +           /* D1 band mark at right */
      '<path d="M300 56 A34 34 0 0 1 300 124 Z" opacity="0.85"/>' +                       /* C2: shaded half = negative? we use + sign */
      '<rect x="420" y="100" width="10" height="20" fill="#1F6E43" stroke="' + silk + '" stroke-width="2"/></g>' +   /* U1 notch at left */
      '<g font-size="15" font-weight="700" fill="' + silk + '"><text x="120" y="42" text-anchor="middle">D1</text><text x="120" y="132" text-anchor="middle">R1</text><text x="120" y="222" text-anchor="middle">C1</text>' +
      '<text x="300" y="44" text-anchor="middle">C2</text><text x="248" y="90">+</text><text x="300" y="196" text-anchor="middle">D2</text><text x="505" y="62" text-anchor="middle">U1</text><text x="505" y="192" text-anchor="middle">J1</text></g>';
    /* parts */
    s += '<rect x="70" y="58" width="100" height="24" rx="10" fill="#2B2B2B"/><rect x="74" y="58" width="9" height="24" fill="#D9D9D9"/>' +       /* D1 band LEFT: wrong */
      '<rect x="70" y="148" width="100" height="24" rx="10" fill="#D8C39A"/><g fill="#7A4BC2"><rect x="90" y="148" width="6" height="24"/></g><rect x="104" y="148" width="6" height="24" fill="#C62F2F"/><rect x="118" y="148" width="6" height="24" fill="#2B2B2B"/><rect x="150" y="148" width="6" height="24" fill="#C8A23A"/>' +
      '<rect x="78" y="238" width="84" height="24" rx="6" fill="#E3B55C"/><text x="120" y="255" font-size="11" font-weight="700" fill="' + ink + '" text-anchor="middle">104</text>' +
      '<circle cx="300" cy="90" r="30" fill="#2D4F9A"/><path d="M276 72 A30 30 0 0 1 276 108" stroke="#E9EEF7" stroke-width="12" fill="none"/><text x="282" y="95" font-size="16" font-weight="800" fill="#1B2A41">−</text>' +   /* C2 stripe on the + side: wrong */
      '<path d="M280 216.7 A24 24 0 1 1 280 243.3 Z" fill="#E2412E"/><circle cx="300" cy="230" r="14" fill="#F07A6A"/>' + /* D2 flat on the same side as the mark: ok */
      '<rect x="430" y="80" width="150" height="60" rx="4" fill="#1B2A41"/><path d="M580 100 A10 10 0 0 0 580 120 Z" fill="#5B6573"/><circle cx="566" cy="130" r="3.5" fill="#5B6573"/>' + /* U1 notch RIGHT: wrong */
      '<rect x="432" y="210" width="146" height="50" rx="4" fill="#ECECEC" stroke="#9AA7B8" stroke-width="2"/><g fill="#C8A23A"><circle cx="470" cy="235" r="6"/><circle cx="505" cy="235" r="6"/><circle cx="540" cy="235" r="6"/></g>';
    return s + "</svg>";
  }
  var BAD = ["d1", "c2", "u1"];
  var REG = [{ id: "d1", rect: [56, 46, 128, 48] }, { id: "r1", rect: [56, 136, 128, 48] }, { id: "c1", rect: [56, 226, 128, 48] }, { id: "c2", x: 300, y: 90, r: 40 }, { id: "d2", x: 300, y: 230, r: 34 }, { id: "u1", rect: [414, 64, 182, 92] }, { id: "j1", rect: [414, 194, 182, 82] }];
  Instr.task(document.getElementById("t2"), {
    id: "assembly-2-polarity",
    title: { en: "Find the parts fitted the wrong way round", ar: "اعثر على القطع المركّبة بالاتجاه الخطأ", id: "Temukan komponen yang terpasang terbalik" },
    html: { en: "<p>The white marks are printed on the board. Compare each part with its mark. Click the wrong ones.</p>", ar: "<p>العلامات البيضاء مطبوعة على اللوحة. قارن كل قطعة بعلامتها. انقر على الخاطئة.</p>", id: "<p>Tanda putih tercetak di papan. Bandingkan tiap komponen dengan tandanya. Klik yang salah.</p>" },
    example: { en: "Marked: 3", ar: "المعلَّم: 3", id: "Ditandai: 3" },
    setup: function (slot) { var d = document.createElement("div"); slot.appendChild(d); return Practice.spot(d, { svg: board(), regions: REG }); },
    checks: [
      { label: "D1", test: function (c) { return c.inst.state().marked.indexOf("d1") >= 0; } },
      { label: "C2", test: function (c) { return c.inst.state().marked.indexOf("c2") >= 0; } },
      { label: "U1", test: function (c) { return c.inst.state().marked.indexOf("u1") >= 0; } },
      { label: { en: "Nothing good marked", ar: "لا شيء سليم معلَّم", id: "Tidak ada yang benar ditandai" }, test: function (c) { var x = c.inst.state().marked.filter(function (m) { return BAD.indexOf(m) < 0; }); return !x.length || { en: "R1, C1 (104) and J1 have no polarity, and D2 matches its mark.", ar: "R1 و C1 ‏(104) و J1 بلا قطبية، و D2 يطابق علامته.", id: "R1, C1 (104) dan J1 tidak punya polaritas, dan D2 sesuai tandanya." }; } }
    ],
    hints: [{ en: "D1: where is the band on the part, and where on the board?", ar: "D1: أين الشريط على القطعة، وأين على اللوحة؟", id: "D1: di mana gelang di komponen, dan di mana di papan?" }, { en: "C2: the stripe with − must be on the side without +.", ar: "C2: الشريط مع − يجب أن يكون في الجهة التي ليس فيها +.", id: "C2: garis dengan − harus di sisi yang tidak ada +." }, { en: "U1: the notch must be at the notch in the outline.", ar: "U1: الشق يجب أن يكون عند شق الحدود.", id: "U1: takik harus di posisi takik outline." }]
  });

  /* ---------- your turn 3: settings ---------- */
  Instr.task(document.getElementById("t3"), {
    id: "assembly-2-settings",
    title: { en: "Good settings and habits", ar: "إعدادات وعادات جيدة", id: "Pengaturan dan kebiasaan yang baik" },
    inputs: [
      { id: "a", label: { en: "Tip temperature for Sn63Pb37", ar: "حرارة الرأس لـ Sn63Pb37", id: "Suhu ujung untuk Sn63Pb37" }, options: [["200", "200 °C"], ["330", "330 °C"], ["450", "450 °C"]] },
      { id: "b", label: { en: "Time on one joint", ar: "الوقت على لحام واحد", id: "Waktu di satu sambungan" }, options: [["0.5", "0.5 s"], ["3", "2–4 s"], ["10", "10 s"]] },
      { id: "c", label: { en: "Where do you feed the solder wire?", ar: "أين تُدخل سلك اللحام؟", id: "Di mana kawat solder diberikan?" }, options: [["tip", { en: "Onto the iron tip", ar: "على رأس الكاوية", id: "Ke ujung solder" }], ["joint", { en: "Onto the hot pad and lead", ar: "على الوسادة والطرف الساخنين", id: "Ke pad dan kaki yang panas" }]] },
      { id: "d", label: { en: "Which part do you fit first?", ar: "أي قطعة تركّب أولاً؟", id: "Komponen mana yang dipasang pertama?" }, options: [["cap", { en: "Electrolytic capacitor", ar: "المكثف الإلكتروليتي", id: "Kapasitor elektrolit" }], ["res", { en: "Resistor", ar: "المقاومة", id: "Resistor" }], ["con", { en: "Connector", ar: "الموصل", id: "Konektor" }]] }
    ],
    checks: [
      { label: { en: "Temperature", ar: "الحرارة", id: "Suhu" }, test: function (c) { return c.val("a") === "330"; } },
      { label: { en: "Time", ar: "الوقت", id: "Waktu" }, test: function (c) { return c.val("b") === "3"; } },
      { label: { en: "Feed point", ar: "مكان الإدخال", id: "Tempat memberi solder" }, test: function (c) { return c.val("c") === "joint" || (c.val("c") ? { en: "On the tip the flux burns before it reaches the joint.", ar: "على الرأس يحترق الفلكس قبل أن يصل إلى المفصل.", id: "Di ujung solder flux terbakar sebelum sampai ke sambungan." } : false); } },
      { label: { en: "First part", ar: "القطعة الأولى", id: "Komponen pertama" }, test: function (c) { return c.val("d") === "res"; } }
    ]
  });

  /* ---------- level up ---------- */
  Instr.task(document.getElementById("l1"), {
    id: "assembly-2-l1",
    title: { en: "Where is the cathode of an LED?", ar: "أين مهبط الـ LED؟", id: "Di mana katoda LED?" },
    inputs: [
      { id: "a", label: { en: "The cathode leg is the …", ar: "رجل المهبط هي …", id: "Kaki katoda adalah …" }, options: [["long", { en: "long leg", ar: "الرجل الطويلة", id: "kaki panjang" }], ["short", { en: "short leg", ar: "الرجل القصيرة", id: "kaki pendek" }]] },
      { id: "b", label: { en: "On the LED body, the cathode is at the …", ar: "على جسم الـ LED، المهبط عند …", id: "Di badan LED, katoda ada di …" }, options: [["flat", { en: "flat edge", ar: "الحافة المسطحة", id: "sisi datar" }], ["round", { en: "round edge", ar: "الحافة المستديرة", id: "sisi bulat" }]] }
    ],
    checks: [{ label: { en: "Leg", ar: "الرجل", id: "Kaki" }, test: function (c) { return c.val("a") === "short"; } }, { label: { en: "Body", ar: "الجسم", id: "Badan" }, test: function (c) { return c.val("b") === "flat"; } }]
  });
  Instr.task(document.getElementById("l2"), {
    id: "assembly-2-l2",
    title: { en: "Leaded or lead-free?", ar: "برصاص أم بدون؟", id: "Bertimbal atau lead-free?" },
    inputs: [
      { id: "a", label: { en: "Which solder melts at 183 °C?", ar: "أي لحام يذوب عند 183 °C؟", id: "Solder mana yang meleleh pada 183 °C?" }, options: [["pb", "Sn63Pb37"], ["free", "SAC305"]] },
      { id: "b", label: { en: "Lead-free needs a tip that is …", ar: "اللحام بدون رصاص يحتاج رأساً …", id: "Lead-free butuh ujung yang …" }, options: [["hot", { en: "hotter", ar: "أسخن", id: "lebih panas" }], ["cool", { en: "cooler", ar: "أبرد", id: "lebih dingin" }]] },
      { id: "c", label: { en: "May you repair a lead-free board with leaded solder?", ar: "هل يمكنك إصلاح لوحة بدون رصاص بلحام فيه رصاص؟", id: "Bolehkah memperbaiki papan lead-free dengan solder bertimbal?" }, options: [["no", { en: "No, not unless the customer allows it", ar: "لا، إلا إذا سمح العميل", id: "Tidak, kecuali pelanggan mengizinkan" }], ["yes", { en: "Yes, always", ar: "نعم، دائماً", id: "Ya, selalu" }]] }
    ],
    checks: [{ label: "183 °C", test: function (c) { return c.val("a") === "pb"; } }, { label: { en: "Tip", ar: "الرأس", id: "Ujung" }, test: function (c) { return c.val("b") === "hot"; } }, { label: { en: "Mixing", ar: "الخلط", id: "Mencampur" }, test: function (c) { return c.val("c") === "no"; } }]
  });
  Instr.task(document.getElementById("l3"), {
    id: "assembly-2-l3",
    title: { en: "The GND pad will not melt", ar: "وسادة GND لا يذوب عليها اللحام", id: "Pad GND tidak mau meleleh" },
    html: { en: "<p>A pin on a big GND copper area. At 350 °C the solder does not flow after 4 s. The other pins were fine.</p>", ar: "<p>طرف على مساحة نحاس GND كبيرة. عند 350 °C لا يسيل اللحام بعد 4 s. الأطراف الأخرى كانت جيدة.</p>", id: "<p>Satu kaki di area tembaga GND yang besar. Pada 350 °C solder tidak mengalir setelah 4 s. Kaki lain baik-baik saja.</p>" },
    inputs: [
      { id: "a", label: { en: "Best first fix", ar: "أفضل إصلاح أول", id: "Perbaikan pertama terbaik" }, options: [["tip", { en: "A bigger (wider) tip, then a little more heat", ar: "رأس أكبر (أعرض) ثم حرارة أكثر قليلاً", id: "Ujung lebih besar (lebar), lalu panas sedikit lebih tinggi" }], ["long", { en: "Hold the iron there for 15 s", ar: "أبقِ الكاوية 15 s", id: "Tahan solder di sana 15 s" }], ["push", { en: "Press harder", ar: "اضغط بقوة أكبر", id: "Tekan lebih keras" }]] },
      { id: "b", label: { en: "What else helps?", ar: "ما الذي يساعد أيضاً؟", id: "Apa lagi yang membantu?" }, options: [["pre", { en: "Preheat the board from below", ar: "سخّن اللوحة مسبقاً من الأسفل", id: "Panaskan papan dari bawah (preheat)" }], ["blow", { en: "Blow on the joint", ar: "انفخ على اللحام", id: "Tiup sambungannya" }]] },
      { id: "c", label: { en: "What does this pad have a lot of?", ar: "ماذا تملك هذه الوسادة بكثرة؟", id: "Pad ini punya banyak apa?" }, options: [["mass", { en: "Thermal mass", ar: "كتلة حرارية", id: "Massa termal" }], ["flux", { en: "Flux", ar: "فلكس", id: "Flux" }]] }
    ],
    checks: [
      { label: { en: "Fix", ar: "الإصلاح", id: "Perbaikan" }, test: function (c) { return c.val("a") === "tip" || (c.val("a") === "long" ? { en: "15 s will lift pads and damage parts nearby.", ar: "‏15 s سترفع الوسادات وتتلف القطع القريبة.", id: "15 s akan mengangkat pad dan merusak komponen di dekatnya." } : false); } },
      { label: { en: "Helps", ar: "يساعد", id: "Membantu" }, test: function (c) { return c.val("b") === "pre"; } },
      { label: { en: "Why", ar: "لماذا", id: "Kenapa" }, test: function (c) { return c.val("c") === "mass"; } }
    ]
  });
})();

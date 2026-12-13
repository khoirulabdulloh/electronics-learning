/* Instruments, module 1 "Lab safety and the power supply": the try-it supply and the checked tasks. */
(function () {
  "use strict";
  var near = Instr.near;
  var LOADS = {
    none: { id: "none", kind: "none", label: { en: "Nothing", ar: "لا شيء", id: "Tidak ada" } },
    led: { id: "led", kind: "led", r: 330, vf: 2, imax: 0.03, label: { en: "LED + 330 Ω", ar: "LED + 330 Ω", id: "LED + 330 Ω" } },
    ledonly: { id: "ledonly", kind: "led", r: 0, vf: 2, imax: 0.03, label: { en: "LED alone", ar: "LED وحده", id: "LED saja" } },
    short: { id: "short", kind: "short", label: { en: "Short circuit", ar: "دائرة قصر", id: "Korsleting" } },
    r100: { id: "r100", kind: "r", r: 100, pmax: 0.25, label: { en: "100 Ω, 0.25 W", ar: "100 Ω، 0.25 W", id: "100 Ω, 0,25 W" } }
  };
  function psuIn(slot, ids, o) {
    var d = document.createElement("div"); slot.appendChild(d);
    return Instr.psu(d, { loads: ids.map(function (k) { return LOADS[k]; }), vset: (o || {}).vset !== undefined ? o.vset : 12, ilim: (o || {}).ilim !== undefined ? o.ilim : 1 });
  }
  function lastOn(st, load) { var e = st.events.filter(function (x) { return x.load === load; }); return e[e.length - 1] || null; }

  psuIn(document.getElementById("psuTry"), ["none", "led", "ledonly", "short"], { vset: 5, ilim: 1 });

  Instr.task(document.getElementById("t1"), {
    id: "instr-1-led",
    title: { en: "Power an LED the safe way", ar: "شغّل LED بالطريقة الآمنة", id: "Nyalakan LED dengan cara aman" },
    html: {
      en: "<p>The supply is at 12 V and 1 A: too much. Follow the 5 steps. Set <b>5.0 V</b> and a good current limit (the LED needs about 9 mA), choose <b>LED + 330 Ω</b>, then press OUTPUT. Type the current the display shows.</p>",
      ar: "<p>المزوّد على 12 V و 1 A: هذا كثير. اتبع الخطوات الخمس. اضبط <b>5.0 V</b> وحد تيار مناسباً (الـ LED يحتاج حوالي 9 mA)، اختر <b>LED + 330 Ω</b>، ثم اضغط OUTPUT. اكتب التيار الذي تعرضه الشاشة.</p>",
      id: "<p>Power supply di 12 V dan 1 A: terlalu besar. Ikuti 5 langkah. Atur <b>5,0 V</b> dan batas arus yang baik (LED butuh sekitar 9 mA), pilih <b>LED + 330 Ω</b>, lalu tekan OUTPUT. Ketik arus yang tampil di layar.</p>"
    },
    example: "Current: 9 mA   (display: 0.009 A, lamp CV)",
    exampleNote: { en: "You may write 0.009 A or 9 mA. Both are the same.", ar: "يمكنك كتابة 0.009 A أو 9 mA. كلاهما نفس الشيء.", id: "Kamu boleh menulis 0,009 A atau 9 mA. Keduanya sama." },
    setup: function (slot) { return psuIn(slot, ["none", "led"]); },
    inputs: [{ id: "i", label: { en: "Current on the display", ar: "التيار على الشاشة", id: "Arus di layar" }, placeholder: "9 mA" }],
    checks: [
      { label: { en: "When you switched ON with the LED, the voltage was 5.0 V", ar: "عندما شغّلت مع الـ LED كان الجهد 5.0 V", id: "Saat kamu menyalakan dengan LED, tegangannya 5,0 V" },
        test: function (c) { var e = lastOn(c.inst.state(), "led"); if (!e) return { en: "Choose LED + 330 Ω and press OUTPUT.", ar: "اختر LED + 330 Ω واضغط OUTPUT.", id: "Pilih LED + 330 Ω dan tekan OUTPUT." }; if (e.hot) return { en: "You changed the connection while the output was ON. Switch OFF first, then connect.", ar: "غيّرت التوصيل والمخرج ON. أطفئ أولاً ثم وصّل.", id: "Kamu mengubah sambungan saat output ON. Matikan dulu, baru sambung." }; return Math.abs(e.vset - 5) < 0.05 || { en: "It was " + e.vset.toFixed(1) + " V. Switch OFF, set 5.0 V, switch ON again.", ar: "كان " + e.vset.toFixed(1) + " V. أطفئ، اضبط 5.0 V، شغّل من جديد.", id: "Tadi " + e.vset.toFixed(1) + " V. Matikan, atur 5,0 V, nyalakan lagi." }; } },
      { label: { en: "…and the current limit was between 0.015 A and 0.05 A", ar: "…وكان حد التيار بين 0.015 A و 0.05 A", id: "…dan batas arusnya antara 0,015 A dan 0,05 A" },
        test: function (c) { var e = lastOn(c.inst.state(), "led"); if (!e) return false; return (e.ilim >= 0.015 && e.ilim <= 0.05) || { en: "It was " + e.ilim.toFixed(2) + " A. The LED needs about 0.009 A, so 1.5–2 times is about 0.02 A.", ar: "كان " + e.ilim.toFixed(2) + " A. الـ LED يحتاج حوالي 0.009 A، إذن 1.5–2 مرة تساوي حوالي 0.02 A.", id: "Tadi " + e.ilim.toFixed(2) + " A. LED butuh sekitar 0,009 A, jadi 1,5–2 kali kira-kira 0,02 A." }; } },
      { label: { en: "The output is ON now and the LED lights (CV lamp)", ar: "المخرج ON الآن والـ LED يضيء (مصباح CV)", id: "Output ON sekarang dan LED menyala (lampu CV)" },
        test: function (c) { var s = c.inst.state(); return (s.out && s.load === "led" && s.mode === "CV") || { en: "Press OUTPUT so it shows ON, with LED + 330 Ω chosen.", ar: "اضغط OUTPUT ليظهر ON، مع اختيار LED + 330 Ω.", id: "Tekan OUTPUT sampai ON, dengan LED + 330 Ω dipilih." }; } },
      { label: { en: "You typed the current with a unit (about 9 mA)", ar: "كتبت التيار مع الوحدة (حوالي 9 mA)", id: "Kamu mengetik arus dengan satuan (sekitar 9 mA)" },
        test: function (c) { var q = c.q("i"); if (!q || q.unit !== "A") return { en: "Write a number and the unit A, like 9 mA or 0.009 A.", ar: "اكتب رقماً والوحدة A، مثل 9 mA أو 0.009 A.", id: "Tulis angka dan satuan A, seperti 9 mA atau 0,009 A." }; return near(q.v, 0.00909, 0.06) || { en: "Read the A display again while the output is ON.", ar: "اقرأ شاشة A مرة أخرى والمخرج ON.", id: "Baca lagi layar A saat output ON." }; } }
    ],
    hints: [
      { en: "Press OUTPUT until it says OFF. Then use −1 and −0.1 to set 5.0 V.", ar: "اضغط OUTPUT حتى يظهر OFF. ثم استخدم −1 و −0.1 لضبط 5.0 V.", id: "Tekan OUTPUT sampai OFF. Lalu pakai −1 dan −0.1 untuk mengatur 5,0 V." },
      { en: "Current limit: press −0.1 until 0.00 A… no! Press −0.1 nine times (0.10 A), then −0.01 eight times (0.02 A).", ar: "حد التيار: اضغط −0.1 تسع مرات (0.10 A)، ثم −0.01 ثماني مرات (0.02 A).", id: "Batas arus: tekan −0.1 sembilan kali (0,10 A), lalu −0.01 delapan kali (0,02 A)." },
      { en: "Expected current: (5 V − 2 V) / 330 Ω ≈ 0.009 A.", ar: "التيار المتوقع: (5 V − 2 V) / 330 Ω ≈ 0.009 A.", id: "Arus perkiraan: (5 V − 2 V) / 330 Ω ≈ 0,009 A." }
    ]
  });

  Instr.task(document.getElementById("t2"), {
    id: "instr-1-cc",
    title: { en: "Save an LED that has no resistor", ar: "أنقذ LED بدون مقاومة", id: "Selamatkan LED tanpa resistor" },
    html: {
      en: "<p>Someone forgot the resistor. An LED alone on 5 V would burn. Use the current limit as the protection: set 5.0 V and a limit of <b>0.02 A or less</b>, choose <b>LED alone</b>, switch ON. Then answer the two questions.</p>",
      ar: "<p>شخص ما نسي المقاومة. الـ LED وحده على 5 V سيحترق. استخدم حد التيار للحماية: اضبط 5.0 V وحداً <b>0.02 A أو أقل</b>، اختر <b>LED وحده</b>، ثم شغّل. بعدها أجب عن السؤالين.</p>",
      id: "<p>Ada yang lupa memasang resistor. LED saja di 5 V akan terbakar. Pakai batas arus sebagai pelindung: atur 5,0 V dan batas <b>0,02 A atau kurang</b>, pilih <b>LED saja</b>, nyalakan. Lalu jawab dua pertanyaan.</p>"
    },
    example: "V display: 2.15 V   A display: 0.020 A   lamp: CC",
    setup: function (slot) { return psuIn(slot, ["none", "ledonly"]); },
    inputs: [
      { id: "lamp", label: { en: "Which lamp is on?", ar: "أي مصباح مضيء؟", id: "Lampu mana yang menyala?" }, options: [["CV", "CV"], ["CC", "CC"]] },
      { id: "why", label: { en: "Why does the V display show only about 2 V?", ar: "لماذا تعرض شاشة V حوالي 2 V فقط؟", id: "Kenapa layar V hanya sekitar 2 V?" }, options: [
        ["a", { en: "The supply lowers the voltage to keep the current at the limit", ar: "المزوّد يخفض الجهد ليبقى التيار عند الحد", id: "Power supply menurunkan tegangan supaya arus tetap di batas" }],
        ["b", { en: "The supply is broken", ar: "المزوّد معطّل", id: "Power supply rusak" }],
        ["c", { en: "The voltage knob is at 2 V", ar: "مقبض الجهد على 2 V", id: "Knob tegangan di 2 V" }]] }
    ],
    checks: [
      { label: { en: "Switched ON with LED alone and a limit from 0.005 A to 0.02 A", ar: "شغّلت مع LED وحده وحد من 0.005 A إلى 0.02 A", id: "Dinyalakan dengan LED saja dan batas 0,005 A sampai 0,02 A" },
        test: function (c) { var e = lastOn(c.inst.state(), "ledonly"); if (!e) return { en: "Choose LED alone and press OUTPUT.", ar: "اختر LED وحده واضغط OUTPUT.", id: "Pilih LED saja dan tekan OUTPUT." }; if (e.hot) return { en: "Switch OFF before you change the connection.", ar: "أطفئ قبل أن تغيّر التوصيل.", id: "Matikan dulu sebelum mengubah sambungan." }; return (e.ilim >= 0.005 && e.ilim <= 0.02 + 1e-9) || { en: "The limit was " + e.ilim.toFixed(2) + " A.", ar: "كان الحد " + e.ilim.toFixed(2) + " A.", id: "Batasnya " + e.ilim.toFixed(2) + " A." }; } },
      { label: { en: "The LED is alive and lights now", ar: "الـ LED سليم ويضيء الآن", id: "LED masih hidup dan menyala sekarang" },
        test: function (c) { var s = c.inst.state(); if (s.broken.length) return { en: "The LED burned. Press ⟲ New LED and try again with a small limit.", ar: "احترق الـ LED. اضغط ⟲ LED جديد وحاول مرة أخرى بحد صغير.", id: "LED terbakar. Tekan ⟲ LED baru dan coba lagi dengan batas kecil." }; return (s.out && s.load === "ledonly" && s.i > 0.004) || false; } },
      { label: { en: "Lamp: CC", ar: "المصباح: CC", id: "Lampu: CC" }, test: function (c) { return c.val("lamp") === "CC"; } },
      { label: { en: "The reason is right", ar: "السبب صحيح", id: "Alasannya benar" }, test: function (c) { return c.val("why") === "a"; } }
    ],
    hints: [
      { en: "OUTPUT OFF first. Set the limit to 0.02 A, then switch ON.", ar: "OUTPUT OFF أولاً. اضبط الحد على 0.02 A ثم شغّل.", id: "OUTPUT OFF dulu. Atur batas 0,02 A, lalu nyalakan." },
      { en: "In CC the supply gives the limit current and only the voltage that this current needs.", ar: "في CC يعطي المزوّد تيار الحد والجهد الذي يحتاجه هذا التيار فقط.", id: "Di CC power supply memberi arus sebesar batas dan hanya tegangan yang dibutuhkan arus itu." }
    ]
  });

  function quiz(el, id, title, qs) {
    Instr.task(el, {
      id: id, title: title,
      html: { en: "<p>Choose one answer for each question.</p>", ar: "<p>اختر إجابة واحدة لكل سؤال.</p>", id: "<p>Pilih satu jawaban untuk setiap pertanyaan.</p>" },
      inputs: qs.map(function (q, i) { return { id: "q" + i, label: q.q, options: q.o }; }),
      checks: qs.map(function (q, i) { return { label: q.ok, test: function (c) { return c.val("q" + i) === q.a || (c.val("q" + i) ? q.tip || false : false); } }; }),
      hints: qs.map(function (q) { return q.tip; }).filter(Boolean)
    });
  }
  quiz(document.getElementById("t3"), "instr-1-safety", { en: "Safety quiz", ar: "اختبار السلامة", id: "Kuis keselamatan" }, [
    { q: { en: "1. Before you pick up a chip:", ar: "1. قبل أن تمسك شريحة:", id: "1. Sebelum mengambil chip:" }, a: "b",
      o: [["a", { en: "wash your hands", ar: "اغسل يديك", id: "cuci tangan" }], ["b", { en: "put on the ESD wrist strap", ar: "البس سوار ESD", id: "pakai gelang ESD" }], ["c", { en: "switch off the room light", ar: "أطفئ ضوء الغرفة", id: "matikan lampu ruangan" }]],
      ok: { en: "Question 1 (ESD)", ar: "السؤال 1 (ESD)", id: "Pertanyaan 1 (ESD)" }, tip: { en: "A spark from your body can kill a chip.", ar: "شرارة من جسمك قد تقتل الشريحة.", id: "Percikan dari tubuhmu bisa merusak chip." } },
    { q: { en: "2. A 2200 µF capacitor was at 12 V. Before you touch it:", ar: "2. مكثف 2200 µF كان على 12 V. قبل أن تلمسه:", id: "2. Kapasitor 2200 µF tadi bertegangan 12 V. Sebelum menyentuhnya:" }, a: "a",
      o: [["a", { en: "discharge it through a 1 kΩ resistor, then measure 0 V", ar: "فرّغه عبر مقاومة 1 kΩ، ثم قِس 0 V", id: "kosongkan lewat resistor 1 kΩ, lalu ukur 0 V" }], ["b", { en: "short it with a screwdriver", ar: "اقصره بمفك", id: "hubung singkat dengan obeng" }], ["c", { en: "wait one second", ar: "انتظر ثانية واحدة", id: "tunggu satu detik" }]],
      ok: { en: "Question 2 (capacitor)", ar: "السؤال 2 (المكثف)", id: "Pertanyaan 2 (kapasitor)" }, tip: { en: "A screwdriver makes a big spark. Use a resistor and then check with the meter.", ar: "المفك يصنع شرارة كبيرة. استخدم مقاومة ثم افحص بالجهاز.", id: "Obeng membuat percikan besar. Pakai resistor lalu cek dengan meter." } },
    { q: { en: "3. The highest voltage we use in this course:", ar: "3. أعلى جهد نستخدمه في هذه الدورة:", id: "3. Tegangan paling tinggi di kursus ini:" }, a: "b",
      o: [["a", "230 V"], ["b", "15 V"], ["c", "50 V"]],
      ok: { en: "Question 3 (voltage)", ar: "السؤال 3 (الجهد)", id: "Pertanyaan 3 (tegangan)" } },
    { q: { en: "4. You press OUTPUT and the CC lamp lights at once:", ar: "4. ضغطت OUTPUT وأضاء مصباح CC فوراً:", id: "4. Kamu menekan OUTPUT dan lampu CC langsung menyala:" }, a: "c",
      o: [["a", { en: "turn the current limit up", ar: "ارفع حد التيار", id: "naikkan batas arus" }], ["b", { en: "turn the voltage up", ar: "ارفع الجهد", id: "naikkan tegangan" }], ["c", { en: "switch off and look for the mistake", ar: "أطفئ وابحث عن الخطأ", id: "matikan dan cari kesalahannya" }]],
      ok: { en: "Question 4 (CC lamp)", ar: "السؤال 4 (مصباح CC)", id: "Pertanyaan 4 (lampu CC)" }, tip: { en: "CC at once usually means a short or a part the wrong way round.", ar: "CC فوراً يعني غالباً قصراً أو قطعة مقلوبة.", id: "CC langsung biasanya berarti korsleting atau komponen terbalik." } }
  ]);

  /* level up */
  var STEP5 = [["off", { en: "Output OFF", ar: "المخرج OFF", id: "Output OFF" }], ["volts", { en: "Set the voltage", ar: "اضبط الجهد", id: "Atur tegangan" }], ["limit", { en: "Set the current limit", ar: "اضبط حد التيار", id: "Atur batas arus" }], ["connect", { en: "Connect red to +, black to −", ar: "وصّل الأحمر بـ + والأسود بـ −", id: "Sambung merah ke +, hitam ke −" }], ["on", { en: "Output ON, look at CV/CC", ar: "المخرج ON، انظر إلى CV/CC", id: "Output ON, lihat CV/CC" }]];
  var shuffled = [STEP5[3], STEP5[1], STEP5[4], STEP5[0], STEP5[2]];
  Instr.task(document.getElementById("l1"), {
    id: "instr-1-l1",
    title: { en: "The 5 steps in order", ar: "الخطوات الخمس بالترتيب", id: "5 langkah berurutan" },
    html: { en: "<p>Choose the right action for each step.</p>", ar: "<p>اختر الإجراء الصحيح لكل خطوة.</p>", id: "<p>Pilih tindakan yang benar untuk setiap langkah.</p>" },
    inputs: [1, 2, 3, 4, 5].map(function (n) { return { id: "s" + n, label: { en: "Step " + n, ar: "الخطوة " + n, id: "Langkah " + n }, options: shuffled }; }),
    checks: [1, 2, 3, 4, 5].map(function (n) { return { label: { en: "Step " + n, ar: "الخطوة " + n, id: "Langkah " + n }, test: function (c) { return c.val("s" + n) === STEP5[n - 1][0]; } }; }),
    hints: [{ en: "Say it: off, volts, limit, connect, on.", ar: "قلها: إيقاف، جهد، حد، توصيل، تشغيل.", id: "Ucapkan: mati, volt, batas, sambung, nyala." }]
  });

  Instr.task(document.getElementById("l2"), {
    id: "instr-1-l2",
    title: { en: "Find the current, then the limit", ar: "احسب التيار ثم الحد", id: "Hitung arus, lalu batasnya" },
    html: {
      en: "<p>Ohm's law: <code>I = V / R</code>. Circuit A: 12 V on a 1 kΩ resistor. Circuit B: 9 V on a 470 Ω resistor. For each one, write the current and a good limit (1.5 to 2 times the current).</p>",
      ar: "<p>قانون أوم: <code>I = V / R</code>. الدائرة A: ‏12 V على مقاومة 1 kΩ. الدائرة B: ‏9 V على مقاومة 470 Ω. لكل واحدة اكتب التيار وحداً مناسباً (1.5 إلى 2 مرة من التيار).</p>",
      id: "<p>Hukum Ohm: <code>I = V / R</code>. Rangkaian A: 12 V pada resistor 1 kΩ. Rangkaian B: 9 V pada resistor 470 Ω. Untuk masing-masing, tulis arusnya dan batas yang baik (1,5 sampai 2 kali arus).</p>"
    },
    example: "A: I = 12 mA, limit = 20 mA",
    inputs: [
      { id: "ia", label: { en: "A: current", ar: "A: التيار", id: "A: arus" }, placeholder: "12 mA" }, { id: "la", label: { en: "A: limit", ar: "A: الحد", id: "A: batas" }, placeholder: "0.02 A" },
      { id: "ib", label: { en: "B: current", ar: "B: التيار", id: "B: arus" } }, { id: "lb", label: { en: "B: limit", ar: "B: الحد", id: "B: batas" } }
    ],
    checks: [
      { label: { en: "A: current = 12 mA", ar: "A: التيار = 12 mA", id: "A: arus = 12 mA" }, test: function (c) { var q = c.q("ia"); return !!q && q.unit === "A" && near(q.v, 0.012, 0.02); } },
      { label: { en: "A: limit 1.5–2 times the current", ar: "A: الحد 1.5–2 مرة من التيار", id: "A: batas 1,5–2 kali arus" }, test: function (c) { var q = c.q("la"); return !!q && q.unit === "A" && q.v >= 0.017 && q.v <= 0.025; } },
      { label: { en: "B: current ≈ 19 mA", ar: "B: التيار ≈ 19 mA", id: "B: arus ≈ 19 mA" }, test: function (c) { var q = c.q("ib"); return !!q && q.unit === "A" && near(q.v, 9 / 470, 0.03); } },
      { label: { en: "B: limit 1.5–2 times the current", ar: "B: الحد 1.5–2 مرة من التيار", id: "B: batas 1,5–2 kali arus" }, test: function (c) { var q = c.q("lb"); return !!q && q.unit === "A" && q.v >= 0.027 && q.v <= 0.04; } }
    ],
    hints: [{ en: "12 V / 1000 Ω = 0.012 A = 12 mA. Write the unit A (or mA).", ar: "12 V / 1000 Ω = 0.012 A = 12 mA. اكتب الوحدة A (أو mA).", id: "12 V / 1000 Ω = 0,012 A = 12 mA. Tulis satuannya A (atau mA)." }]
  });

  Instr.task(document.getElementById("l3"), {
    id: "instr-1-l3",
    title: { en: "Will the resistor survive?", ar: "هل ستنجو المقاومة؟", id: "Apakah resistornya selamat?" },
    html: {
      en: "<p>A 100 Ω resistor sits on 12 V. Work out the power. Then choose the smallest standard rating that is at least 2 times that power. You can try it on the supply below: with a 0.25 W resistor it gets too hot.</p>",
      ar: "<p>مقاومة 100 Ω موصولة على 12 V. احسب القدرة. ثم اختر أصغر تصنيف قياسي يساوي ضعفي هذه القدرة على الأقل. يمكنك تجربتها على المزوّد في الأسفل: مع مقاومة 0.25 W تصبح ساخنة جداً.</p>",
      id: "<p>Resistor 100 Ω dipasang di 12 V. Hitung dayanya. Lalu pilih rating standar terkecil yang minimal 2 kali daya itu. Kamu bisa mencobanya di power supply di bawah: dengan resistor 0,25 W ia jadi terlalu panas.</p>"
    },
    example: "P = 1.44 W   rating: 3 W",
    setup: function (slot) { return psuIn(slot, ["none", "r100"], { vset: 12, ilim: 0.2 }); },
    inputs: [
      { id: "p", label: { en: "Power P", ar: "القدرة P", id: "Daya P" }, placeholder: "W" },
      { id: "r", label: { en: "Resistor rating", ar: "تصنيف المقاومة", id: "Rating resistor" }, options: [["0.25", "0.25 W"], ["0.5", "0.5 W"], ["1", "1 W"], ["2", "2 W"], ["3", "3 W"], ["5", "5 W"]] }
    ],
    checks: [
      { label: { en: "P = 1.44 W", ar: "P = 1.44 W", id: "P = 1,44 W" }, test: function (c) { var q = c.q("p"); return (!!q && q.unit === "W" && near(q.v, 1.44, 0.02)) || { en: "P = V² / R = 12 × 12 / 100. Write the unit W.", ar: "P = V² / R = 12 × 12 / 100. اكتب الوحدة W.", id: "P = V² / R = 12 × 12 / 100. Tulis satuan W." }; } },
      { label: { en: "The rating is the smallest one that is at least 2 × P", ar: "التصنيف هو الأصغر الذي يساوي 2 × P على الأقل", id: "Rating terkecil yang minimal 2 × P" }, test: function (c) { return c.val("r") === "3" || { en: "2 × 1.44 W = 2.88 W. Which rating is the first one above that?", ar: "2 × 1.44 W = 2.88 W. أي تصنيف هو الأول فوق ذلك؟", id: "2 × 1,44 W = 2,88 W. Rating mana yang pertama di atas itu?" }; } }
    ],
    hints: [{ en: "First the power, then double it, then go up to the next rating in the list.", ar: "أولاً القدرة، ثم ضاعفها، ثم اصعد إلى التصنيف التالي في القائمة.", id: "Hitung daya dulu, lalu kalikan 2, lalu naik ke rating berikutnya di daftar." }]
  });
})();

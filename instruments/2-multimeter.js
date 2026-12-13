/* Instruments, module 2 "The multimeter": the test circuit, the try-it meter and the checked tasks. */
(function () {
  "use strict";
  var near = Instr.near, T = window.I18N ? window.I18N.t : function (o) { return o.en; };
  var I_LED = (9 - 1.95) / 1000;

  /* 9 V battery, link J1, R1 1 kΩ, red LED D1 */
  function circuitSvg() {
    return '<svg viewBox="0 0 480 290" role="img" aria-label="Circuit: 9 V battery, link J1, resistor R1 1 kΩ and a red LED D1 in a loop. Test points TP1, TP2, TP3 and GND." data-label-ar="الدائرة: بطارية 9 V، الوصلة J1، المقاومة R1 1 kΩ و LED أحمر D1 في حلقة. نقاط الاختبار TP1 و TP2 و TP3 و GND." data-label-id="Rangkaian: baterai 9 V, link J1, resistor R1 1 kΩ dan LED merah D1 dalam satu loop. Titik uji TP1, TP2, TP3 dan GND.">' +
      '<rect width="480" height="290" fill="#fff"/>' +
      '<g stroke="#1B2A41" stroke-width="3" fill="none"><path d="M70 70 V140 M70 162 V240 H410 V146 M410 120 V70 H340 M270 70 H190 M150 70 H70"/></g>' +
      '<g stroke="#1B2A41" stroke-width="4"><path d="M48 142 H92"/><path d="M58 160 H82" stroke-width="7"/></g>' +
      '<text x="100" y="158" font-size="15" font-weight="700" fill="#1B2A41">9 V</text><text x="40" y="136" font-size="15" font-weight="800" fill="#C62F2F">+</text>' +
      '<circle cx="150" cy="70" r="5" fill="#9AA7B8"/><circle cx="190" cy="70" r="5" fill="#9AA7B8"/><rect class="jumper" x="146" y="63" width="48" height="14" rx="4" fill="#1B2A41"/>' +
      '<text x="170" y="50" font-size="14" font-weight="700" fill="#1B2A41" text-anchor="middle">J1</text>' +
      '<rect x="270" y="58" width="70" height="24" rx="3" fill="#F0EAFA" stroke="#7A4BC2" stroke-width="3"/><text x="305" y="44" font-size="14" font-weight="700" fill="#1B2A41" text-anchor="middle">R1 1 kΩ</text>' +
      '<path d="M394 120 H426 L410 146 Z" fill="#F2B8B8" stroke="#1B2A41" stroke-width="2.5"/><path d="M394 146 H426" stroke="#1B2A41" stroke-width="3"/>' +
      '<g stroke="#C62F2F" stroke-width="2" fill="#C62F2F"><path d="M430 128 L446 118"/><path d="M446 118 l-7 1 l4 5 z"/><path d="M432 140 L448 130"/><path d="M448 130 l-7 1 l4 5 z"/></g>' +
      '<text x="440" y="160" font-size="14" font-weight="700" fill="#1B2A41">D1</text>' +
      '<g class="tp" data-tp="TP1"><circle cx="70" cy="70" r="10"/></g><g class="tp" data-tp="TP2"><circle cx="240" cy="70" r="10"/></g>' +
      '<g class="tp" data-tp="TP3"><circle cx="410" cy="70" r="10"/></g><g class="tp" data-tp="GND"><circle cx="240" cy="240" r="10"/></g>' +
      '<g font-size="13" font-weight="800" fill="#2563C9"><text x="84" y="96">TP1</text><text x="240" y="100" text-anchor="middle">TP2</text><text x="402" y="100" text-anchor="end">TP3</text><text x="240" y="272" text-anchor="middle">GND</text></g>' +
      "</svg>";
  }
  var CIRCUIT = {
    v: { TP1: 9, TP2: 9, TP3: 1.95, GND: 0 },
    r: [["TP2", "TP3", 1000]],
    d: [["TP3", "GND", 1.82]],
    links: { J1: { a: "TP1", b: "TP2", i: I_LED, vOpen: { TP2: 1.6, TP3: 1.6 } } },
    canPower: true
  };
  function meterIn(slot, onChange) {
    var d = document.createElement("div");
    d.innerHTML = circuitSvg();
    slot.appendChild(d);
    var m = Instr.dmm(d, { circuit: CIRCUIT, onChange: function (s) {
      var j = d.querySelector(".jumper"); if (j) j.style.display = s.links.J1 ? "" : "none";
      if (onChange) onChange(s);
    } });
    return m;
  }
  function pair(s, a, b) { return (s.red === a && s.black === b) || (s.red === b && s.black === a); }
  function rd(s) { return s.reading || {}; }
  /* the typed value must match the display */
  function typedMatches(c, unit, rel) {
    var q = c.q("v"), r = rd(c.inst.state());
    if (!q) return { en: "Type the number and the unit, for example 9.00 V.", ar: "اكتب الرقم والوحدة، مثلاً 9.00 V.", id: "Ketik angka dan satuannya, misalnya 9.00 V." };
    if (q.unit !== unit) return { en: "The unit must be " + unit + " (with a prefix if the display has one).", ar: "يجب أن تكون الوحدة " + unit + " (مع البادئة إذا كانت على الشاشة).", id: "Satuannya harus " + unit + " (dengan awalan kalau ada di layar)." };
    if (r.value === null || r.value === undefined || !isFinite(r.value)) return { en: "The meter does not show a value yet.", ar: "الجهاز لا يعرض قيمة بعد.", id: "Meter belum menunjukkan nilai." };
    return near(q.v, r.value, rel || 0.003) || { en: "The display says " + r.text + " " + r.unit + ". Copy it exactly.", ar: "الشاشة تقول " + r.text + " " + r.unit + ". انسخها كما هي.", id: "Layar menunjukkan " + r.text + " " + r.unit + ". Salin persis." };
  }
  var PROBE_MSG = function (a, b) { return { en: "Put one probe on " + a + " and the other on " + b + ".", ar: "ضع مجساً على " + a + " والآخر على " + b + ".", id: "Pasang satu probe di " + a + " dan yang lain di " + b + "." }; };

  /* ---------- try it: four goals ---------- */
  var goals = [
    { k: "bat", t: { en: "9 V on the battery", ar: "9 V على البطارية", id: "9 V di baterai" } },
    { k: "ol", t: { en: "OL in Ω mode", ar: "OL في وضع Ω", id: "OL di mode Ω" } },
    { k: "fuse", t: { en: "a blown fuse (!)", ar: "مصهر محترق (!)", id: "sekring putus (!)" } },
    { k: "amp", t: { en: "the LED current in mA", ar: "تيار الـ LED بالـ mA", id: "arus LED dalam mA" } }
  ], got = {};
  var gBox = document.getElementById("goals");
  goals.forEach(function (g) { var s = document.createElement("span"); s.setAttribute("data-k", g.k); s.textContent = T(g.t); gBox.appendChild(s); });
  meterIn(document.getElementById("dmmTry"), function (s) {
    var r = rd(s);
    if (s.mode === "vdc" && s.power && near(Math.abs(r.value || 0), 9, 0.01) && pair(s, "TP1", "GND")) got.bat = 1;
    if (s.mode === "ohm" && r.ol && s.red && s.black) got.ol = 1;
    if (!s.fuse) got.fuse = 1;
    if (s.mode === "adc" && s.socket === "mA" && near(Math.abs(r.value || 0), I_LED, 0.02)) got.amp = 1;
    gBox.querySelectorAll("span").forEach(function (el) { var ok = !!got[el.getAttribute("data-k")]; el.classList.toggle("ok", ok); el.textContent = el.textContent.replace(/ ✓$/, "") + (ok ? " ✓" : ""); });
  });

  /* ---------- your turn ---------- */
  Instr.task(document.getElementById("t1"), {
    id: "instr-2-volt",
    title: { en: "Measure the battery voltage", ar: "قِس جهد البطارية", id: "Ukur tegangan baterai" },
    html: { en: "<p>Measure the voltage of the battery: between TP1 and GND. Red on +. Type what the display shows.</p>", ar: "<p>قِس جهد البطارية: بين TP1 و GND. الأحمر على +. اكتب ما تعرضه الشاشة.</p>", id: "<p>Ukur tegangan baterai: antara TP1 dan GND. Merah di +. Ketik yang tampil di layar.</p>" },
    example: "9.00 V",
    setup: function (slot) { return meterIn(slot); },
    inputs: [{ id: "v", label: { en: "Battery voltage", ar: "جهد البطارية", id: "Tegangan baterai" }, placeholder: "0.000 V" }],
    checks: [
      { label: { en: "Dial on V⎓ (DC volts)", ar: "القرص على V⎓ (جهد مستمر)", id: "Dial di V⎓ (volt DC)" }, test: function (c) { var s = c.inst.state(); return s.mode === "vdc" || (s.mode === "vac" ? { en: "V~ is for AC. A battery gives DC.", ar: "V~ للجهد المتناوب. البطارية تعطي جهداً مستمراً.", id: "V~ untuk AC. Baterai memberi DC." } : false); } },
      { label: { en: "Red lead in VΩ, fuse good", ar: "السلك الأحمر في VΩ، والمصهر سليم", id: "Kabel merah di VΩ, sekring bagus" }, test: function (c) { var s = c.inst.state(); return s.socket === "VΩ" && s.fuse; } },
      { label: { en: "Red on TP1, black on GND", ar: "الأحمر على TP1 والأسود على GND", id: "Merah di TP1, hitam di GND" }, test: function (c) { var s = c.inst.state(); return (s.red === "TP1" && s.black === "GND") || (pair(s, "TP1", "GND") ? { en: "Swap the probes: the display shows a minus sign.", ar: "بدّل المجسين: الشاشة تعرض إشارة سالب.", id: "Tukar probe: layar menunjukkan tanda minus." } : PROBE_MSG("TP1", "GND")); } },
      { label: { en: "You typed the value with its unit", ar: "كتبت القيمة مع وحدتها", id: "Kamu mengetik nilai dengan satuannya" }, test: function (c) { return typedMatches(c, "V"); } }
    ],
    hints: [{ en: "Click V⎓ on the dial. The red lead is already in VΩ.", ar: "انقر على V⎓ في القرص. السلك الأحمر في VΩ أصلاً.", id: "Klik V⎓ pada dial. Kabel merah sudah di VΩ." }, { en: "Choose Red probe, click TP1. Then Black probe, click GND.", ar: "اختر المجس الأحمر وانقر TP1. ثم المجس الأسود وانقر GND.", id: "Pilih Probe merah, klik TP1. Lalu Probe hitam, klik GND." }]
  });

  Instr.task(document.getElementById("t2"), {
    id: "instr-2-ohm",
    title: { en: "Measure the resistor R1", ar: "قِس المقاومة R1", id: "Ukur resistor R1" },
    html: { en: "<p>Measure R1 between TP2 and TP3. Remember the rule for Ω.</p>", ar: "<p>قِس R1 بين TP2 و TP3. تذكّر قاعدة الأوم.</p>", id: "<p>Ukur R1 antara TP2 dan TP3. Ingat aturan untuk Ω.</p>" },
    example: "1.000 kΩ",
    exampleNote: { en: "Type Ω as the letter, or write ohm: 1.000 kohm also works.", ar: "اكتب Ω كحرف، أو اكتب ohm: ‏1.000 kohm يعمل أيضاً.", id: "Ketik Ω sebagai huruf, atau tulis ohm: 1.000 kohm juga bisa." },
    setup: function (slot) { return meterIn(slot); },
    inputs: [{ id: "v", label: { en: "R1", ar: "R1", id: "R1" }, placeholder: "kΩ" }],
    checks: [
      { label: { en: "Power OFF", ar: "الكهرباء مفصولة", id: "Daya MATI" }, test: function (c) { return !c.inst.state().power || { en: "Ω only works with the power off. Press Power.", ar: "الأوم يعمل فقط والكهرباء مفصولة. اضغط زر الكهرباء.", id: "Ω hanya benar saat daya mati. Tekan tombol Daya." }; } },
      { label: { en: "Dial on Ω, red lead in VΩ", ar: "القرص على Ω، والسلك الأحمر في VΩ", id: "Dial di Ω, kabel merah di VΩ" }, test: function (c) { var s = c.inst.state(); return s.mode === "ohm" && s.socket === "VΩ"; } },
      { label: { en: "Probes on TP2 and TP3", ar: "المجسان على TP2 و TP3", id: "Probe di TP2 dan TP3" }, test: function (c) { return pair(c.inst.state(), "TP2", "TP3") || PROBE_MSG("TP2", "TP3"); } },
      { label: { en: "You typed the value with its unit", ar: "كتبت القيمة مع وحدتها", id: "Kamu mengetik nilai dengan satuannya" }, test: function (c) { return typedMatches(c, "Ω"); } }
    ],
    hints: [{ en: "Power OFF first, then Ω.", ar: "افصل الكهرباء أولاً، ثم Ω.", id: "Matikan daya dulu, lalu Ω." }, { en: "The display says kΩ: write 1.000 kΩ, not 1.000 Ω.", ar: "الشاشة تقول kΩ: اكتب 1.000 kΩ وليس 1.000 Ω.", id: "Layar menunjukkan kΩ: tulis 1.000 kΩ, bukan 1.000 Ω." }]
  });

  Instr.task(document.getElementById("t3"), {
    id: "instr-2-amp",
    title: { en: "Measure the LED current", ar: "قِس تيار الـ LED", id: "Ukur arus LED" },
    html: { en: "<p>Current goes <b>through</b> the meter. Open the link J1. Put the meter in the gap: the current comes from TP1 (battery +) and goes on to TP2.</p>", ar: "<p>التيار يمر <b>عبر</b> الجهاز. افتح الوصلة J1. ضع الجهاز في الفتحة: التيار يأتي من TP1 (موجب البطارية) ويذهب إلى TP2.</p>", id: "<p>Arus mengalir <b>melewati</b> meter. Buka link J1. Pasang meter di celahnya: arus datang dari TP1 (+ baterai) dan lanjut ke TP2.</p>" },
    example: "7.05 mA",
    setup: function (slot) { return meterIn(slot); },
    inputs: [{ id: "v", label: { en: "LED current", ar: "تيار الـ LED", id: "Arus LED" }, placeholder: "mA" }],
    checks: [
      { label: { en: "J1 is open and the power is on", ar: "الوصلة J1 مفتوحة والكهرباء موصولة", id: "J1 terbuka dan daya menyala" }, test: function (c) { var s = c.inst.state(); return (!s.links.J1 && s.power) || { en: "Press the J1 button so it says open. The power must be ON.", ar: "اضغط زر J1 ليصبح مفتوحاً. يجب أن تكون الكهرباء موصولة.", id: "Tekan tombol J1 sampai terbuka. Daya harus NYALA." }; } },
      { label: { en: "Dial on A⎓, red lead in mA, fuse good", ar: "القرص على A⎓، السلك الأحمر في mA، والمصهر سليم", id: "Dial di A⎓, kabel merah di mA, sekring bagus" }, test: function (c) { var s = c.inst.state(); if (!s.fuse) return { en: "The fuse blew. Find out why, then change it.", ar: "احترق المصهر. اعرف السبب ثم غيّره.", id: "Sekring putus. Cari tahu sebabnya, lalu ganti." }; return s.mode === "adc" && s.socket === "mA"; } },
      { label: { en: "Red on TP1, black on TP2 (in series)", ar: "الأحمر على TP1 والأسود على TP2 (على التوالي)", id: "Merah di TP1, hitam di TP2 (seri)" }, test: function (c) { var s = c.inst.state(); return (s.red === "TP1" && s.black === "TP2") || (pair(s, "TP1", "TP2") ? { en: "Swap the probes: red where the current comes in.", ar: "بدّل المجسين: الأحمر حيث يدخل التيار.", id: "Tukar probe: merah di sisi arus masuk." } : PROBE_MSG("TP1", "TP2")); } },
      { label: { en: "You typed the value with its unit", ar: "كتبت القيمة مع وحدتها", id: "Kamu mengetik nilai dengan satuannya" }, test: function (c) { return typedMatches(c, "A", 0.005); } }
    ],
    hints: [{ en: "Order: J1 open, dial A⎓, click the mA socket, then the probes.", ar: "الترتيب: افتح J1، القرص على A⎓، انقر مقبس mA، ثم المجسات.", id: "Urutan: J1 dibuka, dial A⎓, klik soket mA, lalu probe." }, { en: "Never touch TP1 and GND in A mode: that is a short circuit through the meter.", ar: "لا تلمس أبداً TP1 و GND في وضع A: هذه دائرة قصر عبر الجهاز.", id: "Jangan sentuh TP1 dan GND di mode A: itu korsleting lewat meter." }]
  });

  /* ---------- level up ---------- */
  Instr.task(document.getElementById("l1"), {
    id: "instr-2-l1",
    title: { en: "Diode test on the LED", ar: "اختبار الدايود على الـ LED", id: "Tes dioda pada LED" },
    html: { en: "<p>The diode test sends a tiny current from red to black. Measure D1: TP3 is the anode (+ side), GND is the cathode. Then try the probes the other way round.</p>", ar: "<p>اختبار الدايود يرسل تياراً صغيراً جداً من الأحمر إلى الأسود. قِس D1: ‏TP3 هو المصعد (جهة +)، و GND هو المهبط. ثم جرّب المجسين بالعكس.</p>", id: "<p>Tes dioda mengirim arus sangat kecil dari merah ke hitam. Ukur D1: TP3 adalah anoda (sisi +), GND adalah katoda. Lalu coba probe dibalik.</p>" },
    example: "1.820 V   (other way round: OL)",
    setup: function (slot) { return meterIn(slot); },
    inputs: [
      { id: "v", label: { en: "Red on anode", ar: "الأحمر على المصعد", id: "Merah di anoda" }, placeholder: "V" },
      { id: "rev", label: { en: "Probes the other way round", ar: "المجسان بالعكس", id: "Probe dibalik" }, options: [["ol", "OL"], ["same", { en: "the same number", ar: "نفس الرقم", id: "angka yang sama" }], ["zero", "0.000"]] }
    ],
    checks: [
      { label: { en: "Power off, dial on ▷| •))", ar: "الكهرباء مفصولة، القرص على ▷| •))", id: "Daya mati, dial di ▷| •))" }, test: function (c) { var s = c.inst.state(); return !s.power && s.mode === "diode"; } },
      { label: { en: "Forward voltage typed with unit", ar: "جهد الاتجاه الأمامي مكتوب مع الوحدة", id: "Tegangan maju diketik dengan satuan" }, test: function (c) { var q = c.q("v"); return (!!q && q.unit === "V" && near(q.v, 1.82, 0.01)) || { en: "Red on TP3, black on GND. Copy the number and write V.", ar: "الأحمر على TP3 والأسود على GND. انسخ الرقم واكتب V.", id: "Merah di TP3, hitam di GND. Salin angkanya dan tulis V." }; } },
      { label: { en: "Other way round: right answer", ar: "بالعكس: الإجابة الصحيحة", id: "Dibalik: jawaban benar" }, test: function (c) { return c.val("rev") === "ol"; } }
    ],
    hints: [{ en: "A diode lets current through one way only. The other way the meter sees no current: OL.", ar: "الدايود يمرّر التيار في اتجاه واحد فقط. في الاتجاه الآخر لا يرى الجهاز تياراً: OL.", id: "Dioda hanya melewatkan arus satu arah. Arah sebaliknya meter tidak melihat arus: OL." }]
  });

  Instr.task(document.getElementById("l2"), {
    id: "instr-2-l2",
    title: { en: "Voltages around the loop", ar: "الجهود حول الحلقة", id: "Tegangan di sepanjang loop" },
    html: { en: "<p>Measure the voltage on R1 (TP2 to TP3) and on the LED (TP3 to GND). Kirchhoff's voltage law says: the voltages on the parts add up to the battery voltage.</p>", ar: "<p>قِس الجهد على R1 (من TP2 إلى TP3) وعلى الـ LED (من TP3 إلى GND). قانون كيرشوف للجهد يقول: جهود القطع مجموعها يساوي جهد البطارية.</p>", id: "<p>Ukur tegangan di R1 (TP2 ke TP3) dan di LED (TP3 ke GND). Hukum tegangan Kirchhoff: tegangan pada komponen dijumlahkan sama dengan tegangan baterai.</p>" },
    example: "V(R1) = 7.05 V   V(D1) = 1.950 V   sum = 9.00 V",
    setup: function (slot) { return meterIn(slot); },
    inputs: [{ id: "r", label: "V(R1)", placeholder: "V" }, { id: "d", label: "V(D1)", placeholder: "V" }, { id: "s", label: { en: "Sum", ar: "المجموع", id: "Jumlah" }, placeholder: "V" }],
    checks: [
      { label: "V(R1) = 7.050 V", test: function (c) { var q = c.q("r"); return !!q && q.unit === "V" && near(q.v, 7.05, 0.005); } },
      { label: "V(D1) = 1.950 V", test: function (c) { var q = c.q("d"); return !!q && q.unit === "V" && near(q.v, 1.95, 0.005); } },
      { label: { en: "The sum equals the battery voltage", ar: "المجموع يساوي جهد البطارية", id: "Jumlahnya sama dengan tegangan baterai" }, test: function (c) { var q = c.q("s"); return !!q && q.unit === "V" && near(q.v, 9, 0.005); } }
    ],
    hints: [{ en: "Voltage on a part = red on one leg, black on the other leg.", ar: "الجهد على قطعة = الأحمر على رِجل والأسود على الرِجل الأخرى.", id: "Tegangan pada komponen = merah di satu kaki, hitam di kaki lainnya." }]
  });

  Instr.task(document.getElementById("l3"), {
    id: "instr-2-l3",
    title: { en: "Current from a voltage", ar: "التيار من الجهد", id: "Arus dari tegangan" },
    html: { en: "<p>Opening a circuit takes time and can damage a board. If you know a resistor, measure the voltage on it and use Ohm's law: <code>I = V(R1) / R1</code>. Work out the LED current this way.</p>", ar: "<p>فتح الدائرة يأخذ وقتاً وقد يتلف اللوحة. إذا كنت تعرف مقاومة، قِس الجهد عليها واستخدم قانون أوم: <code>I = V(R1) / R1</code>. احسب تيار الـ LED بهذه الطريقة.</p>", id: "<p>Membuka rangkaian makan waktu dan bisa merusak papan. Kalau kamu tahu nilai resistor, ukur tegangannya dan pakai hukum Ohm: <code>I = V(R1) / R1</code>. Hitung arus LED dengan cara ini.</p>" },
    example: "I = 7.050 V / 1000 Ω = 7.05 mA",
    inputs: [
      { id: "i", label: { en: "LED current", ar: "تيار الـ LED", id: "Arus LED" }, placeholder: "mA" },
      { id: "why", label: { en: "Why is this often better in a fault-finding task?", ar: "لماذا هذه الطريقة أفضل غالباً في مهمة البحث عن الأعطال؟", id: "Kenapa cara ini sering lebih baik di tugas mencari kerusakan?" }, options: [
        ["a", { en: "You do not need to cut or unsolder anything", ar: "لا تحتاج إلى قطع أو فك لحام أي شيء", id: "Tidak perlu memotong atau melepas solderan apa pun" }],
        ["b", { en: "It is more exact than any meter", ar: "إنها أدق من أي جهاز", id: "Lebih tepat dari meter mana pun" }],
        ["c", { en: "Resistors have no tolerance", ar: "المقاومات ليس لها تفاوت", id: "Resistor tidak punya toleransi" }]] }
    ],
    checks: [
      { label: "I ≈ 7.05 mA", test: function (c) { var q = c.q("i"); return !!q && q.unit === "A" && near(q.v, I_LED, 0.01); } },
      { label: { en: "Reason", ar: "السبب", id: "Alasan" }, test: function (c) { return c.val("why") === "a" || (c.val("why") ? { en: "The resistor has a tolerance (for example 1 %), so this is an estimate. Its big plus: no cutting.", ar: "للمقاومة تفاوت (مثلاً 1 %)، لذلك هذا تقدير. ميزتها الكبيرة: لا قطع.", id: "Resistor punya toleransi (misalnya 1 %), jadi ini perkiraan. Kelebihannya: tidak perlu memotong." } : false); } }
    ],
    hints: [{ en: "Measure V(R1) with the meter in Level up 2, or use 7.050 V.", ar: "قِس V(R1) بالجهاز في المستوى 2، أو استخدم 7.050 V.", id: "Ukur V(R1) dengan meter di Naik level 2, atau pakai 7.050 V." }]
  });
})();

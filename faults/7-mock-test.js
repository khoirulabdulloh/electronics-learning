/* Fault finding, module 7 "Mock test": 60-minute timer, three random faults on FB-1 and one modification. */
(function () {
  "use strict";
  var near = Instr.near;
  var T = window.I18N ? window.I18N.t : function (o) { return o.en; };
  var PARTS = ["D1", "U1", "C1", "R1", "R2", "R3", "D2"].map(function (p) { return [p, p]; });
  var TYPES = [["open", { en: "Open", ar: "مفتوح", id: "Open (putus)" }], ["short", { en: "Short", ar: "قصر", id: "Short (korsleting)" }], ["value", { en: "Wrong value", ar: "قيمة خاطئة", id: "Nilai salah" }], ["reversed", { en: "Reversed", ar: "معكوس", id: "Terbalik" }], ["dead", { en: "Dead part", ar: "قطعة ميتة", id: "Komponen mati" }]];
  var INPUTS = [{ id: "part", label: { en: "Faulty part", ar: "القطعة المعطوبة", id: "Komponen rusak" }, options: PARTS }, { id: "type", label: { en: "Fault type", ar: "نوع العطل", id: "Jenis kerusakan" }, options: TYPES }];
  function fdef(id) { return FB1.FAULTS.filter(function (f) { return f.id === id; })[0]; }
  function nV(seen) { return Object.keys(seen).filter(function (k) { return k.indexOf("V:") === 0; }).length; }
  function store(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  FB1.board(document.getElementById("fbTry"), { random: true, power: true, mode: "vdc" });

  /* ---------- timer ---------- */
  var clk = document.getElementById("clock"), total = 3600, left = total, timer = null;
  clk.innerHTML = '<div class="lab" style="margin-top:0"><div class="sc-line" style="justify-content:space-between"><b class="c-t" style="font-size:2rem;font-variant-numeric:tabular-nums;direction:ltr" aria-live="off">60:00</b><span class="lab-row">' +
    '<button type="button" class="btn primary c-go">' + T({ en: "▶ Start", ar: "▶ ابدأ", id: "▶ Mulai" }) + '</button> <button type="button" class="btn c-reset">' + T({ en: "⟲ Reset", ar: "⟲ إعادة", id: "⟲ Ulang" }) + '</button></span></div>' +
    '<p class="c-msg" style="margin:6px 0 0" aria-live="polite"></p></div>';
  var tEl = clk.querySelector(".c-t"), go = clk.querySelector(".c-go"), msg = clk.querySelector(".c-msg");
  function show() {
    var m = Math.floor(left / 60), s = left % 60;
    tEl.textContent = (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
    tEl.style.color = left <= 600 ? "#C62F2F" : "";
    msg.textContent = left === 0 ? T({ en: "Time is up. Stop measuring and write your records.", ar: "انتهى الوقت. توقف عن القياس واكتب سجلاتك.", id: "Waktu habis. Berhenti mengukur dan tulis catatanmu." }) :
      (left <= 600 ? T({ en: "Last 10 minutes: check the records and the units.", ar: "آخر 10 دقائق: افحص السجلات والوحدات.", id: "10 menit terakhir: cek catatan dan satuan." }) : "");
  }
  function stop() { if (timer) { clearInterval(timer); timer = null; } go.textContent = T({ en: "▶ Start", ar: "▶ ابدأ", id: "▶ Mulai" }); }
  go.addEventListener("click", function () {
    if (timer) { stop(); return; }
    if (left === 0) left = total;
    go.textContent = T({ en: "⏸ Pause", ar: "⏸ إيقاف مؤقت", id: "⏸ Jeda" });
    timer = setInterval(function () { left--; show(); if (left <= 0) { left = 0; show(); stop(); } }, 1000);
  });
  clk.querySelector(".c-reset").addEventListener("click", function () { stop(); left = total; show(); });
  show();

  /* ---------- three faults ---------- */
  var ids = FB1.FAULTS.map(function (f) { return f.id; });
  for (var i = ids.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = ids[i]; ids[i] = ids[j]; ids[j] = t; }
  function board(f) { return function (slot) { var d = document.createElement("div"); slot.appendChild(d); return FB1.board(d, { fault: f, power: true, mode: "vdc" }); }; }
  function fault(n, key, fid) {
    Instr.task(document.getElementById("t" + n), {
      id: "faults-7-" + key,
      title: { en: "Fault " + n + " of 3", ar: "العطل " + n + " من 3", id: "Kerusakan " + n + " dari 3" },
      html: { en: "<p>Board " + n + ". Use the six steps. At least <b>two voltage readings</b>, and <b>one proof with the power off</b> (Ω or diode test). Name the part and the type.</p>", ar: "<p>اللوحة " + n + ". استخدم الخطوات الست. على الأقل <b>قراءتا جهد</b> و<b>إثبات واحد والتغذية مفصولة</b> (Ω أو فحص الدايود). سمِّ القطعة والنوع.</p>", id: "<p>Papan " + n + ". Pakai enam langkah. Minimal <b>dua bacaan tegangan</b>, dan <b>satu bukti dengan daya mati</b> (Ω atau uji dioda). Sebutkan komponen dan jenisnya.</p>" },
      example: { en: "Part: …  ·  Fault type: …", ar: "القطعة: …  ·  نوع العطل: …", id: "Komponen: …  ·  Jenis: …" },
      setup: board(fid),
      inputs: INPUTS,
      checks: [
        { label: { en: "2 voltage readings", ar: "قراءتا جهد", id: "2 bacaan tegangan" }, test: function (c) { return nV(c.inst.state().seen) >= 2; } },
        { label: { en: "One power-off proof", ar: "إثبات واحد بدون تغذية", id: "Satu bukti daya mati" }, test: function (c) { var s = c.inst.state().seen; return Object.keys(s).some(function (k) { return k.indexOf("R:") === 0 || k.indexOf("D:") === 0; }) || { en: "Measure Ω or the diode test with the power off.", ar: "قِس Ω أو فحص الدايود والتغذية مفصولة.", id: "Ukur Ω atau uji dioda dengan daya mati." }; } },
        { label: { en: "Part", ar: "القطعة", id: "Komponen" }, test: function (c) { return c.val("part") === fdef(c.inst.state().fault).part; } },
        { label: { en: "Fault type", ar: "نوع العطل", id: "Jenis kerusakan" }, test: function (c) { return c.val("type") === fdef(c.inst.state().fault).type; } }
      ],
      hints: [{ en: "Half-split: measure TP3 first. Compare with the expected values from module 1.", ar: "قسّم إلى نصفين: قِس TP3 أولاً. قارن بالقيم المتوقعة من الوحدة 1.", id: "Bagi dua: ukur TP3 dulu. Bandingkan dengan nilai harapan dari modul 1." }]
    });
  }
  fault(1, "a", ids[0]); fault(2, "b", ids[1]); fault(3, "c", ids[2]);

  /* ---------- the modification ---------- */
  var LIST = [330, 390, 470, 560, 620, 680, 1000];
  function fmt(v) { return v + " Ω"; }
  function num(c, id) { var q = c.q(id); return q ? q.v : null; }
  Instr.task(document.getElementById("t4"), {
    id: "faults-7-d",
    title: { en: "Modification: LED about 8 mA", ar: "التعديل: LED بحوالي 8 mA", id: "Modifikasi: LED sekitar 8 mA" },
    html: { en: "<p>The customer wants a brighter LED: <b>about 8 mA</b> (Vf ≈ 1.9 V, supply 5 V). Calculate R3, choose the nearest E24 value, fit it on the board, measure TP5 and work out the real current.</p>", ar: "<p>يريد العميل LED أكثر سطوعاً: <b>حوالي 8 mA</b> (‏Vf ≈ 1.9 V، التغذية 5 V). احسب R3، اختر أقرب قيمة E24، ركّبها، قِس TP5 واحسب التيار الحقيقي.</p>", id: "<p>Pelanggan ingin LED lebih terang: <b>sekitar 8 mA</b> (Vf ≈ 1,9 V, catu 5 V). Hitung R3, pilih nilai E24 terdekat, pasang di papan, ukur TP5 dan hitung arus sebenarnya.</p>" },
    example: "R3 = (5 − 1.9) ÷ 0.008 = …  →  E24 …  →  I = (5 − TP5) ÷ R3",
    setup: function (slot) {
      var d = document.createElement("div"); slot.appendChild(d);
      var api = FB1.board(d, { power: true, mode: "vdc", look: false }), tools = d.querySelector(".fb-tools");
      var lab = document.createElement("label"); lab.className = "ans"; lab.style.cssText = "flex:0 1 160px";
      lab.innerHTML = "<span>" + T({ en: "Fit R3", ar: "ركّب R3", id: "Pasang R3" }) + '</span><select class="fb-val">' + LIST.map(function (v) { return '<option value="' + v + '"' + (v === 330 ? " selected" : "") + ">" + fmt(v) + "</option>"; }).join("") + "</select>";
      tools.appendChild(lab);
      lab.querySelector("select").addEventListener("change", function (e) { api.setValues({ R3: +e.target.value }); });
      return api;
    },
    inputs: [{ id: "calc", label: { en: "Calculated R3", ar: "R3 المحسوبة", id: "R3 hasil hitung" }, placeholder: "Ω" }, { id: "i", label: { en: "Real LED current", ar: "تيار الـ LED الحقيقي", id: "Arus LED sebenarnya" }, placeholder: "mA" },
      { id: "rev", label: { en: "New revision", ar: "المراجعة الجديدة", id: "Revisi baru" }, options: [["A", "A"], ["B", "B"], ["C", "C"]] }],
    checks: [
      { label: "≈ 388 Ω", test: function (c) { var v = num(c, "calc"); return v !== null && v >= 370 && v <= 410; } },
      { label: { en: "E24 390 Ω fitted", ar: "رُكّبت E24 ‏390 Ω", id: "E24 390 Ω terpasang" }, test: function (c) { return c.inst.state().values.R3 === 390; } },
      { label: { en: "TP5 measured", ar: "TP5 مقيس", id: "TP5 diukur" }, test: function (c) { return c.inst.measured("TP5"); } },
      { label: "≈ 8 mA", test: function (c) { var q = c.q("i"); if (!q) return false; var v = q.v > 1 ? q.v / 1000 : q.v; return near(v, FB1.expected({ R1: 10000, R2: 10000, R3: 390 }).iLed, 0.06); } },
      { label: "Rev B", test: function (c) { return c.val("rev") === "B"; } }
    ],
    hints: [{ en: "R3 = 3.1 V ÷ 8 mA = 388 Ω. E24 has 360 and 390: 390 Ω is the nearest that keeps the current at or below 8 mA.", ar: "‏R3 = 3.1 V ÷ 8 mA = 388 Ω. في E24 توجد 360 و 390: ‏390 Ω هي الأقرب وتبقي التيار عند 8 mA أو أقل.", id: "R3 = 3,1 V ÷ 8 mA = 388 Ω. E24 punya 360 dan 390: 390 Ω paling dekat dan menjaga arus di 8 mA atau kurang." }]
  });

  /* ---------- score box ---------- */
  var sc = document.getElementById("score");
  function paint() {
    var keys = ["a", "b", "c", "d"], n = keys.filter(function (k) { return store("instr:task:faults-7-" + k) === "done"; }).length;
    sc.innerHTML = '<p class="note"><strong>' + T({ en: "Your test: ", ar: "اختبارك: ", id: "Tesmu: " }) + n + " / 4</strong> " +
      T({ en: "tasks passed. The page checks the readings, the part, the type and the numbers. The trainer marks the records and the method with the job sheet F7.", ar: "مهام ناجحة. تفحص الصفحة القراءات والقطعة والنوع والأرقام. يقيّم المدرب السجلات والطريقة بورقة العمل F7.", id: "tugas lulus. Halaman memeriksa hasil ukur, komponen, jenis dan angka. Pelatih menilai catatan dan metode dengan job sheet F7." }) + "</p>";
  }
  paint(); setInterval(paint, 2000);

  /* ---------- level up ---------- */
  var PL = [
    { id: "read", text: { en: "Read the whole sheet and the marking scheme", ar: "اقرأ الورقة كلها وجدول التقييم", id: "Baca seluruh lembar dan skema penilaian" } },
    { id: "limit", text: { en: "Set the supply to 9 V with a current limit", ar: "اضبط المزود على 9 V مع حد تيار", id: "Atur catu 9 V dengan batas arus" } },
    { id: "look", text: { en: "Look at board 1 with your eyes (parts, joints, burn marks)", ar: "انظر إلى اللوحة 1 بعينيك (قطع، لحامات، علامات حرق)", id: "Lihat papan 1 dengan mata (komponen, solder, bekas terbakar)" } },
    { id: "expect", text: { en: "Write the expected values", ar: "اكتب القيم المتوقعة", id: "Tulis nilai harapan" } },
    { id: "meas", text: { en: "Measure TP3 first", ar: "قِس TP3 أولاً", id: "Ukur TP3 dulu" } }
  ];
  Instr.task(document.getElementById("l1"), {
    id: "faults-7-l1",
    title: { en: "The first five minutes", ar: "الدقائق الخمس الأولى", id: "Lima menit pertama" },
    html: { en: "<p>Put the first actions in order.</p>", ar: "<p>رتّب الإجراءات الأولى.</p>", id: "<p>Urutkan tindakan pertama.</p>" },
    setup: function (slot) { var d = document.createElement("div"); slot.appendChild(d); return Practice.order(d, { items: PL, start: ["meas", "look", "read", "expect", "limit"] }); },
    checks: [{ label: { en: "Read first", ar: "القراءة أولاً", id: "Baca dulu" }, test: function (c) { return c.inst.state().order[0] === "read"; } },
      { label: { en: "Limit before power", ar: "الحد قبل التغذية", id: "Batas sebelum daya" }, test: function (c) { var o = c.inst.state().order; return o.indexOf("limit") < o.indexOf("meas"); } },
      { label: { en: "Eyes and numbers before measuring", ar: "العيون والأرقام قبل القياس", id: "Mata dan angka sebelum mengukur" }, test: function (c) { var o = c.inst.state().order; return o.indexOf("look") < o.indexOf("meas") && o.indexOf("expect") < o.indexOf("meas"); } }]
  });
  Instr.task(document.getElementById("l2"), {
    id: "faults-7-l2",
    title: { en: "Which job first?", ar: "أي مهمة أولاً؟", id: "Pekerjaan mana dulu?" },
    html: { en: "<p>You expect: fault A 4 points in 8 minutes, fault B 4 points in 16 minutes, fault C 4 points in 12 minutes, modification 6 points in 18 minutes. Time is short.</p>", ar: "<p>تتوقع: العطل A ‏4 نقاط في 8 دقائق، العطل B ‏4 نقاط في 16 دقيقة، العطل C ‏4 نقاط في 12 دقيقة، التعديل 6 نقاط في 18 دقيقة. الوقت قصير.</p>", id: "<p>Perkiraanmu: kerusakan A 4 poin dalam 8 menit, B 4 poin dalam 16 menit, C 4 poin dalam 12 menit, modifikasi 6 poin dalam 18 menit. Waktu terbatas.</p>" },
    inputs: [{ id: "first", label: { en: "Start with", ar: "ابدأ بـ", id: "Mulai dengan" }, options: [["A", "A"], ["B", "B"], ["C", "C"], ["M", { en: "Modification", ar: "التعديل", id: "Modifikasi" }]] }, { id: "skip", label: { en: "Skip first if time runs out", ar: "تخطَّ أولاً إذا ضاق الوقت", id: "Lewati dulu kalau waktu habis" }, options: [["A", "A"], ["B", "B"], ["C", "C"], ["M", { en: "Modification", ar: "التعديل", id: "Modifikasi" }]] }],
    checks: [{ label: { en: "Best points per minute: A", ar: "أفضل نقاط في الدقيقة: A", id: "Poin per menit terbaik: A" }, test: function (c) { return c.val("first") === "A"; } }, { label: { en: "Worst points per minute: B", ar: "أسوأ نقاط في الدقيقة: B", id: "Poin per menit terburuk: B" }, test: function (c) { return c.val("skip") === "B"; } }],
    hints: [{ en: "Minutes per point: A = 2, B = 4, C = 3, modification = 3.", ar: "دقائق لكل نقطة: ‏A = 2 و B = 4 و C = 3 والتعديل = 3.", id: "Menit per poin: A = 2, B = 4, C = 3, modifikasi = 3." }]
  });
  Instr.task(document.getElementById("l3"), {
    id: "faults-7-l3",
    title: { en: "Evidence the judge accepts", ar: "دليل يقبله الحَكَم", id: "Bukti yang diterima juri" },
    inputs: [
      { id: "a", label: { en: "Which note is good evidence?", ar: "أي ملاحظة هي دليل جيد؟", id: "Catatan mana yang bukti bagus?" }, options: [["good", "TP3 = 0.00 V (expected 5.00 V ±5 %). TP3–GND power off = 0.4 Ω. C1 short."], ["vague", { en: "I think it is U1 because it is warm.", ar: "أظن أنه U1 لأنه دافئ.", id: "Kurasa U1 karena hangat." }], ["noval", { en: "The 5 V is wrong. Fixed it.", ar: "الـ 5 V خطأ. أصلحته.", id: "5 V salah. Sudah diperbaiki." }]] },
      { id: "b", label: { en: "Why is the first note better?", ar: "لماذا الملاحظة الأولى أفضل؟", id: "Kenapa catatan pertama lebih baik?" }, options: [["num", { en: "It has expected and measured values with units, and a power-off proof", ar: "فيها قيم متوقعة ومقيسة بوحداتها وإثبات بدون تغذية", id: "Ada nilai harapan dan terukur dengan satuan, dan bukti daya mati" }], ["short", { en: "It is shorter", ar: "أقصر", id: "Lebih pendek" }], ["tech", { en: "It uses more technical words", ar: "تستخدم كلمات تقنية أكثر", id: "Memakai lebih banyak istilah teknis" }]] }
    ],
    checks: [{ label: "1", test: function (c) { return c.val("a") === "good"; } }, { label: "2", test: function (c) { return c.val("b") === "num"; } }]
  });
})();

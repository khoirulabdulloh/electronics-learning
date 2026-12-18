/* Contest prep, module 3 "Mock test": timer, contest days, score calculator, printable sheet, tasks. */
(function () {
  "use strict";
  var C = Contest, t = I18N.t, esc = C.esc;
  function hm(min) { var h = Math.floor(min / 60), m = min % 60; return (h ? h + " h " : "") + (m ? m + " min" : ""); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  /* ---------- timer ---------- */
  var sel = document.getElementById("tsel"), disp = document.getElementById("tdisp"), info = document.getElementById("tinfo");
  var left = 0, run = false, last = 0, tick = null;
  function sessions() { return C.data().scheme; }
  function fillSel() {
    var cur = sel.value; sel.innerHTML = "";
    sessions().forEach(function (m) { var o = document.createElement("option"); o.value = m.id; o.textContent = m.id + " · " + t(m.name) + " (" + hm(m.min) + ")"; sel.appendChild(o); });
    if (cur) sel.value = cur;
  }
  function cur() { return sessions().filter(function (m) { return m.id === sel.value; })[0] || sessions()[0]; }
  function show() {
    var s = Math.max(0, Math.ceil(left / 1000)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
    disp.textContent = pad(h) + ":" + pad(m) + ":" + pad(s % 60);
    disp.className = "big" + (left <= 0 ? " end" : left <= 600000 ? " warn" : "");
  }
  function reset() {
    run = false; clearInterval(tick); var m = cur(); left = m.min * 60000; show();
    info.textContent = I18N.f({ en: "{id}: {pts} points. Time: {time} ({src}).", ar: "{id}: {pts} نقطة. الوقت: {time} ({src}).", id: "{id}: {pts} poin. Waktu: {time} ({src})." },
      { id: m.id, pts: m.max, time: hm(m.min), src: m.official ? t({ en: "from the task", ar: "من المهمة", id: "dari soal" }) : t({ en: "suggested", ar: "مقترح", id: "usulan" }) });
  }
  function loop() { var n = Date.now(); left -= n - last; last = n; if (left <= 0) { left = 0; run = false; clearInterval(tick); } show(); }
  document.getElementById("tgo").addEventListener("click", function () { if (run || left <= 0) return; run = true; last = Date.now(); tick = setInterval(loop, 250); });
  document.getElementById("tpause").addEventListener("click", function () { if (!run) return; loop(); run = false; clearInterval(tick); });
  document.getElementById("treset").addEventListener("click", reset);
  sel.addEventListener("change", reset);

  /* ---------- contest days ---------- */
  function days() {
    var s = sessions(), d = {}, h = "";
    s.forEach(function (m) { (d[m.day] = d[m.day] || []).push(m); });
    h = '<div class="scroll"><table style="min-width:420px"><thead><tr><th>' + t({ en: "Day", ar: "اليوم", id: "Hari" }) + "</th><th>" + t({ en: "Session", ar: "الجلسة", id: "Sesi" }) + "</th><th>" + t({ en: "Time", ar: "الوقت", id: "Waktu" }) + "</th><th>" + t({ en: "Points", ar: "النقاط", id: "Poin" }) + "</th></tr></thead><tbody>";
    Object.keys(d).sort().forEach(function (k) { d[k].forEach(function (m) { h += "<tr><td>" + k + "</td><td><b>" + m.id + "</b> " + esc(t(m.name)) + "</td><td>" + hm(m.min) + (m.official ? "" : " *") + "</td><td>" + m.max + "</td></tr>"; }); });
    document.getElementById("days").innerHTML = h + "</tbody></table></div><p>* " + esc(t({ en: "suggested time, not from the task", ar: "وقت مقترح، ليس من المهمة", id: "waktu usulan, bukan dari soal" })) + "</p>";
  }

  /* ---------- calculator ---------- */
  var calc = document.getElementById("calc"), res = document.getElementById("calcres");
  function drawCalc() {
    calc.innerHTML = sessions().map(function (m) { return '<label>' + m.id + " (0–" + m.max + ')<input type="number" min="0" max="' + m.max + '" step="0.1" inputmode="decimal" data-id="' + m.id + '"></label>'; }).join("");
    Array.prototype.forEach.call(calc.querySelectorAll("input"), function (i) { i.addEventListener("input", update); });
    update();
  }
  function update() {
    var s = sessions(), tot = 0, max = 0, worst = null, any = false, bad = false;
    s.forEach(function (m) {
      var i = calc.querySelector('[data-id="' + m.id + '"]'), v = C.num(i.value); max += m.max;
      if (i.value !== "" && isFinite(v)) { any = true; if (v > m.max || v < 0) bad = true; tot += v; var r = v / m.max; if (!worst || r < worst.r) worst = { id: m.id, r: r }; }
    });
    if (!any) { res.textContent = t({ en: "Type a score to see the result.", ar: "اكتب درجة لترى النتيجة.", id: "Ketik skor untuk melihat hasil." }); return; }
    if (bad) { res.textContent = t({ en: "A score is above the maximum or below 0.", ar: "درجة أعلى من الحد الأقصى أو أقل من 0.", id: "Ada skor di atas maksimum atau di bawah 0." }); return; }
    var b = C.band(tot, max);
    res.innerHTML = I18N.f({ en: "Total: <b>{tot} / {max}</b> · Level: <b>{lv}</b>. {act} Weakest: <b>{w}</b> ({p} %).", ar: "المجموع: <b>{tot} / {max}</b> · المستوى: <b>{lv}</b>. {act} الأضعف: <b>{w}</b> ({p} %).", id: "Total: <b>{tot} / {max}</b> · Level: <b>{lv}</b>. {act} Terlemah: <b>{w}</b> ({p} %)." },
      { tot: C.round1(tot), max: C.round1(max), lv: t(b.label), act: t(b.act), w: worst.id, p: Math.round(worst.r * 100) });
  }

  /* ---------- printable sheet ---------- */
  function sheet() {
    var d = C.data(), tt = C.totals(d), h = '<div class="scroll"><table style="min-width:620px"><thead><tr>' + [t({ en: "Module", ar: "الوحدة", id: "Modul" }), t({ en: "Max", ar: "أقصى", id: "Maks" }), "M", "J", t({ en: "Time", ar: "الوقت", id: "Waktu" }), t({ en: "Score", ar: "الدرجة", id: "Skor" }), t({ en: "Time used", ar: "الوقت المستخدم", id: "Waktu dipakai" }), t({ en: "Notes", ar: "ملاحظات", id: "Catatan" })].map(function (x) { return "<th>" + x + "</th>"; }).join("") + "</tr></thead><tbody>";
    d.scheme.forEach(function (m) { h += "<tr><td><b>" + m.id + "</b> " + esc(t(m.name)) + '<br><small>' + esc(t(m.detail)) + "</small></td><td>" + m.max + "</td><td>" + m.meas + "</td><td>" + m.judg + "</td><td>" + hm(m.min) + (m.official ? "" : " *") + '</td><td class="fill"></td><td class="fill"></td><td class="fill"></td></tr>'; });
    h += "<tr><td><b>" + t({ en: "Total", ar: "المجموع", id: "Total" }) + "</b></td><td><b>" + tt.max + "</b></td><td><b>" + tt.meas + "</b></td><td><b>" + tt.judg + '</b></td><td></td><td class="fill"></td><td></td><td></td></tr></tbody></table></div>';
    h += "<p><small>M = Measurement, J = Judgement. * " + esc(t({ en: "suggested time", ar: "وقت مقترح", id: "waktu usulan" })) + ". " + esc(t({ en: "Level: below 50 not ready · 50–69 basic · 70–84 competitive · 85 or more ready.", ar: "المستوى: أقل من 50 غير جاهز · 50–69 أساسي · 70–84 منافس · 85 أو أكثر جاهز.", id: "Level: di bawah 50 belum siap · 50–69 dasar · 70–84 kompetitif · 85 atau lebih siap." })) + "</small></p>";
    document.getElementById("sheet").innerHTML = h;
  }
  function all() { fillSel(); reset(); days(); drawCalc(); sheet(); }
  all();
  C.yearPicker(document.getElementById("yearbox"), all);

  /* ---------- your turn 1: score a sample mock (numbers come from the year data) ---------- */
  var PAT = [0.7, 0.6, 0.58, 0.75, 0.73, 0.63, 0.6, 0.6];
  var sample = sessions().map(function (m, i) { return { id: m.id, max: m.max, v: C.round1(m.max * PAT[i % PAT.length]) }; });
  var sTot = C.round1(sample.reduce(function (a, x) { return a + x.v; }, 0)), sMax = sample.reduce(function (a, x) { return a + x.max; }, 0);
  var worst = sample.slice().sort(function (a, b) { return a.v / a.max - b.v / b.max; })[0];
  var sb = C.band(sTot, sMax).key;
  var sHtml = '<div class="scroll"><table style="min-width:300px"><thead><tr><th>' + t({ en: "Module", ar: "الوحدة", id: "Modul" }) + "</th><th>" + t({ en: "Max", ar: "أقصى", id: "Maks" }) + "</th><th>" + t({ en: "Score", ar: "الدرجة", id: "Skor" }) + "</th></tr></thead><tbody>" + sample.map(function (x) { return "<tr><td>" + x.id + "</td><td>" + x.max + "</td><td>" + x.v + "</td></tr>"; }).join("") + "</tbody></table></div>";
  var LV = [["none", { en: "Not ready (below 50)", ar: "غير جاهز (أقل من 50)", id: "Belum siap (di bawah 50)" }], ["basic", { en: "Basic (50–69)", ar: "أساسي (50–69)", id: "Dasar (50–69)" }], ["comp", { en: "Competitive (70–84)", ar: "منافس (70–84)", id: "Kompetitif (70–84)" }], ["ready", { en: "Ready (85 or more)", ar: "جاهز (85 أو أكثر)", id: "Siap (85 atau lebih)" }]];
  Instr.task(document.getElementById("t1"), {
    id: "contest-3-score",
    title: { en: "Score a sample mock", ar: "قيّم اختباراً تجريبياً عيّنة", id: "Nilai sebuah mock contoh" },
    html: { en: "<p>A student got these scores. Find the total, the level and the module to practise first (lowest share of its maximum).</p>" + sHtml, ar: "<p>حصل طالب على هذه الدرجات. اعثر على المجموع والمستوى والوحدة التي يتدرب عليها أولاً (أقل نسبة من حدها الأقصى).</p>" + sHtml, id: "<p>Seorang siswa mendapat skor ini. Cari total, level dan modul yang dilatih dulu (porsi terendah dari maksimumnya).</p>" + sHtml },
    inputs: [
      { id: "tot", label: { en: "Total", ar: "المجموع", id: "Total" }, placeholder: "0" },
      { id: "lv", label: { en: "Level", ar: "المستوى", id: "Level" }, options: LV },
      { id: "w", label: { en: "Practise first", ar: "تدرّب أولاً", id: "Latih dulu" }, options: sample.map(function (x) { return [x.id, x.id]; }) }
    ],
    checks: [
      { label: { en: "Total", ar: "المجموع", id: "Total" }, test: function (c) { return C.near(C.num(c.val("tot")), sTot, 0.06); } },
      { label: { en: "Level", ar: "المستوى", id: "Level" }, test: function (c) { return c.val("lv") === sb; } },
      { label: { en: "Weakest module", ar: "أضعف وحدة", id: "Modul terlemah" }, test: function (c) { return c.val("w") === worst.id; } }
    ],
    hints: [{ en: "Divide each score by its maximum. The smallest share is the weakest module.", ar: "اقسم كل درجة على حدها الأقصى. أصغر نسبة هي أضعف وحدة.", id: "Bagi tiap skor dengan maksimumnya. Porsi terkecil adalah modul terlemah." }]
  });

  /* ---------- your turn 2: time ratio ---------- */
  Instr.task(document.getElementById("t2"), {
    id: "contest-3-ttc",
    title: { en: "Time ratio", ar: "نسبة الزمن", id: "Rasio waktu" },
    html: { en: "<p>The target time for a task is 40 minutes. Your latest time was 52 minutes.</p><p>Ratio = latest ÷ target. At 1.0 or less: on target. 1.0 to 1.25: almost. Above 1.25: needs practice.</p>", ar: "<p>الزمن المستهدف لمهمة 40 دقيقة. زمنك الأخير 52 دقيقة.</p><p>النسبة = الأخير ÷ المستهدف. عند 1.0 أو أقل: على الهدف. من 1.0 إلى 1.25: تقريباً. فوق 1.25: يحتاج تدريباً.</p>", id: "<p>Waktu target sebuah task 40 menit. Waktu terakhirmu 52 menit.</p><p>Rasio = terbaru ÷ target. 1,0 atau kurang: sesuai target. 1,0 sampai 1,25: hampir. Di atas 1,25: perlu latihan.</p>" },
    inputs: [
      { id: "r", label: { en: "Ratio", ar: "النسبة", id: "Rasio" }, placeholder: "0.00" },
      { id: "s", label: { en: "Status", ar: "الحالة", id: "Status" }, options: [["ok", { en: "On target", ar: "على الهدف", id: "Sesuai target" }], ["almost", { en: "Almost", ar: "تقريباً", id: "Hampir" }], ["need", { en: "Needs practice", ar: "يحتاج تدريباً", id: "Perlu latihan" }]] }
    ],
    checks: [{ label: { en: "Ratio", ar: "النسبة", id: "Rasio" }, test: function (c) { return C.near(C.num(c.val("r")), 1.3, 0.011); } }, { label: { en: "Status", ar: "الحالة", id: "Status" }, test: function (c) { return c.val("s") === "need"; } }]
  });

  /* ---------- your turn 3: error categories ---------- */
  var CAT = [["P", { en: "P · procedure or evidence", ar: "P · إجراء أو دليل", id: "P · prosedur atau bukti" }], ["T", { en: "T · technical", ar: "T · تقني", id: "T · teknis" }], ["K", { en: "K · care", ar: "K · دقة", id: "K · ketelitian" }], ["W", { en: "W · time", ar: "W · وقت", id: "W · waktu" }], ["A", { en: "A · instrument", ar: "A · جهاز", id: "A · alat" }]];
  Instr.task(document.getElementById("t3"), {
    id: "contest-3-cat",
    title: { en: "Sort the mistakes", ar: "صنّف الأخطاء", id: "Kelompokkan kesalahan" },
    inputs: [
      { id: "a", label: { en: "Saved the file as final2.asc, not as the task asked", ar: "حفظ الملف باسم final2.asc لا كما طلبت المهمة", id: "Menyimpan file sebagai final2.asc, bukan sesuai soal" }, options: CAT },
      { id: "b", label: { en: "Read 4.7 k as 47 k from the colour bands", ar: "قرأ 4.7 k على أنها 47 k من ألوان المقاومة", id: "Membaca 4,7 k sebagai 47 k dari gelang warna" }, options: CAT },
      { id: "c", label: { en: "Used the wrong formula for the gain", ar: "استخدم معادلة خاطئة للربح", id: "Memakai rumus gain yang salah" }, options: CAT },
      { id: "d", label: { en: "Did not finish state PAY: no time left", ar: "لم يُنهِ الحالة PAY: لا وقت متبقٍ", id: "Tidak selesai status PAY: waktu habis" }, options: CAT },
      { id: "e", label: { en: "The scope probe was set to ×10 but the scope to ×1", ar: "مجس الأوسيلوسكوب على ×10 والجهاز على ×1", id: "Probe osiloskop ×10 tetapi osiloskop ×1" }, options: CAT }
    ],
    checks: [["a", "P"], ["b", "K"], ["c", "T"], ["d", "W"], ["e", "A"]].map(function (p, i) { return { label: String(i + 1), test: function (c) { return c.val(p[0]) === p[1]; } }; })
  });
})();

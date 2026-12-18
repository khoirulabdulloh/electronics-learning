/* Contest prep, module 2 "Map a task to your training": the map of the chosen year, a blank template builder, tasks. */
(function () {
  "use strict";
  var C = Contest, t = I18N.t, esc = C.esc;
  var filter = document.getElementById("filter");

  function fillFilter() {
    var cur = filter.value || "all"; filter.innerHTML = "";
    var o = document.createElement("option"); o.value = "all"; o.textContent = t({ en: "All items", ar: "كل البنود", id: "Semua butir" }); filter.appendChild(o);
    var o2 = document.createElement("option"); o2.value = "gap"; o2.textContent = t({ en: "Only gaps", ar: "الفجوات فقط", id: "Hanya celah" }); filter.appendChild(o2);
    Object.keys(window.ContestComps).forEach(function (k) { var x = document.createElement("option"); x.value = k; x.textContent = k + " " + t(window.ContestComps[k]); filter.appendChild(x); });
    filter.value = cur;
  }
  function draw() {
    var d = C.data(), f = filter.value || "all", rows = "", n = 0, gaps = 0, total = d.items.length;
    d.items.forEach(function (it) { if (it.gap) gaps++; });
    d.items.forEach(function (it) {
      if (f === "gap" ? !it.gap : (f !== "all" && it.comp.indexOf(f) < 0)) return;
      n++;
      rows += "<tr><td><b>" + it.id + "</b></td><td>" + esc(t(it.what)) + "</td><td>" + it.comp.join(", ") + "</td><td>" +
        it.mods.map(function (m) { return "<div>" + C.modLink(m) + "</div>"; }).join("") +
        (it.gap ? '<div><span class="std">' + esc(t({ en: "gap", ar: "فجوة", id: "celah" })) + "</span> " + esc(t(it.gap)) + "</div>" : "") + "</td></tr>";
    });
    document.getElementById("map").innerHTML = '<div class="scroll"><table style="min-width:620px"><thead><tr><th>' + t({ en: "Item", ar: "البند", id: "Butir" }) + "</th><th>" + t({ en: "What it asks", ar: "ما يطلبه", id: "Yang diminta" }) + "</th><th>" + t({ en: "Skills", ar: "المهارات", id: "Keterampilan" }) + "</th><th>" + t({ en: "Train it here", ar: "درّبه هنا", id: "Latih di sini" }) + "</th></tr></thead><tbody>" + rows + "</tbody></table></div>";
    document.getElementById("cover").textContent = I18N.f({ en: "Shown: {n} of {total} items. Items with a gap: {g}. Every item has at least one lesson link.", ar: "المعروض: {n} من {total} بنداً. بنود فيها فجوة: {g}. لكل بند رابط درس واحد على الأقل.", id: "Tampil: {n} dari {total} butir. Butir dengan celah: {g}. Setiap butir punya minimal satu tautan pelajaran." }, { n: n, total: total, g: gaps });
    var ul = document.getElementById("missing"); ul.innerHTML = d.missing.map(function (m) { return "<li>" + esc(t(m)) + "</li>"; }).join("");
  }
  fillFilter(); draw();
  filter.addEventListener("change", draw);
  C.yearPicker(document.getElementById("yearbox"), draw);

  /* ---------- template builder (saved in the browser) ---------- */
  var KEY = "contest-builder", host = document.getElementById("builder"), rows = [];
  try { rows = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { rows = []; }
  if (!rows.length) rows = [{ item: "", comp: "K1", mod: "", gap: false }];
  function save() { try { localStorage.setItem(KEY, JSON.stringify(rows)); } catch (e) {} }
  function opts(list, cur, empty) {
    return (empty ? '<option value="">' + esc(empty) + "</option>" : "") + list.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === cur ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join("");
  }
  var COMPS = Object.keys(window.ContestComps).map(function (k) { return [k, k + " " + t(window.ContestComps[k])]; });
  var MODS = Object.keys(window.ContestMods).map(function (k) { return [k, t(window.ContestMods[k][1])]; });
  function render() {
    host.innerHTML = "";
    rows.forEach(function (r, i) {
      var div = document.createElement("div"); div.className = "cb-row";
      div.innerHTML = '<input type="text" value="' + esc(r.item) + '" placeholder="' + esc(t({ en: "Item (what the task asks)", ar: "البند (ما تطلبه المهمة)", id: "Butir (yang diminta soal)" })) + '" aria-label="item">' +
        '<select aria-label="skill">' + opts(COMPS, r.comp) + "</select>" +
        '<select aria-label="lesson">' + opts(MODS, r.mod, t({ en: "– lesson –", ar: "– درس –", id: "– pelajaran –" })) + "</select>" +
        '<span><label class="gap"><input type="checkbox"' + (r.gap ? " checked" : "") + "> " + esc(t({ en: "Gap", ar: "فجوة", id: "Celah" })) + '</label> <button type="button" class="del no-print" aria-label="delete">×</button></span>';
      var inp = div.querySelector('input[type="text"]'), sels = div.querySelectorAll("select"), chk = div.querySelector('input[type="checkbox"]');
      inp.addEventListener("input", function () { r.item = inp.value; inp.setAttribute("value", inp.value); save(); });
      sels[0].addEventListener("change", function () { r.comp = sels[0].value; Array.prototype.forEach.call(sels[0].options, function (o) { o.toggleAttribute("selected", o.value === r.comp); }); save(); });
      sels[1].addEventListener("change", function () { r.mod = sels[1].value; Array.prototype.forEach.call(sels[1].options, function (o) { o.toggleAttribute("selected", o.value === r.mod); }); save(); });
      chk.addEventListener("change", function () { r.gap = chk.checked; chk.toggleAttribute("checked", chk.checked); save(); });
      div.querySelector(".del").addEventListener("click", function () { rows.splice(i, 1); if (!rows.length) rows.push({ item: "", comp: "K1", mod: "", gap: false }); save(); render(); });
      host.appendChild(div);
    });
  }
  document.getElementById("cb-add").addEventListener("click", function () { rows.push({ item: "", comp: "K1", mod: "", gap: false }); save(); render(); });
  render();

  /* ---------- your turn 1: tag the items of a made-up task ---------- */
  var KOPT = Object.keys(window.ContestComps).map(function (k) { return [k, k + " " + t(window.ContestComps[k])]; });
  Instr.task(document.getElementById("t1"), {
    id: "contest-2-tag",
    title: { en: "Tag four new items", ar: "ضع وسوماً لأربعة بنود جديدة", id: "Beri tag empat butir baru" },
    html: { en: "<p>A made-up task for next year. Pick the main skill of each item.</p>", ar: "<p>مهمة مفترضة للعام القادم. اختر المهارة الرئيسية لكل بند.</p>", id: "<p>Soal rekaan untuk tahun depan. Pilih keterampilan utama tiap butir.</p>" },
    inputs: [
      { id: "a", label: { en: "Design an active filter and show its Bode plot", ar: "صمّم مرشحاً نشطاً وأظهر مخطط بود", id: "Rancang filter aktif dan tampilkan plot Bode" }, options: KOPT },
      { id: "b", label: { en: "Read the time from an I2C clock and show it on the LCD", ar: "اقرأ الوقت من ساعة I2C واعرضه على LCD", id: "Baca jam dari clock I2C dan tampilkan di LCD" }, options: KOPT },
      { id: "c", label: { en: "Find why the 5 V rail reads 0 V", ar: "اعثر على سبب قراءة خط 5 V صفراً", id: "Cari kenapa jalur 5 V terbaca 0 V" }, options: KOPT },
      { id: "d", label: { en: "Solder a 0603 resistor to the IPC standard", ar: "الحم مقاومة 0603 حسب معيار IPC", id: "Solder resistor 0603 sesuai standar IPC" }, options: KOPT }
    ],
    checks: [["a", "K4"], ["b", "K11"], ["c", "K12"], ["d", "K9"]].map(function (p, i) { return { label: String(i + 1), test: function (c) { return c.val(p[0]) === p[1]; } }; }),
    hints: [{ en: "Look at the list in the first step of the table: K4 op-amps, K9 soldering, K11 embedded, K12 fault finding.", ar: "انظر إلى القائمة: K4 مضخمات تشغيلية، K9 لحام، K11 مضمّنة، K12 إيجاد أعطال.", id: "Lihat daftarnya: K4 op-amp, K9 solder, K11 embedded, K12 fault finding." }]
  });

  /* ---------- your turn 2: pick the lesson ---------- */
  var LES = ["basics4", "design4", "emb2", "emb3", "fault2", "asm2", "instr4"].map(function (k) { return [k, t(window.ContestMods[k][1])]; });
  Instr.task(document.getElementById("t2"), {
    id: "contest-2-lesson",
    title: { en: "Pick the lesson to train first", ar: "اختر الدرس الذي تدرّب عليه أولاً", id: "Pilih pelajaran untuk dilatih dulu" },
    inputs: [
      { id: "a", label: { en: "Read a register of an I2C chip", ar: "قراءة سجل من شريحة I2C", id: "Membaca register chip I2C" }, options: LES },
      { id: "b", label: { en: "The MCU does not start: the reset line is stuck", ar: "المتحكم لا يبدأ: خط reset عالق", id: "MCU tidak mulai: jalur reset macet" }, options: LES },
      { id: "c", label: { en: "A program with ten states and many timers", ar: "برنامج بعشر حالات ومؤقتات كثيرة", id: "Program dengan sepuluh status dan banyak timer" }, options: LES }
    ],
    checks: [{ label: "1", test: function (c) { return c.val("a") === "emb2"; } }, { label: "2", test: function (c) { return c.val("b") === "fault2"; } }, { label: "3", test: function (c) { return c.val("c") === "emb3"; } }]
  });

  /* ---------- your turn 3: order the six steps ---------- */
  var ST = [
    { id: "read", text: { en: "Read the task and the marking scheme", ar: "اقرأ المهمة وجدول التقييم", id: "Baca soal dan marking scheme" } },
    { id: "split", text: { en: "Split big items into small ones", ar: "قسّم البنود الكبيرة إلى صغيرة", id: "Pecah butir besar jadi kecil" } },
    { id: "tag", text: { en: "Tag each item with a skill group", ar: "ضع وسماً لكل بند بمجموعة مهارة", id: "Beri tag kelompok keterampilan tiap butir" } },
    { id: "link", text: { en: "Link each item to lessons", ar: "اربط كل بند بدروس", id: "Tautkan tiap butir ke pelajaran" } },
    { id: "gap", text: { en: "Mark the gaps", ar: "علّم الفجوات", id: "Tandai celah" } },
    { id: "keep", text: { en: "Keep the old task as a mock test", ar: "احتفظ بالمهمة القديمة كاختبار تجريبي", id: "Simpan soal lama sebagai mock test" } }
  ];
  Instr.task(document.getElementById("t3"), {
    id: "contest-2-order",
    title: { en: "Put the six steps in order", ar: "رتّب الخطوات الست", id: "Urutkan enam langkah" },
    setup: function (slot) { var d = document.createElement("div"); slot.appendChild(d); return Practice.order(d, { items: ST, start: ["gap", "read", "keep", "tag", "link", "split"] }); },
    checks: [
      { label: { en: "Read first, then split", ar: "اقرأ أولاً ثم قسّم", id: "Baca dulu, lalu pecah" }, test: function (c) { var o = c.inst.state().order; return o[0] === "read" && o[1] === "split"; } },
      { label: { en: "Tag, link, then gaps", ar: "وسم، ربط، ثم الفجوات", id: "Tag, tautkan, lalu celah" }, test: function (c) { var o = c.inst.state().order; return o[2] === "tag" && o[3] === "link" && o[4] === "gap"; } },
      { label: { en: "Old task last", ar: "المهمة القديمة أخيراً", id: "Soal lama terakhir" }, test: function (c) { return c.inst.state().order[5] === "keep"; } }
    ]
  });

  /* ---------- level up (answers come from the data, so they stay true for every year) ---------- */
  var MODOPT = ["emb1", "emb2", "emb3", "emb4", "emb5"].map(function (k) { return [k, t(window.ContestMods[k][1])]; });
  Instr.task(document.getElementById("l1"), {
    id: "contest-2-l1",
    title: { en: "Two items, one lesson", ar: "بندان، درس واحد", id: "Dua butir, satu pelajaran" },
    html: { en: "<p>Find the items B1-T5 and B1-T6 in the table. Which lesson do both of them use?</p>", ar: "<p>ابحث عن البندين B1-T5 وB1-T6 في الجدول. أي درس يستخدمانه معاً؟</p>", id: "<p>Cari butir B1-T5 dan B1-T6 di tabel. Pelajaran mana yang dipakai keduanya?</p>" },
    inputs: [{ id: "m", label: { en: "Lesson", ar: "الدرس", id: "Pelajaran" }, options: MODOPT }],
    checks: [{ label: { en: "Shared lesson", ar: "الدرس المشترك", id: "Pelajaran bersama" }, test: function (c) {
      var d = C.data(), a = d.items.filter(function (x) { return x.id === "B1-T5"; })[0], b = d.items.filter(function (x) { return x.id === "B1-T6"; })[0];
      if (!a || !b) return true; return a.mods.indexOf(c.val("m")) >= 0 && b.mods.indexOf(c.val("m")) >= 0;
    } }]
  });
  Instr.task(document.getElementById("l2"), {
    id: "contest-2-l2",
    title: { en: "Count the gaps", ar: "عُدّ الفجوات", id: "Hitung celahnya" },
    html: { en: "<p>Choose \"Only gaps\" in the filter of step 3. How many items have a gap?</p>", ar: "<p>اختر \"الفجوات فقط\" في مرشح الخطوة 3. كم بنداً فيه فجوة؟</p>", id: "<p>Pilih \"Hanya celah\" di filter langkah 3. Berapa butir yang punya celah?</p>" },
    inputs: [{ id: "n", label: { en: "Items with a gap", ar: "بنود فيها فجوة", id: "Butir dengan celah" }, placeholder: "0" }],
    checks: [{ label: { en: "Count", ar: "العدد", id: "Jumlah" }, test: function (c) { return C.num(c.val("n")) === C.data().items.filter(function (x) { return x.gap; }).length; } }]
  });
  Instr.task(document.getElementById("l3"), {
    id: "contest-2-l3",
    title: { en: "The most used skill group", ar: "مجموعة المهارة الأكثر استخداماً", id: "Kelompok keterampilan paling sering" },
    html: { en: "<p>Use the filter to count the items of each group. Which group appears in the most items?</p>", ar: "<p>استخدم المرشح لعدّ بنود كل مجموعة. أي مجموعة تظهر في أكثر البنود؟</p>", id: "<p>Pakai filter untuk menghitung butir tiap kelompok. Kelompok mana yang muncul di paling banyak butir?</p>" },
    inputs: [{ id: "k", label: { en: "Group", ar: "المجموعة", id: "Kelompok" }, options: KOPT }],
    checks: [{ label: { en: "Most items", ar: "أكثر البنود", id: "Butir terbanyak" }, test: function (c) {
      var cnt = {}, mx = 0; C.data().items.forEach(function (x) { x.comp.forEach(function (k) { cnt[k] = (cnt[k] || 0) + 1; if (cnt[k] > mx) mx = cnt[k]; }); });
      return cnt[c.val("k")] === mx;
    } }],
    hints: [{ en: "Fault finding (K12) shows up in every C1 item.", ar: "إيجاد الأعطال (K12) يظهر في كل بنود C1.", id: "Fault finding (K12) muncul di semua butir C1." }]
  });
})();

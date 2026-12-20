/* Digital electronics, module 1 "Digital logic and gates": the gate bench and the checked tasks. */
(function () {
  "use strict";
  var T = window.I18N ? window.I18N.t : function (o) { return o.en; };
  var Q = Bench.checkQ;
  var GATES = {
    NOT: function (a) { return a ? 0 : 1; },
    AND: function (a, b) { return a & b; },
    OR: function (a, b) { return a | b; },
    NAND: function (a, b) { return (a & b) ? 0 : 1; },
    NOR: function (a, b) { return (a | b) ? 0 : 1; },
    XOR: function (a, b) { return a ^ b; }
  };
  var NAMES = ["NOT", "AND", "OR", "NAND", "NOR", "XOR"];

  /* gate symbol, body from x = 180 to 260, y = 70 to 150 */
  function gateSvg(g) {
    var s = "", inv = g === "NOT" || g === "NAND" || g === "NOR", end = 260;
    if (g === "NOT") s = '<path d="M190 70 L250 110 L190 150 Z" fill="#F5F9FD" stroke="#1B2A41" stroke-width="4"/>', end = 250;
    else if (g === "AND" || g === "NAND") s = '<path d="M180 70 H220 A40 40 0 0 1 220 150 H180 Z" fill="#F5F9FD" stroke="#1B2A41" stroke-width="4"/>';
    else {
      s = '<path d="M176 70 Q200 110 176 150 Q236 150 262 110 Q236 70 176 70 Z" fill="#F5F9FD" stroke="#1B2A41" stroke-width="4"/>';
      if (g === "XOR") s += '<path d="M164 70 Q188 110 164 150" fill="none" stroke="#1B2A41" stroke-width="4"/>';
      end = 262;
    }
    if (inv) { s += '<circle cx="' + (end + 8) + '" cy="110" r="8" fill="#fff" stroke="#1B2A41" stroke-width="3"/>'; end += 16; }
    return { body: s, end: end };
  }

  /* ---------- try it ---------- */
  var box = document.getElementById("gateTry");
  var pic = document.createElement("div"); box.appendChild(pic);
  var bench = document.createElement("div"); bench.className = "bench"; box.appendChild(bench);
  var row = document.createElement("div"); row.className = "lab-row"; bench.appendChild(row);
  var tbl = document.createElement("div"); tbl.className = "scroll"; box.appendChild(tbl);
  var seen = {};
  var sG = Bench.slider(bench, { label: { en: "Gate", ar: "البوابة", id: "Gerbang" }, list: [0, 1, 2, 3, 4, 5], value: 1, fmt: function (i) { return NAMES[i]; }, onInput: draw });
  var swA = Bench.toggle(row, { label: "A", on: false, onText: "1", offText: "0", onInput: draw });
  var swB = Bench.toggle(row, { label: "B", on: false, onText: "1", offText: "0", onInput: draw });
  function draw() {
    var g = NAMES[sG.get()], a = swA.get() ? 1 : 0, b = swB.get() ? 1 : 0, one = g === "NOT", y = GATES[g](a, b);
    seen[g] = seen[g] || {}; seen[g][one ? String(a) : "" + a + b] = 1;
    swB.el.style.visibility = one ? "hidden" : "";
    var sym = gateSvg(g), lineA = one ? '<path d="M60 110 H190" stroke="#1B2A41" stroke-width="4"/>' : '<path d="M60 85 H' + (g === "XOR" ? 172 : 184) + ' M60 135 H' + (g === "XOR" ? 172 : 184) + '" stroke="#1B2A41" stroke-width="4"/>';
    function sw(cy, v, n) { return '<circle cx="44" cy="' + cy + '" r="17" fill="' + (v ? "#F5D90A" : "#E3E8EF") + '" stroke="#1B2A41" stroke-width="3"/><text x="44" y="' + (cy + 6) + '" font-size="17" font-weight="800" fill="#1B2A41" text-anchor="middle">' + v + '</text><text x="16" y="' + (cy + 6) + '" font-size="15" font-weight="800" fill="#2563C9" text-anchor="middle">' + n + "</text>"; }
    pic.innerHTML = '<svg class="bench-pic" viewBox="0 0 440 220" role="img" aria-label="' + g + ' gate with inputs and an output LED." data-label-ar="بوابة ' + g + ' مع المداخل و LED للخرج." data-label-id="Gerbang ' + g + ' dengan input dan LED output.">' +
      lineA + sym.body + '<path d="M' + sym.end + ' 110 H360" stroke="#1B2A41" stroke-width="4"/>' +
      (one ? sw(110, a, "A") : sw(85, a, "A") + sw(135, b, "B")) +
      '<circle cx="385" cy="110" r="34" fill="#E2412E" opacity="' + (y ? 0.3 : 0) + '"/><circle cx="385" cy="110" r="20" fill="' + (y ? "#E2412E" : "#F2D4D0") + '" stroke="#1B2A41" stroke-width="3"/>' +
      '<text x="385" y="170" font-size="17" font-weight="800" fill="#1B2A41" text-anchor="middle">Y = ' + y + "</text>" +
      '<text x="' + (one ? 220 : 222) + '" y="190" font-size="18" font-weight="800" fill="#2563C9" text-anchor="middle">' + g + "</text></svg>";
    var rows = one ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]];
    var h = '<table class="ltr" style="min-width:240px"><thead><tr><th>A</th>' + (one ? "" : "<th>B</th>") + "<th>Y</th></tr></thead><tbody>";
    rows.forEach(function (r) {
      var k = r.join(""), cur = one ? r[0] === a : (r[0] === a && r[1] === b), known = seen[g][k];
      h += '<tr style="' + (cur ? "background:#FFF6C7;font-weight:800" : "") + '"><td>' + r.join("</td><td>") + "</td><td>" + (known ? GATES[g](r[0], r[1]) : "?") + "</td></tr>";
    });
    tbl.innerHTML = h + "</tbody></table>";
  }
  draw();

  var B01 = [["0", "0"], ["1", "1"]];
  function sel(id, label) { return { id: id, label: label, options: B01 }; }

  /* ---------- your turn ---------- */
  var ROWS = ["00", "01", "10", "11"];
  Instr.task(document.getElementById("t1"), {
    id: "digital-1-mystery",
    title: { en: "The mystery gate", ar: "البوابة الغامضة", id: "Gerbang misterius" },
    html: { en: "<p>A gate gives 1 <b>only when both inputs are 0</b>. Fill its truth table and name it.</p>", ar: "<p>بوابة تعطي 1 <b>فقط عندما يكون المدخلان 0</b>. املأ جدول حقيقتها وسمّها.</p>", id: "<p>Sebuah gerbang memberi 1 <b>hanya kalau kedua input 0</b>. Isi tabel kebenarannya dan sebutkan namanya.</p>" },
    example: "A B | Y\n0 0 | 1\n…",
    inputs: ROWS.map(function (r) { return sel("y" + r, "A=" + r[0] + " B=" + r[1]); }).concat([{ id: "n", label: { en: "Name", ar: "الاسم", id: "Nama" }, options: NAMES.slice(1).map(function (n) { return [n, n]; }) }]),
    checks: [
      { label: { en: "Truth table", ar: "جدول الحقيقة", id: "Tabel kebenaran" }, test: function (c) { return ROWS.every(function (r) { return c.val("y" + r) === String(GATES.NOR(+r[0], +r[1])); }); } },
      { label: { en: "Name", ar: "الاسم", id: "Nama" }, test: function (c) { return c.val("n") === "NOR" || (c.val("n") === "NAND" ? { en: "NAND gives 0 only when both are 1. Look again.", ar: "‏NAND تعطي 0 فقط عندما يكون الاثنان 1. انظر مرة أخرى.", id: "NAND memberi 0 hanya kalau keduanya 1. Lihat lagi." } : false); } }
    ],
    hints: [{ en: "It is OR with a NOT after it.", ar: "إنها OR يتبعها NOT.", id: "Itu OR yang diikuti NOT." }]
  });

  var TA = [0, 1, 1, 0, 1, 0], TB = [0, 0, 1, 1, 1, 0];
  function wave(bits, y0, col) { var d = "M30 " + (y0 + (bits[0] ? 0 : 30)); bits.forEach(function (v, i) { var x = 30 + i * 70, y = y0 + (v ? 0 : 30); d += " V" + y + " H" + (x + 70); }); return '<path d="' + d + '" stroke="' + col + '" stroke-width="3" fill="none"/>'; }
  Instr.task(document.getElementById("t2"), {
    id: "digital-1-timing",
    title: { en: "XOR from a timing diagram", ar: "‏XOR من مخطط التوقيت", id: "XOR dari diagram waktu" },
    html: { en: "<p>A and B go into an XOR gate. Read the six slices and give Y in each one.</p>", ar: "<p>A و B يدخلان بوابة XOR. اقرأ الشرائح الست وأعطِ Y في كل واحدة.</p>", id: "<p>A dan B masuk ke gerbang XOR. Baca enam irisan dan beri Y di setiap irisan.</p>" },
    example: "slice 1: Y = 0",
    setup: function (slot) {
      var g = "";
      for (var i = 0; i <= 6; i++) g += '<path d="M' + (30 + i * 70) + ' 10 V140" stroke="#E3E8EF"/>';
      for (var j = 0; j < 6; j++) g += '<text x="' + (65 + j * 70) + '" y="156" font-size="13" font-weight="700" fill="#5A6B82" text-anchor="middle">' + (j + 1) + "</text>";
      slot.innerHTML = '<svg class="bench-pic" viewBox="0 0 480 164" role="img" aria-label="Timing diagram, six slices. A: 0 1 1 0 1 0. B: 0 0 1 1 1 0.">' + g + wave(TA, 20, "#2563C9") + wave(TB, 90, "#D9621E") +
        '<text x="12" y="44" font-size="15" font-weight="800" fill="#2563C9">A</text><text x="12" y="114" font-size="15" font-weight="800" fill="#D9621E">B</text></svg>';
    },
    inputs: TA.map(function (v, i) { return sel("s" + i, T({ en: "Slice ", ar: "الشريحة ", id: "Irisan " }) + (i + 1)); }),
    checks: [{ label: { en: "Y in all six slices", ar: "Y في الشرائح الست", id: "Y di keenam irisan" }, test: function (c) {
      var wrong = []; TA.forEach(function (v, i) { if (c.val("s" + i) !== String(v ^ TB[i])) wrong.push(i + 1); });
      return !wrong.length || T({ en: "Check slice ", ar: "افحص الشريحة ", id: "Cek irisan " }) + wrong.join(", ");
    } }],
    hints: [{ en: "XOR: 1 where A and B are different.", ar: "‏XOR: ‏1 حيث يختلف A و B.", id: "XOR: 1 kalau A dan B berbeda." }]
  });

  var CR = [[1, 1, 0], [1, 0, 0], [0, 0, 1], [0, 1, 0]];
  Instr.task(document.getElementById("t3"), {
    id: "digital-1-combo",
    title: { en: "Two gates together", ar: "بوابتان معاً", id: "Dua gerbang bersama" },
    html: { en: "<p>Y = (A AND B) OR C. Work out Y for these four inputs.</p>", ar: "<p>Y = (A AND B) OR C. احسب Y لهذه المداخل الأربعة.</p>", id: "<p>Y = (A AND B) OR C. Hitung Y untuk empat input ini.</p>" },
    example: "A=1 B=1 C=0 → Y = 1",
    inputs: CR.map(function (r, i) { return sel("c" + i, "A=" + r[0] + " B=" + r[1] + " C=" + r[2]); }),
    checks: CR.map(function (r, i) { return { label: "A=" + r[0] + " B=" + r[1] + " C=" + r[2], test: function (c) { return c.val("c" + i) === String((r[0] & r[1]) | r[2]); } }; }),
    hints: [{ en: "First the bracket (AND), then OR with C.", ar: "أولاً القوس (AND)، ثم OR مع C.", id: "Pertama kurung (AND), lalu OR dengan C." }]
  });

  Instr.task(document.getElementById("t4"), {
    id: "digital-1-float",
    title: { en: "A button on a CMOS input", ar: "زر على مدخل CMOS", id: "Tombol pada input CMOS" },
    html: { en: "<p>A button connects a 4081 input to +9 V when pressed. When it is not pressed, the input must be 0. What do you add? And what do you do with the unused inputs of the chip?</p>", ar: "<p>زر يصل مدخل 4081 بـ +9 V عند الضغط. عندما لا يُضغط، يجب أن يكون المدخل 0. ماذا تضيف؟ وماذا تفعل بالمداخل غير المستخدمة في الشريحة؟</p>", id: "<p>Tombol menyambung input 4081 ke +9 V saat ditekan. Saat tidak ditekan, input harus 0. Apa yang kamu tambahkan? Dan apa yang dilakukan pada input chip yang tidak dipakai?</p>" },
    inputs: [
      { id: "a", label: { en: "Add", ar: "أضف", id: "Tambahkan" }, options: [["none", { en: "nothing, open means 0", ar: "لا شيء، المفتوح يعني 0", id: "tidak ada, terbuka berarti 0" }], ["pd", { en: "10 kΩ from the input to GND", ar: "‏10 kΩ من المدخل إلى GND", id: "10 kΩ dari input ke GND" }], ["pu", { en: "10 kΩ from the input to +9 V", ar: "‏10 kΩ من المدخل إلى +9 V", id: "10 kΩ dari input ke +9 V" }]] },
      { id: "u", label: { en: "Unused inputs", ar: "المداخل غير المستخدمة", id: "Input tak terpakai" }, options: [["open", { en: "leave them open", ar: "اتركها مفتوحة", id: "biarkan terbuka" }], ["tie", { en: "connect them to GND or VDD", ar: "صِلها بـ GND أو VDD", id: "sambung ke GND atau VDD" }]] }
    ],
    checks: [
      { label: { en: "Pull-down", ar: "مقاومة خفض", id: "Pull-down" }, test: function (c) { var v = c.val("a"); return v === "pd" || (v === "none" ? { en: "An open CMOS input floats: it can read 0 or 1.", ar: "مدخل CMOS المفتوح عائم: قد يقرأ 0 أو 1.", id: "Input CMOS terbuka mengambang: bisa terbaca 0 atau 1." } : v === "pu" ? { en: "Then the input is always 1.", ar: "عندها يكون المدخل 1 دائماً.", id: "Maka input selalu 1." } : false); } },
      { label: { en: "Unused inputs", ar: "المداخل غير المستخدمة", id: "Input tak terpakai" }, test: function (c) { return c.val("u") === "tie"; } }
    ],
    hints: [{ en: "The resistor holds the input at 0 until the button pulls it to 1.", ar: "المقاومة تثبّت المدخل على 0 حتى يسحبه الزر إلى 1.", id: "Resistor menahan input di 0 sampai tombol menariknya ke 1." }]
  });

  /* ---------- level up ---------- */
  var GO = ["AND", "OR", "NOT", "XOR"].map(function (n) { return [n, n]; });
  Instr.task(document.getElementById("l1"), {
    id: "digital-1-l1",
    title: { en: "Sentences into gates", ar: "جمل إلى بوابات", id: "Kalimat menjadi gerbang" },
    html: { en: "<p>a) The alarm rings if the door is open or the window is open. b) The car beeps if the key is in and the door is open. c) The fan runs when the switch is NOT on \"off\".</p>", ar: "<p>أ) الإنذار يرن إذا كان الباب مفتوحاً أو النافذة مفتوحة. ب) السيارة تصفّر إذا كان المفتاح في مكانه والباب مفتوحاً. ج) المروحة تعمل عندما لا يكون المفتاح على \"إيقاف\".</p>", id: "<p>a) Alarm berbunyi kalau pintu terbuka atau jendela terbuka. b) Mobil berbunyi kalau kunci terpasang dan pintu terbuka. c) Kipas berputar saat saklar TIDAK di \"mati\".</p>" },
    inputs: [{ id: "a", label: "a)", options: GO }, { id: "b", label: "b)", options: GO }, { id: "c", label: "c)", options: GO }],
    checks: [
      { label: "a)", test: function (c) { return c.val("a") === "OR"; } },
      { label: "b)", test: function (c) { return c.val("b") === "AND"; } },
      { label: "c)", test: function (c) { return c.val("c") === "NOT"; } }
    ],
    hints: [{ en: "The joining word tells you: or → OR, and → AND, not → NOT.", ar: "كلمة الربط تخبرك: أو ← OR، و ← AND، ليس ← NOT.", id: "Kata penghubung memberi tahu: atau → OR, dan → AND, tidak → NOT." }]
  });

  Instr.task(document.getElementById("l2"), {
    id: "digital-1-l2",
    title: { en: "Everything from NAND", ar: "كل شيء من NAND", id: "Semua dari NAND" },
    html: { en: "<p>How many 2-input NAND gates do you need for: a) NOT (join both inputs), b) AND, c) OR?</p>", ar: "<p>كم بوابة NAND بمدخلين تحتاج لـ: أ) NOT (صِل المدخلين معاً)، ب) AND، ج) OR؟</p>", id: "<p>Berapa gerbang NAND 2-input yang dibutuhkan untuk: a) NOT (gabung kedua input), b) AND, c) OR?</p>" },
    example: "a) 1",
    inputs: [{ id: "a", label: "a) NOT", placeholder: "" }, { id: "b", label: "b) AND", placeholder: "" }, { id: "c", label: "c) OR", placeholder: "" }],
    checks: [
      { label: "NOT", test: function (c) { return Q(c, "a", 1, "", 0.001); } },
      { label: "AND = NAND + NOT", test: function (c) { return Q(c, "b", 2, "", 0.001); } },
      { label: "OR = NOT A, NOT B, NAND", test: function (c) { return Q(c, "c", 3, "", 0.001); } }
    ],
    hints: [{ en: "OR: invert both inputs first, then NAND them (De Morgan).", ar: "‏OR: اعكس المدخلين أولاً، ثم أدخلهما في NAND (دي مورغان).", id: "OR: balik kedua input dulu, lalu NAND-kan (De Morgan)." }]
  });

  Instr.task(document.getElementById("l3"), {
    id: "digital-1-l3",
    title: { en: "Logic levels between two systems", ar: "المستويات المنطقية بين نظامين", id: "Level logika antara dua sistem" },
    html: { en: "<p>A CMOS 4000 chip runs on V<sub>DD</sub> = 10 V. Work out the lowest valid HIGH (70 %) and the highest valid LOW (30 %). A 5 V board sends HIGH = 5 V to it. Is that a valid 1?</p>", ar: "<p>شريحة CMOS 4000 تعمل على V<sub>DD</sub> = 10 V. احسب أدنى HIGH صحيح (70 %) وأعلى LOW صحيح (30 %). لوحة 5 V ترسل إليها HIGH = 5 V. هل هذا 1 صحيح؟</p>", id: "<p>Chip CMOS 4000 bekerja pada V<sub>DD</sub> = 10 V. Hitung HIGH sah terendah (70 %) dan LOW sah tertinggi (30 %). Papan 5 V mengirim HIGH = 5 V. Apakah itu 1 yang sah?</p>" },
    example: "VIH = 7 V   VIL = … V",
    inputs: [{ id: "h", label: "VIH min", placeholder: "V" }, { id: "l", label: "VIL max", placeholder: "V" }, { id: "v", label: { en: "5 V is …", ar: "‏5 V هو …", id: "5 V adalah …" }, options: [["one", { en: "a valid 1", ar: "‏1 صحيح", id: "1 yang sah" }], ["zero", { en: "a valid 0", ar: "‏0 صحيح", id: "0 yang sah" }], ["undef", { en: "not defined: use a level shifter", ar: "غير محدد: استخدم محوّل مستوى", id: "tidak pasti: pakai level shifter" }]] }],
    checks: [
      { label: "VIH = 0.7 × VDD", test: function (c) { return Q(c, "h", 7, "V"); } },
      { label: "VIL = 0.3 × VDD", test: function (c) { return Q(c, "l", 3, "V"); } },
      { label: { en: "Verdict", ar: "الحكم", id: "Keputusan" }, test: function (c) { return c.val("v") === "undef"; } }
    ],
    hints: [{ en: "5 V is between 3 V and 7 V.", ar: "‏5 V بين 3 V و 7 V.", id: "5 V ada di antara 3 V dan 7 V." }]
  });
})();

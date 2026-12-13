/* Module 1 "Bits and registers": the two labs and the code tasks. Texts in three languages (assets/i18n.js). */
(function () {
  "use strict";
  var T = window.I18N ? window.I18N.t : function (o) { return o.en; };
  function hex(v) { return "0x" + (v < 16 ? "0" : "") + v.toString(16).toUpperCase(); }
  function bin(v) { return ("0000000" + v.toString(2)).slice(-8); }

  /* a row of 8 switches (bit 7 on the left) */
  function bitRow(box, get, set, opts) {
    opts = opts || {};
    var btns = [];
    for (var b = 7; b >= 0; b--) {
      (function (bit) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.innerHTML = "<b></b><small>bit " + bit + "</small>" + (opts.weights ? "<small>" + (1 << bit) + "</small>" : "");
        btn.setAttribute("aria-label", "bit " + bit);
        btn.addEventListener("click", function () { set(get() ^ (1 << bit)); });
        box.appendChild(btn);
        btns[bit] = btn;
        if (bit === 4) { var g = document.createElement("span"); g.className = "gap"; box.appendChild(g); }
      })(b);
    }
    return function draw(changed) {
      var v = get();
      for (var k = 0; k < 8; k++) {
        var on = !!(v & (1 << k));
        btns[k].querySelector("b").textContent = on ? "1" : "0";
        btns[k].setAttribute("aria-pressed", on ? "true" : "false");
        btns[k].classList.toggle("hl", !!(changed && changed & (1 << k)));
      }
    };
  }

  /* ---------- lab 1: the drawer ---------- */
  var dv = 0xB1, goals = [0x0F, 128, 0xA5, 255], reached = {};
  var dBox = document.getElementById("drawer");
  var drawDrawer = bitRow(dBox, function () { return dv; }, function (v) { dv = v & 255; showDrawer(); }, { weights: true });
  var gBox = document.getElementById("goals");
  goals.forEach(function (g) {
    var s = document.createElement("span");
    s.setAttribute("data-g", g);
    s.textContent = g === 128 ? "128" : g === 255 ? "255" : hex(g);
    gBox.appendChild(s);
  });
  function showDrawer() {
    drawDrawer();
    document.getElementById("drawerOut").innerHTML =
      "<span><i>DEC</i>" + dv + "</span><span><i>HEX</i>" + hex(dv) + "</span><span><i>BIN</i>0b" + bin(dv) + "</span>";
    document.getElementById("drawerCode").textContent = "byte drawer = 0b" + bin(dv) + ";   // " + hex(dv) + " = " + dv;
    if (goals.indexOf(dv) >= 0) reached[dv] = true;
    gBox.querySelectorAll("span").forEach(function (s) {
      var ok = !!reached[+s.getAttribute("data-g")];
      s.classList.toggle("ok", ok);
      s.textContent = s.textContent.replace(/ ✓$/, "") + (ok ? " ✓" : "");
    });
  }
  document.getElementById("dClear").addEventListener("click", function () { dv = 0; showDrawer(); });
  document.getElementById("dAll").addEventListener("click", function () { dv = 255; showDrawer(); });
  showDrawer();

  /* ---------- lab 2: the mask tool ---------- */
  var reg = 0x01, mask = 0x08;
  var drawReg = bitRow(document.getElementById("reg"), function () { return reg; }, function (v) { reg = v & 255; showOp(); });
  var drawMask = bitRow(document.getElementById("mask"), function () { return mask; }, function (v) { mask = v & 255; showOp(); });
  var opSel = document.getElementById("op"), note = document.getElementById("opNote"), code = document.getElementById("opCode");
  var NOTES = {
    set: { en: "OR: every bit that is 1 in the mask becomes 1. The other bits stay.", ar: "OR: كل بت قيمته 1 في القناع يصبح 1. البتات الأخرى لا تتغير.", id: "OR: setiap bit yang 1 di mask menjadi 1. Bit lain tetap." },
    clear: { en: "AND with the opposite mask (~): every bit that is 1 in the mask becomes 0. The other bits stay.", ar: "AND مع القناع المعكوس (~): كل بت قيمته 1 في القناع يصبح 0. البتات الأخرى لا تتغير.", id: "AND dengan mask terbalik (~): setiap bit yang 1 di mask menjadi 0. Bit lain tetap." },
    toggle: { en: "XOR: every bit that is 1 in the mask flips (0 → 1, 1 → 0). The other bits stay.", ar: "XOR: كل بت قيمته 1 في القناع ينقلب (0 ← 1، 1 ← 0). البتات الأخرى لا تتغير.", id: "XOR: setiap bit yang 1 di mask dibalik (0 → 1, 1 → 0). Bit lain tetap." },
    shl: { en: "Shift left: every bit moves one place to the left. A 0 comes in on the right. The number doubles.", ar: "الإزاحة لليسار: كل بت يتحرك مكاناً واحداً لليسار. يدخل 0 من اليمين. الرقم يتضاعف.", id: "Geser kiri: setiap bit pindah satu tempat ke kiri. Angka 0 masuk dari kanan. Nilainya jadi 2 kali." },
    shr: { en: "Shift right: every bit moves one place to the right. Bit 0 falls out. The number is halved.", ar: "الإزاحة لليمين: كل بت يتحرك مكاناً واحداً لليمين. البت 0 يخرج. الرقم ينقسم على 2.", id: "Geser kanan: setiap bit pindah satu tempat ke kanan. Bit 0 jatuh keluar. Nilainya jadi setengah." }
  };
  function showOp(changed, extra) {
    drawReg(changed); drawMask();
    document.getElementById("regHex").textContent = hex(reg);
    document.getElementById("maskHex").textContent = hex(mask);
    if (extra) { code.textContent = extra.code; note.textContent = extra.note; }
  }
  opSel.addEventListener("change", function () { showOp(0, { code: "", note: "" }); });
  document.getElementById("doOp").addEventListener("click", function () {
    var op = opSel.value, before = reg, c = "", n = "";
    if (op === "read") {
      var r = reg & mask;
      c = "byte result = reg & 0b" + bin(mask) + ";   // = 0b" + bin(r) + " (" + hex(r) + ")";
      n = T(r ? { en: "The result is not 0, so at least one chosen bit is ON. The drawer did not change.", ar: "النتيجة ليست 0، إذن بت واحد على الأقل من البتات المختارة يعمل. الدرج لم يتغير.", id: "Hasilnya bukan 0, jadi minimal satu bit yang dipilih NYALA. Laci tidak berubah." }
        : { en: "The result is 0, so the chosen bits are all OFF. The drawer did not change.", ar: "النتيجة 0، إذن كل البتات المختارة مطفأة. الدرج لم يتغير.", id: "Hasilnya 0, jadi semua bit yang dipilih MATI. Laci tidak berubah." });
      showOp(mask, { code: c, note: n });
      return;
    }
    if (op === "set") { reg |= mask; c = "reg |= 0b" + bin(mask) + ";"; }
    if (op === "clear") { reg &= ~mask & 255; c = "reg &= ~0b" + bin(mask) + ";"; }
    if (op === "toggle") { reg ^= mask; c = "reg ^= 0b" + bin(mask) + ";"; }
    if (op === "shl") { reg = (reg << 1) & 255; c = "reg <<= 1;"; }
    if (op === "shr") { reg = reg >> 1; c = "reg >>= 1;"; }
    c += "   // reg = 0b" + bin(reg) + " (" + hex(reg) + ")";
    showOp(before ^ reg, { code: c, note: T(NOTES[op]) });
  });
  showOp(0, { code: "", note: T({ en: "Choose a mask, pick what to do, then press Do it.", ar: "اختر قناعاً، ثم اختر العملية، ثم اضغط نفّذ.", id: "Pilih mask, pilih operasi, lalu tekan Jalankan." }) });

  /* ---------- tasks ---------- */
  if (!window.TaskKit) return;
  function swap(re, val) { return function (code) { return re.test(code) ? code.replace(re, "$1" + val) : null; }; }

  TaskKit.mount(document.getElementById("t1"), {
    id: "embedded-1-show-byte",
    title: { en: "Show one byte three ways", ar: "اعرض بايتاً واحداً بثلاث طرق", id: "Tampilkan satu byte dengan tiga cara" },
    html: {
      en: "<p>The variable <code>drawer</code> holds <code>0xB1</code>. Print it as a normal number, in hex and in binary. Put a label in front of each line.</p>",
      ar: "<p>المتغير <code>drawer</code> يحمل <code>0xB1</code>. اطبعه كرقم عادي، ثم بالـ hex، ثم بالـ binary. ضع عنواناً قبل كل سطر.</p>",
      id: "<p>Variabel <code>drawer</code> berisi <code>0xB1</code>. Cetak sebagai angka biasa, dalam hex, dan dalam biner. Beri label di depan setiap baris.</p>"
    },
    example: "DEC: 177\nHEX: B1\nBIN: 10110001",
    starter: "void setup() {\n  Serial.begin(9600);\n  byte drawer = 0xB1;\n  // print drawer as DEC, HEX and BIN\n\n}\n\nvoid loop() {\n}\n",
    run: { loops: 1 },
    hints: [
      { en: "Print the label first: <code>Serial.print(\"HEX: \");</code>", ar: "اطبع العنوان أولاً: <code>Serial.print(\"HEX: \");</code>", id: "Cetak labelnya dulu: <code>Serial.print(\"HEX: \");</code>" },
      { en: "Then the value with a second number: <code>Serial.println(drawer, HEX);</code>", ar: "ثم القيمة مع رقم ثانٍ: <code>Serial.println(drawer, HEX);</code>", id: "Lalu nilainya dengan angka kedua: <code>Serial.println(drawer, HEX);</code>" }
    ],
    checks: [
      { label: { en: "Prints <code>DEC: 177</code>", ar: "يطبع <code>DEC: 177</code>", id: "Mencetak <code>DEC: 177</code>" }, test: function (r) { return r.lines.indexOf("DEC: 177") >= 0; } },
      { label: { en: "Prints <code>HEX: B1</code>", ar: "يطبع <code>HEX: B1</code>", id: "Mencetak <code>HEX: B1</code>" }, test: function (r) { return r.lines.indexOf("HEX: B1") >= 0; } },
      { label: { en: "Prints <code>BIN: 10110001</code>", ar: "يطبع <code>BIN: 10110001</code>", id: "Mencetak <code>BIN: 10110001</code>" }, test: function (r) { return r.lines.indexOf("BIN: 10110001") >= 0; } },
      { label: { en: "Works for every value (the checker tries <code>0x3C</code>)", ar: "يعمل مع كل القيم (الفاحص يجرّب <code>0x3C</code>)", id: "Berlaku untuk semua nilai (pemeriksa mencoba <code>0x3C</code>)" },
        test: function (r) {
          var rr = r.rerun(swap(/(byte\s+drawer\s*=\s*)[^;]+/, "0x3C"));
          if (rr.missing) return { en: "Keep the line byte drawer = 0xB1;", ar: "احتفظ بالسطر byte drawer = 0xB1;", id: "Jangan hapus baris byte drawer = 0xB1;" };
          return (rr.lines.indexOf("DEC: 60") >= 0 && rr.lines.indexOf("HEX: 3C") >= 0 && rr.lines.indexOf("BIN: 111100") >= 0) ||
            { en: "With 0x3C the output should be DEC: 60, HEX: 3C, BIN: 111100. Print the variable, not fixed text.", ar: "مع 0x3C يجب أن تكون النتيجة DEC: 60 و HEX: 3C و BIN: 111100. اطبع المتغير وليس نصاً ثابتاً.", id: "Dengan 0x3C hasilnya harus DEC: 60, HEX: 3C, BIN: 111100. Cetak variabelnya, bukan teks tetap." };
        } }
    ]
  });

  TaskKit.mount(document.getElementById("t2"), {
    id: "embedded-1-four-tricks",
    title: { en: "Switch the lights in a drawer", ar: "شغّل المصابيح في الدرج", id: "Atur lampu di dalam laci" },
    html: {
      en: "<p><code>leds</code> is a drawer with 8 lights. Do the 4 steps in the code. After each of the first 3 steps print <code>leds</code> in binary.</p>",
      ar: "<p><code>leds</code> درج فيه 8 مصابيح. نفّذ الخطوات الأربع في الكود. بعد كل خطوة من الخطوات الثلاث الأولى اطبع <code>leds</code> بالـ binary.</p>",
      id: "<p><code>leds</code> adalah laci dengan 8 lampu. Kerjakan 4 langkah di kode. Setelah setiap langkah dari 3 langkah pertama, cetak <code>leds</code> dalam biner.</p>"
    },
    example: "10001111\n10001101\n10001100\nBit 3 is 1",
    starter: "void setup() {\n  Serial.begin(9600);\n  byte leds = 0b00001111;\n  // 1. set bit 7, then print leds in BIN\n\n  // 2. clear bit 1, then print leds in BIN\n\n  // 3. toggle bit 0, then print leds in BIN\n\n  // 4. read bit 3: print \"Bit 3 is \" and the value\n\n}\n\nvoid loop() {\n}\n",
    run: { loops: 1 },
    hints: [
      { en: "Set: <code>leds |= (1 &lt;&lt; 7);</code> then <code>Serial.println(leds, BIN);</code>", ar: "التشغيل: <code>leds |= (1 &lt;&lt; 7);</code> ثم <code>Serial.println(leds, BIN);</code>", id: "Set: <code>leds |= (1 &lt;&lt; 7);</code> lalu <code>Serial.println(leds, BIN);</code>" },
      { en: "Clear needs the ~ sign: <code>leds &amp;= ~(1 &lt;&lt; 1);</code>", ar: "الإطفاء يحتاج العلامة ~: <code>leds &amp;= ~(1 &lt;&lt; 1);</code>", id: "Clear butuh tanda ~: <code>leds &amp;= ~(1 &lt;&lt; 1);</code>" },
      { en: "Read: <code>(leds &gt;&gt; 3) &amp; 1</code> gives 0 or 1.", ar: "القراءة: <code>(leds &gt;&gt; 3) &amp; 1</code> يعطي 0 أو 1.", id: "Baca: <code>(leds &gt;&gt; 3) &amp; 1</code> menghasilkan 0 atau 1." }
    ],
    checks: [
      { label: { en: "The output matches the example", ar: "النتيجة تطابق المثال", id: "Hasilnya sama dengan contoh" }, test: function (r) { return r.lines.join("|") === "10001111|10001101|10001100|Bit 3 is 1"; } },
      { label: { en: "Uses <code>|=</code>, <code>&amp;= ~</code> and <code>^=</code>", ar: "يستخدم <code>|=</code> و <code>&amp;= ~</code> و <code>^=</code>", id: "Memakai <code>|=</code>, <code>&amp;= ~</code> dan <code>^=</code>" },
        test: function (r) { return (/\|=/.test(r.nostr) && /&=\s*~/.test(r.nostr) && /\^=/.test(r.nostr)) || { en: "Use the three tricks, not = with a new number.", ar: "استخدم الحيل الثلاث، وليس = مع رقم جديد.", id: "Pakai tiga trik itu, bukan = dengan angka baru." }; } },
      { label: { en: "Makes the masks with <code>&lt;&lt;</code>", ar: "يصنع الأقنعة باستخدام <code>&lt;&lt;</code>", id: "Membuat mask dengan <code>&lt;&lt;</code>" }, test: function (r) { return /<</.test(r.nostr); } },
      { label: { en: "Works for another start value (the checker tries <code>0b11110000</code>)", ar: "يعمل مع قيمة بداية أخرى (الفاحص يجرّب <code>0b11110000</code>)", id: "Berlaku untuk nilai awal lain (pemeriksa mencoba <code>0b11110000</code>)" },
        test: function (r) {
          var rr = r.rerun(swap(/(byte\s+leds\s*=\s*)[^;]+/, "0b11110000"));
          if (rr.missing) return { en: "Keep the line byte leds = 0b00001111;", ar: "احتفظ بالسطر byte leds = 0b00001111;", id: "Jangan hapus baris byte leds = 0b00001111;" };
          return rr.lines.join("|") === "11110000|11110000|11110001|Bit 3 is 0" || { en: "With 0b11110000 the output should be 11110000, 11110000, 11110001, Bit 3 is 0.", ar: "مع 0b11110000 يجب أن تكون النتيجة 11110000 و 11110000 و 11110001 و Bit 3 is 0.", id: "Dengan 0b11110000 hasilnya harus 11110000, 11110000, 11110001, Bit 3 is 0." };
        } }
    ]
  });

  TaskKit.mount(document.getElementById("t3"), {
    id: "embedded-1-bcd-clock",
    kind: "project",
    title: { en: "Read the drawers of a clock chip (BCD)", ar: "اقرأ أدراج شريحة الساعة (BCD)", id: "Baca laci-laci chip jam (BCD)" },
    html: {
      en: "<p>A clock chip gave you three drawers in BCD. Finish <code>bcdToDec</code>, <code>print2</code> (always 2 digits) and <code>decToBcd</code>. You will use these functions again in Module 2.</p>",
      ar: "<p>أعطتك شريحة الساعة ثلاثة أدراج بصيغة BCD. أكمل <code>bcdToDec</code> و <code>print2</code> (دائماً رقمان) و <code>decToBcd</code>. ستستخدم هذه الدوال مرة أخرى في الوحدة 2.</p>",
      id: "<p>Chip jam memberi kamu tiga laci dalam BCD. Lengkapi <code>bcdToDec</code>, <code>print2</code> (selalu 2 digit) dan <code>decToBcd</code>. Fungsi ini akan kamu pakai lagi di Modul 2.</p>"
    },
    example: "13:07:59\nSet 45 -> 0x45",
    starter: "byte hourReg = 0x13;   // BCD from the clock chip\nbyte minReg = 0x07;\nbyte secReg = 0x59;\n\nbyte bcdToDec(byte b) {\n  // your code\n  return 0;\n}\n\nbyte decToBcd(byte v) {\n  // your code\n  return 0;\n}\n\nvoid print2(byte v) {\n  // print v with 2 digits: 7 -> 07\n  Serial.print(v);\n}\n\nvoid setup() {\n  Serial.begin(9600);\n  print2(bcdToDec(hourReg));\n  Serial.print(\":\");\n  print2(bcdToDec(minReg));\n  Serial.print(\":\");\n  print2(bcdToDec(secReg));\n  Serial.println();\n  Serial.print(\"Set 45 -> 0x\");\n  Serial.println(decToBcd(45), HEX);\n}\n\nvoid loop() {\n}\n",
    run: { loops: 1 },
    hints: [
      { en: "Tens are in the left half: <code>b &gt;&gt; 4</code>. Ones are in the right half: <code>b &amp; 0x0F</code>.", ar: "العشرات في النصف الأيسر: <code>b &gt;&gt; 4</code>. الآحاد في النصف الأيمن: <code>b &amp; 0x0F</code>.", id: "Puluhan ada di setengah kiri: <code>b &gt;&gt; 4</code>. Satuan di setengah kanan: <code>b &amp; 0x0F</code>." },
      { en: "In <code>print2</code>: <code>if (v &lt; 10) Serial.print(\"0\");</code> before the number.", ar: "في <code>print2</code>: <code>if (v &lt; 10) Serial.print(\"0\");</code> قبل الرقم.", id: "Di <code>print2</code>: <code>if (v &lt; 10) Serial.print(\"0\");</code> sebelum angkanya." },
      { en: "decToBcd: <code>((v / 10) &lt;&lt; 4) | (v % 10)</code>", ar: "decToBcd: <code>((v / 10) &lt;&lt; 4) | (v % 10)</code>", id: "decToBcd: <code>((v / 10) &lt;&lt; 4) | (v % 10)</code>" }
    ],
    checks: [
      { label: { en: "First line is <code>13:07:59</code>", ar: "السطر الأول هو <code>13:07:59</code>", id: "Baris pertama <code>13:07:59</code>" }, test: function (r) { return r.lines[0] === "13:07:59" || (r.lines[0] === "13:7:59" ? { en: "Minutes need 2 digits: finish print2.", ar: "الدقائق تحتاج رقمين: أكمل print2.", id: "Menit perlu 2 digit: lengkapi print2." } : false); } },
      { label: { en: "<code>bcdToDec</code> uses <code>&gt;&gt; 4</code> and <code>&amp; 0x0F</code>", ar: "<code>bcdToDec</code> يستخدم <code>&gt;&gt; 4</code> و <code>&amp; 0x0F</code>", id: "<code>bcdToDec</code> memakai <code>&gt;&gt; 4</code> dan <code>&amp; 0x0F</code>" },
        test: function (r) { return />>\s*4/.test(r.nostr) && /&\s*(0x0?[fF]|15|0b0*1111)\b/.test(r.nostr); } },
      { label: { en: "Prints <code>Set 45 -&gt; 0x45</code>", ar: "يطبع <code>Set 45 -&gt; 0x45</code>", id: "Mencetak <code>Set 45 -&gt; 0x45</code>" }, test: function (r) { return r.lines[1] === "Set 45 -> 0x45"; } },
      { label: { en: "Works for other drawers (the checker tries <code>0x09</code>, <code>0x45</code>, <code>0x02</code>)", ar: "يعمل مع أدراج أخرى (الفاحص يجرّب <code>0x09</code> و <code>0x45</code> و <code>0x02</code>)", id: "Berlaku untuk laci lain (pemeriksa mencoba <code>0x09</code>, <code>0x45</code>, <code>0x02</code>)" },
        test: function (r) {
          var rr = r.rerun(function (c) {
            var a = swap(/(byte\s+hourReg\s*=\s*)[^;]+/, "0x09")(c); if (a === null) return null;
            a = swap(/(byte\s+minReg\s*=\s*)[^;]+/, "0x45")(a); if (a === null) return null;
            return swap(/(byte\s+secReg\s*=\s*)[^;]+/, "0x02")(a);
          });
          if (rr.missing) return { en: "Keep the three lines with hourReg, minReg and secReg.", ar: "احتفظ بالأسطر الثلاثة hourReg و minReg و secReg.", id: "Jangan hapus tiga baris hourReg, minReg dan secReg." };
          return rr.lines[0] === "09:45:02" || { en: "With 0x09, 0x45, 0x02 the first line should be 09:45:02, but it is " + (rr.lines[0] || "(nothing)"), ar: "مع 0x09 و 0x45 و 0x02 يجب أن يكون السطر الأول 09:45:02 لكنه " + (rr.lines[0] || "(لا شيء)"), id: "Dengan 0x09, 0x45, 0x02 baris pertama harus 09:45:02, tetapi hasilnya " + (rr.lines[0] || "(kosong)") };
        } }
    ]
  });

  var COUNT = []; for (var i = 0; i < 16; i++) COUNT.push(bin(i).slice(4));
  TaskKit.mount(document.getElementById("l1"), {
    id: "embedded-1-count-binary",
    title: { en: "Count from 0000 to 1111", ar: "عُدّ من 0000 إلى 1111", id: "Hitung dari 0000 sampai 1111" },
    html: { en: "<p>Each line has exactly 4 digits.</p>", ar: "<p>كل سطر فيه 4 أرقام بالضبط.</p>", id: "<p>Setiap baris tepat 4 digit.</p>" },
    example: COUNT.slice(0, 4).join("\n") + "\n...\n1111",
    starter: "void setup() {\n  Serial.begin(9600);\n  for (int n = 0; n < 16; n++) {\n    // print bits 3, 2, 1 and 0 of n\n\n    Serial.println();\n  }\n}\n\nvoid loop() {\n}\n",
    run: { loops: 1 },
    hints: [
      { en: "A second loop: <code>for (int b = 3; b &gt;= 0; b--)</code>", ar: "حلقة ثانية: <code>for (int b = 3; b &gt;= 0; b--)</code>", id: "Loop kedua: <code>for (int b = 3; b &gt;= 0; b--)</code>" },
      { en: "Inside it: <code>Serial.print(bitRead(n, b));</code>", ar: "بداخلها: <code>Serial.print(bitRead(n, b));</code>", id: "Di dalamnya: <code>Serial.print(bitRead(n, b));</code>" }
    ],
    checks: [
      { label: { en: "16 lines from <code>0000</code> to <code>1111</code>", ar: "16 سطراً من <code>0000</code> إلى <code>1111</code>", id: "16 baris dari <code>0000</code> sampai <code>1111</code>" }, test: function (r) { return r.lines.join("|") === COUNT.join("|"); } },
      { label: { en: "Reads the bits (<code>bitRead</code> or <code>&gt;&gt;</code>)", ar: "يقرأ البتات (<code>bitRead</code> أو <code>&gt;&gt;</code>)", id: "Membaca bit (<code>bitRead</code> atau <code>&gt;&gt;</code>)" }, test: function (r) { return /bitRead|>>/.test(r.nostr); } }
    ]
  });

  TaskKit.mount(document.getElementById("l2"), {
    id: "embedded-1-bit-fields",
    title: { en: "Read and change a bit-field", ar: "اقرأ bit-field وغيّره", id: "Baca dan ubah bit-field" },
    html: {
      en: "<p>Print the three fields of <code>cfg</code>. Then set SPEED to 3 without changing MODE and CH, and print <code>cfg</code> in binary.</p>",
      ar: "<p>اطبع الحقول الثلاثة في <code>cfg</code>. ثم اجعل SPEED تساوي 3 دون تغيير MODE و CH، واطبع <code>cfg</code> بالـ binary.</p>",
      id: "<p>Cetak tiga field dari <code>cfg</code>. Lalu ubah SPEED menjadi 3 tanpa mengubah MODE dan CH, dan cetak <code>cfg</code> dalam biner.</p>"
    },
    example: "mode=2 speed=6 channel=2\n10011010",
    starter: "void setup() {\n  Serial.begin(9600);\n  byte cfg = 0b10110010;\n  // 1. print: mode=2 speed=6 channel=2\n\n  // 2. set SPEED to 3, keep the other bits, print cfg in BIN\n\n}\n\nvoid loop() {\n}\n",
    run: { loops: 1 },
    hints: [
      { en: "SPEED: <code>(cfg &gt;&gt; 3) &amp; 0b111</code>. MODE: <code>(cfg &gt;&gt; 6) &amp; 0b11</code>.", ar: "SPEED: <code>(cfg &gt;&gt; 3) &amp; 0b111</code>. MODE: <code>(cfg &gt;&gt; 6) &amp; 0b11</code>.", id: "SPEED: <code>(cfg &gt;&gt; 3) &amp; 0b111</code>. MODE: <code>(cfg &gt;&gt; 6) &amp; 0b11</code>." },
      { en: "Change: <code>cfg = (cfg &amp; ~(0b111 &lt;&lt; 3)) | (3 &lt;&lt; 3);</code>", ar: "التغيير: <code>cfg = (cfg &amp; ~(0b111 &lt;&lt; 3)) | (3 &lt;&lt; 3);</code>", id: "Ubah: <code>cfg = (cfg &amp; ~(0b111 &lt;&lt; 3)) | (3 &lt;&lt; 3);</code>" }
    ],
    checks: [
      { label: { en: "Prints <code>mode=2 speed=6 channel=2</code>", ar: "يطبع <code>mode=2 speed=6 channel=2</code>", id: "Mencetak <code>mode=2 speed=6 channel=2</code>" }, test: function (r) { return r.lines[0] === "mode=2 speed=6 channel=2"; } },
      { label: { en: "Then prints <code>10011010</code>", ar: "ثم يطبع <code>10011010</code>", id: "Lalu mencetak <code>10011010</code>" }, test: function (r) { return r.lines[1] === "10011010"; } },
      { label: { en: "Works for another value (the checker tries <code>0b01001101</code>)", ar: "يعمل مع قيمة أخرى (الفاحص يجرّب <code>0b01001101</code>)", id: "Berlaku untuk nilai lain (pemeriksa mencoba <code>0b01001101</code>)" },
        test: function (r) {
          var rr = r.rerun(swap(/(byte\s+cfg\s*=\s*)[^;]+/, "0b01001101"));
          if (rr.missing) return { en: "Keep the line byte cfg = 0b10110010;", ar: "احتفظ بالسطر byte cfg = 0b10110010;", id: "Jangan hapus baris byte cfg = 0b10110010;" };
          return rr.lines.join("|") === "mode=1 speed=1 channel=5|1011101" || { en: "With 0b01001101 the output should be mode=1 speed=1 channel=5 and 1011101.", ar: "مع 0b01001101 يجب أن تكون النتيجة mode=1 speed=1 channel=5 ثم 1011101.", id: "Dengan 0b01001101 hasilnya harus mode=1 speed=1 channel=5 lalu 1011101." };
        } }
    ]
  });

  TaskKit.mount(document.getElementById("l3"), {
    id: "embedded-1-reverse-bits",
    title: { en: "Reverse the order of the bits", ar: "اعكس ترتيب البتات", id: "Balik urutan bit" },
    html: {
      en: "<p>Bit 0 goes to bit 7, bit 1 goes to bit 6, and so on. <code>0b10110001</code> becomes <code>0b10001101</code>.</p>",
      ar: "<p>البت 0 يذهب إلى البت 7، والبت 1 إلى البت 6، وهكذا. <code>0b10110001</code> يصبح <code>0b10001101</code>.</p>",
      id: "<p>Bit 0 pindah ke bit 7, bit 1 ke bit 6, dan seterusnya. <code>0b10110001</code> menjadi <code>0b10001101</code>.</p>"
    },
    example: "0x1 -> 0x80\n0xB1 -> 0x8D\n0xF0 -> 0xF",
    starter: "byte reverseBits(byte b) {\n  byte r = 0;\n  // your code: bit 0 of b goes to bit 7 of r, bit 1 to bit 6, ...\n  return r;\n}\n\nbyte tests[] = {0x01, 0xB1, 0xF0};\n\nvoid setup() {\n  Serial.begin(9600);\n  for (int i = 0; i < 3; i++) {\n    Serial.print(\"0x\");\n    Serial.print(tests[i], HEX);\n    Serial.print(\" -> 0x\");\n    Serial.println(reverseBits(tests[i]), HEX);\n  }\n}\n\nvoid loop() {\n}\n",
    run: { loops: 1 },
    hints: [
      { en: "Loop 8 times. Each time: shift <code>r</code> left by 1, put bit 0 of <code>b</code> in, shift <code>b</code> right by 1.", ar: "كرّر 8 مرات. في كل مرة: أزِح <code>r</code> لليسار بمقدار 1، ضع البت 0 من <code>b</code>، ثم أزِح <code>b</code> لليمين بمقدار 1.", id: "Ulangi 8 kali. Setiap kali: geser <code>r</code> ke kiri 1, masukkan bit 0 dari <code>b</code>, geser <code>b</code> ke kanan 1." },
      { en: "<code>r = (r &lt;&lt; 1) | (b &amp; 1); b &gt;&gt;= 1;</code>", ar: "<code>r = (r &lt;&lt; 1) | (b &amp; 1); b &gt;&gt;= 1;</code>", id: "<code>r = (r &lt;&lt; 1) | (b &amp; 1); b &gt;&gt;= 1;</code>" }
    ],
    checks: [
      { label: { en: "The output matches the example", ar: "النتيجة تطابق المثال", id: "Hasilnya sama dengan contoh" }, test: function (r) { return r.lines.join("|") === "0x1 -> 0x80|0xB1 -> 0x8D|0xF0 -> 0xF"; } },
      { label: { en: "Works for other bytes (the checker tries <code>0x02</code>, <code>0x3C</code>, <code>0xC5</code>)", ar: "يعمل مع بايتات أخرى (الفاحص يجرّب <code>0x02</code> و <code>0x3C</code> و <code>0xC5</code>)", id: "Berlaku untuk byte lain (pemeriksa mencoba <code>0x02</code>, <code>0x3C</code>, <code>0xC5</code>)" },
        test: function (r) {
          var rr = r.rerun(swap(/(byte\s+tests\[\]\s*=\s*)\{[^}]*\}/, "{0x02, 0x3C, 0xC5}"));
          if (rr.missing) return { en: "Keep the line byte tests[] = {...};", ar: "احتفظ بالسطر byte tests[] = {...};", id: "Jangan hapus baris byte tests[] = {...};" };
          return rr.lines.join("|") === "0x2 -> 0x40|0x3C -> 0x3C|0xC5 -> 0xA3" || { en: "Expected 0x2 -> 0x40, 0x3C -> 0x3C, 0xC5 -> 0xA3.", ar: "المتوقع 0x2 -> 0x40 و 0x3C -> 0x3C و 0xC5 -> 0xA3.", id: "Seharusnya 0x2 -> 0x40, 0x3C -> 0x3C, 0xC5 -> 0xA3." };
        } }
    ]
  });
})();

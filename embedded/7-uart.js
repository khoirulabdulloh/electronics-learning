/* Module 7 "Talking with text: UART": the frame lab and the UART code tasks. Texts in three languages (assets/i18n.js). */
(function () {
  "use strict";
  var T = window.I18N ? window.I18N.t : function (o) { return o.en; };
  var NS = "http://www.w3.org/2000/svg";
  function el(tag, a, parent, text) {
    var e = document.createElementNS(NS, tag);
    for (var k in a) e.setAttribute(k, a[k]);
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  function hex(v) { return "0x" + (v < 16 ? "0" : "") + v.toString(16).toUpperCase(); }

  /* ---------- lab: one letter on the wire ---------- */
  var svg = document.getElementById("uartSvg");
  if (svg) {
    var inC = document.getElementById("uChar"), selT = document.getElementById("uTx"), selR = document.getElementById("uRx"),
        read = document.getElementById("uRead"), note = document.getElementById("uNote");
    var SLOT = 30, X0 = 0, SLOTS = 24, YH = 50, YL = 120;
    function draw() {
      var ch = inC.value ? inC.value.charAt(0) : "A", code = ch.charCodeAt(0) & 255, tx = +selT.value, rx = +selR.value, r = tx / rx;
      var d = []; for (var k = 0; k < 8; k++) d.push((code >> k) & 1);                      // d0 first
      function lvl(x) { var s = Math.floor(x); if (s < 1) return 1; if (s === 1) return 0; if (s <= 9) return d[s - 2]; return 1; }
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      el("rect", { width: 720, height: 200, fill: "#fff" }, svg);
      var path = "M" + X0 + " " + YH, prev = 1;
      for (var s = 0; s < SLOTS; s++) {
        var l = lvl(s), y = l ? YH : YL;
        if (l !== prev) path += " V" + y;
        path += " H" + (X0 + (s + 1) * SLOT); prev = l;
      }
      el("path", { d: path, fill: "none", stroke: "#1B2A41", "stroke-width": 3 }, svg);
      var names = ["idle", "start", "d0", "d1", "d2", "d3", "d4", "d5", "d6", "d7", "stop"];
      names.forEach(function (n, i) { el("text", { x: X0 + i * SLOT + SLOT / 2, y: 28, "text-anchor": "middle", "font-size": 10, "font-weight": 700, fill: "#4A5A72", "font-family": "Consolas, monospace" }, svg, n); });
      for (var b = 0; b <= SLOTS; b++) el("path", { d: "M" + (X0 + b * SLOT) + " 36 V140", stroke: "#E3E8EF", "stroke-width": 1 }, svg);
      var got = [], t0 = 1, ok = true;
      for (var j = 0; j <= 9; j++) {
        var x = t0 + (j + 0.5) * r, px = X0 + x * SLOT, v = lvl(x);
        if (px > 716) { v = 1; px = 716; }
        el("path", { d: "M" + px + " 36 V150", stroke: "#D9621E", "stroke-width": 2, "stroke-dasharray": "4 3" }, svg);
        el("circle", { cx: px, cy: v ? YH : YL, r: 5, fill: "#D9621E" }, svg);
        el("text", { x: px, y: 168, "text-anchor": "middle", "font-size": 11, "font-weight": 800, fill: "#D9621E", "font-family": "Consolas, monospace" }, svg, j === 0 ? "S" : j === 9 ? "E" : String(v));
        if (j >= 1 && j <= 8) got.push(v);
      }
      var val = 0; got.forEach(function (v, i) { val |= v << i; });
      var stopV = lvl(t0 + 9.5 * r), startV = lvl(t0 + 0.5 * r);
      var same = val === code && stopV === 1 && startV === 0;
      var pr = val >= 32 && val < 127 ? String.fromCharCode(val) : "·";
      el("text", { x: 8, y: 190, "font-size": 11, fill: "#4A5A72", "font-family": "Lexend, sans-serif" }, svg, "▮ " + T({ en: "the receiver looks at the wire here", ar: "المستقبِل ينظر إلى السلك هنا", id: "penerima melihat kabel di sini" }));
      read.innerHTML = "<span>" + T({ en: "sent", ar: "مُرسَل", id: "dikirim" }) + ": " + (code >= 32 && code < 127 ? ch : "·") + " = " + hex(code) + "</span><span>" + T({ en: "received", ar: "مُستلَم", id: "diterima" }) + ": " + pr + " = " + hex(val) + "</span><span>1 bit = " + Math.round(1e6 / tx) + " µs</span>";
      note.className = same ? "good" : "bad";
      note.textContent = same
        ? T({ en: "Same speed: the receiver looks in the middle of every bit and reads the letter correctly.", ar: "نفس السرعة: المستقبِل ينظر في منتصف كل بت ويقرأ الحرف بشكل صحيح.", id: "Kecepatan sama: penerima melihat di tengah setiap bit dan membaca huruf dengan benar." })
        : T({ en: "Different speeds: the receiver looks at the wrong moments and reads " + pr + " (" + hex(val) + ") instead of " + (code >= 32 && code < 127 ? ch : "·") + (stopV !== 1 ? ". The stop bit is also wrong: a framing error." : "."), ar: "سرعتان مختلفتان: المستقبِل ينظر في لحظات خاطئة ويقرأ " + pr + " (" + hex(val) + ") بدلاً من " + (code >= 32 && code < 127 ? ch : "·") + (stopV !== 1 ? ". بت النهاية خاطئ أيضاً: خطأ إطار (framing error)." : "."), id: "Kecepatan berbeda: penerima melihat di saat yang salah dan membaca " + pr + " (" + hex(val) + ") bukan " + (code >= 32 && code < 127 ? ch : "·") + (stopV !== 1 ? ". Bit stop juga salah: framing error." : ".") });
    }
    [inC, selT, selR].forEach(function (e) { e.addEventListener("input", draw); e.addEventListener("change", draw); });
    draw();
  }

  /* ---------- tasks ---------- */
  if (!window.TaskKit || !window.ArduinoSim) return;
  function got(r) { var g = r.lines.join(", ") || "(nothing)"; return { en: "Got: " + g, ar: "وصل: " + g, id: "Hasilnya: " + g }; }
  function txBytes(r) { return r.uartLog.filter(function (e) { return e.dir === "tx"; }).map(function (e) { return e.b; }); }
  var DEV_AT = { baud: 9600, pin: 10, replies: [{ on: "AT\r\n", send: "OK\r\n", after: 5 }] };

  TaskKit.mount(document.getElementById("t1"), {
    id: "embedded-7-at",
    title: { en: "Say AT, hear OK", ar: "قل AT واسمع OK", id: "Ucapkan AT, dengar OK" },
    html: {
      en: "<p>Send the command <code>AT</code> (with a line end) to the device. Wait 50 ms. Print <code>Device says: </code> and then everything that comes back.</p>",
      ar: "<p>أرسل الأمر <code>AT</code> (مع نهاية سطر) إلى الجهاز. انتظر 50 ms. اطبع <code>Device says: </code> ثم كل ما يعود.</p>",
      id: "<p>Kirim perintah <code>AT</code> (dengan akhir baris) ke alat. Tunggu 50 ms. Cetak <code>Device says: </code> lalu semua yang kembali.</p>"
    },
    uart: [DEV_AT],
    example: "Device says: OK",
    starter: "#include <SoftwareSerial.h>\nSoftwareSerial dev(10, 11);   // RX = 10, TX = 11\n\nvoid setup() {\n  Serial.begin(9600);\n  dev.begin(9600);\n  // 1. send AT and a line end:  dev.println(\"AT\");\n  // 2. wait 50 ms for the answer\n  // 3. print \"Device says: \"\n  // 4. print every byte that arrived (while available, read)\n}\n\nvoid loop() {\n}\n",
    run: { loops: 1 },
    hints: [
      { en: "<code>dev.println(\"AT\");</code> sends A, T, \\r and \\n.", ar: "<code>dev.println(\"AT\");</code> ترسل A و T و \\r و \\n.", id: "<code>dev.println(\"AT\");</code> mengirim A, T, \\r dan \\n." },
      { en: "<code>delay(50);</code> then <code>while (dev.available() &gt; 0) { ... }</code>", ar: "<code>delay(50);</code> ثم <code>while (dev.available() &gt; 0) { ... }</code>", id: "<code>delay(50);</code> lalu <code>while (dev.available() &gt; 0) { ... }</code>" },
      { en: "Inside: <code>Serial.print((char)dev.read());</code>", ar: "بالداخل: <code>Serial.print((char)dev.read());</code>", id: "Di dalamnya: <code>Serial.print((char)dev.read());</code>" }
    ],
    checks: [
      { label: { en: "Sends <code>AT</code> and a line end (4 bytes: 65 84 13 10)", ar: "يرسل <code>AT</code> ونهاية سطر (4 بايتات: 65 84 13 10)", id: "Mengirim <code>AT</code> dan akhir baris (4 byte: 65 84 13 10)" }, test: function (r) { var t = txBytes(r).join(" "); return t === "65 84 13 10" || (t ? { en: "Sent: " + t + ". The device wants A T and a line end (\\r\\n): use println.", ar: "المُرسَل: " + t + ". الجهاز يريد A T ونهاية سطر (\\r\\n): استخدم println.", id: "Terkirim: " + t + ". Alat ingin A T dan akhir baris (\\r\\n): pakai println." } : { en: "Nothing was sent to the device.", ar: "لم يُرسل شيء إلى الجهاز.", id: "Tidak ada yang dikirim ke alat." }); } },
      { label: { en: "Prints <code>Device says: OK</code>", ar: "يطبع <code>Device says: OK</code>", id: "Mencetak <code>Device says: OK</code>" }, test: function (r) { return r.lines[0] === "Device says: OK" || got(r); } },
      { label: { en: "Prints what the device answers (the checker uses a device that says READY)", ar: "يطبع ما يجيب به الجهاز (الفاحص يستخدم جهازاً يقول READY)", id: "Mencetak jawaban alat (pemeriksa memakai alat yang menjawab READY)" },
        test: function (r) { var rr = r.rerun(function (c) { return c; }, { uart: [{ baud: 9600, pin: 10, replies: [{ on: "AT\r\n", send: "READY\r\n", after: 5 }] }] }); if (rr.error) return rr.error.msg; return rr.lines[0] === "Device says: READY" || { en: "Expected Device says: READY. Print what comes back, not fixed text.", ar: "المتوقع Device says: READY. اطبع ما يعود وليس نصاً ثابتاً.", id: "Seharusnya Device says: READY. Cetak apa yang kembali, bukan teks tetap." }; } }
    ]
  });

  var LINES = [[0, "T=21\n"], [500, "T=23\n"], [1000, "T=22\n"]];
  TaskKit.mount(document.getElementById("t2"), {
    id: "embedded-7-lines",
    title: { en: "Read lines and make an average", ar: "اقرأ أسطراً واحسب المتوسط", id: "Baca baris dan hitung rata-rata" },
    html: {
      en: "<p>The device sends three lines like <code>T=21</code>. Collect the letters until <code>\\n</code>. Turn the digits after <code>=</code> into a number and print <code>Temp 21</code>. After the third line print <code>Average</code> and the average (whole number).</p>",
      ar: "<p>الجهاز يرسل ثلاثة أسطر مثل <code>T=21</code>. اجمع الحروف حتى <code>\\n</code>. حوّل الأرقام بعد <code>=</code> إلى عدد واطبع <code>Temp 21</code>. بعد السطر الثالث اطبع <code>Average</code> ثم المتوسط (عدد صحيح).</p>",
      id: "<p>Alat mengirim tiga baris seperti <code>T=21</code>. Kumpulkan huruf sampai <code>\\n</code>. Ubah digit setelah <code>=</code> menjadi angka dan cetak <code>Temp 21</code>. Setelah baris ketiga cetak <code>Average</code> dan rata-ratanya (bilangan bulat).</p>"
    },
    uart: [{ baud: 9600, pin: 10, stream: LINES }],
    example: "Temp 21\nTemp 23\nTemp 22\nAverage 22",
    starter: "#include <SoftwareSerial.h>\nSoftwareSerial dev(10, 11);\n\nchar line[12];\nint n = 0;\nint sum = 0;\nint count = 0;\n\nvoid handleLine() {\n  // line is for example \"T=21\": the digits start at line[2]\n  // 1. make the number from the digits: number = number * 10 + (c - '0')\n  // 2. print  Temp 21\n  // 3. add it to sum, count++\n  // 4. when count is 3, print  Average 22\n}\n\nvoid setup() {\n  Serial.begin(9600);\n  dev.begin(9600);\n}\n\nvoid loop() {\n  while (dev.available() > 0) {\n    char c = dev.read();\n    // when c is '\\n': end the text, call handleLine(), n = 0\n    // otherwise keep the letter (but skip '\\r')\n  }\n}\n",
    run: { loops: 1, untilMs: 1600 },
    hints: [
      { en: "<code>if (c == '\\n') { line[n] = 0; handleLine(); n = 0; } else if (c != '\\r') { line[n] = c; n++; }</code>", ar: "<code>if (c == '\\n') { line[n] = 0; handleLine(); n = 0; } else if (c != '\\r') { line[n] = c; n++; }</code>", id: "<code>if (c == '\\n') { line[n] = 0; handleLine(); n = 0; } else if (c != '\\r') { line[n] = c; n++; }</code>" },
      { en: "<code>int number = 0; for (int i = 2; line[i] != 0; i++) { number = number * 10 + (line[i] - '0'); }</code>", ar: "<code>int number = 0; for (int i = 2; line[i] != 0; i++) { number = number * 10 + (line[i] - '0'); }</code>", id: "<code>int number = 0; for (int i = 2; line[i] != 0; i++) { number = number * 10 + (line[i] - '0'); }</code>" }
    ],
    checks: [
      { label: { en: "Prints <code>Temp 21</code>, <code>Temp 23</code>, <code>Temp 22</code>", ar: "يطبع <code>Temp 21</code> و <code>Temp 23</code> و <code>Temp 22</code>", id: "Mencetak <code>Temp 21</code>, <code>Temp 23</code>, <code>Temp 22</code>" }, test: function (r) { return r.lines.slice(0, 3).join("|") === "Temp 21|Temp 23|Temp 22" || got(r); } },
      { label: { en: "Then prints <code>Average 22</code>", ar: "ثم يطبع <code>Average 22</code>", id: "Lalu mencetak <code>Average 22</code>" }, test: function (r) { return r.lines[3] === "Average 22" || got(r); } },
      { label: { en: "Works for other numbers (the checker sends 30, 40, 50 and then 5, 7, 9)", ar: "يعمل مع أرقام أخرى (الفاحص يرسل 30 و 40 و 50 ثم 5 و 7 و 9)", id: "Berlaku untuk angka lain (pemeriksa mengirim 30, 40, 50 lalu 5, 7, 9)" },
        test: function (r) {
          var a = r.rerun(function (c) { return c; }, { uart: [{ baud: 9600, pin: 10, stream: [[0, "T=30\n"], [500, "T=40\n"], [1000, "T=50\n"]] }] });
          var b = r.rerun(function (c) { return c; }, { uart: [{ baud: 9600, pin: 10, stream: [[0, "T=5\r\n"], [500, "T=7\r\n"], [1000, "T=9\r\n"]] }] });
          if (a.error) return a.error.msg; if (b.error) return b.error.msg;
          return (a.lines.slice(0, 4).join("|") === "Temp 30|Temp 40|Temp 50|Average 40" && b.lines.slice(0, 4).join("|") === "Temp 5|Temp 7|Temp 9|Average 7") || { en: "Expected Temp 30, 40, 50, Average 40 and also 5, 7, 9 (one digit, line end \\r\\n). Got: " + a.lines.slice(0, 4).join(", ") + " / " + b.lines.slice(0, 4).join(", "), ar: "المتوقع Temp 30 و 40 و 50 و Average 40 وكذلك 5 و 7 و 9 (رقم واحد، نهاية سطر \\r\\n). وصل: " + a.lines.slice(0, 4).join(", ") + " / " + b.lines.slice(0, 4).join(", "), id: "Seharusnya Temp 30, 40, 50, Average 40 dan juga 5, 7, 9 (satu digit, akhir baris \\r\\n). Hasilnya: " + a.lines.slice(0, 4).join(", ") + " / " + b.lines.slice(0, 4).join(", ") };
        } }
    ]
  });

  function frame(v, bad) { var hi = (v >> 8) & 255, lo = v & 255, chk = 0xAA ^ 2 ^ hi ^ lo; return [0xAA, 2, hi, lo, bad ? (chk ^ 0x55) : chk]; }
  TaskKit.mount(document.getElementById("t3"), {
    id: "embedded-7-packets",
    kind: "project",
    title: { en: "Read packets and check the checksum", ar: "اقرأ الحزم وافحص الـ checksum", id: "Baca paket dan periksa checksum" },
    html: {
      en: "<p>The device sends packets: <code>0xAA</code>, length (2), high byte, low byte, checksum (XOR of the four bytes before). For a good packet print <code>Value: </code> and the number (high × 256 + low). For a damaged packet print <code>Bad frame</code>. Skip bytes that are not the header.</p>",
      ar: "<p>الجهاز يرسل حزماً: <code>0xAA</code> والطول (2) والبايت العالي والبايت المنخفض والـ checksum (XOR للبايتات الأربعة السابقة). للحزمة السليمة اطبع <code>Value: </code> والعدد (العالي × 256 + المنخفض). للحزمة التالفة اطبع <code>Bad frame</code>. تجاوز البايتات التي ليست header.</p>",
      id: "<p>Alat mengirim paket: <code>0xAA</code>, panjang (2), byte tinggi, byte rendah, checksum (XOR dari empat byte sebelumnya). Untuk paket yang baik cetak <code>Value: </code> dan angkanya (tinggi × 256 + rendah). Untuk paket rusak cetak <code>Bad frame</code>. Lewati byte yang bukan header.</p>"
    },
    uart: [{ baud: 9600, pin: 10, stream: [[0, frame(300)], [500, frame(1000, true)], [1000, frame(1024)]] }],
    example: "Value: 300\nBad frame\nValue: 1024",
    starter: "#include <SoftwareSerial.h>\nSoftwareSerial dev(10, 11);\n\nbyte readByte() {              // waits for one byte (ready)\n  while (dev.available() == 0) { }\n  return dev.read();\n}\n\nvoid setup() {\n  Serial.begin(9600);\n  dev.begin(9600);\n}\n\nvoid loop() {\n  // 1. if the byte is not 0xAA, return (skip it)\n  // 2. len = readByte();  hi = readByte();  lo = readByte();  chk = readByte();\n  // 3. is  0xAA ^ len ^ hi ^ lo  equal to chk ?\n  // 4. yes: print Value: and hi * 256 + lo     no: print Bad frame\n}\n",
    run: { loops: 1, untilMs: 1500, endAtMs: 1600 },
    hints: [
      { en: "<code>if (readByte() != 0xAA) return;</code>", ar: "<code>if (readByte() != 0xAA) return;</code>", id: "<code>if (readByte() != 0xAA) return;</code>" },
      { en: "<code>if ((0xAA ^ len ^ hi ^ lo) == chk) { ... } else { ... }</code>", ar: "<code>if ((0xAA ^ len ^ hi ^ lo) == chk) { ... } else { ... }</code>", id: "<code>if ((0xAA ^ len ^ hi ^ lo) == chk) { ... } else { ... }</code>" },
      { en: "<code>Serial.print(\"Value: \"); Serial.println(hi * 256 + lo);</code>", ar: "<code>Serial.print(\"Value: \"); Serial.println(hi * 256 + lo);</code>", id: "<code>Serial.print(\"Value: \"); Serial.println(hi * 256 + lo);</code>" }
    ],
    checks: [
      { label: { en: "Prints <code>Value: 300</code>, <code>Bad frame</code>, <code>Value: 1024</code>", ar: "يطبع <code>Value: 300</code> و <code>Bad frame</code> و <code>Value: 1024</code>", id: "Mencetak <code>Value: 300</code>, <code>Bad frame</code>, <code>Value: 1024</code>" }, test: function (r) { return r.lines.slice(0, 3).join("|") === "Value: 300|Bad frame|Value: 1024" || got(r); } },
      { label: { en: "Checks the checksum with XOR (<code>^</code>)", ar: "يفحص الـ checksum بـ XOR (<code>^</code>)", id: "Memeriksa checksum dengan XOR (<code>^</code>)" }, test: function (r) { return /\^/.test(r.nostr) || { en: "Use ^ (XOR) over the header, length and data bytes.", ar: "استخدم ^ (XOR) على بايتات الـ header والطول والبيانات.", id: "Pakai ^ (XOR) pada byte header, panjang dan data." }; } },
      { label: { en: "Skips junk before the header (the checker adds two junk bytes and sends 5000, a bad packet, then 7)", ar: "يتجاوز البايتات الزائدة قبل الـ header (الفاحص يضيف بايتين زائدين ويرسل 5000 ثم حزمة تالفة ثم 7)", id: "Melewati sampah sebelum header (pemeriksa menambah dua byte sampah dan mengirim 5000, paket rusak, lalu 7)" },
        test: function (r) {
          var rr = r.rerun(function (c) { return c; }, { uart: [{ baud: 9600, pin: 10, stream: [[0, [0x00, 0x13]], [10, frame(5000)], [500, frame(200, true)], [1000, frame(7)]] }] });
          if (rr.error) return rr.error.msg;
          return rr.lines.slice(0, 3).join("|") === "Value: 5000|Bad frame|Value: 7" || { en: "Expected Value: 5000, Bad frame, Value: 7. Got: " + rr.lines.slice(0, 3).join(", "), ar: "المتوقع Value: 5000 و Bad frame و Value: 7. وصل: " + rr.lines.slice(0, 3).join(", "), id: "Seharusnya Value: 5000, Bad frame, Value: 7. Hasilnya: " + rr.lines.slice(0, 3).join(", ") };
        } }
    ]
  });

  /* ----- level up ----- */
  TaskKit.mount(document.getElementById("l1"), {
    id: "embedded-7-l1-baud",
    title: { en: "Fix the speed", ar: "أصلح السرعة", id: "Perbaiki kecepatannya" },
    html: {
      en: "<p>The device sends <code>HELLO</code> at 9600 baud. Make the monitor show <code>HELLO</code>.</p>",
      ar: "<p>الجهاز يرسل <code>HELLO</code> بسرعة 9600 baud. اجعل الشاشة تعرض <code>HELLO</code>.</p>",
      id: "<p>Alat mengirim <code>HELLO</code> pada 9600 baud. Buat monitor menampilkan <code>HELLO</code>.</p>"
    },
    uart: [{ baud: 9600, pin: 10, stream: [[0, "HELLO\n"]] }],
    example: "HELLO",
    starter: "#include <SoftwareSerial.h>\nSoftwareSerial dev(10, 11);\n\nvoid setup() {\n  Serial.begin(9600);\n  dev.begin(4800);\n}\n\nvoid loop() {\n  while (dev.available() > 0) {\n    Serial.print((char)dev.read());\n  }\n}\n",
    run: { loops: 30 },
    hints: [{ en: "<code>dev.begin(9600);</code>", ar: "<code>dev.begin(9600);</code>", id: "<code>dev.begin(9600);</code>" }],
    checks: [
      { label: { en: "Prints <code>HELLO</code>", ar: "يطبع <code>HELLO</code>", id: "Mencetak <code>HELLO</code>" }, test: function (r) { return r.lines[0] === "HELLO" || got(r); } },
      { label: { en: "<code>dev.begin</code> uses 9600", ar: "<code>dev.begin</code> تستخدم 9600", id: "<code>dev.begin</code> memakai 9600" }, test: function (r) { return /dev\.begin\(\s*9600\s*\)/.test(r.nostr); } }
    ]
  });

  TaskKit.mount(document.getElementById("l2"), {
    id: "embedded-7-l2-timeout",
    title: { en: "PING with a timeout", ar: "PING مع مهلة", id: "PING dengan timeout" },
    html: {
      en: "<p>Send <code>PING</code>. Wait at most 200 ms (with <code>millis()</code>). If a letter <code>P</code> comes back, print <code>Got PONG</code>. If nothing comes, print <code>No answer</code>.</p>",
      ar: "<p>أرسل <code>PING</code>. انتظر 200 ms على الأكثر (بـ <code>millis()</code>). إذا عاد الحرف <code>P</code> اطبع <code>Got PONG</code>. وإذا لم يعد شيء اطبع <code>No answer</code>.</p>",
      id: "<p>Kirim <code>PING</code>. Tunggu paling lama 200 ms (dengan <code>millis()</code>). Kalau huruf <code>P</code> kembali, cetak <code>Got PONG</code>. Kalau tidak ada, cetak <code>No answer</code>.</p>"
    },
    uart: [{ baud: 9600, pin: 10, replies: [{ on: "PING\r\n", send: "PONG\r\n", after: 20 }] }],
    example: "Got PONG",
    starter: "#include <SoftwareSerial.h>\nSoftwareSerial dev(10, 11);\n\nvoid setup() {\n  Serial.begin(9600);\n  dev.begin(9600);\n  dev.println(\"PING\");\n  unsigned long start = millis();\n  bool got = false;\n  // while less than 200 ms have passed:\n  //   if a byte is available and it is 'P', got = true\n  // then print Got PONG or No answer\n}\n\nvoid loop() {\n}\n",
    run: { loops: 1 },
    hints: [
      { en: "<code>while (millis() - start &lt; 200) { if (dev.available() &gt; 0) { if (dev.read() == 'P') got = true; } }</code>", ar: "<code>while (millis() - start &lt; 200) { if (dev.available() &gt; 0) { if (dev.read() == 'P') got = true; } }</code>", id: "<code>while (millis() - start &lt; 200) { if (dev.available() &gt; 0) { if (dev.read() == 'P') got = true; } }</code>" }
    ],
    checks: [
      { label: { en: "Prints <code>Got PONG</code> when the device answers", ar: "يطبع <code>Got PONG</code> عندما يجيب الجهاز", id: "Mencetak <code>Got PONG</code> saat alat menjawab" }, test: function (r) { return r.lines[0] === "Got PONG" || got(r); } },
      { label: { en: "Prints <code>No answer</code> when the device is silent (about 200 ms later)", ar: "يطبع <code>No answer</code> عندما يصمت الجهاز (بعد نحو 200 ms)", id: "Mencetak <code>No answer</code> saat alat diam (sekitar 200 ms kemudian)" },
        test: function (r) { var rr = r.rerun(function (c) { return c; }, { uart: [{ baud: 9600, pin: 10 }] }); if (rr.error) return rr.error.msg; if (rr.lines[0] !== "No answer") return { en: "With a silent device expected No answer, got: " + (rr.lines.join(", ") || "nothing"), ar: "مع جهاز صامت المتوقع No answer، وصل: " + (rr.lines.join(", ") || "لا شيء"), id: "Dengan alat diam seharusnya No answer, hasilnya: " + (rr.lines.join(", ") || "tidak ada") }; return (rr.time >= 195 && rr.time < 400) || { en: "The program should wait about 200 ms, not " + Math.round(rr.time) + " ms.", ar: "يجب أن ينتظر البرنامج نحو 200 ms وليس " + Math.round(rr.time) + " ms.", id: "Program harus menunggu sekitar 200 ms, bukan " + Math.round(rr.time) + " ms." }; } },
      { label: { en: "Waits with <code>millis()</code>, no long <code>delay()</code>", ar: "ينتظر بـ <code>millis()</code> بدون <code>delay()</code> طويلة", id: "Menunggu dengan <code>millis()</code>, tanpa <code>delay()</code> panjang" }, test: function (r) { return (/millis\s*\(/.test(r.nostr) && !/delay\s*\(\s*([2-9][0-9]|[0-9]{3,})\b/.test(r.nostr)) || { en: "Use millis() - start < 200 for the waiting.", ar: "استخدم millis() - start < 200 للانتظار.", id: "Pakai millis() - start < 200 untuk menunggu." }; } }
    ]
  });

  function mainC(pv, init, body) {
    return "#include \"main.h\"\n\n/* USER CODE BEGIN PV */\n" + pv + "/* USER CODE END PV */\n\nint main(void)\n{\n  HAL_Init();\n  SystemClock_Config();\n  MX_GPIO_Init();\n  MX_USART2_UART_Init();\n  MX_USART1_UART_Init();\n\n  /* USER CODE BEGIN 2 */\n" + init + "  /* USER CODE END 2 */\n\n  while (1)\n  {\n    /* USER CODE BEGIN 3 */\n" + body + "    /* USER CODE END 3 */\n  }\n}\n";
  }
  TaskKit.mount(document.getElementById("l3"), {
    id: "embedded-7-l3-hal",
    title: { en: "STM32: AT command with a timeout", ar: "STM32: أمر AT مع مهلة", id: "STM32: perintah AT dengan timeout" },
    html: {
      en: "<p>Send <code>AT\\r\\n</code> with <code>HAL_UART_Transmit(&amp;huart1, …)</code>. Receive 4 bytes with <code>HAL_UART_Receive</code> and a 100 ms timeout. Print <code>OK</code> if the result is <code>HAL_OK</code> and <code>timeout</code> if it is <code>HAL_TIMEOUT</code>.</p>",
      ar: "<p>أرسل <code>AT\\r\\n</code> بـ <code>HAL_UART_Transmit(&amp;huart1, …)</code>. استقبل 4 بايتات بـ <code>HAL_UART_Receive</code> ومهلة 100 ms. اطبع <code>OK</code> إذا كانت النتيجة <code>HAL_OK</code> و <code>timeout</code> إذا كانت <code>HAL_TIMEOUT</code>.</p>",
      id: "<p>Kirim <code>AT\\r\\n</code> dengan <code>HAL_UART_Transmit(&amp;huart1, …)</code>. Terima 4 byte dengan <code>HAL_UART_Receive</code> dan timeout 100 ms. Cetak <code>OK</code> bila hasilnya <code>HAL_OK</code> dan <code>timeout</code> bila <code>HAL_TIMEOUT</code>.</p>"
    },
    monitor: { en: "UART terminal (printf)", ar: "طرفية UART (printf)", id: "Terminal UART (printf)" },
    uart: [DEV_AT],
    example: "OK",
    starter: mainC("", "", "    uint8_t cmd[] = \"AT\\r\\n\";\n    uint8_t answer[4];\n    // HAL_UART_Transmit(&huart1, cmd, 4, 100);\n    // HAL_StatusTypeDef st = HAL_UART_Receive(&huart1, answer, 4, 100);\n    // HAL_OK -> printf(\"OK\\r\\n\");   HAL_TIMEOUT -> printf(\"timeout\\r\\n\");\n    HAL_Delay(1000);\n"),
    run: { loops: 2 },
    hints: [
      { en: "<code>HAL_StatusTypeDef st = HAL_UART_Receive(&amp;huart1, answer, 4, 100);</code>", ar: "<code>HAL_StatusTypeDef st = HAL_UART_Receive(&amp;huart1, answer, 4, 100);</code>", id: "<code>HAL_StatusTypeDef st = HAL_UART_Receive(&amp;huart1, answer, 4, 100);</code>" },
      { en: "<code>if (st == HAL_OK) { printf(\"OK\\r\\n\"); } else { printf(\"timeout\\r\\n\"); }</code>", ar: "<code>if (st == HAL_OK) { printf(\"OK\\r\\n\"); } else { printf(\"timeout\\r\\n\"); }</code>", id: "<code>if (st == HAL_OK) { printf(\"OK\\r\\n\"); } else { printf(\"timeout\\r\\n\"); }</code>" }
    ],
    checks: [
      { label: { en: "Prints <code>OK</code> when the device answers", ar: "يطبع <code>OK</code> عندما يجيب الجهاز", id: "Mencetak <code>OK</code> saat alat menjawab" }, test: function (r) { return r.lines[0] === "OK" || got(r); } },
      { label: { en: "Prints <code>timeout</code> when the device is silent", ar: "يطبع <code>timeout</code> عندما يصمت الجهاز", id: "Mencetak <code>timeout</code> saat alat diam" }, test: function (r) { var rr = r.rerun(function (c) { return c; }, { uart: [{ baud: 9600 }] }); if (rr.error) return rr.error.msg; return rr.lines[0] === "timeout" || { en: "With a silent device expected timeout, got: " + (rr.lines.join(", ") || "nothing"), ar: "مع جهاز صامت المتوقع timeout، وصل: " + (rr.lines.join(", ") || "لا شيء"), id: "Dengan alat diam seharusnya timeout, hasilnya: " + (rr.lines.join(", ") || "tidak ada") }; } },
      { label: { en: "Receives all 4 bytes of the answer", ar: "يستقبل البايتات الأربعة للجواب كلها", id: "Menerima semua 4 byte jawaban" }, test: function (r) { return r.uartLog.filter(function (e) { return e.dir === "rx" && e.t < 900; }).length >= 4 || { en: "The answer OK\\r\\n has 4 bytes. Ask for 4.", ar: "الجواب OK\\r\\n من 4 بايتات. اطلب 4.", id: "Jawaban OK\\r\\n terdiri dari 4 byte. Minta 4." }; } },
      { label: { en: "Sends <code>AT\\r\\n</code> and does not use <code>HAL_MAX_DELAY</code>", ar: "يرسل <code>AT\\r\\n</code> ولا يستخدم <code>HAL_MAX_DELAY</code>", id: "Mengirim <code>AT\\r\\n</code> dan tidak memakai <code>HAL_MAX_DELAY</code>" }, test: function (r) { return (txBytes(r).slice(0, 4).join(" ") === "65 84 13 10" && !/HAL_MAX_DELAY/.test(r.nostr)) || { en: "Send the 4 bytes of AT\\r\\n with a 100 ms timeout.", ar: "أرسل البايتات الأربعة لـ AT\\r\\n بمهلة 100 ms.", id: "Kirim 4 byte AT\\r\\n dengan timeout 100 ms." }; } }
    ]
  });
})();

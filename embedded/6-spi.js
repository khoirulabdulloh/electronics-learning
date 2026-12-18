/* Module 6 "Fast chips with SPI": the byte-swap lab and the SPI code tasks. Texts in three languages (assets/i18n.js). */
(function () {
  "use strict";
  var T = window.I18N ? window.I18N.t : function (o) { return o.en; };
  function hex(v) { return (v < 16 ? "0" : "") + v.toString(16).toUpperCase(); }

  /* ---------- lab: two bytes swap places ---------- */
  var boxes = document.getElementById("spBoxes");
  if (boxes) {
    var inA = document.getElementById("spA"), inB = document.getElementById("spB"), bCs = document.getElementById("spCs"),
        bP = document.getElementById("spPulse"), bR = document.getElementById("spRun"), bX = document.getElementById("spReset"),
        cnt = document.getElementById("spCount"), note = document.getElementById("spNote");
    var rows = {}, A, B, n, csLow = false, wires;
    function mk(name, label) {
      var d = document.createElement("div"); d.className = "reg8";
      d.innerHTML = "<b></b>" + new Array(9).join("<i>0</i>") + "<code></code>";
      d.querySelector("b").textContent = label;
      boxes.appendChild(d); rows[name] = d;
    }
    mk("a", "Arduino"); mk("b", "chip");
    wires = document.createElement("div"); wires.className = "readout"; wires.style.justifyContent = "flex-start"; wires.setAttribute("dir", "ltr");
    boxes.appendChild(wires);
    function bitsOf(v) { var a = []; for (var k = 7; k >= 0; k--) a.push((v >> k) & 1); return a; }
    function val(a) { return a.reduce(function (s, b) { return s * 2 + b; }, 0); }
    function parse(inp, dflt) { var v = parseInt(inp.value, 16); return isNaN(v) ? dflt : v & 255; }
    function draw() {
      [["a", A], ["b", B]].forEach(function (p) {
        var cells = rows[p[0]].querySelectorAll("i");
        p[1].forEach(function (b, k) { cells[k].textContent = b; cells[k].classList.toggle("one", !!b); });
        rows[p[0]].querySelector("code").textContent = "0x" + hex(val(p[1]));
      });
      wires.innerHTML = "<span>MOSI = " + (n < 8 && csLow ? A[0] : "–") + "</span><span>MISO = " + (n < 8 && csLow ? B[0] : "–") + "</span><span>SCK × " + n + "</span><span>CS = " + (csLow ? "LOW" : "HIGH") + "</span>";
      cnt.textContent = n + " / 8";
      bCs.setAttribute("aria-pressed", csLow ? "true" : "false");
      bCs.textContent = csLow ? T({ en: "CS is LOW (chip listens)", ar: "CS في LOW (الشريحة تستمع)", id: "CS LOW (chip mendengarkan)" }) : T({ en: "CS is HIGH: pull it LOW", ar: "CS في HIGH: اسحبه إلى LOW", id: "CS HIGH: tarik ke LOW" });
    }
    function say(o) { note.textContent = T(o); }
    function reset() {
      A = bitsOf(parse(inA, 0x8F)); B = bitsOf(parse(inB, 0x33)); n = 0; csLow = false; draw();
      say({ en: "Pull CS low first, then give clock pulses.", ar: "اسحب CS إلى LOW أولاً، ثم أعطِ نبضات الساعة.", id: "Tarik CS ke LOW dulu, lalu beri pulsa clock." });
    }
    function pulse() {
      if (!csLow) { say({ en: "CS is HIGH. The chip is asleep and ignores the clock. Pull CS low first.", ar: "CS في HIGH. الشريحة نائمة وتتجاهل الساعة. اسحب CS إلى LOW أولاً.", id: "CS masih HIGH. Chip tidur dan mengabaikan clock. Tarik CS ke LOW dulu." }); return false; }
      if (n >= 8) { say({ en: "One transfer is exactly 8 pulses. Press Reset to try again.", ar: "النقل الواحد هو 8 نبضات بالضبط. اضغط إعادة للمحاولة مرة أخرى.", id: "Satu transfer tepat 8 pulsa. Tekan Ulang untuk mencoba lagi." }); return false; }
      var o = A[0], i = B[0];
      A = A.slice(1).concat(i); B = B.slice(1).concat(o); n++; draw();
      if (n < 8) say({ en: "Pulse " + n + ": the Arduino sent " + o + " on MOSI and got " + i + " on MISO. Both registers moved one box.", ar: "النبضة " + n + ": الـ Arduino أرسل " + o + " على MOSI واستلم " + i + " على MISO. المسجلان تحركا صندوقاً واحداً.", id: "Pulsa " + n + ": Arduino mengirim " + o + " lewat MOSI dan menerima " + i + " lewat MISO. Kedua register bergeser satu kotak." });
      else say({ en: "Done! The Arduino now holds 0x" + hex(val(A)) + " and the chip holds 0x" + hex(val(B)) + ". The bytes swapped. That is why every SPI.transfer(x) gives a byte back.", ar: "تم! الـ Arduino يحمل الآن 0x" + hex(val(A)) + " والشريحة تحمل 0x" + hex(val(B)) + ". تبادل البايتان الأماكن. لذلك كل SPI.transfer(x) يعيد بايتاً.", id: "Selesai! Arduino sekarang memegang 0x" + hex(val(A)) + " dan chip memegang 0x" + hex(val(B)) + ". Kedua byte bertukar. Karena itu setiap SPI.transfer(x) memberi satu byte kembali." });
      return true;
    }
    bCs.addEventListener("click", function () { csLow = !csLow; draw(); say(csLow ? { en: "CS is LOW: the chip listens to the clock now.", ar: "CS في LOW: الشريحة تستمع إلى الساعة الآن.", id: "CS LOW: chip sekarang mendengarkan clock." } : { en: "CS is HIGH again: the transfer is over.", ar: "CS عاد إلى HIGH: انتهى النقل.", id: "CS HIGH lagi: transfer selesai." }); });
    bP.textContent = T({ en: "One clock pulse", ar: "نبضة ساعة واحدة", id: "Satu pulsa clock" });
    bR.textContent = T({ en: "Send 8 pulses", ar: "أرسل 8 نبضات", id: "Kirim 8 pulsa" });
    bX.textContent = T({ en: "Reset", ar: "إعادة", id: "Ulang" });
    bP.addEventListener("click", pulse);
    bR.addEventListener("click", function () { if (!csLow) { pulse(); return; } for (var k = 0; k < 8 && n < 8; k++) pulse(); });
    bX.addEventListener("click", reset);
    inA.addEventListener("change", reset); inB.addEventListener("change", reset);
    reset();
  }

  /* ---------- tasks ---------- */
  if (!window.TaskKit || !window.ArduinoSim) return;
  var S = window.ArduinoSim;
  function got(r) { var g = r.lines.join(", ") || "(nothing)"; return { en: "Got: " + g, ar: "وصل: " + g, id: "Hasilnya: " + g }; }
  function frameWith(r, first) { return r.spiFrames.filter(function (f) { return f.mosi[0] === first; }); }
  var SENSOR = { type: "spisensor", cs: 10, temp: 23.5 };
  var NOSPI = { en: "Nothing went out on the SPI wires. Pull CS low and use SPI.transfer.", ar: "لم يخرج شيء على أسلاك SPI. اسحب CS إلى LOW واستخدم SPI.transfer.", id: "Tidak ada yang keluar di kabel SPI. Tarik CS ke LOW dan pakai SPI.transfer." };

  TaskKit.mount(document.getElementById("t1"), {
    id: "embedded-6-whoami",
    title: { en: "Say hello to the chip (WHO_AM_I)", ar: "ألقِ التحية على الشريحة (WHO_AM_I)", id: "Sapa chipnya (WHO_AM_I)" },
    html: {
      en: "<p>Read drawer <code>0x0F</code> (WHO_AM_I) of the chip on CS pin 10. Print <code>WHO_AM_I = 0x</code> and the answer in HEX.</p>",
      ar: "<p>اقرأ الدرج <code>0x0F</code> (WHO_AM_I) من الشريحة على الطرف CS رقم 10. اطبع <code>WHO_AM_I = 0x</code> ثم الجواب بالـ HEX.</p>",
      id: "<p>Baca laci <code>0x0F</code> (WHO_AM_I) dari chip dengan pin CS 10. Cetak <code>WHO_AM_I = 0x</code> dan jawabannya dalam HEX.</p>"
    },
    spi: [SENSOR],
    example: "WHO_AM_I = 0x33",
    starter: "#include <SPI.h>\nconst int CS = 10;\n\nvoid setup() {\n  Serial.begin(9600);\n  pinMode(CS, OUTPUT);\n  digitalWrite(CS, HIGH);\n  SPI.begin();\n\n  // 1. CS low\n  // 2. send 0x80 | 0x0F  (bit 7 = read, drawer 0x0F)\n  // 3. send 0x00 and keep the answer\n  // 4. CS high\n  // 5. print the answer\n}\n\nvoid loop() {\n}\n",
    run: { loops: 1 },
    hints: [
      { en: "<code>digitalWrite(CS, LOW);</code> then <code>SPI.transfer(0x80 | 0x0F);</code>", ar: "<code>digitalWrite(CS, LOW);</code> ثم <code>SPI.transfer(0x80 | 0x0F);</code>", id: "<code>digitalWrite(CS, LOW);</code> lalu <code>SPI.transfer(0x80 | 0x0F);</code>" },
      { en: "<code>byte id = SPI.transfer(0x00);</code> then <code>digitalWrite(CS, HIGH);</code>", ar: "<code>byte id = SPI.transfer(0x00);</code> ثم <code>digitalWrite(CS, HIGH);</code>", id: "<code>byte id = SPI.transfer(0x00);</code> lalu <code>digitalWrite(CS, HIGH);</code>" },
      { en: "<code>Serial.print(\"WHO_AM_I = 0x\"); Serial.println(id, HEX);</code>", ar: "<code>Serial.print(\"WHO_AM_I = 0x\"); Serial.println(id, HEX);</code>", id: "<code>Serial.print(\"WHO_AM_I = 0x\"); Serial.println(id, HEX);</code>" }
    ],
    checks: [
      { label: { en: "Sends the command <code>0x8F</code> (read + drawer 0x0F) with CS low", ar: "يرسل الأمر <code>0x8F</code> (قراءة + الدرج 0x0F) و CS في LOW", id: "Mengirim perintah <code>0x8F</code> (baca + laci 0x0F) dengan CS LOW" },
        test: function (r) { return frameWith(r, 0x8F).length > 0 || (r.spiFrames.length || r.spiLost.length ? { en: "The command is 0x80 | 0x0F = 0x8F, sent right after CS goes low.", ar: "الأمر هو 0x80 | 0x0F = 0x8F، ويُرسل بعد نزول CS مباشرة.", id: "Perintahnya 0x80 | 0x0F = 0x8F, dikirim tepat setelah CS turun." } : NOSPI); } },
      { label: { en: "Prints <code>WHO_AM_I = 0x33</code>", ar: "يطبع <code>WHO_AM_I = 0x33</code>", id: "Mencetak <code>WHO_AM_I = 0x33</code>" }, test: function (r) { return r.lines[0] === "WHO_AM_I = 0x33" || got(r); } },
      { label: { en: "Prints what the chip answers (the checker uses a chip with 0x44)", ar: "يطبع ما تجيب به الشريحة (الفاحص يستخدم شريحة بـ 0x44)", id: "Mencetak jawaban chip (pemeriksa memakai chip dengan 0x44)" },
        test: function (r) { var rr = r.rerun(function (c) { return c; }, { spi: [{ type: "spisensor", cs: 10, who: 0x44 }] }); if (rr.error) return rr.error.msg; return rr.lines[0] === "WHO_AM_I = 0x44" || { en: "Expected WHO_AM_I = 0x44. Print the answer, not fixed text.", ar: "المتوقع WHO_AM_I = 0x44. اطبع الجواب وليس نصاً ثابتاً.", id: "Seharusnya WHO_AM_I = 0x44. Cetak jawabannya, bukan teks tetap." }; } }
    ]
  });

  TaskKit.mount(document.getElementById("t2"), {
    id: "embedded-6-chaser",
    title: { en: "A running light on the 74HC595", ar: "ضوء متحرك على الـ 74HC595", id: "Lampu berjalan di 74HC595" },
    html: {
      en: "<p>The latch pin of a 74HC595 is on pin 8. In <code>loop()</code> light LED 0, LED 1, LED 2, LED 3 one after the other (one LED at a time, 300 ms each). One byte per step: <code>1 &lt;&lt; i</code>.</p>",
      ar: "<p>طرف الـ latch في الـ 74HC595 على الطرف 8. في <code>loop()</code> شغّل LED 0 ثم 1 ثم 2 ثم 3 واحداً بعد الآخر (مصباح واحد في كل مرة، 300 ms لكل واحد). بايت واحد لكل خطوة: <code>1 &lt;&lt; i</code>.</p>",
      id: "<p>Pin latch sebuah 74HC595 ada di pin 8. Di <code>loop()</code> nyalakan LED 0, LED 1, LED 2, LED 3 bergantian (satu LED sekali, masing-masing 300 ms). Satu byte per langkah: <code>1 &lt;&lt; i</code>.</p>"
    },
    spi: [{ type: "sr595", cs: 8 }],
    exampleTitle: { en: "What you should see", ar: "ما يجب أن تراه", id: "Yang harus terlihat" },
    example: "LED 0 on\nLED 1 on\nLED 2 on\nLED 3 on",
    exampleNote: { en: "The LEDs are in the SPI panel above the editor. One LED, then the next, 300 ms apart.", ar: "الـ LEDs في لوحة SPI فوق المحرر. مصباح واحد ثم التالي، بفاصل 300 ms.", id: "LED ada di panel SPI di atas editor. Satu LED, lalu berikutnya, selang 300 ms." },
    starter: "#include <SPI.h>\nconst int LATCH = 8;   // the CS / latch pin of the 74HC595\n\nvoid setup() {\n  pinMode(LATCH, OUTPUT);\n  digitalWrite(LATCH, HIGH);\n  SPI.begin();\n}\n\nvoid loop() {\n  for (int i = 0; i < 4; i++) {\n    // LATCH low, send (1 << i), LATCH high\n\n    delay(300);\n  }\n}\n",
    run: { loops: 1 },
    hints: [
      { en: "<code>digitalWrite(LATCH, LOW);</code>", ar: "<code>digitalWrite(LATCH, LOW);</code>", id: "<code>digitalWrite(LATCH, LOW);</code>" },
      { en: "<code>SPI.transfer(1 &lt;&lt; i);</code>", ar: "<code>SPI.transfer(1 &lt;&lt; i);</code>", id: "<code>SPI.transfer(1 &lt;&lt; i);</code>" },
      { en: "<code>digitalWrite(LATCH, HIGH);</code> makes the LEDs change.", ar: "<code>digitalWrite(LATCH, HIGH);</code> تجعل الـ LEDs تتغير.", id: "<code>digitalWrite(LATCH, HIGH);</code> membuat LED berubah." }
    ],
    checks: [
      { label: { en: "The outputs show 1, 2, 4, 8 in this order", ar: "المخارج تعرض 1 ثم 2 ثم 4 ثم 8 بهذا الترتيب", id: "Output menampilkan 1, 2, 4, 8 berurutan" },
        test: function (r) { var d = r.spiDev(0), h = (d && d.hist || []).slice(0, 4); return h.join(",") === "1,2,4,8" || (h.length ? { en: "The latched bytes were: " + h.join(", "), ar: "البايتات المثبّتة: " + h.join(", "), id: "Byte yang terkunci: " + h.join(", ") } : { en: "The outputs never changed. Did the latch pin go from LOW to HIGH?", ar: "المخارج لم تتغير. هل انتقل طرف الـ latch من LOW إلى HIGH؟", id: "Output tidak pernah berubah. Apakah pin latch naik dari LOW ke HIGH?" }); } },
      { label: { en: "A new LED every 300 ms", ar: "مصباح جديد كل 300 ms", id: "LED baru setiap 300 ms" },
        test: function (r) { var d = r.spiDev(0), t = (d && d.histT || []).slice(0, 4); if (t.length < 4) return false; for (var i = 1; i < 4; i++) if (Math.abs(t[i] - t[i - 1] - 300) > 10) return { en: "The LEDs change at (ms): " + t.map(Math.round).join(", "), ar: "تتغير الـ LEDs عند (ms): " + t.map(Math.round).join(", "), id: "LED berubah di (ms): " + t.map(Math.round).join(", ") }; return true; } },
      { label: { en: "One byte for each step (one SPI frame per LED)", ar: "بايت واحد لكل خطوة (إطار SPI واحد لكل مصباح)", id: "Satu byte per langkah (satu frame SPI per LED)" },
        test: function (r) { return (r.spiFrames.length >= 4 && r.spiFrames.slice(0, 4).every(function (f) { return f.mosi.length === 1; })) || false; } }
    ]
  });

  TaskKit.mount(document.getElementById("t3"), {
    id: "embedded-6-thermometer",
    kind: "project",
    title: { en: "A digital thermometer over SPI", ar: "مقياس حرارة رقمي عبر SPI", id: "Termometer digital lewat SPI" },
    html: {
      en: "<p>Write <code>readReg</code> and <code>writeReg</code>. In <code>setup()</code> switch the chip on (drawer <code>0x20</code> = <code>0x80</code>). Every second read the two temperature drawers (<code>0x28</code> low, <code>0x29</code> high), join them to <code>int raw</code> and print <code>raw / 256.0</code> with 2 decimals.</p>",
      ar: "<p>اكتب <code>readReg</code> و <code>writeReg</code>. في <code>setup()</code> شغّل الشريحة (الدرج <code>0x20</code> = <code>0x80</code>). كل ثانية اقرأ درجي الحرارة (<code>0x28</code> منخفض و <code>0x29</code> عالٍ)، واربطهما في <code>int raw</code> واطبع <code>raw / 256.0</code> بخانتين عشريتين.</p>",
      id: "<p>Tulis <code>readReg</code> dan <code>writeReg</code>. Di <code>setup()</code> nyalakan chip (laci <code>0x20</code> = <code>0x80</code>). Setiap detik baca dua laci suhu (<code>0x28</code> rendah, <code>0x29</code> tinggi), gabungkan menjadi <code>int raw</code> dan cetak <code>raw / 256.0</code> dengan 2 desimal.</p>"
    },
    spi: [SENSOR],
    example: "23.50\n23.50\n23.50",
    exampleNote: { en: "The virtual chip measures 23.5 °C. A real chip shows its own value.", ar: "الشريحة الافتراضية تقيس 23.5 °م. الشريحة الحقيقية تعرض قيمتها.", id: "Chip virtual mengukur 23,5 °C. Chip asli menampilkan nilainya sendiri." },
    starter: "#include <SPI.h>\nconst int CS = 10;\n\nbyte readReg(byte reg) {\n  // CS low, send 0x80 | reg, read the answer, CS high\n  return 0;\n}\n\nvoid writeReg(byte reg, byte value) {\n  // CS low, send reg, send value, CS high\n}\n\nvoid setup() {\n  Serial.begin(9600);\n  pinMode(CS, OUTPUT);\n  digitalWrite(CS, HIGH);\n  SPI.begin();\n  // switch the chip on: drawer 0x20 = 0x80\n}\n\nvoid loop() {\n  // low  = drawer 0x28\n  // high = drawer 0x29\n  // int raw = (high << 8) | low;\n  // print raw / 256.0\n  delay(1000);\n}\n",
    run: { loops: 3 },
    hints: [
      { en: "readReg: <code>digitalWrite(CS, LOW); SPI.transfer(0x80 | reg); byte v = SPI.transfer(0); digitalWrite(CS, HIGH); return v;</code>", ar: "readReg: <code>digitalWrite(CS, LOW); SPI.transfer(0x80 | reg); byte v = SPI.transfer(0); digitalWrite(CS, HIGH); return v;</code>", id: "readReg: <code>digitalWrite(CS, LOW); SPI.transfer(0x80 | reg); byte v = SPI.transfer(0); digitalWrite(CS, HIGH); return v;</code>" },
      { en: "<code>writeReg(0x20, 0x80);</code> in <code>setup()</code>. Without it the data drawers read 0.", ar: "<code>writeReg(0x20, 0x80);</code> في <code>setup()</code>. بدونها تقرأ أدراج البيانات 0.", id: "<code>writeReg(0x20, 0x80);</code> di <code>setup()</code>. Tanpa itu laci data terbaca 0." },
      { en: "<code>float t = raw / 256.0; Serial.println(t);</code> prints 2 decimals.", ar: "<code>float t = raw / 256.0; Serial.println(t);</code> تطبع خانتين عشريتين.", id: "<code>float t = raw / 256.0; Serial.println(t);</code> mencetak 2 desimal." }
    ],
    checks: [
      { label: { en: "Switches the chip on (drawer 0x20 gets 0x80)", ar: "يشغّل الشريحة (الدرج 0x20 يأخذ 0x80)", id: "Menyalakan chip (laci 0x20 diisi 0x80)" },
        test: function (r) { var d = r.spiDev(0); return (d && (d.regs[0x20] & 0x80) === 0x80) || { en: "Write 0x80 into drawer 0x20 (writeReg(0x20, 0x80)).", ar: "اكتب 0x80 في الدرج 0x20 (writeReg(0x20, 0x80)).", id: "Tulis 0x80 ke laci 0x20 (writeReg(0x20, 0x80))." }; } },
      { label: { en: "Prints <code>23.50</code> every second", ar: "يطبع <code>23.50</code> كل ثانية", id: "Mencetak <code>23.50</code> setiap detik" }, test: function (r) { return r.lines.slice(0, 3).join("|") === "23.50|23.50|23.50" || got(r); } },
      { label: { en: "Uses <code>SPI.transfer</code> with CS (at least 4 frames)", ar: "يستخدم <code>SPI.transfer</code> مع CS (4 إطارات على الأقل)", id: "Memakai <code>SPI.transfer</code> dengan CS (minimal 4 frame)" }, test: function (r) { return r.spiFrames.length >= 4 || NOSPI; } },
      { label: { en: "Works for another temperature (the checker uses 40.5 and −5.25)", ar: "يعمل مع درجة حرارة أخرى (الفاحص يستخدم 40.5 و −5.25)", id: "Berlaku untuk suhu lain (pemeriksa memakai 40,5 dan −5,25)" },
        test: function (r) {
          var a = r.rerun(function (c) { return c; }, { spi: [{ type: "spisensor", cs: 10, temp: 40.5 }] }), b = r.rerun(function (c) { return c; }, { spi: [{ type: "spisensor", cs: 10, temp: -5.25 }] });
          if (a.error) return a.error.msg; if (b.error) return b.error.msg;
          return (a.lines[0] === "40.50" && b.lines[0] === "-5.25") || { en: "Expected 40.50 and -5.25 but got " + a.lines[0] + " and " + b.lines[0] + ". Use int for raw so that negative values work.", ar: "المتوقع 40.50 و -5.25 لكن وصل " + a.lines[0] + " و " + b.lines[0] + ". استخدم int للمتغير raw لتعمل القيم السالبة.", id: "Seharusnya 40.50 dan -5.25 tetapi hasilnya " + a.lines[0] + " dan " + b.lines[0] + ". Pakai int untuk raw agar nilai negatif berfungsi." };
        } }
    ]
  });

  /* ----- level up ----- */
  TaskKit.mount(document.getElementById("l1"), {
    id: "embedded-6-l1-blink",
    title: { en: "All LEDs blink 3 times", ar: "كل الـ LEDs تومض 3 مرات", id: "Semua LED berkedip 3 kali" },
    html: {
      en: "<p>Send <code>0xFF</code> (all 8 outputs on), wait 200 ms, send <code>0x00</code> (all off), wait 200 ms. Do this 3 times in <code>setup()</code>, then stop.</p>",
      ar: "<p>أرسل <code>0xFF</code> (كل المخارج الثمانية مضاءة)، انتظر 200 ms، أرسل <code>0x00</code> (الكل مطفأ)، انتظر 200 ms. افعل هذا 3 مرات في <code>setup()</code> ثم توقف.</p>",
      id: "<p>Kirim <code>0xFF</code> (semua 8 output menyala), tunggu 200 ms, kirim <code>0x00</code> (semua mati), tunggu 200 ms. Lakukan 3 kali di <code>setup()</code>, lalu berhenti.</p>"
    },
    spi: [{ type: "sr595", cs: 8 }],
    exampleTitle: { en: "What you should see", ar: "ما يجب أن تراه", id: "Yang harus terlihat" },
    example: "all on, all off, all on, all off, all on, all off",
    starter: "#include <SPI.h>\nconst int LATCH = 8;\n\nvoid show(byte pattern) {\n  // LATCH low, send the pattern, LATCH high\n}\n\nvoid setup() {\n  pinMode(LATCH, OUTPUT);\n  digitalWrite(LATCH, HIGH);\n  SPI.begin();\n  for (int i = 0; i < 3; i++) {\n    // all on, wait 200 ms, all off, wait 200 ms\n  }\n}\n\nvoid loop() {\n}\n",
    run: { loops: 1 },
    hints: [{ en: "<code>show(0xFF); delay(200); show(0x00); delay(200);</code>", ar: "<code>show(0xFF); delay(200); show(0x00); delay(200);</code>", id: "<code>show(0xFF); delay(200); show(0x00); delay(200);</code>" }],
    checks: [
      { label: { en: "The outputs go 255, 0, 255, 0, 255, 0", ar: "المخارج تصبح 255 و 0 و 255 و 0 و 255 و 0", id: "Output menjadi 255, 0, 255, 0, 255, 0" }, test: function (r) { var d = r.spiDev(0), h = (d && d.hist || []).slice(0, 7); return h.join(",") === "255,0,255,0,255,0" || { en: "The latched bytes were: " + (h.join(", ") || "none"), ar: "البايتات المثبّتة: " + (h.join(", ") || "لا شيء"), id: "Byte yang terkunci: " + (h.join(", ") || "tidak ada") }; } },
      { label: { en: "200 ms between the changes", ar: "200 ms بين التغييرات", id: "200 ms di antara perubahan" }, test: function (r) { var d = r.spiDev(0), t = (d && d.histT || []).slice(0, 6); if (t.length < 6) return false; for (var i = 1; i < 6; i++) if (Math.abs(t[i] - t[i - 1] - 200) > 10) return false; return true; } }
    ]
  });

  TaskKit.mount(document.getElementById("l2"), {
    id: "embedded-6-l2-mode",
    title: { en: "Fix the SPI mode", ar: "أصلح الـ SPI mode", id: "Perbaiki mode SPI" },
    html: {
      en: "<p>The datasheet says: <b>SPI mode 3</b>. The code uses mode 0. Change the code so that it prints <code>WHO_AM_I = 0x33</code>.</p>",
      ar: "<p>الـ datasheet يقول: <b>SPI mode 3</b>. الكود يستخدم mode 0. غيّر الكود ليطبع <code>WHO_AM_I = 0x33</code>.</p>",
      id: "<p>Datasheet berkata: <b>SPI mode 3</b>. Kode memakai mode 0. Ubah kode agar mencetak <code>WHO_AM_I = 0x33</code>.</p>"
    },
    spi: [{ type: "spisensor", cs: 10, mode: 3 }],
    example: "WHO_AM_I = 0x33",
    starter: "#include <SPI.h>\nconst int CS = 10;\n\nvoid setup() {\n  Serial.begin(9600);\n  pinMode(CS, OUTPUT);\n  digitalWrite(CS, HIGH);\n  SPI.begin();\n  SPI.beginTransaction(SPISettings(1000000, MSBFIRST, SPI_MODE0));\n  digitalWrite(CS, LOW);\n  SPI.transfer(0x80 | 0x0F);\n  byte id = SPI.transfer(0x00);\n  digitalWrite(CS, HIGH);\n  SPI.endTransaction();\n  Serial.print(\"WHO_AM_I = 0x\");\n  Serial.println(id, HEX);\n}\n\nvoid loop() {\n}\n",
    run: { loops: 1 },
    hints: [{ en: "Change <code>SPI_MODE0</code> to <code>SPI_MODE3</code> in <code>SPISettings</code>.", ar: "غيّر <code>SPI_MODE0</code> إلى <code>SPI_MODE3</code> في <code>SPISettings</code>.", id: "Ubah <code>SPI_MODE0</code> menjadi <code>SPI_MODE3</code> di <code>SPISettings</code>." }],
    checks: [
      { label: { en: "Prints <code>WHO_AM_I = 0x33</code>", ar: "يطبع <code>WHO_AM_I = 0x33</code>", id: "Mencetak <code>WHO_AM_I = 0x33</code>" }, test: function (r) { return r.lines[0] === "WHO_AM_I = 0x33" || got(r); } },
      { label: { en: "Uses <code>SPI_MODE3</code>", ar: "يستخدم <code>SPI_MODE3</code>", id: "Memakai <code>SPI_MODE3</code>" }, test: function (r) { return /SPI_MODE3/.test(r.nostr); } }
    ]
  });

  /* ----- STM32 HAL ----- */
  function mainC(pv, init, body) {
    return "#include \"main.h\"\n\n/* USER CODE BEGIN PV */\n" + pv + "/* USER CODE END PV */\n\nint main(void)\n{\n  HAL_Init();\n  SystemClock_Config();\n  MX_GPIO_Init();\n  MX_USART2_UART_Init();\n  MX_SPI1_Init();\n\n  /* USER CODE BEGIN 2 */\n" + init + "  /* USER CODE END 2 */\n\n  while (1)\n  {\n    /* USER CODE BEGIN 3 */\n" + body + "    /* USER CODE END 3 */\n  }\n}\n";
  }
  TaskKit.mount(document.getElementById("l3"), {
    id: "embedded-6-l3-hal",
    title: { en: "STM32: temperature in one SPI frame", ar: "STM32: درجة الحرارة في إطار SPI واحد", id: "STM32: suhu dalam satu frame SPI" },
    html: {
      en: "<p>CS is PB6. The chip is already switched on. Send <code>0x80 | 0x28</code> and two dummy bytes in <b>one</b> <code>HAL_SPI_TransmitReceive</code>. Join <code>rx[2]</code> (high) and <code>rx[1]</code> (low) to <code>raw</code>. Print <code>whole.fraction</code>: <code>raw &gt;&gt; 8</code> and <code>(raw &amp; 0xFF) * 100 / 256</code> with 2 digits.</p>",
      ar: "<p>الـ CS هو PB6. الشريحة مشغّلة بالفعل. أرسل <code>0x80 | 0x28</code> وبايتين وهميين في استدعاء <b>واحد</b> لـ <code>HAL_SPI_TransmitReceive</code>. اربط <code>rx[2]</code> (عالٍ) و <code>rx[1]</code> (منخفض) في <code>raw</code>. اطبع <code>الصحيح.الكسر</code>: <code>raw &gt;&gt; 8</code> و <code>(raw &amp; 0xFF) * 100 / 256</code> بخانتين.</p>",
      id: "<p>CS adalah PB6. Chip sudah dinyalakan. Kirim <code>0x80 | 0x28</code> dan dua byte kosong dalam <b>satu</b> <code>HAL_SPI_TransmitReceive</code>. Gabungkan <code>rx[2]</code> (tinggi) dan <code>rx[1]</code> (rendah) menjadi <code>raw</code>. Cetak <code>bulat.pecahan</code>: <code>raw &gt;&gt; 8</code> dan <code>(raw &amp; 0xFF) * 100 / 256</code> dengan 2 digit.</p>"
    },
    monitor: { en: "UART terminal (printf)", ar: "طرفية UART (printf)", id: "Terminal UART (printf)" },
    spi: [{ type: "spisensor", cs: "PB6", temp: 23.5 }],
    example: "23.50",
    starter: mainC("", "  uint8_t ctrl[2] = { 0x20, 0x80 };          // CTRL: chip on (ready)\n  HAL_GPIO_WritePin(GPIOB, GPIO_PIN_6, GPIO_PIN_RESET);\n  HAL_SPI_Transmit(&hspi1, ctrl, 2, 100);\n  HAL_GPIO_WritePin(GPIOB, GPIO_PIN_6, GPIO_PIN_SET);\n", "    uint8_t tx[3] = { 0x80 | 0x28, 0x00, 0x00 };\n    uint8_t rx[3];\n    // CS low, HAL_SPI_TransmitReceive(&hspi1, tx, rx, 3, 100), CS high\n    // int raw = (rx[2] << 8) | rx[1];\n    // printf(\"%d.%02d\\r\\n\", whole, fraction);\n    HAL_Delay(1000);\n"),
    run: { loops: 2 },
    hints: [
      { en: "<code>HAL_GPIO_WritePin(GPIOB, GPIO_PIN_6, GPIO_PIN_RESET);</code> before and <code>GPIO_PIN_SET</code> after.", ar: "<code>HAL_GPIO_WritePin(GPIOB, GPIO_PIN_6, GPIO_PIN_RESET);</code> قبلها و <code>GPIO_PIN_SET</code> بعدها.", id: "<code>HAL_GPIO_WritePin(GPIOB, GPIO_PIN_6, GPIO_PIN_RESET);</code> sebelum dan <code>GPIO_PIN_SET</code> sesudah." },
      { en: "<code>int raw = (rx[2] &lt;&lt; 8) | rx[1];</code> then <code>printf(\"%d.%02d\\r\\n\", raw &gt;&gt; 8, (raw &amp; 0xFF) * 100 / 256);</code>", ar: "<code>int raw = (rx[2] &lt;&lt; 8) | rx[1];</code> ثم <code>printf(\"%d.%02d\\r\\n\", raw &gt;&gt; 8, (raw &amp; 0xFF) * 100 / 256);</code>", id: "<code>int raw = (rx[2] &lt;&lt; 8) | rx[1];</code> lalu <code>printf(\"%d.%02d\\r\\n\", raw &gt;&gt; 8, (raw &amp; 0xFF) * 100 / 256);</code>" }
    ],
    checks: [
      { label: { en: "One frame of 3 bytes: <code>0xA8</code> and two dummy bytes", ar: "إطار واحد من 3 بايتات: <code>0xA8</code> وبايتان وهميان", id: "Satu frame 3 byte: <code>0xA8</code> dan dua byte kosong" }, test: function (r) { return r.spiFrames.some(function (f) { return f.mosi.length === 3 && f.mosi[0] === 0xA8; }) || (r.spiFrames.length ? { en: "Send 3 bytes in one HAL_SPI_TransmitReceive: 0xA8, 0, 0.", ar: "أرسل 3 بايتات في استدعاء واحد: 0xA8 و 0 و 0.", id: "Kirim 3 byte dalam satu HAL_SPI_TransmitReceive: 0xA8, 0, 0." } : NOSPI); } },
      { label: { en: "Prints <code>23.50</code>", ar: "يطبع <code>23.50</code>", id: "Mencetak <code>23.50</code>" }, test: function (r) { return r.lines[0] === "23.50" || got(r); } },
      { label: { en: "Works for another temperature (the checker uses 31.25)", ar: "يعمل مع درجة حرارة أخرى (الفاحص يستخدم 31.25)", id: "Berlaku untuk suhu lain (pemeriksa memakai 31,25)" }, test: function (r) { var rr = r.rerun(function (c) { return c; }, { spi: [{ type: "spisensor", cs: "PB6", temp: 31.25 }] }); if (rr.error) return rr.error.msg; return rr.lines[0] === "31.25" || { en: "Expected 31.25 but got " + rr.lines[0], ar: "المتوقع 31.25 لكن وصل " + rr.lines[0], id: "Seharusnya 31.25 tetapi hasilnya " + rr.lines[0] }; } }
    ]
  });
})();

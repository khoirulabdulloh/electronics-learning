/* Module 2 "Talk to chips with I2C": bus lab, circuit drawings and code tasks. Texts in three languages (assets/i18n.js). */
(function () {
  "use strict";
  var T = window.I18N ? window.I18N.t : function (o) { return o.en; };
  var tr = window.EL_TR || function (s) { return s; };
  var NS = "http://www.w3.org/2000/svg";
  function el(tag, a, parent, text) {
    var e = document.createElementNS(NS, tag);
    for (var k in a) e.setAttribute(k, a[k]);
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }

  /* ---------- lab: listen to the bus ---------- */
  var A68 = "1101000", A21 = "0100001";
  var READ = [
    { k: "start", who: "uno", label: "START", code: "Wire.beginTransmission(0x68);",
      say: { en: "<b>START</b>“Attention, everybody!” The Arduino pulls SDA low while SCL is high. All chips listen now.",
             ar: "<b>START</b>“انتباه، الجميع!” الـ Arduino يخفض SDA بينما SCL مرتفع. كل الشرائح تستمع الآن.",
             id: "<b>START</b>“Perhatian, semuanya!” Arduino menarik SDA ke LOW saat SCL HIGH. Semua chip sekarang mendengarkan." } },
    { k: "byte", who: "uno", bits: A68 + "0", label: "0x68 + W", code: "Wire.beginTransmission(0x68);",
      say: { en: "<b>0x68 + write</b>“Number 0x68, I want to tell you something.” 7 address bits (1101000 = 0x68), then one more bit: 0 = write.",
             ar: "<b>0x68 + كتابة</b>“الرقم 0x68، أريد أن أخبرك بشيء.” 7 بتات للعنوان (1101000 = 0x68)، ثم بت إضافي: 0 = كتابة.",
             id: "<b>0x68 + tulis</b>“Nomor 0x68, aku mau memberitahumu sesuatu.” 7 bit alamat (1101000 = 0x68), lalu satu bit lagi: 0 = tulis." } },
    { k: "ack", who: "c68", ack: true, code: "Wire.beginTransmission(0x68);",
      say: { en: "<b>ACK</b>“Here!” Only chip 0x68 pulls SDA low in the 9th clock pulse. Chip 0x20 stays quiet.",
             ar: "<b>ACK</b>“أنا هنا!” الشريحة 0x68 فقط تخفض SDA في نبضة الساعة التاسعة. الشريحة 0x20 تبقى صامتة.",
             id: "<b>ACK</b>“Hadir!” Hanya chip 0x68 yang menarik SDA ke LOW di pulsa clock ke-9. Chip 0x20 diam saja." } },
    { k: "byte", who: "uno", bits: "00000000", label: "0x00", code: "Wire.write(0x00);",
      say: { en: "<b>Drawer 0x00</b>“Please open drawer 0x00.” The register pointer of the clock is now 0x00 (seconds).",
             ar: "<b>الدرج 0x00</b>“من فضلك افتح الدرج 0x00.” مؤشر السجل في الساعة الآن 0x00 (الثواني).",
             id: "<b>Laci 0x00</b>“Tolong buka laci 0x00.” Register pointer jam sekarang 0x00 (detik)." } },
    { k: "ack", who: "c68", ack: true, code: "Wire.write(0x00);",
      say: { en: "<b>ACK</b>“Drawer 0x00 is open.”", ar: "<b>ACK</b>“الدرج 0x00 مفتوح.”", id: "<b>ACK</b>“Laci 0x00 sudah terbuka.”" } },
    { k: "stop", who: "uno", label: "STOP", code: "Wire.endTransmission();   // sends steps 1-5, then STOP",
      say: { en: "<b>STOP</b>Wire collected the bytes and sent them at <code>endTransmission()</code>. Then STOP: SDA goes high while SCL is high.",
             ar: "<b>STOP</b>مكتبة Wire جمعت البايتات وأرسلتها عند <code>endTransmission()</code>. ثم STOP: يرتفع SDA بينما SCL مرتفع.",
             id: "<b>STOP</b>Wire mengumpulkan byte-byte dan mengirimnya saat <code>endTransmission()</code>. Lalu STOP: SDA naik ke HIGH saat SCL HIGH." } },
    { k: "start", who: "uno", label: "START", code: "Wire.requestFrom(0x68, 1);",
      say: { en: "<b>START</b>A new talk begins. This time the Arduino wants to listen.",
             ar: "<b>START</b>يبدأ حديث جديد. هذه المرة يريد الـ Arduino أن يستمع.",
             id: "<b>START</b>Percakapan baru dimulai. Kali ini Arduino mau mendengarkan." } },
    { k: "byte", who: "uno", bits: A68 + "1", label: "0x68 + R", code: "Wire.requestFrom(0x68, 1);",
      say: { en: "<b>0x68 + read</b>“Number 0x68, now tell me.” The last bit is 1 = read.",
             ar: "<b>0x68 + قراءة</b>“الرقم 0x68، أخبرني الآن.” البت الأخير 1 = قراءة.",
             id: "<b>0x68 + baca</b>“Nomor 0x68, sekarang beri tahu aku.” Bit terakhir 1 = baca." } },
    { k: "ack", who: "c68", ack: true, code: "Wire.requestFrom(0x68, 1);",
      say: { en: "<b>ACK</b>“OK, here it comes.”", ar: "<b>ACK</b>“حسناً، ها هي.”", id: "<b>ACK</b>“Oke, ini dia.”" } },
    { k: "byte", who: "c68", bits: "01000101", label: "0x45", code: "byte s = Wire.read();   // 0x45 -> bcdToDec -> 45",
      say: { en: "<b>Data 0x45</b>Now the clock chip drives SDA. Drawer 0x00 holds 0x45: that is 45 seconds in BCD.",
             ar: "<b>البيانات 0x45</b>الآن شريحة الساعة هي التي تتحكم في SDA. الدرج 0x00 يحمل 0x45: أي 45 ثانية بصيغة BCD.",
             id: "<b>Data 0x45</b>Sekarang chip jam yang mengendalikan SDA. Laci 0x00 berisi 0x45: artinya 45 detik dalam BCD." } },
    { k: "ack", who: "uno", ack: false, code: "byte s = Wire.read();",
      say: { en: "<b>NACK</b>“Thank you, that is all.” The Arduino does not pull SDA low: no more bytes, please.",
             ar: "<b>NACK</b>“شكراً، هذا كل شيء.” الـ Arduino لا يخفض SDA: لا أريد بايتات أخرى.",
             id: "<b>NACK</b>“Terima kasih, sudah cukup.” Arduino tidak menarik SDA ke LOW: tidak perlu byte lagi." } },
    { k: "stop", who: "uno", label: "STOP", code: "// the bus is free again",
      say: { en: "<b>STOP</b>The bus is free. Any chip could be called next.",
             ar: "<b>STOP</b>الناقل حر الآن. يمكن نداء أي شريحة بعد ذلك.",
             id: "<b>STOP</b>Bus bebas lagi. Chip mana pun bisa dipanggil berikutnya." } }
  ];
  var WRONG = [
    READ[0],
    { k: "byte", who: "uno", bits: A21 + "0", label: "0x21 + W", code: "Wire.beginTransmission(0x21);",
      say: { en: "<b>0x21 + write</b>“Number 0x21?” But there is no chip with this number on the bus.",
             ar: "<b>0x21 + كتابة</b>“الرقم 0x21؟” لكن لا توجد شريحة بهذا الرقم على الناقل.",
             id: "<b>0x21 + tulis</b>“Nomor 0x21?” Tapi tidak ada chip dengan nomor ini di bus." } },
    { k: "ack", who: "none", ack: false, code: "Wire.beginTransmission(0x21);",
      say: { en: "<b>NACK</b>Silence. Nobody pulls SDA low, so it stays high: no answer.",
             ar: "<b>NACK</b>صمت. لا أحد يخفض SDA، فيبقى مرتفعاً: لا يوجد رد.",
             id: "<b>NACK</b>Hening. Tidak ada yang menarik SDA ke LOW, jadi tetap HIGH: tidak ada jawaban." } },
    { k: "stop", who: "uno", label: "STOP", code: "byte e = Wire.endTransmission();   // e = 2",
      say: { en: "<b>STOP</b><code>endTransmission()</code> gives <b>2</b>: no chip at this address. Check the address or the wires.",
             ar: "<b>STOP</b><code>endTransmission()</code> تعطي <b>2</b>: لا توجد شريحة على هذا العنوان. افحص العنوان أو الأسلاك.",
             id: "<b>STOP</b><code>endTransmission()</code> menghasilkan <b>2</b>: tidak ada chip di alamat ini. Cek alamat atau kabelnya." } }
  ];
  var story = READ, si = 0, svg = document.getElementById("bus");
  var X0 = 150, SW = 28, YSDA = 92, YSCL = 160;
  function wave(step, prevBits) {
    var g = el("g", {}, svg), hi = 12, i;
    var bits = step.k === "byte" ? step.bits : step.k === "ack" ? prevBits : null;
    var sda = "M" + (X0 - 30) + " " + (YSDA - hi), scl = "M" + (X0 - 30) + " " + (YSCL - hi);
    if (step.k === "start" || step.k === "stop") {
      var down = step.k === "start";
      sda = "M" + X0 + " " + (YSDA + (down ? -hi : hi)) + " H" + (X0 + 60) + " V" + (YSDA + (down ? hi : -hi)) + " H" + (X0 + 140);
      scl = "M" + X0 + " " + (YSCL - hi) + " H" + (X0 + 100) + (down ? " V" + (YSCL + hi) + " H" + (X0 + 140) : " H" + (X0 + 140));
      el("path", { d: sda, stroke: "#2563C9", "stroke-width": 3, fill: "none" }, g);
      el("path", { d: scl, stroke: "#1E8C5A", "stroke-width": 3, fill: "none" }, g);
      el("rect", { x: X0 + 48, y: YSDA - 30, width: 24, height: YSCL - YSDA + 50, fill: "#FFE45C", opacity: 0.35 }, g);
      el("text", { x: X0 + 60, y: YSDA - 34, "font-size": 13, "font-weight": 800, fill: "#D9621E", "text-anchor": "middle" }, g, step.label);
      return;
    }
    sda = "M" + (X0 - 6) + " " + (YSDA - hi);
    scl = "M" + (X0 - 6) + " " + (YSCL - hi) + " H" + X0;
    var all = bits + (step.k === "ack" ? (step.ack ? "0" : "1") : (bits.length === 8 ? "?" : ""));
    for (i = 0; i < 9; i++) {
      var b = all[i], x = X0 + i * SW, y = b === "1" ? YSDA - hi : b === "0" ? YSDA + hi : YSDA;
      sda += " V" + y + " H" + (x + SW);
      scl += " V" + (YSCL + hi) + " H" + (x + 6) + " V" + (YSCL - hi) + " H" + (x + SW - 6) + " V" + (YSCL + hi) + " H" + (x + SW);
      var ackSlot = i === 8, txt = b === "?" ? "?" : ackSlot ? (b === "0" ? "ACK" : b === "1" ? "NACK" : "") : b;
      if (ackSlot && b !== "?") el("rect", { x: x, y: YSDA - 30, width: SW, height: YSCL - YSDA + 50, fill: b === "0" ? "#1E8C5A" : "#C62F2F", opacity: 0.12 }, g);
      el("text", { x: x + SW / 2, y: YSDA - 22, "font-size": ackSlot ? 9 : 14, "font-weight": 800, fill: ackSlot ? (b === "0" ? "#1E8C5A" : "#C62F2F") : "#1B2A41", "text-anchor": "middle", "font-family": "Consolas, monospace" }, g, txt);
    }
    el("path", { d: sda, stroke: "#2563C9", "stroke-width": 3, fill: "none" }, g);
    el("path", { d: scl + " H" + (X0 + 9 * SW + 6), stroke: "#1E8C5A", "stroke-width": 2, fill: "none" }, g);
    el("text", { x: X0 + 4 * SW, y: YSCL + 34, "font-size": 12, "font-weight": 800, fill: "#D9621E", "text-anchor": "middle" }, g, step.label || "");
  }
  function drawBus() {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var st = story[si], prevBits = null;
    for (var k = si; k >= 0; k--) if (story[k].k === "byte") { prevBits = story[k].bits; break; }
    if (st.k === "ack" && story[si - 1] && story[si - 1].k === "byte") st = Object.assign({}, st, { label: story[si - 1].label });
    el("rect", { width: 720, height: 250, fill: "#fff" }, svg);
    var who = st.who;
    function box(x, y, w, h, fill, title, sub, me) {
      el("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: fill, stroke: me ? "#D9621E" : "#1B2A41", "stroke-width": me ? 4 : 1.5 }, svg);
      el("text", { x: x + w / 2, y: y + h / 2 - 2, "font-size": 15, "font-weight": 800, fill: "#fff", "text-anchor": "middle" }, svg, title);
      el("text", { x: x + w / 2, y: y + h / 2 + 15, "font-size": 10, "font-weight": 600, fill: "#E6EDF3", "text-anchor": "middle" }, svg, sub);
    }
    box(10, 64, 92, 124, "#00878F", "UNO", "controller", who === "uno");
    el("path", { d: "M102 " + YSDA + " H710", stroke: "#2563C9", "stroke-width": 1.5, opacity: 0.35 }, svg);
    el("path", { d: "M102 " + YSCL + " H710", stroke: "#1E8C5A", "stroke-width": 1.5, opacity: 0.35 }, svg);
    el("text", { x: 108, y: YSDA - 4, "font-size": 12, "font-weight": 800, fill: "#2563C9" }, svg, "SDA");
    el("text", { x: 108, y: YSCL - 4, "font-size": 12, "font-weight": 800, fill: "#1E8C5A" }, svg, "SCL");
    [[470, "#5B3A8C", "0x20", "IO expander", "c20"], [600, "#1E4F9A", "0x68", "RTC clock", "c68"]].forEach(function (c) {
      el("path", { d: "M" + (c[0] + 30) + " " + YSDA + " V200 M" + (c[0] + 70) + " " + YSCL + " V200", stroke: "#1B2A41", "stroke-width": 1.5 }, svg);
      el("circle", { cx: c[0] + 30, cy: YSDA, r: 3.5, fill: "#1B2A41" }, svg);
      el("circle", { cx: c[0] + 70, cy: YSCL, r: 3.5, fill: "#1B2A41" }, svg);
      box(c[0], 196, 100, 48, c[1], c[2], c[3], who === c[4]);
    });
    wave(st, prevBits);
    document.getElementById("busSay").innerHTML = T(st.say);
    document.getElementById("busCode").textContent = st.code;
    document.getElementById("busCount").textContent = tr("Step {i} of {n}", { i: si + 1, n: story.length });
    document.getElementById("busBack").disabled = si === 0;
    document.getElementById("busNext").disabled = si === story.length - 1;
  }
  document.getElementById("busBack").textContent = tr("← Back");
  document.getElementById("busNext").textContent = tr("Next →");
  document.getElementById("busReset").textContent = tr("⟲ Start again");
  document.getElementById("busBack").addEventListener("click", function () { if (si > 0) { si--; drawBus(); } });
  document.getElementById("busNext").addEventListener("click", function () { if (si < story.length - 1) { si++; drawBus(); } });
  document.getElementById("busReset").addEventListener("click", function () { si = 0; drawBus(); });
  function pick(s, btn, other) {
    story = s; si = 0; btn.setAttribute("aria-pressed", "true"); other.setAttribute("aria-pressed", "false"); drawBus();
  }
  var bR = document.getElementById("storyRead"), bW = document.getElementById("storyWrong");
  bR.addEventListener("click", function () { pick(READ, bR, bW); });
  bW.addEventListener("click", function () { pick(WRONG, bW, bR); });
  drawBus();

  /* ---------- circuit drawings ---------- */
  if (window.Circuit) {
    var COLS = ["#1B2A41", "#C62F2F", "#2563C9", "#1E8C5A"];
    Circuit.wiring(document.getElementById("wiring2"), {
      uno: { x: 20, y: 60 }, bb: { x: 330, y: 50, cols: 22 },
      parts: [
        { type: "module", kind: "ioexp", col: 14, row: "c", pins: ["GND", "VCC", "SDA", "SCL"], colors: COLS, at: [380, 6] },
        { type: "module", kind: "rtc", col: 14, row: "h", pins: ["GND", "VCC", "SDA", "SCL"], colors: COLS, at: [380, 226], cableY: 18 }
      ],
      wires: [
        { from: "SDA", to: "16a", color: "#2563C9", lane: 0, n: 1, badge: [250, 40] },
        { from: "SCL", to: "17a", color: "#1E8C5A", lane: 1, n: 2, badge: [300, 31] },
        { from: "14a", to: "T-14", color: "#1B2A41", n: 3, badge: [516, 74] },
        { from: "15a", to: "T+15", color: "#C62F2F", n: 4 },
        { from: "GND2", to: "B-11", color: "#1B2A41", lane: 0, n: 5, badge: [300, 316] },
        { from: "5V", to: "B+12", color: "#C62F2F", lane: 1, n: 6, badge: [420, 325] },
        { from: "T-1", to: "B-1", color: "#1B2A41", n: 7, badge: [356, 196] },
        { from: "T+2", to: "B+2", color: "#C62F2F", n: 8, badge: [370, 166] },
        { from: "14d", to: "14g", color: "#1B2A41" }, { from: "15d", to: "15g", color: "#C62F2F" },
        { from: "16d", to: "16g", color: "#2563C9" }, { from: "17d", to: "17g", color: "#1E8C5A", n: "9–12", badge: [600, 172] }
      ]
    });
    Circuit.pinmap(document.getElementById("pins2"), { y: 80, pins: [
      { pin: "SCL", text: "SCL → 17a (= A5)", color: "#1E8C5A" }, { pin: "SDA", text: "SDA → 16a (= A4)", color: "#2563C9" },
      { pin: "5V", text: "5V → B+ rail", color: "#C62F2F" }, { pin: "GND2", text: "GND → B− rail", color: "#1B2A41" } ] });
  }

  /* ---------- tasks ---------- */
  if (!window.TaskKit) return;
  var DEVS = [{ type: "tca9535", addr: 0x20 }, { type: "ds3231", addr: 0x68, time: "2026-12-13 09:41:50" }];
  function writes(r, addr, reg) {   // values written to one drawer, in order
    return r.i2cLog.filter(function (e) { return e.rw === "W" && e.ack && e.addr === addr && e.bytes.length > 1 && e.bytes[0] === reg; }).map(function (e) { return e.bytes[1]; });
  }
  var WRITEREG = "void writeReg(byte reg, byte value) {\n  Wire.beginTransmission(EXP);\n  Wire.write(reg);\n  Wire.write(value);\n  Wire.endTransmission();\n}\n";

  TaskKit.mount(document.getElementById("t1"), {
    id: "embedded-2-scanner",
    title: { en: "Find the chips (I2C scanner)", ar: "ابحث عن الشرائح (ماسح I2C)", id: "Cari chip-nya (scanner I2C)" },
    html: {
      en: "<p>Call every address from 1 to 126. Print each address that answers. At the end print how many you found.</p>",
      ar: "<p>نادِ كل عنوان من 1 إلى 126. اطبع كل عنوان يجيب. في النهاية اطبع عدد الشرائح التي وجدتها.</p>",
      id: "<p>Panggil setiap alamat dari 1 sampai 126. Cetak setiap alamat yang menjawab. Di akhir, cetak berapa yang kamu temukan.</p>"
    },
    i2c: DEVS,
    example: "Scanning...\nFound 0x20\nFound 0x68\n2 devices",
    starter: "#include <Wire.h>\n\nvoid setup() {\n  Serial.begin(9600);\n  Wire.begin();\n  Serial.println(\"Scanning...\");\n  int count = 0;\n  // try every address from 1 to 126\n  // if endTransmission() gives 0: print \"Found 0x\" and the address in HEX, add 1 to count\n\n  Serial.print(count);\n  Serial.println(\" devices\");\n}\n\nvoid loop() {\n}\n",
    run: { loops: 1 },
    hints: [
      { en: "<code>for (byte a = 1; a &lt; 127; a++) { ... }</code>", ar: "<code>for (byte a = 1; a &lt; 127; a++) { ... }</code>", id: "<code>for (byte a = 1; a &lt; 127; a++) { ... }</code>" },
      { en: "Inside: <code>Wire.beginTransmission(a);</code> then <code>if (Wire.endTransmission() == 0) { ... }</code>", ar: "بالداخل: <code>Wire.beginTransmission(a);</code> ثم <code>if (Wire.endTransmission() == 0) { ... }</code>", id: "Di dalamnya: <code>Wire.beginTransmission(a);</code> lalu <code>if (Wire.endTransmission() == 0) { ... }</code>" },
      { en: "Print the number in hex: <code>Serial.println(a, HEX);</code>", ar: "اطبع الرقم بالـ hex: <code>Serial.println(a, HEX);</code>", id: "Cetak angkanya dalam hex: <code>Serial.println(a, HEX);</code>" }
    ],
    checks: [
      { label: { en: "Finds <code>0x20</code> and <code>0x68</code>", ar: "يجد <code>0x20</code> و <code>0x68</code>", id: "Menemukan <code>0x20</code> dan <code>0x68</code>" }, test: function (r) { return r.lines.indexOf("Found 0x20") >= 0 && r.lines.indexOf("Found 0x68") >= 0; } },
      { label: { en: "Prints <code>2 devices</code> at the end", ar: "يطبع <code>2 devices</code> في النهاية", id: "Mencetak <code>2 devices</code> di akhir" }, test: function (r) { return r.lines[r.lines.length - 1] === "2 devices"; } },
      { label: { en: "Tries the addresses on the bus (more than 100 calls)", ar: "يجرّب العناوين على الناقل (أكثر من 100 نداء)", id: "Mencoba alamat-alamat di bus (lebih dari 100 panggilan)" }, test: function (r) { return r.i2cLog.length >= 100 || { en: "Call every address from 1 to 126.", ar: "نادِ كل عنوان من 1 إلى 126.", id: "Panggil setiap alamat dari 1 sampai 126." }; } },
      { label: { en: "Works on another bus (the checker connects 0x27, 0x57 and 0x68)", ar: "يعمل على ناقل آخر (الفاحص يوصل 0x27 و 0x57 و 0x68)", id: "Berlaku di bus lain (pemeriksa memasang 0x27, 0x57 dan 0x68)" },
        test: function (r) {
          var rr = r.rerun(function (c) { return c; }, { i2c: [{ type: "regs", addr: 0x27, regs: [0] }, { type: "regs", addr: 0x57, regs: [0] }, { type: "ds3231", addr: 0x68 }] });
          if (rr.error) return rr.error.msg;
          return rr.lines.join("|") === "Scanning...|Found 0x27|Found 0x57|Found 0x68|3 devices" || { en: "Expected Found 0x27, Found 0x57, Found 0x68 and 3 devices. Print what the bus answers, not fixed text.", ar: "المتوقع Found 0x27 و Found 0x57 و Found 0x68 و 3 devices. اطبع ما يجيب به الناقل، وليس نصاً ثابتاً.", id: "Seharusnya Found 0x27, Found 0x57, Found 0x68 dan 3 devices. Cetak apa yang dijawab bus, bukan teks tetap." };
        } }
    ]
  });

  TaskKit.mount(document.getElementById("t2"), {
    id: "embedded-2-expander-leds",
    title: { en: "A running light on the IO expander", ar: "ضوء متحرك على موسِّع المنافذ", id: "Lampu berjalan di IO expander" },
    html: {
      en: "<p>Finish <code>writeReg</code>. In <code>setup()</code> make port 0 outputs. In <code>loop()</code> light P0.0, P0.1, P0.2, P0.3 one after the other (one LED at a time, 300 ms each).</p>",
      ar: "<p>أكمل <code>writeReg</code>. في <code>setup()</code> اجعل المنفذ 0 إخراجاً. في <code>loop()</code> شغّل P0.0 ثم P0.1 ثم P0.2 ثم P0.3 واحداً بعد الآخر (مصباح واحد في كل مرة، 300 ms لكل واحد).</p>",
      id: "<p>Lengkapi <code>writeReg</code>. Di <code>setup()</code> jadikan port 0 output. Di <code>loop()</code> nyalakan P0.0, P0.1, P0.2, P0.3 bergantian (satu LED sekali, masing-masing 300 ms).</p>"
    },
    i2c: DEVS,
    example: "Port 0 = outputs\nLED 0 on\nLED 1 on\nLED 2 on\nLED 3 on",
    starter: "#include <Wire.h>\nconst byte EXP = 0x20;   // address of the IO expander\n\nvoid writeReg(byte reg, byte value) {\n  // 1. call EXP  2. send reg  3. send value  4. end\n}\n\nvoid setup() {\n  Serial.begin(9600);\n  Wire.begin();\n  // port 0: all pins outputs (drawer 0x06 = 0x00)\n\n  Serial.println(\"Port 0 = outputs\");\n}\n\nvoid loop() {\n  for (int i = 0; i < 4; i++) {\n    // only LED i on (drawer 0x02)\n\n    Serial.print(\"LED \");\n    Serial.print(i);\n    Serial.println(\" on\");\n    delay(300);\n  }\n}\n",
    run: { loops: 1 },
    hints: [
      { en: "writeReg: <code>Wire.beginTransmission(EXP); Wire.write(reg); Wire.write(value); Wire.endTransmission();</code>", ar: "writeReg: <code>Wire.beginTransmission(EXP); Wire.write(reg); Wire.write(value); Wire.endTransmission();</code>", id: "writeReg: <code>Wire.beginTransmission(EXP); Wire.write(reg); Wire.write(value); Wire.endTransmission();</code>" },
      { en: "Outputs: <code>writeReg(0x06, 0x00);</code>", ar: "الإخراج: <code>writeReg(0x06, 0x00);</code>", id: "Output: <code>writeReg(0x06, 0x00);</code>" },
      { en: "One LED: <code>writeReg(0x02, 1 &lt;&lt; i);</code>", ar: "مصباح واحد: <code>writeReg(0x02, 1 &lt;&lt; i);</code>", id: "Satu LED: <code>writeReg(0x02, 1 &lt;&lt; i);</code>" }
    ],
    checks: [
      { label: { en: "Port 0 becomes outputs (drawer 0x06 gets 0x00)", ar: "المنفذ 0 يصبح إخراجاً (الدرج 0x06 يأخذ 0x00)", id: "Port 0 menjadi output (laci 0x06 diisi 0x00)" },
        test: function (r) { var w = writes(r, 0x20, 0x06); return (w.length > 0 && (w[w.length - 1] & 0x0F) === 0) || (r.i2cLog.length ? { en: "Write 0x00 into drawer 0x06.", ar: "اكتب 0x00 في الدرج 0x06.", id: "Tulis 0x00 ke laci 0x06." } : { en: "Nothing was sent on the bus. Finish writeReg.", ar: "لم يُرسل شيء على الناقل. أكمل writeReg.", id: "Tidak ada yang dikirim di bus. Lengkapi writeReg." }); } },
      { label: { en: "Drawer 0x02 gets 0x01, 0x02, 0x04, 0x08 in this order", ar: "الدرج 0x02 يأخذ 0x01 ثم 0x02 ثم 0x04 ثم 0x08", id: "Laci 0x02 diisi 0x01, 0x02, 0x04, 0x08 berurutan" },
        test: function (r) { var w = writes(r, 0x20, 0x02).slice(0, 4).map(function (v) { return v & 0x0F; }); return w.join(",") === "1,2,4,8" || { en: "Got: " + (w.join(", ") || "nothing"), ar: "وصل: " + (w.join(", ") || "لا شيء"), id: "Yang masuk: " + (w.join(", ") || "tidak ada") }; } },
      { label: { en: "The Serial Monitor matches the example", ar: "الـ Serial Monitor يطابق المثال", id: "Serial Monitor sama dengan contoh" }, test: function (r) { return r.lines.slice(0, 5).join("|") === "Port 0 = outputs|LED 0 on|LED 1 on|LED 2 on|LED 3 on"; } }
    ]
  });

  var CLOCK_STARTER = "#include <Wire.h>\nconst byte RTC = 0x68;\n\nbyte bcdToDec(byte b) {\n  return (b >> 4) * 10 + (b & 0x0F);\n}\n\nvoid print2(byte v) {\n  if (v < 10) Serial.print(\"0\");\n  Serial.print(v);\n}\n\nvoid setup() {\n  Serial.begin(9600);\n  Wire.begin();\n}\n\nvoid loop() {\n  // 1. open drawer 0x00 of the RTC\n  // 2. ask for 3 bytes: seconds, minutes, hours\n  // 3. print hh:mm:ss\n\n  delay(1000);\n}\n";
  TaskKit.mount(document.getElementById("t3"), {
    id: "embedded-2-read-clock",
    kind: "project",
    title: { en: "Read the clock chip yourself", ar: "اقرأ شريحة الساعة بنفسك", id: "Baca chip jam sendiri" },
    html: {
      en: "<p>No clock library. Read drawers 0x00, 0x01, 0x02 of the DS3231 with Wire. Change BCD into normal numbers and print the time every second.</p>",
      ar: "<p>بدون مكتبة للساعة. اقرأ الأدراج 0x00 و 0x01 و 0x02 من DS3231 باستخدام Wire. حوّل الـ BCD إلى أرقام عادية واطبع الوقت كل ثانية.</p>",
      id: "<p>Tanpa library jam. Baca laci 0x00, 0x01, 0x02 dari DS3231 dengan Wire. Ubah BCD menjadi angka biasa dan cetak waktunya setiap detik.</p>"
    },
    i2c: DEVS,
    example: "09:41:50\n09:41:51\n09:41:52",
    exampleNote: { en: "The virtual clock starts at 09:41:50. A real clock shows its own time.", ar: "الساعة الافتراضية تبدأ عند 09:41:50. الساعة الحقيقية تُظهر وقتها الخاص.", id: "Jam virtual mulai dari 09:41:50. Jam asli menampilkan waktunya sendiri." },
    starter: CLOCK_STARTER,
    run: { loops: 3 },
    hints: [
      { en: "Open the drawer: <code>Wire.beginTransmission(RTC); Wire.write(0x00); Wire.endTransmission();</code>", ar: "افتح الدرج: <code>Wire.beginTransmission(RTC); Wire.write(0x00); Wire.endTransmission();</code>", id: "Buka lacinya: <code>Wire.beginTransmission(RTC); Wire.write(0x00); Wire.endTransmission();</code>" },
      { en: "Then <code>Wire.requestFrom(RTC, 3);</code> and three times <code>Wire.read()</code>: seconds first.", ar: "ثم <code>Wire.requestFrom(RTC, 3);</code> وثلاث مرات <code>Wire.read()</code>: الثواني أولاً.", id: "Lalu <code>Wire.requestFrom(RTC, 3);</code> dan tiga kali <code>Wire.read()</code>: detik dulu." },
      { en: "Print the hours first: <code>print2(h); Serial.print(\":\"); ...</code> and end with <code>Serial.println();</code>", ar: "اطبع الساعات أولاً: <code>print2(h); Serial.print(\":\"); ...</code> وانتهِ بـ <code>Serial.println();</code>", id: "Cetak jam dulu: <code>print2(h); Serial.print(\":\"); ...</code> dan akhiri dengan <code>Serial.println();</code>" }
    ],
    checks: [
      { label: { en: "Reads the time with Wire (no clock library)", ar: "يقرأ الوقت باستخدام Wire (بدون مكتبة ساعة)", id: "Membaca waktu dengan Wire (tanpa library jam)" },
        test: function (r) { return /Wire\.requestFrom/.test(r.nostr) && !/RTClib|DS3231\.h/.test(r.code); } },
      { label: { en: "First line is <code>09:41:50</code>", ar: "السطر الأول <code>09:41:50</code>", id: "Baris pertama <code>09:41:50</code>" }, test: function (r) { return r.lines[0] === "09:41:50" || (r.lines[0] === "09:41:80" || r.lines[0] === "9:65:80" ? { en: "Looks like BCD: use bcdToDec().", ar: "يبدو أنه BCD: استخدم bcdToDec().", id: "Sepertinya BCD: pakai bcdToDec()." } : { en: "Got: " + (r.lines[0] || "(nothing)"), ar: "وصل: " + (r.lines[0] || "(لا شيء)"), id: "Yang tampil: " + (r.lines[0] || "(kosong)") }); } },
      { label: { en: "Prints a new time every second", ar: "يطبع وقتاً جديداً كل ثانية", id: "Mencetak waktu baru setiap detik" }, test: function (r) { return r.lines.slice(0, 3).join("|") === "09:41:50|09:41:51|09:41:52"; } },
      { label: { en: "Works over midnight (the checker sets 23:59:58)", ar: "يعمل عند منتصف الليل (الفاحص يضبط 23:59:58)", id: "Berlaku saat tengah malam (pemeriksa memasang 23:59:58)" },
        test: function (r) {
          var rr = r.rerun(function (c) { return c; }, { i2c: [{ type: "tca9535", addr: 0x20 }, { type: "ds3231", addr: 0x68, time: "2026-12-31 23:59:58" }] });
          if (rr.error) return rr.error.msg;
          return rr.lines.slice(0, 3).join("|") === "23:59:58|23:59:59|00:00:00" || { en: "Expected 23:59:58, 23:59:59, 00:00:00 but got " + rr.lines.slice(0, 3).join(", "), ar: "المتوقع 23:59:58 و 23:59:59 و 00:00:00 لكن وصل " + rr.lines.slice(0, 3).join(", "), id: "Seharusnya 23:59:58, 23:59:59, 00:00:00 tetapi hasilnya " + rr.lines.slice(0, 3).join(", ") };
        } }
    ]
  });

  TaskKit.mount(document.getElementById("l1"), {
    id: "embedded-2-blink-port",
    title: { en: "All 8 LEDs on, all 8 off", ar: "المصابيح الثمانية تعمل ثم تنطفئ", id: "8 LED nyala, 8 LED mati" },
    html: { en: "<p><code>writeReg</code> is ready. Make port 0 outputs, then blink all 8 pins: 0xFF = all on, 0x00 = all off.</p>", ar: "<p>الدالة <code>writeReg</code> جاهزة. اجعل المنفذ 0 إخراجاً، ثم اجعل الأطراف الثمانية تومض: 0xFF = الكل يعمل و 0x00 = الكل مطفأ.</p>", id: "<p><code>writeReg</code> sudah siap. Jadikan port 0 output, lalu kedipkan 8 pin: 0xFF = semua nyala, 0x00 = semua mati.</p>" },
    i2c: DEVS,
    example: "ON\nOFF\nON\nOFF",
    starter: "#include <Wire.h>\nconst byte EXP = 0x20;\n\n" + WRITEREG + "\nvoid setup() {\n  Serial.begin(9600);\n  Wire.begin();\n  // port 0: outputs\n\n}\n\nvoid loop() {\n  // all on, print ON, wait 500 ms\n  // all off, print OFF, wait 500 ms\n\n}\n",
    run: { loops: 2 },
    hints: [{ en: "<code>writeReg(0x02, 0xFF);</code> then <code>Serial.println(\"ON\");</code> and <code>delay(500);</code>", ar: "<code>writeReg(0x02, 0xFF);</code> ثم <code>Serial.println(\"ON\");</code> و <code>delay(500);</code>", id: "<code>writeReg(0x02, 0xFF);</code> lalu <code>Serial.println(\"ON\");</code> dan <code>delay(500);</code>" }],
    checks: [
      { label: { en: "Port 0 becomes outputs", ar: "المنفذ 0 يصبح إخراجاً", id: "Port 0 menjadi output" }, test: function (r) { var w = writes(r, 0x20, 0x06); return w.length > 0 && w[w.length - 1] === 0; } },
      { label: { en: "Drawer 0x02 gets 0xFF, 0x00, 0xFF, 0x00", ar: "الدرج 0x02 يأخذ 0xFF ثم 0x00 ثم 0xFF ثم 0x00", id: "Laci 0x02 diisi 0xFF, 0x00, 0xFF, 0x00" }, test: function (r) { return writes(r, 0x20, 0x02).slice(0, 4).join(",") === "255,0,255,0"; } },
      { label: { en: "Prints ON, OFF, ON, OFF", ar: "يطبع ON ثم OFF ثم ON ثم OFF", id: "Mencetak ON, OFF, ON, OFF" }, test: function (r) { return r.lines.slice(0, 4).join("|") === "ON|OFF|ON|OFF"; } }
    ]
  });

  TaskKit.mount(document.getElementById("l2"), {
    id: "embedded-2-expander-button",
    title: { en: "Button S1 on P1.0 controls LED 1 on P0.0", ar: "الزر S1 على P1.0 يتحكم في LED 1 على P0.0", id: "Tombol S1 di P1.0 mengatur LED 1 di P0.0" },
    html: {
      en: "<p>Finish <code>readReg</code>. Read drawer 0x01 (input port 1). Bit 0 is S1: 0 = pressed. Copy it to the LED and print the state only when it changes.</p>",
      ar: "<p>أكمل <code>readReg</code>. اقرأ الدرج 0x01 (منفذ الإدخال 1). البت 0 هو S1: القيمة 0 = مضغوط. انسخ الحالة إلى المصباح واطبعها فقط عندما تتغير.</p>",
      id: "<p>Lengkapi <code>readReg</code>. Baca laci 0x01 (input port 1). Bit 0 adalah S1: 0 = ditekan. Salin ke LED dan cetak keadaannya hanya saat berubah.</p>"
    },
    i2c: DEVS,
    example: "released\npressed\nreleased",
    exampleNote: { en: "The checker presses S1 from 0.6 s to 1.4 s.", ar: "الفاحص يضغط S1 من 0.6 s إلى 1.4 s.", id: "Pemeriksa menekan S1 dari 0,6 s sampai 1,4 s." },
    starter: "#include <Wire.h>\nconst byte EXP = 0x20;\nint last = -1;\n\n" + WRITEREG + "\nbyte readReg(byte reg) {\n  // open drawer reg, ask for 1 byte, return it\n  return 0;\n}\n\nvoid setup() {\n  Serial.begin(9600);\n  Wire.begin();\n  writeReg(0x06, 0x00);   // port 0: outputs\n}\n\nvoid loop() {\n  byte in = readReg(0x01);\n  int pressed = ((in & (1 << 0)) == 0);\n  if (pressed != last) {\n    // LED 1 on P0.0 = pressed; print \"pressed\" or \"released\"\n\n    last = pressed;\n  }\n  delay(50);\n}\n",
    run: { loops: 1, untilMs: 2000, i2c: [{ type: "tca9535", addr: 0x20, in1: [[0, 0xFF], [600, 0xFE], [1400, 0xFF]] }, { type: "ds3231", addr: 0x68 }] },
    hints: [
      { en: "readReg: <code>Wire.beginTransmission(EXP); Wire.write(reg); Wire.endTransmission(); Wire.requestFrom(EXP, 1); return Wire.read();</code>", ar: "readReg: <code>Wire.beginTransmission(EXP); Wire.write(reg); Wire.endTransmission(); Wire.requestFrom(EXP, 1); return Wire.read();</code>", id: "readReg: <code>Wire.beginTransmission(EXP); Wire.write(reg); Wire.endTransmission(); Wire.requestFrom(EXP, 1); return Wire.read();</code>" },
      { en: "LED: <code>writeReg(0x02, pressed ? 0x01 : 0x00);</code>", ar: "المصباح: <code>writeReg(0x02, pressed ? 0x01 : 0x00);</code>", id: "LED: <code>writeReg(0x02, pressed ? 0x01 : 0x00);</code>" }
    ],
    checks: [
      { label: { en: "Prints released, pressed, released", ar: "يطبع released ثم pressed ثم released", id: "Mencetak released, pressed, released" }, test: function (r) { return r.lines.join("|") === "released|pressed|released" || { en: "Got: " + (r.lines.join(", ") || "(nothing)"), ar: "وصل: " + (r.lines.join(", ") || "(لا شيء)"), id: "Yang tampil: " + (r.lines.join(", ") || "(kosong)") }; } },
      { label: { en: "Reads drawer 0x01", ar: "يقرأ الدرج 0x01", id: "Membaca laci 0x01" }, test: function (r) { return r.i2cLog.some(function (e) { return e.rw === "W" && e.addr === 0x20 && e.bytes.length === 1 && e.bytes[0] === 0x01; }); } },
      { label: { en: "LED 1 (P0.0) is on only while S1 is pressed", ar: "LED 1 (P0.0) يعمل فقط أثناء ضغط S1", id: "LED 1 (P0.0) nyala hanya saat S1 ditekan" },
        test: function (r) { var w = writes(r, 0x20, 0x02).map(function (v) { return v & 1; }); return w.join(",") === "0,1,0" || { en: "Drawer 0x02 bit 0 got: " + (w.join(", ") || "nothing"), ar: "البت 0 في الدرج 0x02 أخذ: " + (w.join(", ") || "لا شيء"), id: "Bit 0 laci 0x02 diisi: " + (w.join(", ") || "tidak ada") }; } }
    ]
  });

  TaskKit.mount(document.getElementById("l3"), {
    id: "embedded-2-set-clock",
    title: { en: "Set the time, clear OSF, read the temperature", ar: "اضبط الوقت، امسح OSF، اقرأ الحرارة", id: "Atur waktu, hapus OSF, baca suhu" },
    html: {
      en: "<ol><li>Read drawer 0x0F and print <code>OSF was</code> and bit 7.</li><li>Write 07:30:00 into drawers 0x00, 0x01, 0x02 in <b>one</b> transmission (BCD). Clear OSF.</li><li>Read drawers 0x11 and 0x12 and print the temperature with 2 decimals. Drawer 0x11 is a signed number (<code>int8_t</code>).</li><li>Read the time back and print it.</li></ol>",
      ar: "<ol><li>اقرأ الدرج 0x0F واطبع <code>OSF was</code> والبت 7.</li><li>اكتب 07:30:00 في الأدراج 0x00 و 0x01 و 0x02 في إرسال <b>واحد</b> (BCD). امسح OSF.</li><li>اقرأ الدرجين 0x11 و 0x12 واطبع الحرارة برقمين عشريين. الدرج 0x11 رقم بإشارة (<code>int8_t</code>).</li><li>اقرأ الوقت مرة أخرى واطبعه.</li></ol>",
      id: "<ol><li>Baca laci 0x0F dan cetak <code>OSF was</code> serta bit 7.</li><li>Tulis 07:30:00 ke laci 0x00, 0x01, 0x02 dalam <b>satu</b> transmisi (BCD). Hapus OSF.</li><li>Baca laci 0x11 dan 0x12 lalu cetak suhunya dengan 2 desimal. Laci 0x11 adalah angka bertanda (<code>int8_t</code>).</li><li>Baca waktunya lagi dan cetak.</li></ol>"
    },
    i2c: DEVS,
    example: "OSF was 1\nTemp: 23.25 C\n07:30:00",
    starter: "#include <Wire.h>\nconst byte RTC = 0x68;\n\nbyte bcdToDec(byte b) { return (b >> 4) * 10 + (b & 0x0F); }\nbyte decToBcd(byte v) { return ((v / 10) << 4) | (v % 10); }\nvoid print2(byte v) { if (v < 10) Serial.print(\"0\"); Serial.print(v); }\n\nbyte readReg(byte reg) {\n  Wire.beginTransmission(RTC);\n  Wire.write(reg);\n  Wire.endTransmission();\n  Wire.requestFrom(RTC, 1);\n  return Wire.read();\n}\n\nvoid setup() {\n  Serial.begin(9600);\n  Wire.begin();\n  // 1. OSF\n\n  // 2. set 07:30:00 in one transmission, clear OSF\n\n  // 3. temperature\n\n  // 4. read the time back and print hh:mm:ss\n\n}\n\nvoid loop() {\n}\n",
    run: { loops: 1 },
    hints: [
      { en: "OSF: <code>(readReg(0x0F) &gt;&gt; 7) &amp; 1</code>. Clear it: write <code>readReg(0x0F) &amp; ~0x80</code> back into 0x0F.", ar: "OSF: <code>(readReg(0x0F) &gt;&gt; 7) &amp; 1</code>. لمسحه: اكتب <code>readReg(0x0F) &amp; ~0x80</code> في 0x0F.", id: "OSF: <code>(readReg(0x0F) &gt;&gt; 7) &amp; 1</code>. Hapus: tulis <code>readReg(0x0F) &amp; ~0x80</code> kembali ke 0x0F." },
      { en: "One transmission: <code>beginTransmission(RTC); write(0x00); write(decToBcd(0)); write(decToBcd(30)); write(decToBcd(7)); endTransmission();</code>", ar: "إرسال واحد: <code>beginTransmission(RTC); write(0x00); write(decToBcd(0)); write(decToBcd(30)); write(decToBcd(7)); endTransmission();</code>", id: "Satu transmisi: <code>beginTransmission(RTC); write(0x00); write(decToBcd(0)); write(decToBcd(30)); write(decToBcd(7)); endTransmission();</code>" },
      { en: "Temperature: <code>int8_t t = readReg(0x11); float c = t + (readReg(0x12) &gt;&gt; 6) * 0.25;</code>", ar: "الحرارة: <code>int8_t t = readReg(0x11); float c = t + (readReg(0x12) &gt;&gt; 6) * 0.25;</code>", id: "Suhu: <code>int8_t t = readReg(0x11); float c = t + (readReg(0x12) &gt;&gt; 6) * 0.25;</code>" }
    ],
    checks: [
      { label: { en: "The output matches the example", ar: "النتيجة تطابق المثال", id: "Hasilnya sama dengan contoh" }, test: function (r) { return r.lines.join("|") === "OSF was 1|Temp: 23.25 C|07:30:00" || { en: "Got: " + r.lines.join(" / "), ar: "وصل: " + r.lines.join(" / "), id: "Yang tampil: " + r.lines.join(" / ") }; } },
      { label: { en: "Writes drawers 0x00–0x02 in one transmission", ar: "يكتب الأدراج 0x00–0x02 في إرسال واحد", id: "Menulis laci 0x00–0x02 dalam satu transmisi" },
        test: function (r) { return r.i2cLog.some(function (e) { return e.rw === "W" && e.addr === 0x68 && e.bytes.length >= 4 && e.bytes[0] === 0 && e.bytes[2] === 0x30 && e.bytes[3] === 0x07; }); } },
      { label: { en: "OSF (bit 7 of 0x0F) is cleared", ar: "تم مسح OSF (البت 7 في 0x0F)", id: "OSF (bit 7 dari 0x0F) sudah dihapus" }, test: function (r) { var d = r.i2cDev(0x68); return !!d && (d.regs[0x0F] & 0x80) === 0; } },
      { label: { en: "Below zero works too (the checker sets −3.5 °C)", ar: "يعمل أيضاً تحت الصفر (الفاحص يضبط −3.5 °C)", id: "Di bawah nol juga benar (pemeriksa memasang −3,5 °C)" },
        test: function (r) {
          var rr = r.rerun(function (c) { return c; }, { i2c: [{ type: "tca9535", addr: 0x20 }, { type: "ds3231", addr: 0x68, temp: -3.5 }] });
          if (rr.error) return rr.error.msg;
          return rr.lines.indexOf("Temp: -3.50 C") >= 0 || { en: "Expected Temp: -3.50 C. Is drawer 0x11 an int8_t?", ar: "المتوقع Temp: -3.50 C. هل الدرج 0x11 من نوع int8_t؟", id: "Seharusnya Temp: -3.50 C. Apakah laci 0x11 berupa int8_t?" };
        } }
    ]
  });
})();

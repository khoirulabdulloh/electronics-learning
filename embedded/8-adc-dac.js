/* Module 8 "Measure and make voltages: ADC and DAC": the ADC ruler lab and the code tasks. Texts in three languages (assets/i18n.js). */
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
  function fmt(v, d) { return v.toFixed(d); }

  /* ---------- lab: the ADC ruler ---------- */
  var svg = document.getElementById("adcSvg");
  if (svg) {
    var sV = document.getElementById("aV"), sVv = document.getElementById("aVv"), selB = document.getElementById("aBits"), selR = document.getElementById("aRef"),
        read = document.getElementById("aRead"), note = document.getElementById("aNote");
    var X0 = 40, W = 640;
    function draw() {
      var V = +sV.value, bits = +selB.value, ref = +selR.value, steps = Math.pow(2, bits), step = ref / steps, over = V >= ref;
      var code = over ? steps - 1 : Math.floor(V / step), back = code * step, err = Math.max(0, V - back);
      sVv.textContent = fmt(V, 2) + " V";
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      el("rect", { width: 720, height: 150, fill: "#fff" }, svg);
      /* the whole ruler */
      el("rect", { x: X0, y: 24, width: W, height: 16, fill: "#F1F5FA", stroke: "#1B2A41", "stroke-width": 2 }, svg);
      var nt = Math.min(steps, 64);
      for (var i = 0; i <= nt; i++) el("path", { d: "M" + (X0 + i * W / nt) + " 24 V" + (i % 8 === 0 ? 40 : 34), stroke: "#1B2A41", "stroke-width": i % 8 === 0 ? 2 : 1 }, svg);
      [0, 0.25, 0.5, 0.75, 1].forEach(function (f) { el("text", { x: X0 + f * W, y: 56, "text-anchor": "middle", "font-size": 11, "font-weight": 700, fill: "#4A5A72", "font-family": "Consolas, monospace" }, svg, fmt(f * ref, 2) + " V"); });
      var xv = X0 + Math.min(V / ref, 1) * W, xq = X0 + (code / steps) * W;
      el("path", { d: "M" + xv + " 14 V44", stroke: "#2563C9", "stroke-width": 3 }, svg);
      el("circle", { cx: xv, cy: 14, r: 5, fill: "#2563C9" }, svg);
      el("path", { d: "M" + xq + " 20 V44", stroke: "#D9621E", "stroke-width": 3 }, svg);
      el("circle", { cx: xq, cy: 20, r: 4, fill: "#D9621E" }, svg);
      /* zoom: 8 steps around the code */
      var first = Math.max(0, Math.min(steps - 8, code - 3)), cw = 80;
      el("text", { x: X0, y: 74, "font-size": 11, "font-weight": 700, fill: "#4A5A72", "font-family": "Lexend, sans-serif" }, svg, "🔍 " + T({ en: "zoom: 8 steps", ar: "تكبير: 8 خطوات", id: "zoom: 8 langkah" }));
      for (var k = 0; k < 8; k++) {
        var c = first + k, on = c === code;
        el("rect", { x: X0 + k * cw, y: 82, width: cw, height: 34, fill: on ? "#FFE45C" : "#fff", stroke: "#1B2A41", "stroke-width": 1.5 }, svg);
        el("text", { x: X0 + k * cw + cw / 2, y: 104, "text-anchor": "middle", "font-size": 13, "font-weight": 800, fill: "#1B2A41", "font-family": "Consolas, monospace" }, svg, String(c));
      }
      var zx = over ? X0 + 8 * cw : X0 + (V / step - first) * cw;
      zx = Math.max(X0, Math.min(X0 + 8 * cw, zx));
      el("path", { d: "M" + zx + " 78 V122", stroke: "#2563C9", "stroke-width": 3 }, svg);
      var zq = X0 + (code - first) * cw;
      el("path", { d: "M" + zq + " 78 V122", stroke: "#D9621E", "stroke-width": 3 }, svg);
      el("text", { x: 8, y: 142, "font-size": 11, "font-weight": 700, fill: "#2563C9", "font-family": "Lexend, sans-serif" }, svg, "▮ " + T({ en: "real voltage", ar: "الجهد الحقيقي", id: "tegangan nyata" }));
      el("text", { x: 180, y: 142, "font-size": 11, "font-weight": 700, fill: "#D9621E", "font-family": "Lexend, sans-serif" }, svg, "▮ " + T({ en: "what the ADC says (start of the step)", ar: "ما يقوله الـ ADC (بداية الخطوة)", id: "kata ADC (awal langkah)" }));
      read.innerHTML = "<span>" + T({ en: "code", ar: "الرقم", id: "kode" }) + " = " + code + " / " + (steps - 1) + "</span><span>" + T({ en: "one step", ar: "الخطوة", id: "satu langkah" }) + " = " + (step < 0.001 ? fmt(step * 1e6, 1) + " µV" : fmt(step * 1000, 2) + " mV") + "</span><span>" + T({ en: "volts from code", ar: "فولت من الرقم", id: "volt dari kode" }) + " = " + fmt(back, 3) + " V</span><span>" + T({ en: "error", ar: "الخطأ", id: "error" }) + " = " + fmt(over ? V - back : err * 1000, over ? 2 : 2) + (over ? " V" : " mV") + "</span>";
      note.className = over ? "bad" : "";
      note.textContent = over
        ? T({ en: "The voltage is at or above the reference. The ADC shows its biggest code and the rest is lost. On a real pin, more than the supply can destroy the chip.", ar: "الجهد يساوي المرجع أو يزيد عليه. الـ ADC يعرض أكبر رقم ويضيع الباقي. وعلى طرف حقيقي، أكثر من جهد التغذية قد يتلف الشريحة.", id: "Tegangan sama dengan atau di atas referensi. ADC menampilkan kode terbesar dan sisanya hilang. Di pin asli, lebih dari catu daya bisa merusak chip." })
        : T({ en: "The ADC says step " + code + ". The real voltage is somewhere inside that step, so the error is up to one step. More bits or a smaller reference make the steps smaller.", ar: "الـ ADC يقول الخطوة " + code + ". الجهد الحقيقي في مكان ما داخل تلك الخطوة، فالخطأ يصل إلى خطوة واحدة. المزيد من البتات أو مرجع أصغر يجعل الخطوات أصغر.", id: "ADC berkata langkah " + code + ". Tegangan nyata ada di suatu tempat di dalam langkah itu, jadi error-nya hingga satu langkah. Lebih banyak bit atau referensi lebih kecil membuat langkah lebih kecil." });
    }
    [sV, selB, selR].forEach(function (e) { e.addEventListener("input", draw); e.addEventListener("change", draw); });
    draw();
  }

  /* ---------- tasks ---------- */
  if (!window.TaskKit || !window.ArduinoSim) return;
  function got(r) { var g = r.lines.join(", ") || "(nothing)"; return { en: "Got: " + g, ar: "وصل: " + g, id: "Hasilnya: " + g }; }
  function num(line, re) { var m = re.exec(line || ""); return m ? parseFloat(m[1]) : NaN; }
  var VOLT_PART = { type: "sensor", kind: "volts", pin: 14, label: { en: "input voltage", ar: "جهد الدخل", id: "tegangan masukan" }, max: 5, start: 2.5 };

  TaskKit.mount(document.getElementById("t1"), {
    id: "embedded-8-volts",
    title: { en: "From a number to volts", ar: "من رقم إلى فولت", id: "Dari angka ke volt" },
    html: {
      en: "<p>Read A0 once a second. Print <code>Voltage: </code>, the voltage with 2 decimals and <code> V</code>. Use the real reference and steps of the Uno (5 V, 1024 steps).</p>",
      ar: "<p>اقرأ A0 مرة كل ثانية. اطبع <code>Voltage: </code> ثم الجهد بخانتين عشريتين ثم <code> V</code>. استخدم المرجع والخطوات الحقيقية لـ Uno (5 V و 1024 خطوة).</p>",
      id: "<p>Baca A0 sekali per detik. Cetak <code>Voltage: </code>, tegangan dengan 2 desimal dan <code> V</code>. Pakai referensi dan langkah Uno yang sebenarnya (5 V, 1024 langkah).</p>"
    },
    parts: [VOLT_PART],
    volts: { A0: 2.5 },
    example: "Voltage: 2.50 V\nVoltage: 2.50 V\nVoltage: 2.50 V",
    exampleNote: { en: "The check uses 2.5 V. In the live run you can move the slider.", ar: "الفحص يستخدم 2.5 V. وفي التشغيل المباشر يمكنك تحريك المنزلق.", id: "Pengecekan memakai 2,5 V. Saat Run kamu bisa menggeser slider." },
    starter: "void setup() {\n  Serial.begin(9600);\n}\n\nvoid loop() {\n  int code = analogRead(A0);\n  // volts = code * 5.0 / 1024\n  // print  Voltage: 2.50 V\n  delay(1000);\n}\n",
    run: { loops: 3 },
    hints: [
      { en: "<code>float volts = code * 5.0 / 1024;</code> (write 5.0, not 5, so that it is not an integer division)", ar: "<code>float volts = code * 5.0 / 1024;</code> (اكتب 5.0 وليس 5 حتى لا تكون قسمة أعداد صحيحة)", id: "<code>float volts = code * 5.0 / 1024;</code> (tulis 5.0, bukan 5, agar bukan pembagian bilangan bulat)" },
      { en: "<code>Serial.print(\"Voltage: \"); Serial.print(volts); Serial.println(\" V\");</code>", ar: "<code>Serial.print(\"Voltage: \"); Serial.print(volts); Serial.println(\" V\");</code>", id: "<code>Serial.print(\"Voltage: \"); Serial.print(volts); Serial.println(\" V\");</code>" }
    ],
    checks: [
      { label: { en: "Prints <code>Voltage: 2.50 V</code> every second", ar: "يطبع <code>Voltage: 2.50 V</code> كل ثانية", id: "Mencetak <code>Voltage: 2.50 V</code> setiap detik" }, test: function (r) { return r.lines.slice(0, 3).join("|") === "Voltage: 2.50 V|Voltage: 2.50 V|Voltage: 2.50 V" || got(r); } },
      { label: { en: "Works for other voltages (the checker uses 1.0 V and 4.2 V)", ar: "يعمل مع جهود أخرى (الفاحص يستخدم 1.0 V و 4.2 V)", id: "Berlaku untuk tegangan lain (pemeriksa memakai 1,0 V dan 4,2 V)" },
        test: function (r) {
          var a = r.rerun(function (c) { return c; }, { volts: { A0: 1.0 } }), b = r.rerun(function (c) { return c; }, { volts: { A0: 4.2 } });
          if (a.error) return a.error.msg; if (b.error) return b.error.msg;
          return (a.lines[0] === "Voltage: 1.00 V" && b.lines[0] === "Voltage: 4.20 V") || { en: "Expected Voltage: 1.00 V and Voltage: 4.20 V but got " + a.lines[0] + " and " + b.lines[0], ar: "المتوقع Voltage: 1.00 V و Voltage: 4.20 V لكن وصل " + a.lines[0] + " و " + b.lines[0], id: "Seharusnya Voltage: 1.00 V dan Voltage: 4.20 V tetapi hasilnya " + a.lines[0] + " dan " + b.lines[0] };
        } }
    ]
  });

  TaskKit.mount(document.getElementById("t2"), {
    id: "embedded-8-thermometer",
    title: { en: "A calm thermometer (average of 16)", ar: "مقياس حرارة هادئ (متوسط 16)", id: "Termometer yang tenang (rata-rata 16)" },
    html: {
      en: "<p>A TMP36 is on A0 (0.5 V at 0 °C, 10 mV per °C). The signal has noise of about ±20 mV, that is ±2 °C. Every second: read A0 <b>16 times</b>, average, convert to volts and then to °C, and print it with <b>1 decimal</b>.</p>",
      ar: "<p>حسّاس TMP36 على A0 (0.5 V عند 0 °م، 10 mV لكل °م). الإشارة فيها ضجيج نحو ±20 mV أي ±2 °م. كل ثانية: اقرأ A0 <b>16 مرة</b> وخذ المتوسط وحوّله إلى فولت ثم إلى °م، واطبعه بـ <b>خانة عشرية واحدة</b>.</p>",
      id: "<p>TMP36 ada di A0 (0,5 V pada 0 °C, 10 mV per °C). Sinyalnya punya noise sekitar ±20 mV, yaitu ±2 °C. Setiap detik: baca A0 <b>16 kali</b>, rata-ratakan, ubah ke volt lalu ke °C, dan cetak dengan <b>1 desimal</b>.</p>"
    },
    parts: [{ type: "sensor", kind: "volts", pin: 14, label: "TMP36 output", max: 1.5, start: 0.75, noise: 0.02 }],
    volts: { A0: 0.75 }, vnoise: { A0: 0.02 },
    example: "25.0\n25.0\n25.0",
    exampleNote: { en: "The room is 25 °C. The ADC step is 0.5 °C, so you may see 24.7 or 25.2. Without averaging the numbers jump by 2 °C.", ar: "الغرفة 25 °م. وخطوة الـ ADC 0.5 °م، فقد ترى 24.7 أو 25.2. بدون المتوسط تقفز الأرقام بمقدار 2 °م.", id: "Ruangan 25 °C. Langkah ADC 0,5 °C, jadi kamu mungkin melihat 24,7 atau 25,2. Tanpa rata-rata angkanya melompat 2 °C." },
    starter: "void setup() {\n  Serial.begin(9600);\n}\n\nvoid loop() {\n  // 1. add 16 readings of A0 into sum (long)\n  // 2. average = sum / 16\n  // 3. volts = average * 5.0 / 1024\n  // 4. celsius = (volts - 0.5) * 100\n  // 5. print celsius with 1 decimal\n  delay(1000);\n}\n",
    run: { loops: 3 },
    hints: [
      { en: "<code>long sum = 0; for (int i = 0; i &lt; 16; i++) { sum = sum + analogRead(A0); }</code>", ar: "<code>long sum = 0; for (int i = 0; i &lt; 16; i++) { sum = sum + analogRead(A0); }</code>", id: "<code>long sum = 0; for (int i = 0; i &lt; 16; i++) { sum = sum + analogRead(A0); }</code>" },
      { en: "<code>float average = sum / 16.0;</code> then volts and <code>Serial.println(celsius, 1);</code>", ar: "<code>float average = sum / 16.0;</code> ثم الفولت و <code>Serial.println(celsius, 1);</code>", id: "<code>float average = sum / 16.0;</code> lalu volt dan <code>Serial.println(celsius, 1);</code>" }
    ],
    checks: [
      { label: { en: "Reads A0 at least 16 times for each print", ar: "يقرأ A0 16 مرة على الأقل لكل طباعة", id: "Membaca A0 minimal 16 kali untuk setiap cetakan" }, test: function (r) { return r.adcReads >= 16 * 3 || { en: "The code read A0 " + r.adcReads + " times in 3 prints. You need 16 per print.", ar: "قرأ الكود A0 " + r.adcReads + " مرة في 3 طباعات. تحتاج 16 لكل طباعة.", id: "Kode membaca A0 " + r.adcReads + " kali dalam 3 cetakan. Kamu perlu 16 per cetakan." }; } },
      { label: { en: "Every number has 1 decimal and is between 24.0 and 26.0", ar: "كل رقم له خانة عشرية واحدة وبين 24.0 و 26.0", id: "Setiap angka punya 1 desimal dan antara 24,0 dan 26,0" }, test: function (r) { var l = r.lines.slice(0, 3); if (l.length < 3) return got(r); return l.every(function (x) { var v = parseFloat(x); return /^-?\d+\.\d$/.test(x) && v >= 24 && v <= 26; }) || got(r); } },
      { label: { en: "Prints one number per second", ar: "يطبع رقماً واحداً كل ثانية", id: "Mencetak satu angka per detik" }, test: function (r) { return (r.lines.filter(function (x) { return x !== ""; }).length === 3 && r.time >= 2900) || got(r); } }
    ]
  });

  var CH = [2.5, 0.75];
  TaskKit.mount(document.getElementById("t3"), {
    id: "embedded-8-mcp3008",
    kind: "project",
    title: { en: "Two channels from an external ADC", ar: "قناتان من ADC خارجي", id: "Dua kanal dari ADC eksternal" },
    html: {
      en: "<p>An MCP3008 (CS on pin 10) has a knob on channel 0 and a TMP36 on channel 1. Both use the 5 V reference. Write <code>readAdc(channel)</code> (3 bytes). Every second print <code>Knob: </code> and the volts with 2 decimals and <code> V</code>, then <code>Temp: </code> and the temperature with 1 decimal and <code> C</code>.</p>",
      ar: "<p>الشريحة MCP3008 (الـ CS على الطرف 10) عليها مقبض على القناة 0 و TMP36 على القناة 1. كلاهما بمرجع 5 V. اكتب <code>readAdc(channel)</code> (3 بايتات). كل ثانية اطبع <code>Knob: </code> والفولت بخانتين عشريتين و <code> V</code>، ثم <code>Temp: </code> ودرجة الحرارة بخانة عشرية واحدة و <code> C</code>.</p>",
      id: "<p>MCP3008 (CS di pin 10) punya knob di kanal 0 dan TMP36 di kanal 1. Keduanya memakai referensi 5 V. Tulis <code>readAdc(channel)</code> (3 byte). Setiap detik cetak <code>Knob: </code> dan volt dengan 2 desimal serta <code> V</code>, lalu <code>Temp: </code> dan suhu dengan 1 desimal serta <code> C</code>.</p>"
    },
    spi: [{ type: "mcp3008", cs: 10, ch: CH }],
    example: "Knob: 2.50 V\nTemp: 24.7 C\nKnob: 2.50 V\nTemp: 24.7 C",
    exampleNote: { en: "0.75 V is 25 °C. One ADC step is 4.9 mV = 0.49 °C, so 24.7 is the nearest the 10-bit ADC can say.", ar: "0.75 V تساوي 25 °م. خطوة الـ ADC الواحدة 4.9 mV = 0.49 °م، فـ 24.7 هو أقرب ما يستطيع الـ ADC ذو 10 بتات قوله.", id: "0,75 V adalah 25 °C. Satu langkah ADC 4,9 mV = 0,49 °C, jadi 24,7 adalah yang terdekat yang bisa dikatakan ADC 10 bit." },
    starter: "#include <SPI.h>\nconst int CS = 10;\n\nint readAdc(byte channel) {\n  // CS low\n  // send 0x01\n  // send 0x80 | (channel << 4), keep the answer (top)\n  // send 0x00, keep the answer (low)\n  // CS high\n  // return ((top & 0x03) << 8) | low\n  return 0;\n}\n\nvoid setup() {\n  Serial.begin(9600);\n  pinMode(CS, OUTPUT);\n  digitalWrite(CS, HIGH);\n  SPI.begin();\n}\n\nvoid loop() {\n  // Knob: channel 0 -> volts = code * 5.0 / 1024\n  // Temp: channel 1 -> celsius = (volts - 0.5) * 100\n  delay(1000);\n}\n",
    run: { loops: 2 },
    hints: [
      { en: "<code>digitalWrite(CS, LOW); SPI.transfer(0x01); byte top = SPI.transfer(0x80 | (channel &lt;&lt; 4)); byte low = SPI.transfer(0x00); digitalWrite(CS, HIGH);</code>", ar: "<code>digitalWrite(CS, LOW); SPI.transfer(0x01); byte top = SPI.transfer(0x80 | (channel &lt;&lt; 4)); byte low = SPI.transfer(0x00); digitalWrite(CS, HIGH);</code>", id: "<code>digitalWrite(CS, LOW); SPI.transfer(0x01); byte top = SPI.transfer(0x80 | (channel &lt;&lt; 4)); byte low = SPI.transfer(0x00); digitalWrite(CS, HIGH);</code>" },
      { en: "<code>float volts = readAdc(1) * 5.0 / 1024;</code> then <code>(volts - 0.5) * 100</code>", ar: "<code>float volts = readAdc(1) * 5.0 / 1024;</code> ثم <code>(volts - 0.5) * 100</code>", id: "<code>float volts = readAdc(1) * 5.0 / 1024;</code> lalu <code>(volts - 0.5) * 100</code>" }
    ],
    checks: [
      { label: { en: "Sends 3 bytes: <code>0x01</code>, <code>0x80</code>, <code>0x00</code> (channel 0)", ar: "يرسل 3 بايتات: <code>0x01</code> و <code>0x80</code> و <code>0x00</code> (القناة 0)", id: "Mengirim 3 byte: <code>0x01</code>, <code>0x80</code>, <code>0x00</code> (kanal 0)" }, test: function (r) { return r.spiFrames.some(function (f) { return f.mosi.join(",") === "1,128,0"; }) || (r.spiFrames.length ? { en: "One frame must be 0x01, 0x80 | (channel << 4), 0x00. Channel 1 is 0x90.", ar: "يجب أن يكون الإطار 0x01 و 0x80 | (channel << 4) و 0x00. القناة 1 هي 0x90.", id: "Satu frame harus 0x01, 0x80 | (channel << 4), 0x00. Kanal 1 adalah 0x90." } : { en: "Nothing went out on the SPI wires.", ar: "لم يخرج شيء على أسلاك SPI.", id: "Tidak ada yang keluar di kabel SPI." }); } },
      { label: { en: "Prints <code>Knob: 2.50 V</code>", ar: "يطبع <code>Knob: 2.50 V</code>", id: "Mencetak <code>Knob: 2.50 V</code>" }, test: function (r) { return r.lines[0] === "Knob: 2.50 V" || got(r); } },
      { label: { en: "Prints the temperature (24.2 to 25.2 °C)", ar: "يطبع درجة الحرارة (24.2 إلى 25.2 °م)", id: "Mencetak suhu (24,2 sampai 25,2 °C)" }, test: function (r) { var t = num(r.lines[1], /^Temp: (-?\d+\.\d) C$/); return (t >= 24.2 && t <= 25.2) || got(r); } },
      { label: { en: "Works for other voltages (the checker uses 1.0 V and 0.6 V)", ar: "يعمل مع جهود أخرى (الفاحص يستخدم 1.0 V و 0.6 V)", id: "Berlaku untuk tegangan lain (pemeriksa memakai 1,0 V dan 0,6 V)" },
        test: function (r) {
          var rr = r.rerun(function (c) { return c; }, { spi: [{ type: "mcp3008", cs: 10, ch: [1.0, 0.6] }] });
          if (rr.error) return rr.error.msg;
          var k = num(rr.lines[0], /^Knob: (\d+\.\d\d) V$/), t = num(rr.lines[1], /^Temp: (-?\d+\.\d) C$/);
          return (Math.abs(k - 1.0) <= 0.011 && Math.abs(t - 10) <= 0.7) || { en: "Expected about Knob: 1.00 V and Temp: 10.0 C but got " + rr.lines.slice(0, 2).join(", "), ar: "المتوقع نحو Knob: 1.00 V و Temp: 10.0 C لكن وصل " + rr.lines.slice(0, 2).join(", "), id: "Seharusnya sekitar Knob: 1.00 V dan Temp: 10.0 C tetapi hasilnya " + rr.lines.slice(0, 2).join(", ") };
        } }
    ]
  });

  /* ----- level up ----- */
  TaskKit.mount(document.getElementById("l1"), {
    id: "embedded-8-l1-dark",
    title: { en: "DARK or LIGHT", ar: "DARK أو LIGHT", id: "DARK atau LIGHT" },
    html: {
      en: "<p>Every 500 ms: convert A0 to volts. Below 1.5 V print <code>DARK</code>, otherwise <code>LIGHT</code>. The light changes after 1 second.</p>",
      ar: "<p>كل 500 ms: حوّل A0 إلى فولت. أقل من 1.5 V اطبع <code>DARK</code>، وإلا اطبع <code>LIGHT</code>. يتغير الضوء بعد ثانية واحدة.</p>",
      id: "<p>Setiap 500 ms: ubah A0 menjadi volt. Di bawah 1,5 V cetak <code>DARK</code>, selain itu <code>LIGHT</code>. Cahaya berubah setelah 1 detik.</p>"
    },
    volts: { A0: [[0, 0.8], [1000, 3.2]] },
    example: "DARK\nDARK\nLIGHT\nLIGHT",
    starter: "void setup() {\n  Serial.begin(9600);\n}\n\nvoid loop() {\n  int code = analogRead(A0);\n  float volts = code * 5.0 / 1024;\n  // below 1.5 V: print DARK, else print LIGHT\n  delay(500);\n}\n",
    run: { loops: 4 },
    hints: [{ en: "<code>if (volts &lt; 1.5) { Serial.println(\"DARK\"); } else { Serial.println(\"LIGHT\"); }</code>", ar: "<code>if (volts &lt; 1.5) { Serial.println(\"DARK\"); } else { Serial.println(\"LIGHT\"); }</code>", id: "<code>if (volts &lt; 1.5) { Serial.println(\"DARK\"); } else { Serial.println(\"LIGHT\"); }</code>" }],
    checks: [{ label: { en: "Prints DARK, DARK, LIGHT, LIGHT", ar: "يطبع DARK و DARK و LIGHT و LIGHT", id: "Mencetak DARK, DARK, LIGHT, LIGHT" }, test: function (r) { return r.lines.slice(0, 4).join("|") === "DARK|DARK|LIGHT|LIGHT" || got(r); } }]
  });

  TaskKit.mount(document.getElementById("l2"), {
    id: "embedded-8-l2-dac",
    title: { en: "A voltage staircase with the DAC", ar: "درج جهد بالـ DAC", id: "Tangga tegangan dengan DAC" },
    html: {
      en: "<p>The MCP4725 (address <code>0x60</code>, supply 5 V) is on the bus. Finish <code>dacWrite</code> (fast mode: 2 bytes). In <code>setup()</code> output 0 V, 1 V, 2 V, 3 V, 4 V, 200 ms each.</p>",
      ar: "<p>الشريحة MCP4725 (العنوان <code>0x60</code> والتغذية 5 V) على الناقل. أكمل <code>dacWrite</code> (الوضع السريع: بايتان). في <code>setup()</code> أخرج 0 V و 1 V و 2 V و 3 V و 4 V، 200 ms لكل منها.</p>",
      id: "<p>MCP4725 (alamat <code>0x60</code>, catu 5 V) ada di bus. Lengkapi <code>dacWrite</code> (mode cepat: 2 byte). Di <code>setup()</code> keluarkan 0 V, 1 V, 2 V, 3 V, 4 V, masing-masing 200 ms.</p>"
    },
    i2c: [{ type: "mcp4725", addr: 0x60, vdd: 5 }],
    exampleTitle: { en: "What you should see", ar: "ما يجب أن تراه", id: "Yang harus terlihat" },
    example: "0 V → 1 V → 2 V → 3 V → 4 V",
    exampleNote: { en: "See the output voltage of the MCP4725 in the I2C panel.", ar: "شاهد جهد خرج MCP4725 في لوحة I2C.", id: "Lihat tegangan keluaran MCP4725 di panel I2C." },
    starter: "#include <Wire.h>\nconst byte DAC = 0x60;\n\nvoid dacWrite(unsigned int code) {\n  // fast mode: send (code >> 8) & 0x0F, then code & 0xFF\n}\n\nvoid setup() {\n  Wire.begin();\n  for (int v = 0; v <= 4; v++) {\n    // code = v * 4096 / 5\n    // dacWrite(code); delay(200);\n  }\n}\n\nvoid loop() {\n}\n",
    run: { loops: 1 },
    hints: [
      { en: "<code>Wire.beginTransmission(DAC); Wire.write((code &gt;&gt; 8) &amp; 0x0F); Wire.write(code &amp; 0xFF); Wire.endTransmission();</code>", ar: "<code>Wire.beginTransmission(DAC); Wire.write((code &gt;&gt; 8) &amp; 0x0F); Wire.write(code &amp; 0xFF); Wire.endTransmission();</code>", id: "<code>Wire.beginTransmission(DAC); Wire.write((code &gt;&gt; 8) &amp; 0x0F); Wire.write(code &amp; 0xFF); Wire.endTransmission();</code>" },
      { en: "<code>dacWrite((long)v * 4096 / 5);</code>", ar: "<code>dacWrite((long)v * 4096 / 5);</code>", id: "<code>dacWrite((long)v * 4096 / 5);</code>" }
    ],
    checks: [
      { label: { en: "The output goes 0, 1, 2, 3, 4 V (within 10 mV)", ar: "الخرج يصبح 0 و 1 و 2 و 3 و 4 V (ضمن 10 mV)", id: "Keluaran menjadi 0, 1, 2, 3, 4 V (dalam 10 mV)" }, test: function (r) { var d = r.i2cDev(0x60), h = (d && d.hist || []).slice(0, 5).map(function (c) { return c * 5 / 4096; }); if (h.length < 5) return { en: "Only " + h.length + " voltages were set.", ar: "تم ضبط " + h.length + " جهود فقط.", id: "Hanya " + h.length + " tegangan yang diatur." }; return h.every(function (v, i) { return Math.abs(v - i) <= 0.01; }) || { en: "The voltages were: " + h.map(function (v) { return v.toFixed(2); }).join(", ") + " V", ar: "الجهود كانت: " + h.map(function (v) { return v.toFixed(2); }).join(", ") + " V", id: "Tegangannya: " + h.map(function (v) { return v.toFixed(2); }).join(", ") + " V" }; } },
      { label: { en: "200 ms for each step", ar: "200 ms لكل خطوة", id: "200 ms untuk setiap langkah" }, test: function (r) { var d = r.i2cDev(0x60), t = (d && d.histT || []).slice(0, 5); if (t.length < 5) return false; for (var i = 1; i < 5; i++) if (Math.abs(t[i] - t[i - 1] - 200) > 10) return false; return true; } }
    ]
  });

  function mainC(pv, init, body) {
    return "#include \"main.h\"\n\n/* USER CODE BEGIN PV */\n" + pv + "/* USER CODE END PV */\n\nint main(void)\n{\n  HAL_Init();\n  SystemClock_Config();\n  MX_GPIO_Init();\n  MX_USART2_UART_Init();\n  MX_ADC1_Init();\n\n  /* USER CODE BEGIN 2 */\n" + init + "  /* USER CODE END 2 */\n\n  while (1)\n  {\n    /* USER CODE BEGIN 3 */\n" + body + "    /* USER CODE END 3 */\n  }\n}\n";
  }
  TaskKit.mount(document.getElementById("l3"), {
    id: "embedded-8-l3-hal",
    title: { en: "STM32: millivolts from the 12-bit ADC", ar: "STM32: ملّي فولت من الـ ADC ذي 12 بتاً", id: "STM32: milivolt dari ADC 12 bit" },
    html: {
      en: "<p>PA0 is the ADC input. Take 4 samples (<code>HAL_ADC_Start</code>, <code>HAL_ADC_PollForConversion</code>, <code>HAL_ADC_GetValue</code> each time), add them, divide by 4 and print the millivolts: <code>average * 3300 / 4096</code>, as <code>1650 mV</code>.</p>",
      ar: "<p>PA0 هو دخل الـ ADC. خذ 4 عينات (<code>HAL_ADC_Start</code> و <code>HAL_ADC_PollForConversion</code> و <code>HAL_ADC_GetValue</code> في كل مرة)، اجمعها واقسم على 4 واطبع الملّي فولت: <code>average * 3300 / 4096</code>، مثل <code>1650 mV</code>.</p>",
      id: "<p>PA0 adalah masukan ADC. Ambil 4 sampel (<code>HAL_ADC_Start</code>, <code>HAL_ADC_PollForConversion</code>, <code>HAL_ADC_GetValue</code> setiap kali), jumlahkan, bagi 4 dan cetak milivolt: <code>average * 3300 / 4096</code>, seperti <code>1650 mV</code>.</p>"
    },
    monitor: { en: "UART terminal (printf)", ar: "طرفية UART (printf)", id: "Terminal UART (printf)" },
    volts: { A0: 1.65 },
    example: "1650 mV",
    exampleNote: { en: "The check uses 1.65 V on PA0: half of 3.3 V.", ar: "الفحص يستخدم 1.65 V على PA0: نصف 3.3 V.", id: "Pengecekan memakai 1,65 V di PA0: setengah dari 3,3 V." },
    starter: mainC("", "", "    uint32_t sum = 0, average, millivolts;\n    for (int i = 0; i < 4; i++) {\n      // HAL_ADC_Start(&hadc1);\n      // HAL_ADC_PollForConversion(&hadc1, 10);\n      // sum = sum + HAL_ADC_GetValue(&hadc1);\n    }\n    // average = sum / 4;  millivolts = average * 3300 / 4096;\n    // printf(\"%lu mV\\r\\n\", millivolts);\n    HAL_Delay(1000);\n"),
    run: { loops: 2 },
    hints: [
      { en: "In the loop: <code>HAL_ADC_Start(&amp;hadc1); HAL_ADC_PollForConversion(&amp;hadc1, 10); sum = sum + HAL_ADC_GetValue(&amp;hadc1);</code>", ar: "في الحلقة: <code>HAL_ADC_Start(&amp;hadc1); HAL_ADC_PollForConversion(&amp;hadc1, 10); sum = sum + HAL_ADC_GetValue(&amp;hadc1);</code>", id: "Di loop: <code>HAL_ADC_Start(&amp;hadc1); HAL_ADC_PollForConversion(&amp;hadc1, 10); sum = sum + HAL_ADC_GetValue(&amp;hadc1);</code>" },
      { en: "<code>printf(\"%lu mV\\r\\n\", millivolts);</code>", ar: "<code>printf(\"%lu mV\\r\\n\", millivolts);</code>", id: "<code>printf(\"%lu mV\\r\\n\", millivolts);</code>" }
    ],
    checks: [
      { label: { en: "Prints about <code>1650 mV</code> (±3)", ar: "يطبع نحو <code>1650 mV</code> (±3)", id: "Mencetak sekitar <code>1650 mV</code> (±3)" }, test: function (r) { var v = num(r.lines[0], /^(\d+) mV$/); return Math.abs(v - 1650) <= 3 || got(r); } },
      { label: { en: "Takes 4 samples for each print", ar: "يأخذ 4 عينات لكل طباعة", id: "Mengambil 4 sampel untuk setiap cetakan" }, test: function (r) { return r.adcReads >= 8 || { en: "The code read the ADC " + r.adcReads + " times in 2 prints. You need 4 per print.", ar: "قرأ الكود الـ ADC " + r.adcReads + " مرة في طباعتين. تحتاج 4 لكل طباعة.", id: "Kode membaca ADC " + r.adcReads + " kali dalam 2 cetakan. Kamu perlu 4 per cetakan." }; } },
      { label: { en: "Works for other voltages (the checker uses 0.5 V and 3.0 V)", ar: "يعمل مع جهود أخرى (الفاحص يستخدم 0.5 V و 3.0 V)", id: "Berlaku untuk tegangan lain (pemeriksa memakai 0,5 V dan 3,0 V)" },
        test: function (r) {
          var a = r.rerun(function (c) { return c; }, { volts: { A0: 0.5 } }), b = r.rerun(function (c) { return c; }, { volts: { A0: 3.0 } });
          if (a.error) return a.error.msg; if (b.error) return b.error.msg;
          var x = num(a.lines[0], /^(\d+) mV$/), y = num(b.lines[0], /^(\d+) mV$/);
          return (Math.abs(x - 500) <= 3 && Math.abs(y - 3000) <= 3) || { en: "Expected about 500 mV and 3000 mV but got " + a.lines[0] + " and " + b.lines[0], ar: "المتوقع نحو 500 mV و 3000 mV لكن وصل " + a.lines[0] + " و " + b.lines[0], id: "Seharusnya sekitar 500 mV dan 3000 mV tetapi hasilnya " + a.lines[0] + " dan " + b.lines[0] };
        } }
    ]
  });
})();

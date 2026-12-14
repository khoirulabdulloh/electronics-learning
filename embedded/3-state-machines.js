/* Module 3 "State machines": lamp lab and code tasks. Texts in three languages (assets/i18n.js). */
(function () {
  "use strict";
  var T = window.I18N ? window.I18N.t : function (o) { return o.en; };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- lab: a lamp with 3 modes ---------- */
  var NAMES = ["OFF", "ON", "BLINK"];
  var CODE = [
    "switch (mode) {",
    "  case OFF:",
    "    digitalWrite(LED, LOW);",
    "    if (pressed) mode = ON;",
    "    break;",
    "  case ON:",
    "    digitalWrite(LED, HIGH);",
    "    if (pressed) mode = BLINK;",
    "    break;",
    "  case BLINK:",
    "    digitalWrite(LED, (millis() / 250) % 2);",
    "    if (pressed) mode = OFF;",
    "    break;",
    "}"
  ];
  var RANGE = [[1, 4], [5, 8], [9, 12]], TRANS = [3, 7, 11];
  var NOTE = [
    { en: "In OFF the code switches the LED off and waits for a press. Nothing else can happen here.", ar: "في OFF يطفئ الكود الـ LED وينتظر ضغطة. لا يمكن أن يحدث شيء آخر هنا.", id: "Di OFF kode mematikan LED dan menunggu tekanan. Tidak ada hal lain yang bisa terjadi di sini." },
    { en: "In ON the LED is on. The same press now means: go to BLINK.", ar: "في ON يكون الـ LED مضاءً. نفس الضغطة تعني الآن: اذهب إلى BLINK.", id: "Di ON LED menyala. Tekanan yang sama sekarang berarti: pergi ke BLINK." },
    { en: "In BLINK the LED follows the clock. The code never stops to wait, so the next press is seen at once.", ar: "في BLINK يتبع الـ LED الساعة. الكود لا يتوقف للانتظار أبداً، لذلك تُرى الضغطة التالية فوراً.", id: "Di BLINK LED mengikuti jam. Kode tidak pernah berhenti menunggu, jadi tekanan berikutnya langsung terlihat." }
  ];
  var codeBox = document.getElementById("smCode");
  if (codeBox) {
    var lines = CODE.map(function (c) { var d = document.createElement("div"); d.textContent = c; codeBox.appendChild(d); return d; });
    var cur = 0, hotT = null, blinkT = null, lit = false;
    var lamp = document.getElementById("smLamp"), stName = document.getElementById("smState"), log = document.getElementById("smLog"), note = document.getElementById("smNote");
    var sts = document.querySelectorAll("#smMap .sm-st"), arrows = document.querySelectorAll("#smMap .sm-arrow");
    var show = function (hotArrow) {
      sts.forEach(function (g) { g.classList.toggle("on", +g.getAttribute("data-s") === cur); });
      arrows.forEach(function (g) { g.classList.toggle("hot", +g.getAttribute("data-a") === hotArrow); });
      lines.forEach(function (d, i) {
        d.classList.toggle("on", i === 0 || i === 13 || (i >= RANGE[cur][0] && i <= RANGE[cur][1]));
        d.classList.remove("hot");
      });
      stName.textContent = NAMES[cur] + (cur === 2 && reduce ? " (…)" : "");
      clearInterval(blinkT);
      lit = cur === 1 || (cur === 2 && reduce);
      lamp.classList.toggle("lit", lit);
      if (cur === 2 && !reduce) blinkT = setInterval(function () { lit = !lit; lamp.classList.toggle("lit", lit); }, 250);
      note.textContent = T(NOTE[cur]);
    };
    var addLog = function (txt) { log.textContent += txt + "\n"; log.scrollTop = log.scrollHeight; };
    document.getElementById("smPress").addEventListener("click", function () {
      var from = cur, line = TRANS[cur];
      cur = (cur + 1) % 3;
      show(from);
      lines[line].classList.add("hot");
      addLog("press: " + NAMES[from] + " -> " + NAMES[cur]);
      clearTimeout(hotT);
      hotT = setTimeout(function () { arrows.forEach(function (g) { g.classList.remove("hot"); }); lines[line].classList.remove("hot"); }, 900);
    });
    document.getElementById("smWait").addEventListener("click", function () {
      addLog(T({ en: "1 s, no event: stay in ", ar: "ثانية واحدة بدون حدث: ابقَ في ", id: "1 detik, tidak ada event: tetap di " }) + NAMES[cur]);
      note.textContent = T({ en: "No event, no arrow: the state stays the same. The code still runs through its case many times per second.", ar: "لا حدث، لا سهم: الحالة تبقى كما هي. الكود ما زال يمر على الـ case الخاص بها مرات كثيرة في الثانية.", id: "Tidak ada event, tidak ada panah: state tetap sama. Kode tetap menjalankan case-nya berkali-kali setiap detik." });
    });
    addLog("start: OFF");
    show(-1);
  }

  /* ---------- tasks ---------- */
  if (!window.TaskKit) return;
  function lt(r, want) { return r.lines.join("|") === want.join("|"); }
  function got(r) { var g = r.lines.join(", ") || "(nothing)"; return { en: "Got: " + g, ar: "وصل: " + g, id: "Hasilnya: " + g }; }
  function hasRe(re) { return function (r) { return re.test(r.nostr); }; }
  var WASPRESSED = "bool wasPressed() {             // true once for every press (ready)\n  static bool last = HIGH;\n  bool now = digitalRead(BUTTON);\n  bool pressed = (last == HIGH && now == LOW);\n  last = now;\n  return pressed;\n}\n";
  var BTN = { type: "button", pin: 2, label: { en: "Button", ar: "زر", id: "Tombol" } };
  var LONG_DELAY = /\bdelay\s*\(\s*[0-9]{3,}/;

  TaskKit.mount(document.getElementById("t1"), {
    id: "embedded-3-lamp-modes",
    title: { en: "A lamp with 3 modes", ar: "مصباح بثلاثة أوضاع", id: "Lampu dengan 3 mode" },
    html: {
      en: "<p>Add <code>case ON:</code> and <code>case BLINK:</code>. Each press moves one step: OFF → ON → BLINK → OFF. Print the new state once at every change. In BLINK use <code>digitalWrite(LED, (millis() / 250) % 2);</code></p>",
      ar: "<p>أضف <code>case ON:</code> و <code>case BLINK:</code>. كل ضغطة تنقل خطوة واحدة: OFF ← ON ← BLINK ← OFF. اطبع الحالة الجديدة مرة واحدة عند كل تغيير. في BLINK استخدم <code>digitalWrite(LED, (millis() / 250) % 2);</code></p>",
      id: "<p>Tambahkan <code>case ON:</code> dan <code>case BLINK:</code>. Setiap tekanan pindah satu langkah: OFF → ON → BLINK → OFF. Cetak state baru sekali di setiap perubahan. Di BLINK pakai <code>digitalWrite(LED, (millis() / 250) % 2);</code></p>"
    },
    parts: [BTN, { type: "led", pin: 13, color: "#FFC21A", label: "LED" }],
    example: "OFF\nON\nBLINK\nOFF",
    exampleNote: { en: "The checker presses the button 3 times.", ar: "الفاحص يضغط الزر 3 مرات.", id: "Pemeriksa menekan tombol 3 kali." },
    starter: "enum Mode { OFF, ON, BLINK };\nMode mode = OFF;\nconst int BUTTON = 2;\nconst int LED = 13;\n\n" + WASPRESSED + "\nvoid setup() {\n  Serial.begin(9600);\n  pinMode(BUTTON, INPUT_PULLUP);\n  pinMode(LED, OUTPUT);\n  Serial.println(\"OFF\");\n}\n\nvoid loop() {\n  bool pressed = wasPressed();\n  switch (mode) {\n    case OFF:\n      digitalWrite(LED, LOW);\n      if (pressed) {\n        mode = ON;\n        Serial.println(\"ON\");\n      }\n      break;\n    // add case ON: and case BLINK: here\n\n  }\n  delay(10);\n}\n",
    run: { loops: 1, untilMs: 3200, presses: [{ pin: 2, at: 200, dur: 300 }, { pin: 2, at: 1000, dur: 300 }, { pin: 2, at: 2500, dur: 300 }] },
    hints: [
      { en: "Copy the OFF case and change it: <code>case ON:</code> LED HIGH, if pressed go to BLINK and print BLINK, <code>break;</code>", ar: "انسخ الـ case الخاص بـ OFF وغيّره: <code>case ON:</code> الـ LED على HIGH، إذا ضُغط اذهب إلى BLINK واطبع BLINK، ثم <code>break;</code>", id: "Salin case OFF lalu ubah: <code>case ON:</code> LED HIGH, kalau ditekan pergi ke BLINK dan cetak BLINK, <code>break;</code>" },
      { en: "BLINK: <code>digitalWrite(LED, (millis() / 250) % 2);</code> then if pressed: <code>mode = OFF;</code> and print OFF.", ar: "BLINK: <code>digitalWrite(LED, (millis() / 250) % 2);</code> ثم إذا ضُغط: <code>mode = OFF;</code> واطبع OFF.", id: "BLINK: <code>digitalWrite(LED, (millis() / 250) % 2);</code> lalu kalau ditekan: <code>mode = OFF;</code> dan cetak OFF." },
      { en: "Do not forget <code>break;</code> at the end of every case.", ar: "لا تنسَ <code>break;</code> في نهاية كل case.", id: "Jangan lupa <code>break;</code> di akhir setiap case." }
    ],
    checks: [
      { label: { en: "Prints OFF, ON, BLINK, OFF (once each)", ar: "يطبع OFF و ON و BLINK و OFF (مرة لكل منها)", id: "Mencetak OFF, ON, BLINK, OFF (masing-masing sekali)" }, test: function (r) { return lt(r, ["OFF", "ON", "BLINK", "OFF"]) || got(r); } },
      { label: { en: "Uses <code>case ON:</code> and <code>case BLINK:</code>", ar: "يستخدم <code>case ON:</code> و <code>case BLINK:</code>", id: "Memakai <code>case ON:</code> dan <code>case BLINK:</code>" }, test: function (r) { return /case\s+ON\s*:/.test(r.nostr) && /case\s+BLINK\s*:/.test(r.nostr); } },
      { label: { en: "LED: on in ON, blinking in BLINK, off in OFF", ar: "الـ LED: مضاء في ON، يومض في BLINK، مطفأ في OFF", id: "LED: nyala di ON, berkedip di BLINK, mati di OFF" },
        test: function (r) {
          if (r.levelAt(13, 700) !== 255) return { en: "In ON the LED should be on.", ar: "في ON يجب أن يكون الـ LED مضاءً.", id: "Di ON LED harus menyala." };
          var ch = r.pinEvents(13).filter(function (e) { return e.t > 1100 && e.t < 2450; }).length;
          if (ch < 4) return { en: "In BLINK the LED should change every 250 ms.", ar: "في BLINK يجب أن يتغير الـ LED كل 250 ms.", id: "Di BLINK LED harus berubah setiap 250 ms." };
          return r.levelAt(13, 3100) === 0 || { en: "After the third press the LED should be off.", ar: "بعد الضغطة الثالثة يجب أن يكون الـ LED مطفأً.", id: "Setelah tekanan ketiga LED harus mati." };
        } },
      { label: { en: "A long press counts once (the checker holds the button for 1.5 s)", ar: "الضغطة الطويلة تُحسب مرة واحدة (الفاحص يضغط الزر 1.5 ث)", id: "Tekan lama dihitung sekali (pemeriksa menahan tombol 1,5 detik)" },
        test: function (r) {
          var rr = r.rerun(function (c) { return c; }, { presses: [{ pin: 2, at: 200, dur: 1500 }], untilMs: 2500 });
          if (rr.error) return rr.error.msg;
          return rr.lines.join("|") === "OFF|ON" || { en: "Use the variable pressed (from wasPressed), not digitalRead. " + rr.lines.join(", "), ar: "استخدم المتغير pressed (من wasPressed) وليس digitalRead. " + rr.lines.join(", "), id: "Pakai variabel pressed (dari wasPressed), bukan digitalRead. " + rr.lines.join(", ") };
        } }
    ]
  });

  TaskKit.mount(document.getElementById("t2"), {
    id: "embedded-3-turnstile",
    title: { en: "From table to code: the coin gate", ar: "من الجدول إلى الكود: بوابة العملة", id: "Dari tabel ke kode: gerbang koin" },
    html: {
      en: "<p>Type events in the box: <code>c</code> = a coin, <code>p</code> = a push. Make the code follow this table exactly.</p>" +
        "<div class='scroll'><table class='cheat ltr'><thead><tr><th>state \\ event</th><th>c (coin)</th><th>p (push)</th></tr></thead><tbody><tr><td>LOCKED</td><td>→ OPEN, print OPEN</td><td>stay, print PAY FIRST</td></tr><tr><td>OPEN</td><td>stay, print THANK YOU</td><td>→ LOCKED, print LOCKED</td></tr></tbody></table></div>",
      ar: "<p>اكتب الأحداث في المربع: <code>c</code> = عملة، <code>p</code> = دفع. اجعل الكود يتبع هذا الجدول تماماً.</p>" +
        "<div class='scroll'><table class='cheat ltr'><thead><tr><th>state \\ event</th><th>c (coin)</th><th>p (push)</th></tr></thead><tbody><tr><td>LOCKED</td><td>→ OPEN, print OPEN</td><td>stay, print PAY FIRST</td></tr><tr><td>OPEN</td><td>stay, print THANK YOU</td><td>→ LOCKED, print LOCKED</td></tr></tbody></table></div>",
      id: "<p>Ketik event di kotak: <code>c</code> = koin, <code>p</code> = dorong. Buat kodenya mengikuti tabel ini persis.</p>" +
        "<div class='scroll'><table class='cheat ltr'><thead><tr><th>state \\ event</th><th>c (coin)</th><th>p (push)</th></tr></thead><tbody><tr><td>LOCKED</td><td>→ OPEN, print OPEN</td><td>tetap, print PAY FIRST</td></tr><tr><td>OPEN</td><td>tetap, print THANK YOU</td><td>→ LOCKED, print LOCKED</td></tr></tbody></table></div>"
    },
    input: true,
    example: "LOCKED\nOPEN\nLOCKED\nPAY FIRST\nOPEN\nTHANK YOU\nLOCKED",
    exampleNote: { en: "The checker types c, p, p, c, c, p.", ar: "الفاحص يكتب c ثم p ثم p ثم c ثم c ثم p.", id: "Pemeriksa mengetik c, p, p, c, c, p." },
    starter: "enum Gate { LOCKED, OPEN };\nGate gate = LOCKED;\n\nvoid setup() {\n  Serial.begin(9600);\n  Serial.println(\"LOCKED\");\n}\n\nvoid loop() {\n  if (Serial.available() > 0) {\n    char e = Serial.read();      // the event: 'c' = coin, 'p' = push\n    switch (gate) {\n      case LOCKED:\n        if (e == 'c') {\n          gate = OPEN;\n          Serial.println(\"OPEN\");\n        }\n        // add: 'p' -> print PAY FIRST (stay LOCKED)\n        break;\n      // add case OPEN: (look at the table)\n\n    }\n  }\n}\n",
    run: { loops: 5, inputs: ["c", "p", "p", "c", "c", "p"] },
    hints: [
      { en: "In LOCKED: <code>if (e == 'p') { Serial.println(\"PAY FIRST\"); }</code> (no state change).", ar: "في LOCKED: <code>if (e == 'p') { Serial.println(\"PAY FIRST\"); }</code> (بدون تغيير الحالة).", id: "Di LOCKED: <code>if (e == 'p') { Serial.println(\"PAY FIRST\"); }</code> (tanpa ganti state)." },
      { en: "<code>case OPEN:</code> has two ifs: one for <code>'c'</code>, one for <code>'p'</code>. End with <code>break;</code>", ar: "<code>case OPEN:</code> فيه شرطان if: واحد لـ <code>'c'</code> وواحد لـ <code>'p'</code>. انتهِ بـ <code>break;</code>", id: "<code>case OPEN:</code> punya dua if: satu untuk <code>'c'</code>, satu untuk <code>'p'</code>. Akhiri dengan <code>break;</code>" }
    ],
    checks: [
      { label: { en: "c, p, p, c, c, p gives the example output", ar: "c و p و p و c و c و p تعطي نتيجة المثال", id: "c, p, p, c, c, p menghasilkan output contoh" }, test: function (r) { return lt(r, ["LOCKED", "OPEN", "LOCKED", "PAY FIRST", "OPEN", "THANK YOU", "LOCKED"]) || got(r); } },
      { label: { en: "Uses <code>switch</code> with <code>case OPEN:</code>", ar: "يستخدم <code>switch</code> مع <code>case OPEN:</code>", id: "Memakai <code>switch</code> dengan <code>case OPEN:</code>" }, test: hasRe(/case\s+OPEN\s*:/) },
      { label: { en: "Follows the table in another order (p, c, c, p, p)", ar: "يتبع الجدول بترتيب آخر (p و c و c و p و p)", id: "Mengikuti tabel dengan urutan lain (p, c, c, p, p)" },
        test: function (r) {
          var rr = r.rerun(function (c) { return c; }, { inputs: ["p", "c", "c", "p", "p"] });
          if (rr.error) return rr.error.msg;
          return rr.lines.join("|") === "LOCKED|PAY FIRST|OPEN|THANK YOU|LOCKED|PAY FIRST" || { en: "Got: " + rr.lines.join(", "), ar: "وصل: " + rr.lines.join(", "), id: "Hasilnya: " + rr.lines.join(", ") };
        } }
    ]
  });

  TaskKit.mount(document.getElementById("t3"), {
    id: "embedded-3-stair-light",
    kind: "project",
    title: { en: "Time is an event too: the stair light", ar: "الوقت حدث أيضاً: ضوء الدرج", id: "Waktu juga event: lampu tangga" },
    html: {
      en: "<p>A press switches the light ON for 3 seconds. A press while it is ON starts the 3 seconds again (print <code>RESTART</code>). After 3 s without a press it goes OFF. Do not wait with <code>delay()</code>: compare <code>millis() - start</code>.</p>",
      ar: "<p>الضغطة تشغّل الضوء ON لمدة 3 ثوانٍ. الضغطة أثناء ON تبدأ الثواني الثلاث من جديد (اطبع <code>RESTART</code>). بعد 3 ثوانٍ بدون ضغطة ينطفئ OFF. لا تنتظر بـ <code>delay()</code>: قارن <code>millis() - start</code>.</p>",
      id: "<p>Satu tekanan menyalakan lampu ON selama 3 detik. Tekanan saat ON memulai 3 detik dari awal lagi (cetak <code>RESTART</code>). Setelah 3 detik tanpa tekanan, lampu OFF. Jangan menunggu dengan <code>delay()</code>: bandingkan <code>millis() - start</code>.</p>"
    },
    parts: [BTN, { type: "led", pin: 13, color: "#FFC21A", label: { en: "Stair light", ar: "ضوء الدرج", id: "Lampu tangga" } }],
    example: "OFF\nON\nRESTART\nOFF",
    exampleNote: { en: "The checker presses at 0.5 s and at 2.5 s. The light goes off at 5.5 s.", ar: "الفاحص يضغط عند 0.5 ث وعند 2.5 ث. الضوء ينطفئ عند 5.5 ث.", id: "Pemeriksa menekan di 0,5 detik dan 2,5 detik. Lampu mati di 5,5 detik." },
    starter: "enum Light { OFF, ON };\nLight light = OFF;\nunsigned long start = 0;     // when the light went on\nconst int BUTTON = 2;\nconst int LED = 13;\n\n" + WASPRESSED + "\nvoid setup() {\n  Serial.begin(9600);\n  pinMode(BUTTON, INPUT_PULLUP);\n  pinMode(LED, OUTPUT);\n  Serial.println(\"OFF\");\n}\n\nvoid loop() {\n  bool pressed = wasPressed();\n  switch (light) {\n    case OFF:\n      digitalWrite(LED, LOW);\n      if (pressed) {\n        light = ON;\n        start = millis();\n        Serial.println(\"ON\");\n      }\n      break;\n    case ON:\n      digitalWrite(LED, HIGH);\n      // 1. pressed again? -> start = millis(); print RESTART\n      // 2. 3000 ms since start? -> go to OFF, print OFF\n\n      break;\n  }\n  delay(10);\n}\n",
    run: { loops: 1, untilMs: 7000, presses: [{ pin: 2, at: 500, dur: 200 }, { pin: 2, at: 2500, dur: 200 }] },
    hints: [
      { en: "<code>if (pressed) { start = millis(); Serial.println(\"RESTART\"); }</code>", ar: "<code>if (pressed) { start = millis(); Serial.println(\"RESTART\"); }</code>", id: "<code>if (pressed) { start = millis(); Serial.println(\"RESTART\"); }</code>" },
      { en: "<code>if (millis() - start &gt;= 3000) { light = OFF; Serial.println(\"OFF\"); }</code>", ar: "<code>if (millis() - start &gt;= 3000) { light = OFF; Serial.println(\"OFF\"); }</code>", id: "<code>if (millis() - start &gt;= 3000) { light = OFF; Serial.println(\"OFF\"); }</code>" }
    ],
    checks: [
      { label: { en: "Prints OFF, ON, RESTART, OFF", ar: "يطبع OFF و ON و RESTART و OFF", id: "Mencetak OFF, ON, RESTART, OFF" }, test: function (r) { return lt(r, ["OFF", "ON", "RESTART", "OFF"]) || got(r); } },
      { label: { en: "The light stays on until 5.5 s, then goes off", ar: "الضوء يبقى مضاءً حتى 5.5 ث ثم ينطفئ", id: "Lampu tetap menyala sampai 5,5 detik, lalu mati" },
        test: function (r) {
          if (r.levelAt(13, 600) !== 255) return { en: "The light should go on at the first press.", ar: "يجب أن يضيء الضوء عند الضغطة الأولى.", id: "Lampu harus menyala di tekanan pertama." };
          if (r.levelAt(13, 5300) !== 255) return { en: "The second press should restart the 3 seconds (the light went off too early).", ar: "الضغطة الثانية يجب أن تعيد الثواني الثلاث (الضوء انطفأ مبكراً).", id: "Tekanan kedua harus mengulang 3 detik (lampu mati terlalu cepat)." };
          return r.levelAt(13, 5800) === 0 || { en: "The light should be off 3 s after the last press.", ar: "يجب أن ينطفئ الضوء بعد 3 ث من آخر ضغطة.", id: "Lampu harus mati 3 detik setelah tekanan terakhir." };
        } },
      { label: { en: "Uses <code>millis()</code>, no long <code>delay()</code>", ar: "يستخدم <code>millis()</code> بدون <code>delay()</code> طويل", id: "Memakai <code>millis()</code>, tanpa <code>delay()</code> panjang" }, test: function (r) { return /millis\s*\(/.test(r.nostr) && !LONG_DELAY.test(r.nostr) || { en: "With delay(3000) the button is dead for 3 s. Compare millis() - start.", ar: "مع delay(3000) يكون الزر ميتاً لمدة 3 ث. قارن millis() - start.", id: "Dengan delay(3000) tombol mati selama 3 detik. Bandingkan millis() - start." }; } }
    ]
  });

  var LEDS3 = [{ type: "led", pin: 10, color: "#E2412E", label: { en: "red", ar: "أحمر", id: "merah" } }, { type: "led", pin: 11, color: "#FFC21A", label: { en: "yellow", ar: "أصفر", id: "kuning" } }, { type: "led", pin: 12, color: "#2BB673", label: { en: "green", ar: "أخضر", id: "hijau" } }];
  var SHOW = "void show(int r, int y, int g) {\n  digitalWrite(RED, r);\n  digitalWrite(YELLOW, y);\n  digitalWrite(GREEN, g);\n}\n";

  TaskKit.mount(document.getElementById("l1"), {
    id: "embedded-3-traffic-light",
    title: { en: "Traffic light with three states", ar: "إشارة مرور بثلاث حالات", id: "Lampu lalu lintas dengan tiga state" },
    html: {
      en: "<p>RED for 3 s, then GREEN for 3 s, then YELLOW for 1 s, then RED again. Add <code>case GREEN:</code> and <code>case YELLOW:</code>. Here a <code>delay()</code> is fine: nothing else must happen.</p>",
      ar: "<p>أحمر RED لمدة 3 ث، ثم أخضر GREEN لمدة 3 ث، ثم أصفر YELLOW لمدة 1 ث، ثم أحمر من جديد. أضف <code>case GREEN:</code> و <code>case YELLOW:</code>. هنا <code>delay()</code> مقبول: لا شيء آخر يجب أن يحدث.</p>",
      id: "<p>RED selama 3 detik, lalu GREEN 3 detik, lalu YELLOW 1 detik, lalu RED lagi. Tambahkan <code>case GREEN:</code> dan <code>case YELLOW:</code>. Di sini <code>delay()</code> boleh: tidak ada hal lain yang harus terjadi.</p>"
    },
    parts: LEDS3,
    example: "RED\nGREEN\nYELLOW\nRED",
    starter: "enum Light { RED_ON, GREEN_ON, YELLOW_ON };\nLight light = RED_ON;\nconst int RED = 10, YELLOW = 11, GREEN = 12;\n\n" + SHOW + "\nvoid setup() {\n  Serial.begin(9600);\n  pinMode(RED, OUTPUT);\n  pinMode(YELLOW, OUTPUT);\n  pinMode(GREEN, OUTPUT);\n}\n\nvoid loop() {\n  switch (light) {\n    case RED_ON:\n      show(HIGH, LOW, LOW);\n      Serial.println(\"RED\");\n      delay(3000);\n      light = GREEN_ON;\n      break;\n    // add case GREEN_ON: (3 s) and case YELLOW_ON: (1 s)\n\n  }\n}\n",
    run: { loops: 4 },
    hints: [
      { en: "<code>case GREEN_ON:</code> show(LOW, LOW, HIGH); print GREEN; delay(3000); light = YELLOW_ON; break;", ar: "<code>case GREEN_ON:</code> show(LOW, LOW, HIGH); اطبع GREEN; delay(3000); light = YELLOW_ON; break;", id: "<code>case GREEN_ON:</code> show(LOW, LOW, HIGH); cetak GREEN; delay(3000); light = YELLOW_ON; break;" },
      { en: "YELLOW_ON goes back to <code>RED_ON</code> after <code>delay(1000)</code>.", ar: "YELLOW_ON يعود إلى <code>RED_ON</code> بعد <code>delay(1000)</code>.", id: "YELLOW_ON kembali ke <code>RED_ON</code> setelah <code>delay(1000)</code>." }
    ],
    checks: [
      { label: { en: "Prints RED, GREEN, YELLOW, RED", ar: "يطبع RED و GREEN و YELLOW و RED", id: "Mencetak RED, GREEN, YELLOW, RED" }, test: function (r) { return r.lines.slice(0, 4).join("|") === "RED|GREEN|YELLOW|RED" || got(r); } },
      { label: { en: "Only one light at a time, with the right times (3 s, 3 s, 1 s)", ar: "ضوء واحد فقط في كل مرة، بالأوقات الصحيحة (3 ث، 3 ث، 1 ث)", id: "Hanya satu lampu sekali, dengan waktu yang benar (3 dtk, 3 dtk, 1 dtk)" },
        test: function (r) {
          var at = function (t) { return [r.levelAt(10, t), r.levelAt(11, t), r.levelAt(12, t)].map(function (v) { return v ? 1 : 0; }).join(""); };
          return at(1500) === "100" && at(4500) === "001" && at(6500) === "010" && at(8000) === "100" || { en: "Lights (red, yellow, green) at 1.5 s / 4.5 s / 6.5 s / 8 s: " + [at(1500), at(4500), at(6500), at(8000)].join(" / "), ar: "الأضواء (أحمر، أصفر، أخضر) عند 1.5 / 4.5 / 6.5 / 8 ث: " + [at(1500), at(4500), at(6500), at(8000)].join(" / "), id: "Lampu (merah, kuning, hijau) di 1,5 / 4,5 / 6,5 / 8 detik: " + [at(1500), at(4500), at(6500), at(8000)].join(" / ") };
        } }
    ]
  });

  TaskKit.mount(document.getElementById("l2"), {
    id: "embedded-3-crossing",
    title: { en: "A crossing that listens", ar: "معبر مشاة يستمع", id: "Penyeberangan yang mendengar" },
    html: {
      en: "<p>Cars have GREEN (state GO). A press starts the crossing: YELLOW for 1 s (SLOW), then RED for 3 s (WALK), then GO again. Presses during SLOW and WALK are ignored. No <code>delay()</code> longer than 10 ms.</p>",
      ar: "<p>للسيارات الضوء الأخضر (الحالة GO). الضغطة تبدأ العبور: أصفر لمدة 1 ث (SLOW)، ثم أحمر لمدة 3 ث (WALK)، ثم GO من جديد. الضغطات أثناء SLOW و WALK تُتجاهل. لا <code>delay()</code> أطول من 10 ms.</p>",
      id: "<p>Mobil dapat HIJAU (state GO). Tekanan memulai penyeberangan: KUNING 1 detik (SLOW), lalu MERAH 3 detik (WALK), lalu GO lagi. Tekanan saat SLOW dan WALK diabaikan. Tidak ada <code>delay()</code> lebih dari 10 ms.</p>"
    },
    parts: [BTN].concat(LEDS3),
    example: "GO\nSLOW\nWALK\nGO",
    exampleNote: { en: "The checker presses at 1 s and again at 3 s (during WALK: ignored).", ar: "الفاحص يضغط عند 1 ث ثم عند 3 ث (أثناء WALK: تُتجاهل).", id: "Pemeriksa menekan di 1 detik dan lagi di 3 detik (saat WALK: diabaikan)." },
    starter: "enum Cross { GO, SLOW, WALK };\nCross state = GO;\nunsigned long since = 0;      // when we entered the state\nconst int BUTTON = 2;\nconst int RED = 10, YELLOW = 11, GREEN = 12;\n\n" + WASPRESSED + "\n" + SHOW + "\nvoid enter(Cross s) {\n  state = s;\n  since = millis();\n}\n\nvoid setup() {\n  Serial.begin(9600);\n  pinMode(BUTTON, INPUT_PULLUP);\n  pinMode(RED, OUTPUT);\n  pinMode(YELLOW, OUTPUT);\n  pinMode(GREEN, OUTPUT);\n  enter(GO);\n  Serial.println(\"GO\");\n}\n\nvoid loop() {\n  bool pressed = wasPressed();\n  switch (state) {\n    case GO:\n      show(LOW, LOW, HIGH);\n      if (pressed) {\n        enter(SLOW);\n        Serial.println(\"SLOW\");\n      }\n      break;\n    // case SLOW: yellow, after 1000 ms -> WALK\n    // case WALK: red, after 3000 ms -> GO\n\n  }\n  delay(5);\n}\n",
    run: { loops: 1, untilMs: 6500, presses: [{ pin: 2, at: 1000, dur: 200 }, { pin: 2, at: 3000, dur: 200 }] },
    hints: [
      { en: "<code>case SLOW: show(LOW, HIGH, LOW); if (millis() - since &gt;= 1000) { enter(WALK); Serial.println(\"WALK\"); } break;</code>", ar: "<code>case SLOW: show(LOW, HIGH, LOW); if (millis() - since &gt;= 1000) { enter(WALK); Serial.println(\"WALK\"); } break;</code>", id: "<code>case SLOW: show(LOW, HIGH, LOW); if (millis() - since &gt;= 1000) { enter(WALK); Serial.println(\"WALK\"); } break;</code>" },
      { en: "WALK is the same with red, 3000 ms and <code>enter(GO)</code>. The press is simply not used in SLOW and WALK.", ar: "WALK بنفس الطريقة مع الأحمر و 3000 ms و <code>enter(GO)</code>. الضغطة ببساطة لا تُستخدم في SLOW و WALK.", id: "WALK sama, dengan merah, 3000 ms dan <code>enter(GO)</code>. Tekanan memang tidak dipakai di SLOW dan WALK." }
    ],
    checks: [
      { label: { en: "Prints GO, SLOW, WALK, GO (the second press is ignored)", ar: "يطبع GO و SLOW و WALK و GO (الضغطة الثانية تُتجاهل)", id: "Mencetak GO, SLOW, WALK, GO (tekanan kedua diabaikan)" }, test: function (r) { return lt(r, ["GO", "SLOW", "WALK", "GO"]) || got(r); } },
      { label: { en: "Times: yellow at 1–2 s, red at 2–5 s, green after 5 s", ar: "الأوقات: أصفر عند 1–2 ث، أحمر عند 2–5 ث، أخضر بعد 5 ث", id: "Waktu: kuning di 1–2 dtk, merah di 2–5 dtk, hijau setelah 5 dtk" },
        test: function (r) { return r.levelAt(11, 1500) === 255 && r.levelAt(10, 3500) === 255 && r.levelAt(12, 3500) === 0 && r.levelAt(12, 5600) === 255 || { en: "Check the times and the lights of SLOW and WALK.", ar: "افحص الأوقات وأضواء SLOW و WALK.", id: "Cek waktu dan lampu SLOW dan WALK." }; } },
      { label: { en: "Without a press it stays in GO", ar: "بدون ضغطة يبقى في GO", id: "Tanpa tekanan tetap di GO" },
        test: function (r) { var rr = r.rerun(function (c) { return c; }, { presses: [], untilMs: 3000 }); if (rr.error) return rr.error.msg; return rr.lines.join("|") === "GO" || rr.lines.join(", "); } },
      { label: { en: "No long <code>delay()</code>", ar: "بدون <code>delay()</code> طويل", id: "Tanpa <code>delay()</code> panjang" }, test: function (r) { return !LONG_DELAY.test(r.nostr) && !/\bdelay\s*\(\s*(1[1-9]|[2-9][0-9])\b/.test(r.nostr); } }
    ]
  });

  var GATE_SEQ = [[200, "c"], [600, "t"], [6000, "x"], [6400, "t"], [11800, "b"]];
  TaskKit.mount(document.getElementById("l3"), {
    id: "embedded-3-parking-gate",
    title: { en: "The car park gate", ar: "بوابة موقف السيارات", id: "Gerbang parkir" },
    html: {
      en: "<p>Build the gate from Step 4. Events (type them): <code>c</code> card, <code>t</code> top switch, <code>b</code> bottom switch, <code>x</code> car in the beam. OPEN goes to CLOSING after 5000 ms. A car in the beam during OPEN starts the 5 s again; during CLOSING it opens the gate again. A card during CLOSING opens it too.</p>",
      ar: "<p>ابنِ البوابة من الخطوة 4. الأحداث (اكتبها): <code>c</code> بطاقة، <code>t</code> المفتاح العلوي، <code>b</code> المفتاح السفلي، <code>x</code> سيارة في الشعاع. OPEN تنتقل إلى CLOSING بعد 5000 ms. سيارة في الشعاع أثناء OPEN تبدأ الثواني الخمس من جديد؛ وأثناء CLOSING تفتح البوابة مرة أخرى. البطاقة أثناء CLOSING تفتحها أيضاً.</p>",
      id: "<p>Buat gerbang dari Langkah 4. Event (ketik): <code>c</code> kartu, <code>t</code> saklar atas, <code>b</code> saklar bawah, <code>x</code> mobil di sinar. OPEN pindah ke CLOSING setelah 5000 ms. Mobil di sinar saat OPEN memulai 5 detik dari awal; saat CLOSING membuka gerbang lagi. Kartu saat CLOSING juga membukanya.</p>"
    },
    input: true,
    example: "-> CLOSED\n-> OPENING\n-> OPEN\n-> CLOSING\n-> OPENING\n-> OPEN\n-> CLOSING\n-> CLOSED",
    exampleNote: { en: "The checker sends c (0.2 s), t (0.6 s), x (6 s, while closing), t (6.4 s), b (11.8 s).", ar: "الفاحص يرسل c (0.2 ث)، t (0.6 ث)، x (6 ث، أثناء الإغلاق)، t (6.4 ث)، b (11.8 ث).", id: "Pemeriksa mengirim c (0,2 dtk), t (0,6 dtk), x (6 dtk, saat menutup), t (6,4 dtk), b (11,8 dtk)." },
    starter: "enum Gate { CLOSED, OPENING, OPEN, CLOSING };\nGate state = CLOSED;\nunsigned long since = 0;\n\nvoid enter(Gate s) {          // change state, save the time, print it\n  state = s;\n  since = millis();\n  Serial.print(\"-> \");\n  switch (s) {\n    case CLOSED:  Serial.println(\"CLOSED\");  break;\n    case OPENING: Serial.println(\"OPENING\"); break;\n    case OPEN:    Serial.println(\"OPEN\");    break;\n    case CLOSING: Serial.println(\"CLOSING\"); break;\n  }\n}\n\nvoid setup() {\n  Serial.begin(9600);\n  enter(CLOSED);\n}\n\nvoid loop() {\n  char e = 0;                 // 0 = no event\n  if (Serial.available() > 0) e = Serial.read();\n  switch (state) {\n    // one case per state, one if per arrow\n\n  }\n}\n",
    run: { loops: 1, untilMs: 12500, inputs: GATE_SEQ },
    hints: [
      { en: "<code>case CLOSED: if (e == 'c') enter(OPENING); break;</code>", ar: "<code>case CLOSED: if (e == 'c') enter(OPENING); break;</code>", id: "<code>case CLOSED: if (e == 'c') enter(OPENING); break;</code>" },
      { en: "In OPEN: <code>if (e == 'x') since = millis();</code> and <code>if (millis() - since &gt;= 5000) enter(CLOSING);</code>", ar: "في OPEN: <code>if (e == 'x') since = millis();</code> و <code>if (millis() - since &gt;= 5000) enter(CLOSING);</code>", id: "Di OPEN: <code>if (e == 'x') since = millis();</code> dan <code>if (millis() - since &gt;= 5000) enter(CLOSING);</code>" },
      { en: "In CLOSING: <code>if (e == 'x' || e == 'c') enter(OPENING);</code> and <code>if (e == 'b') enter(CLOSED);</code>", ar: "في CLOSING: <code>if (e == 'x' || e == 'c') enter(OPENING);</code> و <code>if (e == 'b') enter(CLOSED);</code>", id: "Di CLOSING: <code>if (e == 'x' || e == 'c') enter(OPENING);</code> dan <code>if (e == 'b') enter(CLOSED);</code>" }
    ],
    checks: [
      { label: { en: "The checker's events give the example output", ar: "أحداث الفاحص تعطي نتيجة المثال", id: "Event dari pemeriksa menghasilkan output contoh" }, test: function (r) { return lt(r, ["-> CLOSED", "-> OPENING", "-> OPEN", "-> CLOSING", "-> OPENING", "-> OPEN", "-> CLOSING", "-> CLOSED"]) || got(r); } },
      { label: { en: "A car in the beam during OPEN starts the 5 s again", ar: "سيارة في الشعاع أثناء OPEN تبدأ الثواني الخمس من جديد", id: "Mobil di sinar saat OPEN memulai 5 detik dari awal" },
        test: function (r) {
          var rr = r.rerun(function (c) { return c; }, { inputs: [[200, "c"], [600, "t"], [4000, "x"]], untilMs: 8500 });
          if (rr.error) return rr.error.msg;
          if (rr.lines.join("|") === "-> CLOSED|-> OPENING|-> OPEN") return true;
          return { en: "With x at 4 s the gate must stay open until 9 s. Got: " + rr.lines.join(", "), ar: "مع x عند 4 ث يجب أن تبقى البوابة مفتوحة حتى 9 ث. وصل: " + rr.lines.join(", "), id: "Dengan x di 4 detik gerbang harus tetap terbuka sampai 9 detik. Hasilnya: " + rr.lines.join(", ") };
        } },
      { label: { en: "Wrong events are ignored (a card while OPENING, b while OPEN)", ar: "الأحداث الخاطئة تُتجاهل (بطاقة أثناء OPENING، و b أثناء OPEN)", id: "Event yang salah diabaikan (kartu saat OPENING, b saat OPEN)" },
        test: function (r) {
          var rr = r.rerun(function (c) { return c; }, { inputs: [[200, "c"], [400, "c"], [600, "t"], [800, "b"], [1000, "t"]], untilMs: 2000 });
          if (rr.error) return rr.error.msg;
          return rr.lines.join("|") === "-> CLOSED|-> OPENING|-> OPEN" || { en: "Got: " + rr.lines.join(", "), ar: "وصل: " + rr.lines.join(", "), id: "Hasilnya: " + rr.lines.join(", ") };
        } },
      { label: { en: "Uses <code>switch</code> and the <code>enter()</code> helper", ar: "يستخدم <code>switch</code> والدالة المساعدة <code>enter()</code>", id: "Memakai <code>switch</code> dan fungsi bantu <code>enter()</code>" }, test: function (r) { return (r.calls.enter || 0) >= 4; } }
    ]
  });
})();

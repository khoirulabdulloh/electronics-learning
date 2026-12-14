/* Module 4 "Code that never waits": three-boards lab and code tasks. Texts in three languages (assets/i18n.js). */
(function () {
  "use strict";
  var T = window.I18N ? window.I18N.t : function (o) { return o.en; };

  /* ---------- lab: who sees the press? ---------- */
  var lanes = ["laneA", "laneB", "laneC"].map(function (id) { var e = document.getElementById(id); return e && { el: e, led: e.querySelector("i"), seen: e.querySelector(".seen"), n: 0 }; });
  if (lanes[0]) {
    var t0 = performance.now(), total = 0, pending = [], note = document.getElementById("pNote");
    var now = function () { return performance.now() - t0; };
    var showCount = function () {
      lanes.forEach(function (l) { l.seen.firstChild.nodeValue = l.n + " / " + total; });
    };
    var mark = function (l, ok) {
      if (ok) l.n++;
      l.el.classList.remove("flash", "miss");
      void l.el.offsetWidth;
      l.el.classList.add(ok ? "flash" : "miss");
      setTimeout(function () { l.el.classList.remove("flash", "miss"); }, 600);
      showCount();
    };
    var press = function (len) {
      var tp = now(), A = lanes[0], B = lanes[1], C = lanes[2];
      total++; showCount();
      mark(C, true);                                                    // the interrupt sees every edge at once
      var nb = Math.ceil(tp / 2000) * 2000;                             // A reads the button once per 2 s cycle
      var aSees = nb < tp + len;
      pending.push({ at: aSees ? nb : tp + len, f: function () { mark(A, aSees); } });
      var bSees = len >= 20 || Math.random() < len / 20;                // B reads every 20 ms
      pending.push({ at: tp + (bSees ? Math.random() * 20 : len), f: function () { mark(B, bSees); } });
      note.textContent = T(len >= 200
        ? { en: "A short press: B and C see it. A only reads the button once every 2 s, so it sees the press only by luck.", ar: "ضغطة قصيرة: ب و ج يريانها. أ تقرأ الزر مرة كل 2 ث فقط، لذلك ترى الضغطة بالصدفة فقط.", id: "Tekanan singkat: B dan C melihatnya. A hanya membaca tombol sekali tiap 2 detik, jadi A melihatnya hanya kalau beruntung." }
        : { en: "A 1 ms pulse: only C sees every pulse. B reads the pin every 20 ms, so it misses about 19 of 20 pulses.", ar: "نبضة 1 ms: فقط ج ترى كل نبضة. ب تقرأ الطرف كل 20 ms، لذلك تفوتها 19 من كل 20 نبضة تقريباً.", id: "Pulsa 1 ms: hanya C yang melihat setiap pulsa. B membaca pin tiap 20 ms, jadi B melewatkan sekitar 19 dari 20 pulsa." });
    };
    document.getElementById("pShort").addEventListener("click", function () { press(200); });
    document.getElementById("pPulse").addEventListener("click", function () { press(1); });
    document.getElementById("pReset").addEventListener("click", function () { total = 0; pending = []; lanes.forEach(function (l) { l.n = 0; }); showCount(); note.textContent = ""; });
    setInterval(function () {
      var t = now(), on = Math.floor(t / 1000) % 2 === 0;
      lanes.forEach(function (l) { l.led.classList.toggle("on", on); });
      pending = pending.filter(function (p) { if (p.at <= t) { p.f(); return false; } return true; });
    }, 20);
    showCount();
  }

  /* ---------- tasks ---------- */
  if (!window.TaskKit) return;
  function lt(r, want) { return r.lines.join("|") === want.join("|"); }
  function got(r) { var g = r.lines.join(", ") || "(nothing)"; return { en: "Got: " + g, ar: "وصل: " + g, id: "Hasilnya: " + g }; }
  var NO_LONG = /\bdelay\s*\(\s*(1[1-9]|[2-9][0-9]|[0-9]{3,})\b/;
  var noLong = { label: { en: "No <code>delay()</code> longer than 10 ms", ar: "لا <code>delay()</code> أطول من 10 ms", id: "Tidak ada <code>delay()</code> lebih dari 10 ms" }, test: function (r) { return !NO_LONG.test(r.nostr) || { en: "Use millis() for the waiting.", ar: "استخدم millis() للانتظار.", id: "Pakai millis() untuk menunggu." }; } };
  var WASPRESSED = "bool wasPressed() {             // true once for every press (ready)\n  static bool last = HIGH;\n  bool now = digitalRead(BUTTON);\n  bool pressed = (last == HIGH && now == LOW);\n  last = now;\n  return pressed;\n}\n";
  function near(list, want, tol) { if (list.length < want.length) return false; for (var i = 0; i < want.length; i++) if (Math.abs(list[i] - want[i]) > tol) return false; return true; }
  function times(r, pin) { return r.pinEvents(pin).filter(function (e) { return e.t > 1; }).map(function (e) { return Math.round(e.t); }); }

  TaskKit.mount(document.getElementById("t1"), {
    id: "embedded-4-blink-and-listen",
    title: { en: "Blink and listen at the same time", ar: "اومض واستمع في نفس الوقت", id: "Berkedip dan mendengar bersamaan" },
    html: {
      en: "<p>The LED changes every 500 ms. At the same time, every press prints <code>PRESS</code> at once. The checker's presses last only 0.1 s: with <code>delay(500)</code> you would miss them.</p>",
      ar: "<p>الـ LED يتغير كل 500 ms. في نفس الوقت، كل ضغطة تطبع <code>PRESS</code> فوراً. ضغطات الفاحص تدوم 0.1 ث فقط: مع <code>delay(500)</code> ستفوتك.</p>",
      id: "<p>LED berubah setiap 500 ms. Pada saat yang sama, setiap tekanan langsung mencetak <code>PRESS</code>. Tekanan pemeriksa hanya 0,1 detik: dengan <code>delay(500)</code> kamu akan melewatkannya.</p>"
    },
    parts: [{ type: "button", pin: 2, label: { en: "Button", ar: "زر", id: "Tombol" } }, { type: "led", pin: 13, color: "#E2412E", label: "LED" }],
    example: "ready\nPRESS\nPRESS",
    exampleNote: { en: "The checker presses at 0.73 s and at 1.62 s, each time for 0.1 s.", ar: "الفاحص يضغط عند 0.73 ث وعند 1.62 ث، كل مرة لمدة 0.1 ث.", id: "Pemeriksa menekan di 0,73 detik dan 1,62 detik, masing-masing 0,1 detik." },
    starter: "const int BUTTON = 2;\nconst int LED = 13;\nunsigned long last = 0;        // when the LED changed last\n\n" + WASPRESSED + "\nvoid setup() {\n  Serial.begin(9600);\n  pinMode(BUTTON, INPUT_PULLUP);\n  pinMode(LED, OUTPUT);\n  Serial.println(\"ready\");\n}\n\nvoid loop() {\n  // 1. 500 ms since last? -> last += 500; change the LED\n\n  // 2. wasPressed()? -> print PRESS\n\n}\n",
    run: { loops: 1, untilMs: 2200, presses: [{ pin: 2, at: 730, dur: 100 }, { pin: 2, at: 1620, dur: 100 }] },
    hints: [
      { en: "<code>if (millis() - last &gt;= 500) { last += 500; digitalWrite(LED, !digitalRead(LED)); }</code>", ar: "<code>if (millis() - last &gt;= 500) { last += 500; digitalWrite(LED, !digitalRead(LED)); }</code>", id: "<code>if (millis() - last &gt;= 500) { last += 500; digitalWrite(LED, !digitalRead(LED)); }</code>" },
      { en: "<code>if (wasPressed()) { Serial.println(\"PRESS\"); }</code>", ar: "<code>if (wasPressed()) { Serial.println(\"PRESS\"); }</code>", id: "<code>if (wasPressed()) { Serial.println(\"PRESS\"); }</code>" }
    ],
    checks: [
      { label: { en: "Prints ready, PRESS, PRESS", ar: "يطبع ready و PRESS و PRESS", id: "Mencetak ready, PRESS, PRESS" }, test: function (r) { return lt(r, ["ready", "PRESS", "PRESS"]) || got(r); } },
      { label: { en: "The LED changes at 0.5 s, 1 s, 1.5 s, 2 s", ar: "الـ LED يتغير عند 0.5 ث و 1 ث و 1.5 ث و 2 ث", id: "LED berubah di 0,5 dtk, 1 dtk, 1,5 dtk, 2 dtk" }, test: function (r) { var t = times(r, 13); return near(t, [500, 1000, 1500, 2000], 15) || { en: "LED changes at (ms): " + t.slice(0, 5).join(", "), ar: "الـ LED تغيّر عند (ms): " + t.slice(0, 5).join(", "), id: "LED berubah di (ms): " + t.slice(0, 5).join(", ") }; } },
      noLong
    ]
  });

  TaskKit.mount(document.getElementById("t2"), {
    id: "embedded-4-two-rhythms",
    title: { en: "Two LEDs, two rhythms", ar: "مصباحان، إيقاعان", id: "Dua LED, dua irama" },
    html: {
      en: "<p>The red LED (pin 10) changes every 300 ms. The green LED (pin 11) changes every 700 ms. Print <code>red</code> or <code>green</code> at each change. Give each LED its own timestamp.</p>",
      ar: "<p>الـ LED الأحمر (الطرف 10) يتغير كل 300 ms. الـ LED الأخضر (الطرف 11) يتغير كل 700 ms. اطبع <code>red</code> أو <code>green</code> عند كل تغيير. أعطِ كل LED الـ timestamp الخاص به.</p>",
      id: "<p>LED merah (pin 10) berubah setiap 300 ms. LED hijau (pin 11) berubah setiap 700 ms. Cetak <code>red</code> atau <code>green</code> di setiap perubahan. Beri setiap LED timestamp sendiri.</p>"
    },
    parts: [{ type: "led", pin: 10, color: "#E2412E", label: { en: "red", ar: "أحمر", id: "merah" } }, { type: "led", pin: 11, color: "#2BB673", label: { en: "green", ar: "أخضر", id: "hijau" } }],
    example: "red\nred\ngreen\nred\nred\ngreen",
    exampleNote: { en: "red at 300, 600 ms; green at 700 ms; red at 900, 1200 ms; green at 1400 ms…", ar: "red عند 300 و 600 ms؛ green عند 700 ms؛ red عند 900 و 1200 ms؛ green عند 1400 ms…", id: "red di 300, 600 ms; green di 700 ms; red di 900, 1200 ms; green di 1400 ms…" },
    starter: "const int RED = 10;\nconst int GREEN = 11;\nunsigned long lastRed = 0, lastGreen = 0;\n\nvoid setup() {\n  Serial.begin(9600);\n  pinMode(RED, OUTPUT);\n  pinMode(GREEN, OUTPUT);\n}\n\nvoid loop() {\n  // red: every 300 ms change it and print red\n\n  // green: every 700 ms change it and print green\n\n}\n",
    run: { loops: 1, untilMs: 1500 },
    hints: [
      { en: "<code>if (millis() - lastRed &gt;= 300) { lastRed += 300; digitalWrite(RED, !digitalRead(RED)); Serial.println(\"red\"); }</code>", ar: "<code>if (millis() - lastRed &gt;= 300) { lastRed += 300; digitalWrite(RED, !digitalRead(RED)); Serial.println(\"red\"); }</code>", id: "<code>if (millis() - lastRed &gt;= 300) { lastRed += 300; digitalWrite(RED, !digitalRead(RED)); Serial.println(\"red\"); }</code>" },
      { en: "The green block is the same with <code>lastGreen</code> and 700.", ar: "كتلة الأخضر هي نفسها مع <code>lastGreen</code> و 700.", id: "Blok hijau sama, dengan <code>lastGreen</code> dan 700." }
    ],
    checks: [
      { label: { en: "Prints red, red, green, red, red, green", ar: "يطبع red و red و green و red و red و green", id: "Mencetak red, red, green, red, red, green" }, test: function (r) { return r.lines.slice(0, 6).join("|") === "red|red|green|red|red|green" || got(r); } },
      { label: { en: "Red changes at 300, 600, 900 ms; green at 700, 1400 ms", ar: "الأحمر يتغير عند 300 و 600 و 900 ms؛ والأخضر عند 700 و 1400 ms", id: "Merah berubah di 300, 600, 900 ms; hijau di 700, 1400 ms" }, test: function (r) { return near(times(r, 10), [300, 600, 900, 1200], 15) && near(times(r, 11), [700, 1400], 15) || { en: "red: " + times(r, 10).slice(0, 4).join(", ") + " / green: " + times(r, 11).slice(0, 2).join(", "), ar: "أحمر: " + times(r, 10).slice(0, 4).join(", ") + " / أخضر: " + times(r, 11).slice(0, 2).join(", "), id: "merah: " + times(r, 10).slice(0, 4).join(", ") + " / hijau: " + times(r, 11).slice(0, 2).join(", ") }; } },
      noLong
    ]
  });

  var PULSES = [100, 300, 500, 1300, 1600].map(function (t) { return { pin: 2, at: t, dur: 2 }; });
  TaskKit.mount(document.getElementById("t3"), {
    id: "embedded-4-pulse-counter",
    kind: "project",
    title: { en: "Count fast pulses with an interrupt", ar: "عُدّ النبضات السريعة بمقاطعة", id: "Hitung pulsa cepat dengan interrupt" },
    html: {
      en: "<p>A wind sensor gives a 2 ms pulse on pin 2 for every turn. Finish the ISR and <code>attachInterrupt</code>. <code>loop()</code> prints the pulses of each second. <code>updateDisplay()</code> is slow (300 ms) on purpose: only an interrupt can count during it.</p>",
      ar: "<p>حسّاس الرياح يعطي نبضة 2 ms على الطرف 2 مع كل دورة. أكمل الـ ISR و <code>attachInterrupt</code>. الـ <code>loop()</code> تطبع نبضات كل ثانية. <code>updateDisplay()</code> بطيئة (300 ms) عن قصد: فقط المقاطعة تستطيع العدّ أثناءها.</p>",
      id: "<p>Sensor angin memberi pulsa 2 ms di pin 2 untuk setiap putaran. Lengkapi ISR dan <code>attachInterrupt</code>. <code>loop()</code> mencetak pulsa setiap detik. <code>updateDisplay()</code> sengaja lambat (300 ms): hanya interrupt yang bisa menghitung selama itu.</p>"
    },
    parts: [{ type: "button", pin: 2, label: { en: "Pulse sensor", ar: "حسّاس النبضات", id: "Sensor pulsa" } }],
    example: "pulses: 3\npulses: 2\npulses: 0",
    exampleNote: { en: "The checker sends 3 pulses in the first second, 2 in the second, none in the third.", ar: "الفاحص يرسل 3 نبضات في الثانية الأولى، و 2 في الثانية، ولا شيء في الثالثة.", id: "Pemeriksa mengirim 3 pulsa di detik pertama, 2 di detik kedua, tidak ada di detik ketiga." },
    starter: "volatile unsigned int count = 0;    // changed in the ISR\nunsigned long last = 0;\n\nvoid onPulse() {\n  // add 1 to count (nothing else!)\n}\n\nvoid updateDisplay() {\n  delay(300);                        // pretend: a slow display takes 300 ms\n}\n\nvoid setup() {\n  Serial.begin(9600);\n  pinMode(2, INPUT_PULLUP);\n  // attachInterrupt: pin 2, onPulse, FALLING\n\n}\n\nvoid loop() {\n  if (millis() - last >= 1000) {\n    last += 1000;\n    noInterrupts();\n    unsigned int n = count;          // copy\n    count = 0;                       // and start again\n    interrupts();\n    Serial.print(\"pulses: \");\n    Serial.println(n);\n  }\n  updateDisplay();\n}\n",
    run: { loops: 1, untilMs: 3100, presses: PULSES },
    hints: [
      { en: "ISR: <code>count++;</code>", ar: "الـ ISR: <code>count++;</code>", id: "ISR: <code>count++;</code>" },
      { en: "<code>attachInterrupt(digitalPinToInterrupt(2), onPulse, FALLING);</code> (the name without <code>( )</code>)", ar: "<code>attachInterrupt(digitalPinToInterrupt(2), onPulse, FALLING);</code> (الاسم بدون <code>( )</code>)", id: "<code>attachInterrupt(digitalPinToInterrupt(2), onPulse, FALLING);</code> (namanya tanpa <code>( )</code>)" }
    ],
    checks: [
      { label: { en: "Prints pulses: 3, pulses: 2, pulses: 0", ar: "يطبع pulses: 3 و pulses: 2 و pulses: 0", id: "Mencetak pulses: 3, pulses: 2, pulses: 0" }, test: function (r) { return r.lines.slice(0, 3).join("|") === "pulses: 3|pulses: 2|pulses: 0" || got(r); } },
      { label: { en: "Uses <code>attachInterrupt</code> and the ISR really runs", ar: "يستخدم <code>attachInterrupt</code> والـ ISR تعمل فعلاً", id: "Memakai <code>attachInterrupt</code> dan ISR benar-benar jalan" }, test: function (r) { return (r.calls.attachInterrupt || 0) >= 1 && r.isrCount >= 5; } },
      { label: { en: "<code>count</code> is <code>volatile</code>", ar: "<code>count</code> من نوع <code>volatile</code>", id: "<code>count</code> memakai <code>volatile</code>" }, test: function (r) { return /volatile[^;]*\bcount\b/.test(r.nostr); } },
      { label: { en: "Counts other pulses too (the checker sends 4, then 1)", ar: "يعدّ نبضات أخرى أيضاً (الفاحص يرسل 4 ثم 1)", id: "Menghitung pulsa lain juga (pemeriksa mengirim 4, lalu 1)" },
        test: function (r) {
          var rr = r.rerun(function (c) { return c; }, { presses: [200, 400, 600, 800, 1500].map(function (t) { return { pin: 2, at: t, dur: 2 }; }) });
          if (rr.error) return rr.error.msg;
          return rr.lines.slice(0, 3).join("|") === "pulses: 4|pulses: 1|pulses: 0" || rr.lines.slice(0, 3).join(", ");
        } }
    ]
  });

  TaskKit.mount(document.getElementById("l1"), {
    id: "embedded-4-stopwatch",
    title: { en: "A stopwatch without delay", ar: "ساعة إيقاف بدون delay", id: "Stopwatch tanpa delay" },
    html: {
      en: "<p>Every 1000 ms: add 1 to <code>seconds</code>, print it with <code>s</code> after it, and change the L light (pin 13).</p>",
      ar: "<p>كل 1000 ms: أضف 1 إلى <code>seconds</code>، اطبعه ومعه <code>s</code>، وغيّر ضوء L (الطرف 13).</p>",
      id: "<p>Setiap 1000 ms: tambah 1 ke <code>seconds</code>, cetak dengan <code>s</code> di belakangnya, dan ubah lampu L (pin 13).</p>"
    },
    example: "1 s\n2 s\n3 s",
    starter: "unsigned long last = 0;\nint seconds = 0;\n\nvoid setup() {\n  Serial.begin(9600);\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  // every 1000 ms: seconds++, print, change pin 13\n\n}\n",
    run: { loops: 1, untilMs: 3500 },
    hints: [
      { en: "<code>if (millis() - last &gt;= 1000) { last += 1000; seconds++; ... }</code>", ar: "<code>if (millis() - last &gt;= 1000) { last += 1000; seconds++; ... }</code>", id: "<code>if (millis() - last &gt;= 1000) { last += 1000; seconds++; ... }</code>" },
      { en: "Print: <code>Serial.print(seconds); Serial.println(\" s\");</code>", ar: "الطباعة: <code>Serial.print(seconds); Serial.println(\" s\");</code>", id: "Cetak: <code>Serial.print(seconds); Serial.println(\" s\");</code>" }
    ],
    checks: [
      { label: { en: "Prints 1 s, 2 s, 3 s", ar: "يطبع 1 s و 2 s و 3 s", id: "Mencetak 1 s, 2 s, 3 s" }, test: function (r) { return lt(r, ["1 s", "2 s", "3 s"]) || got(r); } },
      { label: { en: "The L light changes at 1 s, 2 s, 3 s", ar: "ضوء L يتغير عند 1 ث و 2 ث و 3 ث", id: "Lampu L berubah di 1 dtk, 2 dtk, 3 dtk" }, test: function (r) { return near(times(r, 13), [1000, 2000, 3000], 15) || times(r, 13).join(", "); } },
      noLong
    ]
  });

  var BOUNCY = [200, 900, 1600].map(function (t) { return { pin: 2, at: t, dur: 300, bounce: true }; });
  TaskKit.mount(document.getElementById("l2"), {
    id: "embedded-4-debounce",
    title: { en: "Count bouncy presses correctly", ar: "عُدّ الضغطات المرتدة بشكل صحيح", id: "Hitung tekanan yang memantul dengan benar" },
    html: {
      en: "<p>Each press bounces for about 4 ms. Accept a new level only after 30 ms without change. Count and print each real press.</p>",
      ar: "<p>كل ضغطة ترتد لمدة 4 ms تقريباً. اقبل المستوى الجديد فقط بعد 30 ms بدون تغيير. عُدّ واطبع كل ضغطة حقيقية.</p>",
      id: "<p>Setiap tekanan memantul sekitar 4 ms. Terima level baru hanya setelah 30 ms tanpa perubahan. Hitung dan cetak setiap tekanan nyata.</p>"
    },
    parts: [{ type: "button", pin: 2, label: { en: "Bouncy button", ar: "زر يرتد", id: "Tombol memantul" } }],
    example: "count: 1\ncount: 2\ncount: 3",
    exampleNote: { en: "The checker presses 3 times. Without debounce you would see count: 1 to count: 9.", ar: "الفاحص يضغط 3 مرات. بدون إزالة الارتداد سترى count: 1 حتى count: 9.", id: "Pemeriksa menekan 3 kali. Tanpa debounce kamu akan melihat count: 1 sampai count: 9." },
    starter: "const int BUTTON = 2;\nint count = 0;\nint stable = HIGH;            // the accepted level\nint lastRead = HIGH;          // the last raw reading\nunsigned long changedAt = 0;  // when the raw reading changed\n\nvoid setup() {\n  Serial.begin(9600);\n  pinMode(BUTTON, INPUT_PULLUP);\n}\n\nvoid loop() {\n  int now = digitalRead(BUTTON);\n  if (now != lastRead) {      // still moving: start the 30 ms again\n    lastRead = now;\n    changedAt = millis();\n  }\n  // 30 ms quiet and different from stable?\n  //   stable = now; if it is LOW: count++ and print \"count: \" and count\n\n  delay(1);\n}\n",
    run: { loops: 1, untilMs: 2300, presses: BOUNCY },
    hints: [
      { en: "<code>if (millis() - changedAt &gt;= 30 &amp;&amp; now != stable) { ... }</code>", ar: "<code>if (millis() - changedAt &gt;= 30 &amp;&amp; now != stable) { ... }</code>", id: "<code>if (millis() - changedAt &gt;= 30 &amp;&amp; now != stable) { ... }</code>" },
      { en: "Inside: <code>stable = now; if (stable == LOW) { count++; Serial.print(\"count: \"); Serial.println(count); }</code>", ar: "بالداخل: <code>stable = now; if (stable == LOW) { count++; Serial.print(\"count: \"); Serial.println(count); }</code>", id: "Di dalamnya: <code>stable = now; if (stable == LOW) { count++; Serial.print(\"count: \"); Serial.println(count); }</code>" }
    ],
    checks: [
      { label: { en: "Prints count: 1, count: 2, count: 3", ar: "يطبع count: 1 و count: 2 و count: 3", id: "Mencetak count: 1, count: 2, count: 3" }, test: function (r) { return lt(r, ["count: 1", "count: 2", "count: 3"]) || got(r); } },
      { label: { en: "Uses <code>millis()</code> for the 30 ms", ar: "يستخدم <code>millis()</code> لمدة الـ 30 ms", id: "Memakai <code>millis()</code> untuk 30 ms" }, test: function (r) { return /millis\s*\(/.test(r.nostr); } },
      noLong
    ]
  });

  TaskKit.mount(document.getElementById("l3"), {
    id: "embedded-4-isr-lockout",
    title: { en: "An ISR that ignores bounce", ar: "ISR تتجاهل الارتداد", id: "ISR yang mengabaikan bounce" },
    html: {
      en: "<p>Listen to <code>CHANGE</code> (both edges). In the ISR: a press counts only when the pin is LOW <b>and</b> the last edge (any edge) was more than 50 ms ago. Always save the time of the edge.</p>",
      ar: "<p>استمع إلى <code>CHANGE</code> (الحافتين). في الـ ISR: الضغطة تُحسب فقط عندما يكون الطرف LOW <b>و</b> آخر حافة (أي حافة) كانت قبل أكثر من 50 ms. احفظ دائماً وقت الحافة.</p>",
      id: "<p>Dengarkan <code>CHANGE</code> (kedua edge). Di ISR: tekanan dihitung hanya kalau pin LOW <b>dan</b> edge terakhir (edge apa pun) lebih dari 50 ms yang lalu. Selalu simpan waktu edge-nya.</p>"
    },
    parts: [{ type: "button", pin: 2, label: { en: "Bouncy button", ar: "زر يرتد", id: "Tombol memantul" } }],
    example: "presses: 1\npresses: 2\npresses: 3",
    exampleNote: { en: "Each press of the checker gives about 10 edges.", ar: "كل ضغطة من الفاحص تعطي حوالي 10 حواف.", id: "Setiap tekanan pemeriksa memberi sekitar 10 edge." },
    starter: "volatile unsigned int presses = 0;\nvolatile unsigned long lastEdge = 0;\n\nvoid onEdge() {\n  unsigned long now = millis();\n  // count only if the pin is LOW and now - lastEdge > 50\n  // always: lastEdge = now;\n\n}\n\nvoid setup() {\n  Serial.begin(9600);\n  pinMode(2, INPUT_PULLUP);\n  // attachInterrupt with CHANGE\n\n}\n\nvoid loop() {\n  static unsigned int shown = 0;\n  noInterrupts();\n  unsigned int n = presses;\n  interrupts();\n  if (n != shown) {\n    shown = n;\n    Serial.print(\"presses: \");\n    Serial.println(n);\n  }\n}\n",
    run: { loops: 1, untilMs: 2300, presses: BOUNCY },
    hints: [
      { en: "<code>if (digitalRead(2) == LOW &amp;&amp; now - lastEdge &gt; 50) presses++;</code> then <code>lastEdge = now;</code>", ar: "<code>if (digitalRead(2) == LOW &amp;&amp; now - lastEdge &gt; 50) presses++;</code> ثم <code>lastEdge = now;</code>", id: "<code>if (digitalRead(2) == LOW &amp;&amp; now - lastEdge &gt; 50) presses++;</code> lalu <code>lastEdge = now;</code>" },
      { en: "<code>attachInterrupt(digitalPinToInterrupt(2), onEdge, CHANGE);</code>", ar: "<code>attachInterrupt(digitalPinToInterrupt(2), onEdge, CHANGE);</code>", id: "<code>attachInterrupt(digitalPinToInterrupt(2), onEdge, CHANGE);</code>" },
      { en: "Why CHANGE? When you let go, the contacts bounce too and make falling edges. With CHANGE every edge moves <code>lastEdge</code>, so those are ignored.", ar: "لماذا CHANGE؟ عندما تترك الزر ترتد التلامسات أيضاً وتصنع حواف هابطة. مع CHANGE كل حافة تحرّك <code>lastEdge</code>، فتُتجاهل تلك الحواف.", id: "Kenapa CHANGE? Saat dilepas, kontak juga memantul dan membuat edge turun. Dengan CHANGE setiap edge menggeser <code>lastEdge</code>, jadi edge itu diabaikan." }
    ],
    checks: [
      { label: { en: "Prints presses: 1, 2, 3 (no extra counts)", ar: "يطبع presses: 1 و 2 و 3 (بدون عدّ زائد)", id: "Mencetak presses: 1, 2, 3 (tanpa hitungan lebih)" }, test: function (r) { return lt(r, ["presses: 1", "presses: 2", "presses: 3"]) || got(r); } },
      { label: { en: "Counts in the ISR (attachInterrupt, the ISR runs for every edge)", ar: "يعدّ في الـ ISR (attachInterrupt، والـ ISR تعمل مع كل حافة)", id: "Menghitung di ISR (attachInterrupt, ISR jalan di setiap edge)" }, test: function (r) { return (r.calls.attachInterrupt || 0) >= 1 && r.isrCount >= 12; } },
      { label: { en: "<code>presses</code> is <code>volatile</code>", ar: "<code>presses</code> من نوع <code>volatile</code>", id: "<code>presses</code> memakai <code>volatile</code>" }, test: function (r) { return /volatile[^;]*\bpresses\b/.test(r.nostr); } }
    ]
  });
})();

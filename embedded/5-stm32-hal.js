/* Module 5 "The same patterns on STM32": phrase book, pin decoder and STM32 HAL code tasks. Texts in three languages (assets/i18n.js). */
(function () {
  "use strict";
  var T = window.I18N ? window.I18N.t : function (o) { return o.en; };

  /* ---------- lab 1: the phrase book ---------- */
  var PH = [
    { a: "pinMode(13, OUTPUT);", h: "// no code: in CubeMX click PA5 -> GPIO_Output\n// CubeMX writes it into MX_GPIO_Init()",
      n: { en: "On an STM32 you set the pin jobs in CubeMX, in a picture of the chip. The tool writes the code.", ar: "في STM32 تحدد عمل الأطراف في CubeMX، في صورة للشريحة. والأداة تكتب الكود.", id: "Di STM32 kamu mengatur tugas pin di CubeMX, di gambar chip. Alatnya yang menulis kode." } },
    { a: "digitalWrite(13, HIGH);", h: "HAL_GPIO_WritePin(GPIOA, GPIO_PIN_5, GPIO_PIN_SET);",
      n: { en: "Port, mask, level. HIGH is GPIO_PIN_SET, LOW is GPIO_PIN_RESET.", ar: "المنفذ، القناع، المستوى. HIGH هو GPIO_PIN_SET و LOW هو GPIO_PIN_RESET.", id: "Port, mask, level. HIGH adalah GPIO_PIN_SET, LOW adalah GPIO_PIN_RESET." } },
    { a: "digitalWrite(13, !digitalRead(13));", h: "HAL_GPIO_TogglePin(GPIOA, GPIO_PIN_5);",
      n: { en: "HAL has a ready function to flip a pin.", ar: "في HAL دالة جاهزة لقلب الطرف.", id: "HAL punya fungsi siap pakai untuk membalik pin." } },
    { a: "digitalRead(2) == LOW", h: "HAL_GPIO_ReadPin(GPIOC, GPIO_PIN_13) == GPIO_PIN_RESET",
      n: { en: "The blue button B1 of a Nucleo is PC13. Pressed = RESET (LOW).", ar: "الزر الأزرق B1 في Nucleo هو PC13. مضغوط = RESET (LOW).", id: "Tombol biru B1 di Nucleo adalah PC13. Ditekan = RESET (LOW)." } },
    { a: "delay(500);", h: "HAL_Delay(500);",
      n: { en: "Same idea, same problem: the chip waits and does nothing else.", ar: "نفس الفكرة ونفس المشكلة: الشريحة تنتظر ولا تفعل شيئاً آخر.", id: "Ide yang sama, masalah yang sama: chip menunggu dan tidak melakukan hal lain." } },
    { a: "if (millis() - last >= 500)", h: "if (HAL_GetTick() - last >= 500)",
      n: { en: "The kitchen clock pattern from Module 4, word for word. Use uint32_t for last.", ar: "نمط ساعة المطبخ من الوحدة 4، كلمة بكلمة. استخدم uint32_t للمتغير last.", id: "Pola jam dapur dari Modul 4, kata demi kata. Pakai uint32_t untuk last." } },
    { a: "Serial.println(count);", h: "printf(\"%d\\r\\n\", count);",
      n: { en: "%d is the place for a number. \\r\\n ends the line.", ar: "%d هو مكان الرقم. و \\r\\n تنهي السطر.", id: "%d adalah tempat untuk angka. \\r\\n mengakhiri baris." } },
    { a: "attachInterrupt(digitalPinToInterrupt(2), onPress, FALLING);", h: "// CubeMX: PC13 -> GPIO_EXTI13, falling edge, NVIC on\nvoid HAL_GPIO_EXTI_Callback(uint16_t GPIO_Pin) {\n  if (GPIO_Pin == GPIO_PIN_13) pressed = 1;\n}",
      n: { en: "One callback for all EXTI pins. GPIO_Pin tells you which pin rang the doorbell.", ar: "callback واحدة لكل أطراف EXTI. و GPIO_Pin يخبرك أي طرف قرع الجرس.", id: "Satu callback untuk semua pin EXTI. GPIO_Pin memberi tahu pin mana yang membunyikan bel." } },
    { a: "Wire.beginTransmission(0x68);\nWire.write(0x00);\nWire.endTransmission();\nWire.requestFrom(0x68, 3);", h: "HAL_I2C_Mem_Read(&hi2c1, 0x68 << 1, 0x00, I2C_MEMADD_SIZE_8BIT, buf, 3, 100);",
      n: { en: "Four Wire lines become one call: chip, drawer, drawer size, where to put the bytes, how many, timeout in ms.", ar: "أربعة أسطر Wire تصبح استدعاءً واحداً: الشريحة، الدرج، حجم رقم الدرج، أين توضع البايتات، كم بايتاً، ومهلة بالـ ms.", id: "Empat baris Wire menjadi satu panggilan: chip, laci, ukuran nomor laci, tempat byte-nya, berapa banyak, batas waktu dalam ms." } },
    { a: "void loop() { ... }", h: "while (1)\n{\n  /* USER CODE BEGIN 3 */\n  ...\n  /* USER CODE END 3 */\n}",
      n: { en: "main() never ends. Its endless while (1) is your loop().", ar: "الدالة main() لا تنتهي أبداً. و while (1) التي لا تنتهي هي الـ loop() الخاصة بك.", id: "main() tidak pernah selesai. while (1) yang tanpa akhir itulah loop() milikmu." } }
  ];
  var box = document.getElementById("phrases");
  if (box) {
    var xa = document.getElementById("xArd"), xh = document.getElementById("xHal"), xn = document.getElementById("xNote"), btns = [];
    var pick = function (i) {
      btns.forEach(function (b, k) { b.setAttribute("aria-pressed", k === i ? "true" : "false"); });
      xa.textContent = PH[i].a; xh.textContent = PH[i].h; xn.textContent = T(PH[i].n);
    };
    PH.forEach(function (p, i) {
      var b = document.createElement("button");
      b.type = "button"; b.textContent = p.a.split("\n")[0] + (p.a.indexOf("\n") > 0 ? " …" : "");
      b.addEventListener("click", function () { pick(i); });
      box.appendChild(b); btns.push(b);
    });
    pick(1);

    /* ---------- lab 2: pin name to code ---------- */
    var inp = document.getElementById("pinIn"), bits = document.getElementById("pinBits"), pc = document.getElementById("pinCode"), pn = document.getElementById("pinNote"), cells = [];
    for (var b = 15; b >= 0; b--) { var s = document.createElement("span"); s.innerHTML = "0<small>" + b + "</small>"; bits.appendChild(s); cells[b] = s; }
    var hex4 = function (v) { var h = v.toString(16).toUpperCase(); return "0x" + "0000".slice(h.length) + h; };
    var decode = function () {
      var m = /^\s*P([A-Ka-k])\s*([0-9]{1,2})\s*$/.exec(inp.value);
      var n = m ? +m[2] : -1;
      cells.forEach(function (c, k) { c.classList.toggle("on", k === n); c.firstChild.nodeValue = k === n ? "1" : "0"; });
      if (!m || n > 15) { pc.textContent = ""; pn.textContent = T({ en: "Write P, the port letter and a pin number 0 to 15, for example PB12.", ar: "اكتب P ثم حرف المنفذ ثم رقم الطرف من 0 إلى 15، مثلاً PB12.", id: "Tulis P, huruf port dan nomor pin 0 sampai 15, misalnya PB12." }); return; }
      var port = "GPIO" + m[1].toUpperCase();
      pc.textContent = "HAL_GPIO_WritePin(" + port + ", GPIO_PIN_" + n + ", GPIO_PIN_SET);   // GPIO_PIN_" + n + " = 1 << " + n + " = " + hex4(1 << n);
      pn.textContent = T({ en: "Port " + m[1].toUpperCase() + " is " + port + ". Pin " + n + " is the mask with only bit " + n + " on.", ar: "المنفذ " + m[1].toUpperCase() + " هو " + port + ". الطرف " + n + " هو القناع الذي فيه البت " + n + " فقط مُشغّل.", id: "Port " + m[1].toUpperCase() + " adalah " + port + ". Pin " + n + " adalah mask dengan hanya bit " + n + " menyala." });
    };
    inp.addEventListener("input", decode);
    decode();
  }

  /* ---------- tasks ---------- */
  if (!window.TaskKit || !window.ArduinoSim) return;
  var S = window.ArduinoSim, PA6 = S.halPin("PA6"), PC13 = S.halPin("PC13");
  function lt(r, want) { return r.lines.join("|") === want.join("|"); }
  function got(r) { var g = r.lines.join(", ") || "(nothing)"; return { en: "Got: " + g, ar: "وصل: " + g, id: "Hasilnya: " + g }; }
  function times(r, pin) { return r.pinEvents(pin).filter(function (e) { return e.t > 1; }).map(function (e) { return Math.round(e.t); }); }
  function near(list, want, tol) { if (list.length < want.length) return false; for (var i = 0; i < want.length; i++) if (Math.abs(list[i] - want[i]) > tol) return false; return true; }
  var NO_LONG = /\bHAL_Delay\s*\(\s*(1[1-9]|[2-9][0-9]|[0-9]{3,})\b|\bdelay\s*\(/;
  var noLong = { label: { en: "No <code>HAL_Delay()</code> longer than 10 ms", ar: "لا <code>HAL_Delay()</code> أطول من 10 ms", id: "Tidak ada <code>HAL_Delay()</code> lebih dari 10 ms" }, test: function (r) { return !NO_LONG.test(r.nostr) || { en: "Use HAL_GetTick() for the waiting.", ar: "استخدم HAL_GetTick() للانتظار.", id: "Pakai HAL_GetTick() untuk menunggu." }; } };
  function mainC(pv, init, body) {
    return "#include \"main.h\"\n\n/* USER CODE BEGIN PV */\n" + pv + "/* USER CODE END PV */\n\nint main(void)\n{\n  HAL_Init();\n  SystemClock_Config();\n  MX_GPIO_Init();\n  MX_USART2_UART_Init();\n\n  /* USER CODE BEGIN 2 */\n" + init + "  /* USER CODE END 2 */\n\n  while (1)\n  {\n    /* USER CODE BEGIN 3 */\n" + body + "    /* USER CODE END 3 */\n  }\n}\n";
  }
  var LD2 = { type: "led", pin: 13, pinName: "PA5", color: "#2BB673", label: "LD2" };
  var B1 = { type: "button", pin: PC13, pinName: "PC13", label: { en: "B1 (blue button)", ar: "B1 (الزر الأزرق)", id: "B1 (tombol biru)" } };
  var TERM = { en: "UART terminal (printf)", ar: "طرفية UART (printf)", id: "Terminal UART (printf)" };
  var WASP = "uint8_t wasPressed(void)        // 1 once for every press of B1 (ready)\n{\n  static GPIO_PinState last = GPIO_PIN_SET;\n  GPIO_PinState now = HAL_GPIO_ReadPin(GPIOC, GPIO_PIN_13);\n  uint8_t pressed = (last == GPIO_PIN_SET && now == GPIO_PIN_RESET);\n  last = now;\n  return pressed;\n}\n";
  var common = { monitor: TERM, ledName: "LD2" };
  function def(o) { for (var k in common) if (o[k] === undefined) o[k] = common[k]; return o; }

  TaskKit.mount(document.getElementById("t1"), def({
    id: "embedded-5-blink-hal",
    title: { en: "Your first STM32 blink", ar: "أول وميض لك على STM32", id: "Kedip pertama di STM32" },
    html: {
      en: "<p>Translate the first Arduino sketch. LD2 (PA5) on for 500 ms, off for 500 ms. Print <code>on</code> and <code>off</code> with <code>printf</code>.</p>",
      ar: "<p>ترجم أول برنامج Arduino. LD2 (PA5) مضاء لمدة 500 ms، ومطفأ لمدة 500 ms. اطبع <code>on</code> و <code>off</code> باستخدام <code>printf</code>.</p>",
      id: "<p>Terjemahkan sketch Arduino pertama. LD2 (PA5) nyala 500 ms, mati 500 ms. Cetak <code>on</code> dan <code>off</code> dengan <code>printf</code>.</p>"
    },
    parts: [LD2],
    example: "on\noff\non\noff",
    starter: mainC("", "", "    // LD2 on, print on, wait 500 ms\n    // LD2 off, print off, wait 500 ms\n\n"),
    run: { loops: 2 },
    hints: [
      { en: "<code>HAL_GPIO_WritePin(GPIOA, GPIO_PIN_5, GPIO_PIN_SET);</code>", ar: "<code>HAL_GPIO_WritePin(GPIOA, GPIO_PIN_5, GPIO_PIN_SET);</code>", id: "<code>HAL_GPIO_WritePin(GPIOA, GPIO_PIN_5, GPIO_PIN_SET);</code>" },
      { en: "<code>printf(\"on\\r\\n\");</code> then <code>HAL_Delay(500);</code>", ar: "<code>printf(\"on\\r\\n\");</code> ثم <code>HAL_Delay(500);</code>", id: "<code>printf(\"on\\r\\n\");</code> lalu <code>HAL_Delay(500);</code>" }
    ],
    checks: [
      { label: { en: "Prints on, off, on, off", ar: "يطبع on و off و on و off", id: "Mencetak on, off, on, off" }, test: function (r) { return r.lines.slice(0, 4).join("|") === "on|off|on|off" || got(r); } },
      { label: { en: "LD2 changes every 500 ms", ar: "LD2 يتغير كل 500 ms", id: "LD2 berubah setiap 500 ms" }, test: function (r) { return r.levelAt(13, 200) === 255 && near(times(r, 13), [500, 1000, 1500], 10) || { en: "LD2 changes at (ms): " + times(r, 13).join(", "), ar: "LD2 تغيّر عند (ms): " + times(r, 13).join(", "), id: "LD2 berubah di (ms): " + times(r, 13).join(", ") }; } },
      { label: { en: "Uses <code>HAL_GPIO_WritePin</code> and <code>HAL_Delay</code>", ar: "يستخدم <code>HAL_GPIO_WritePin</code> و <code>HAL_Delay</code>", id: "Memakai <code>HAL_GPIO_WritePin</code> dan <code>HAL_Delay</code>" }, test: function (r) { return (r.calls.HAL_GPIO_WritePin || 0) >= 2 && (r.calls.HAL_Delay || 0) >= 1; } }
    ]
  }));

  TaskKit.mount(document.getElementById("t2"), def({
    id: "embedded-5-lamp-modes-hal",
    title: { en: "The 3-mode lamp on STM32", ar: "مصباح الأوضاع الثلاثة على STM32", id: "Lampu 3 mode di STM32" },
    html: {
      en: "<p>Module 3 again, in HAL words. B1 moves OFF → ON → BLINK → OFF. Print the new state at each change. In BLINK: <code>HAL_GPIO_WritePin(GPIOA, GPIO_PIN_5, (HAL_GetTick() / 250) % 2);</code></p>",
      ar: "<p>الوحدة 3 مرة أخرى، بكلمات HAL. الزر B1 ينقل OFF ← ON ← BLINK ← OFF. اطبع الحالة الجديدة عند كل تغيير. في BLINK: <code>HAL_GPIO_WritePin(GPIOA, GPIO_PIN_5, (HAL_GetTick() / 250) % 2);</code></p>",
      id: "<p>Modul 3 lagi, dengan kata-kata HAL. B1 memindahkan OFF → ON → BLINK → OFF. Cetak state baru di setiap perubahan. Di BLINK: <code>HAL_GPIO_WritePin(GPIOA, GPIO_PIN_5, (HAL_GetTick() / 250) % 2);</code></p>"
    },
    parts: [B1, LD2],
    example: "OFF\nON\nBLINK\nOFF",
    exampleNote: { en: "The checker presses B1 three times.", ar: "الفاحص يضغط B1 ثلاث مرات.", id: "Pemeriksa menekan B1 tiga kali." },
    starter: "#include \"main.h\"\n\n/* USER CODE BEGIN PV */\ntypedef enum { OFF, ON, BLINK } Mode;\nMode mode = OFF;\n\n" + WASP + "/* USER CODE END PV */\n\nint main(void)\n{\n  HAL_Init();\n  SystemClock_Config();\n  MX_GPIO_Init();\n  MX_USART2_UART_Init();\n\n  /* USER CODE BEGIN 2 */\n  printf(\"OFF\\r\\n\");\n  /* USER CODE END 2 */\n\n  while (1)\n  {\n    /* USER CODE BEGIN 3 */\n    uint8_t pressed = wasPressed();\n    switch (mode) {\n      case OFF:\n        HAL_GPIO_WritePin(GPIOA, GPIO_PIN_5, GPIO_PIN_RESET);\n        if (pressed) { mode = ON; printf(\"ON\\r\\n\"); }\n        break;\n      // add case ON: and case BLINK:\n\n    }\n    HAL_Delay(10);\n    /* USER CODE END 3 */\n  }\n}\n",
    run: { loops: 1, untilMs: 3200, presses: [{ pin: PC13, at: 200, dur: 300 }, { pin: PC13, at: 1000, dur: 300 }, { pin: PC13, at: 2500, dur: 300 }] },
    hints: [
      { en: "<code>case ON: HAL_GPIO_WritePin(GPIOA, GPIO_PIN_5, GPIO_PIN_SET); if (pressed) { mode = BLINK; printf(\"BLINK\\r\\n\"); } break;</code>", ar: "<code>case ON: HAL_GPIO_WritePin(GPIOA, GPIO_PIN_5, GPIO_PIN_SET); if (pressed) { mode = BLINK; printf(\"BLINK\\r\\n\"); } break;</code>", id: "<code>case ON: HAL_GPIO_WritePin(GPIOA, GPIO_PIN_5, GPIO_PIN_SET); if (pressed) { mode = BLINK; printf(\"BLINK\\r\\n\"); } break;</code>" },
      { en: "BLINK goes back to OFF and prints OFF.", ar: "BLINK تعود إلى OFF وتطبع OFF.", id: "BLINK kembali ke OFF dan mencetak OFF." }
    ],
    checks: [
      { label: { en: "Prints OFF, ON, BLINK, OFF", ar: "يطبع OFF و ON و BLINK و OFF", id: "Mencetak OFF, ON, BLINK, OFF" }, test: function (r) { return lt(r, ["OFF", "ON", "BLINK", "OFF"]) || got(r); } },
      { label: { en: "LD2: on in ON, blinking in BLINK, off in OFF", ar: "LD2: مضاء في ON، يومض في BLINK، مطفأ في OFF", id: "LD2: nyala di ON, berkedip di BLINK, mati di OFF" },
        test: function (r) {
          var ch = r.pinEvents(13).filter(function (e) { return e.t > 1100 && e.t < 2450; }).length;
          return r.levelAt(13, 700) === 255 && ch >= 4 && r.levelAt(13, 3100) === 0 || { en: "Check the LD2 line of each case.", ar: "افحص سطر LD2 في كل case.", id: "Cek baris LD2 di setiap case." };
        } },
      { label: { en: "Uses <code>case ON:</code> and <code>case BLINK:</code>", ar: "يستخدم <code>case ON:</code> و <code>case BLINK:</code>", id: "Memakai <code>case ON:</code> dan <code>case BLINK:</code>" }, test: function (r) { return /case\s+ON\s*:/.test(r.nostr) && /case\s+BLINK\s*:/.test(r.nostr); } }
    ]
  }));

  TaskKit.mount(document.getElementById("t3"), def({
    id: "embedded-5-exti-blink",
    kind: "project",
    title: { en: "Blink with HAL_GetTick, count with EXTI", ar: "اومض بـ HAL_GetTick، وعُدّ بـ EXTI", id: "Berkedip dengan HAL_GetTick, hitung dengan EXTI" },
    html: {
      en: "<p>Module 4 in HAL words. LD2 changes every 500 ms (no waiting). The callback of B1 only sets a flag. The main loop sees the flag, adds 1 and prints <code>press 1</code>, <code>press 2</code>…</p>",
      ar: "<p>الوحدة 4 بكلمات HAL. LD2 يتغير كل 500 ms (بدون انتظار). الـ callback الخاصة بـ B1 ترفع علامة فقط. الحلقة الرئيسية ترى العلامة، تضيف 1 وتطبع <code>press 1</code> و <code>press 2</code>…</p>",
      id: "<p>Modul 4 dengan kata-kata HAL. LD2 berubah setiap 500 ms (tanpa menunggu). Callback B1 hanya memasang flag. Loop utama melihat flag, menambah 1 dan mencetak <code>press 1</code>, <code>press 2</code>…</p>"
    },
    parts: [B1, LD2],
    example: "ready\npress 1\npress 2",
    exampleNote: { en: "The checker presses B1 at 0.73 s and at 1.62 s (0.1 s each).", ar: "الفاحص يضغط B1 عند 0.73 ث وعند 1.62 ث (0.1 ث لكل ضغطة).", id: "Pemeriksa menekan B1 di 0,73 detik dan 1,62 detik (masing-masing 0,1 detik)." },
    starter: "#include \"main.h\"\n\n/* USER CODE BEGIN PV */\nvolatile uint8_t pressed = 0;   // set in the callback\nuint32_t last = 0;\nint count = 0;\n/* USER CODE END PV */\n\n/* USER CODE BEGIN 4 */\nvoid HAL_GPIO_EXTI_Callback(uint16_t GPIO_Pin)\n{\n  // B1 is GPIO_PIN_13: set the flag\n\n}\n/* USER CODE END 4 */\n\nint main(void)\n{\n  HAL_Init();\n  SystemClock_Config();\n  MX_GPIO_Init();\n  MX_USART2_UART_Init();\n\n  /* USER CODE BEGIN 2 */\n  printf(\"ready\\r\\n\");\n  /* USER CODE END 2 */\n\n  while (1)\n  {\n    /* USER CODE BEGIN 3 */\n    // 1. every 500 ms: toggle LD2 (HAL_GetTick)\n\n    // 2. flag set? clear it, count++, printf(\"press %d\\r\\n\", count);\n\n    /* USER CODE END 3 */\n  }\n}\n",
    run: { loops: 1, untilMs: 2200, presses: [{ pin: PC13, at: 730, dur: 100 }, { pin: PC13, at: 1620, dur: 100 }] },
    hints: [
      { en: "Callback: <code>if (GPIO_Pin == GPIO_PIN_13) pressed = 1;</code>", ar: "الـ callback: <code>if (GPIO_Pin == GPIO_PIN_13) pressed = 1;</code>", id: "Callback: <code>if (GPIO_Pin == GPIO_PIN_13) pressed = 1;</code>" },
      { en: "<code>if (HAL_GetTick() - last &gt;= 500) { last += 500; HAL_GPIO_TogglePin(GPIOA, GPIO_PIN_5); }</code>", ar: "<code>if (HAL_GetTick() - last &gt;= 500) { last += 500; HAL_GPIO_TogglePin(GPIOA, GPIO_PIN_5); }</code>", id: "<code>if (HAL_GetTick() - last &gt;= 500) { last += 500; HAL_GPIO_TogglePin(GPIOA, GPIO_PIN_5); }</code>" },
      { en: "<code>if (pressed) { pressed = 0; count++; printf(\"press %d\\r\\n\", count); }</code>", ar: "<code>if (pressed) { pressed = 0; count++; printf(\"press %d\\r\\n\", count); }</code>", id: "<code>if (pressed) { pressed = 0; count++; printf(\"press %d\\r\\n\", count); }</code>" }
    ],
    checks: [
      { label: { en: "Prints ready, press 1, press 2", ar: "يطبع ready و press 1 و press 2", id: "Mencetak ready, press 1, press 2" }, test: function (r) { return lt(r, ["ready", "press 1", "press 2"]) || got(r); } },
      { label: { en: "LD2 changes at 0.5 s, 1 s, 1.5 s, 2 s", ar: "LD2 يتغير عند 0.5 ث و 1 ث و 1.5 ث و 2 ث", id: "LD2 berubah di 0,5 dtk, 1 dtk, 1,5 dtk, 2 dtk" }, test: function (r) { return near(times(r, 13), [500, 1000, 1500, 2000], 15) || times(r, 13).join(", "); } },
      { label: { en: "The callback runs and only sets a flag (no printf, no HAL_Delay in it)", ar: "الـ callback تعمل وترفع علامة فقط (بدون printf و HAL_Delay داخلها)", id: "Callback jalan dan hanya memasang flag (tanpa printf, tanpa HAL_Delay di dalamnya)" },
        test: function (r) {
          var m = /HAL_GPIO_EXTI_Callback\s*\([^)]*\)\s*\{([\s\S]*?)\n\}/.exec(r.nostr);
          if (!m || r.isrCount < 2) return { en: "Write HAL_GPIO_EXTI_Callback.", ar: "اكتب HAL_GPIO_EXTI_Callback.", id: "Tulis HAL_GPIO_EXTI_Callback." };
          return !/printf|HAL_Delay/.test(m[1]) || { en: "Move printf to the main loop.", ar: "انقل printf إلى الحلقة الرئيسية.", id: "Pindahkan printf ke loop utama." };
        } },
      noLong
    ]
  }));

  TaskKit.mount(document.getElementById("l1"), def({
    id: "embedded-5-two-pins",
    title: { en: "Two LEDs with one call", ar: "مصباحان باستدعاء واحد", id: "Dua LED dengan satu panggilan" },
    html: {
      en: "<p>LD2 is PA5. A second LED is on PA6. Switch both on with <b>one</b> <code>HAL_GPIO_WritePin</code> (mask <code>GPIO_PIN_5 | GPIO_PIN_6</code>), print <code>both on</code>, wait 1 s, then both off and <code>both off</code>, wait 1 s.</p>",
      ar: "<p>LD2 هو PA5. وهناك LED ثانٍ على PA6. شغّل الاثنين باستدعاء <b>واحد</b> لـ <code>HAL_GPIO_WritePin</code> (القناع <code>GPIO_PIN_5 | GPIO_PIN_6</code>)، اطبع <code>both on</code>، انتظر 1 ث، ثم أطفئ الاثنين واطبع <code>both off</code>، وانتظر 1 ث.</p>",
      id: "<p>LD2 adalah PA5. LED kedua ada di PA6. Nyalakan keduanya dengan <b>satu</b> <code>HAL_GPIO_WritePin</code> (mask <code>GPIO_PIN_5 | GPIO_PIN_6</code>), cetak <code>both on</code>, tunggu 1 detik, lalu matikan keduanya dan cetak <code>both off</code>, tunggu 1 detik.</p>"
    },
    parts: [LD2, { type: "led", pin: PA6, pinName: "PA6", color: "#E2412E", label: "LED" }],
    example: "both on\nboth off\nboth on\nboth off",
    starter: mainC("", "", "    // both on (one call), print, wait 1 s\n    // both off (one call), print, wait 1 s\n\n"),
    run: { loops: 2 },
    hints: [
      { en: "<code>HAL_GPIO_WritePin(GPIOA, GPIO_PIN_5 | GPIO_PIN_6, GPIO_PIN_SET);</code>", ar: "<code>HAL_GPIO_WritePin(GPIOA, GPIO_PIN_5 | GPIO_PIN_6, GPIO_PIN_SET);</code>", id: "<code>HAL_GPIO_WritePin(GPIOA, GPIO_PIN_5 | GPIO_PIN_6, GPIO_PIN_SET);</code>" },
      { en: "Then <code>printf(\"both on\\r\\n\"); HAL_Delay(1000);</code>", ar: "ثم <code>printf(\"both on\\r\\n\"); HAL_Delay(1000);</code>", id: "Lalu <code>printf(\"both on\\r\\n\"); HAL_Delay(1000);</code>" }
    ],
    checks: [
      { label: { en: "Prints both on, both off, both on, both off", ar: "يطبع both on و both off و both on و both off", id: "Mencetak both on, both off, both on, both off" }, test: function (r) { return r.lines.slice(0, 4).join("|") === "both on|both off|both on|both off" || got(r); } },
      { label: { en: "PA5 and PA6 change together every 1 s", ar: "PA5 و PA6 يتغيران معاً كل 1 ث", id: "PA5 dan PA6 berubah bersamaan setiap 1 detik" }, test: function (r) { return r.levelAt(13, 500) === 255 && r.levelAt(PA6, 500) === 255 && r.levelAt(13, 1500) === 0 && r.levelAt(PA6, 1500) === 0; } },
      { label: { en: "One mask with <code>|</code> (not two calls)", ar: "قناع واحد مع <code>|</code> (وليس استدعاءين)", id: "Satu mask dengan <code>|</code> (bukan dua panggilan)" }, test: function (r) { return /GPIO_PIN_5\s*\|\s*GPIO_PIN_6|GPIO_PIN_6\s*\|\s*GPIO_PIN_5/.test(r.nostr); } }
    ]
  }));

  TaskKit.mount(document.getElementById("l2"), def({
    id: "embedded-5-stair-light-hal",
    title: { en: "The stair light with B1", ar: "ضوء الدرج مع B1", id: "Lampu tangga dengan B1" },
    html: {
      en: "<p>Module 3, task 3, in HAL words. B1 switches LD2 on for 3 s. A press while ON starts the 3 s again (print <code>RESTART</code>). Use <code>HAL_GetTick()</code>, no long <code>HAL_Delay()</code>.</p>",
      ar: "<p>الوحدة 3، المهمة 3، بكلمات HAL. الزر B1 يشغّل LD2 لمدة 3 ث. الضغطة أثناء ON تبدأ الثواني الثلاث من جديد (اطبع <code>RESTART</code>). استخدم <code>HAL_GetTick()</code> بدون <code>HAL_Delay()</code> طويل.</p>",
      id: "<p>Modul 3, tugas 3, dengan kata-kata HAL. B1 menyalakan LD2 selama 3 detik. Tekanan saat ON memulai 3 detik dari awal (cetak <code>RESTART</code>). Pakai <code>HAL_GetTick()</code>, tanpa <code>HAL_Delay()</code> panjang.</p>"
    },
    parts: [B1, LD2],
    example: "OFF\nON\nRESTART\nOFF",
    exampleNote: { en: "The checker presses at 0.5 s and at 2.5 s.", ar: "الفاحص يضغط عند 0.5 ث وعند 2.5 ث.", id: "Pemeriksa menekan di 0,5 detik dan 2,5 detik." },
    starter: "#include \"main.h\"\n\n/* USER CODE BEGIN PV */\ntypedef enum { OFF, ON } Light;\nLight light = OFF;\nuint32_t start = 0;\n\n" + WASP + "/* USER CODE END PV */\n\nint main(void)\n{\n  HAL_Init();\n  SystemClock_Config();\n  MX_GPIO_Init();\n  MX_USART2_UART_Init();\n\n  /* USER CODE BEGIN 2 */\n  printf(\"OFF\\r\\n\");\n  /* USER CODE END 2 */\n\n  while (1)\n  {\n    /* USER CODE BEGIN 3 */\n    uint8_t pressed = wasPressed();\n    // case OFF and case ON, like Module 3\n\n    HAL_Delay(10);\n    /* USER CODE END 3 */\n  }\n}\n",
    run: { loops: 1, untilMs: 7000, presses: [{ pin: PC13, at: 500, dur: 200 }, { pin: PC13, at: 2500, dur: 200 }] },
    hints: [
      { en: "<code>case OFF: HAL_GPIO_WritePin(GPIOA, GPIO_PIN_5, GPIO_PIN_RESET); if (pressed) { light = ON; start = HAL_GetTick(); printf(\"ON\\r\\n\"); } break;</code>", ar: "<code>case OFF: HAL_GPIO_WritePin(GPIOA, GPIO_PIN_5, GPIO_PIN_RESET); if (pressed) { light = ON; start = HAL_GetTick(); printf(\"ON\\r\\n\"); } break;</code>", id: "<code>case OFF: HAL_GPIO_WritePin(GPIOA, GPIO_PIN_5, GPIO_PIN_RESET); if (pressed) { light = ON; start = HAL_GetTick(); printf(\"ON\\r\\n\"); } break;</code>" },
      { en: "In ON: <code>if (HAL_GetTick() - start &gt;= 3000) { light = OFF; printf(\"OFF\\r\\n\"); }</code>", ar: "في ON: <code>if (HAL_GetTick() - start &gt;= 3000) { light = OFF; printf(\"OFF\\r\\n\"); }</code>", id: "Di ON: <code>if (HAL_GetTick() - start &gt;= 3000) { light = OFF; printf(\"OFF\\r\\n\"); }</code>" }
    ],
    checks: [
      { label: { en: "Prints OFF, ON, RESTART, OFF", ar: "يطبع OFF و ON و RESTART و OFF", id: "Mencetak OFF, ON, RESTART, OFF" }, test: function (r) { return lt(r, ["OFF", "ON", "RESTART", "OFF"]) || got(r); } },
      { label: { en: "LD2 stays on until 5.5 s, then goes off", ar: "LD2 يبقى مضاءً حتى 5.5 ث ثم ينطفئ", id: "LD2 tetap menyala sampai 5,5 detik, lalu mati" }, test: function (r) { return r.levelAt(13, 600) === 255 && r.levelAt(13, 5300) === 255 && r.levelAt(13, 5800) === 0; } },
      noLong
    ]
  }));

  var RTC = [{ type: "ds3231", addr: 0x68, time: "2026-12-14 09:41:50" }];
  TaskKit.mount(document.getElementById("l3"), def({
    id: "embedded-5-rtc-hal",
    title: { en: "Read the DS3231 with HAL", ar: "اقرأ DS3231 بـ HAL", id: "Baca DS3231 dengan HAL" },
    html: {
      en: "<p>Module 2 in HAL words. Every 1000 ms read drawers 0x00, 0x01, 0x02 with one <code>HAL_I2C_Mem_Read</code>, change BCD to normal numbers and print <code>hh:mm:ss</code> with <code>printf(\"%02d:%02d:%02d\\r\\n\", …)</code>.</p>",
      ar: "<p>الوحدة 2 بكلمات HAL. كل 1000 ms اقرأ الأدراج 0x00 و 0x01 و 0x02 باستدعاء واحد لـ <code>HAL_I2C_Mem_Read</code>، حوّل الـ BCD إلى أرقام عادية واطبع <code>hh:mm:ss</code> باستخدام <code>printf(\"%02d:%02d:%02d\\r\\n\", …)</code>.</p>",
      id: "<p>Modul 2 dengan kata-kata HAL. Setiap 1000 ms baca laci 0x00, 0x01, 0x02 dengan satu <code>HAL_I2C_Mem_Read</code>, ubah BCD menjadi angka biasa dan cetak <code>hh:mm:ss</code> dengan <code>printf(\"%02d:%02d:%02d\\r\\n\", …)</code>.</p>"
    },
    i2c: RTC,
    example: "09:41:50\n09:41:51\n09:41:52",
    exampleNote: { en: "The virtual clock starts at 09:41:50.", ar: "الساعة الافتراضية تبدأ عند 09:41:50.", id: "Jam virtual mulai dari 09:41:50." },
    starter: "#include \"main.h\"\n\n/* USER CODE BEGIN PV */\nuint8_t buf[3];\nuint32_t last = 0;\n\nuint8_t bcdToDec(uint8_t b)\n{\n  return (b >> 4) * 10 + (b & 0x0F);\n}\n/* USER CODE END PV */\n\nint main(void)\n{\n  HAL_Init();\n  SystemClock_Config();\n  MX_GPIO_Init();\n  MX_USART2_UART_Init();\n  MX_I2C1_Init();\n\n  /* USER CODE BEGIN 2 */\n  /* USER CODE END 2 */\n\n  while (1)\n  {\n    /* USER CODE BEGIN 3 */\n    if (HAL_GetTick() - last >= 1000) {\n      last += 1000;\n      // 1. read 3 bytes from drawer 0x00 of the clock (0x68)\n      // 2. print hh:mm:ss (buf[2] = hours, buf[1] = minutes, buf[0] = seconds)\n\n    }\n    /* USER CODE END 3 */\n  }\n}\n",
    run: { loops: 1, untilMs: 2500 },
    hints: [
      { en: "<code>HAL_I2C_Mem_Read(&amp;hi2c1, 0x68 &lt;&lt; 1, 0x00, I2C_MEMADD_SIZE_8BIT, buf, 3, 100);</code>", ar: "<code>HAL_I2C_Mem_Read(&amp;hi2c1, 0x68 &lt;&lt; 1, 0x00, I2C_MEMADD_SIZE_8BIT, buf, 3, 100);</code>", id: "<code>HAL_I2C_Mem_Read(&amp;hi2c1, 0x68 &lt;&lt; 1, 0x00, I2C_MEMADD_SIZE_8BIT, buf, 3, 100);</code>" },
      { en: "<code>printf(\"%02d:%02d:%02d\\r\\n\", bcdToDec(buf[2]), bcdToDec(buf[1]), bcdToDec(buf[0]));</code>", ar: "<code>printf(\"%02d:%02d:%02d\\r\\n\", bcdToDec(buf[2]), bcdToDec(buf[1]), bcdToDec(buf[0]));</code>", id: "<code>printf(\"%02d:%02d:%02d\\r\\n\", bcdToDec(buf[2]), bcdToDec(buf[1]), bcdToDec(buf[0]));</code>" }
    ],
    checks: [
      { label: { en: "Prints 09:41:51, 09:41:52 (one line per second)", ar: "يطبع 09:41:51 و 09:41:52 (سطر لكل ثانية)", id: "Mencetak 09:41:51, 09:41:52 (satu baris per detik)" }, test: function (r) { return r.lines.slice(0, 2).join("|") === "09:41:51|09:41:52" || got(r); } },
      { label: { en: "Uses <code>HAL_I2C_Mem_Read</code> with the 8-bit address", ar: "يستخدم <code>HAL_I2C_Mem_Read</code> مع العنوان ذي 8 بتات", id: "Memakai <code>HAL_I2C_Mem_Read</code> dengan alamat 8-bit" }, test: function (r) { return (r.calls.HAL_I2C_Mem_Read || 0) >= 1 && r.i2cLog.some(function (e) { return e.addr === 0x68 && e.ack; }) || { en: "No answer from 0x68. Use 0x68 << 1.", ar: "لا رد من 0x68. استخدم 0x68 << 1.", id: "Tidak ada jawaban dari 0x68. Pakai 0x68 << 1." }; } },
      { label: { en: "Works over midnight (the checker sets 23:59:58)", ar: "يعمل عند منتصف الليل (الفاحص يضبط 23:59:58)", id: "Berlaku saat tengah malam (pemeriksa memasang 23:59:58)" },
        test: function (r) {
          var rr = r.rerun(function (c) { return c; }, { i2c: [{ type: "ds3231", addr: 0x68, time: "2026-12-31 23:59:58" }] });
          if (rr.error) return rr.error.msg;
          return rr.lines.slice(0, 2).join("|") === "23:59:59|00:00:00" || rr.lines.slice(0, 2).join(", ");
        } }
    ]
  }));
})();

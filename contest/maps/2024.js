/* Contest prep data for one competition year: marking scheme, schedule and task map.
   To add a new year: copy this file to maps/YYYY.js, change the key and the numbers, and add one
   <script> line in 2-task-map.html and 3-mock-test.html. Nothing else changes.
   Points come from the official WSC2024 marking scheme (Skill 16 Electronics, Lyon).
   Hours: B1 and B2 are from the task text; the others are a suggestion (assumption) until the trainer
   checks the Competition Information. */
(function () {
  "use strict";
  window.ContestMaps = window.ContestMaps || {};

  /* competency groups K1-K12 (shared by every year; see the trainer guide) */
  window.ContestComps = window.ContestComps || {
    K1: { en: "Work organisation, safety, reading the task", ar: "تنظيم العمل والسلامة وقراءة المهمة", id: "Organisasi kerja, keselamatan, membaca soal" },
    K2: { en: "Basic laws and passive parts", ar: "القوانين الأساسية والمكوّنات السلبية", id: "Hukum dasar dan komponen pasif" },
    K3: { en: "Semiconductors and power switches", ar: "أشباه الموصلات ومفاتيح القدرة", id: "Semikonduktor dan saklar daya" },
    K4: { en: "Op-amps and active filters", ar: "المضخمات التشغيلية والمرشحات النشطة", id: "Op-amp dan filter aktif" },
    K5: { en: "Oscillators, waveforms, PWM", ar: "المذبذبات والموجات وPWM", id: "Osilator, gelombang, PWM" },
    K6: { en: "Digital logic, ADC/DAC, sensors", ar: "المنطق الرقمي وADC/DAC والحساسات", id: "Logika digital, ADC/DAC, sensor" },
    K7: { en: "Simulation and schematic design", ar: "المحاكاة وتصميم المخططات", id: "Simulasi dan desain skema" },
    K8: { en: "PCB design", ar: "تصميم الدوائر المطبوعة", id: "Desain PCB" },
    K9: { en: "Assembly, soldering, rework", ar: "التجميع واللحام وإعادة العمل", id: "Perakitan, solder, rework" },
    K10: { en: "Instruments and measurement", ar: "الأجهزة والقياس", id: "Instrumen dan pengukuran" },
    K11: { en: "Embedded C and STM32 HAL", ar: "البرمجة المضمّنة وSTM32 HAL", id: "Embedded C dan STM32 HAL" },
    K12: { en: "Fault finding and documentation", ar: "إيجاد الأعطال والتوثيق", id: "Fault finding dan dokumentasi" }
  };

  /* course modules on this site, by short key -> [path from contest/, label] */
  window.ContestMods = window.ContestMods || {
    "basics1": ["../basics/3-kvl-divider.html", { en: "Basics 3 KVL and divider", ar: "الأساسيات 3 KVL والمقسّم", id: "Dasar 3 KVL dan pembagi" }],
    "basics2": ["../basics/6-capacitor.html", { en: "Basics 6 The capacitor and RC", ar: "الأساسيات 6 المكثف وRC", id: "Dasar 6 Kapasitor dan RC" }],
    "basics3": ["../basics/9-transistor-switching.html", { en: "Basics 9 Transistor switching", ar: "الأساسيات 9 مفتاح الترانزستور", id: "Dasar 9 Saklar transistor" }],
    "basics7": ["../basics/7-led.html", { en: "Basics 7 The LED", ar: "الأساسيات 7 الـ LED", id: "Dasar 7 LED" }],
    "analog1": ["../analog/1-op-amps.html", { en: "Analog 1 Op-amps", ar: "التناظرية 1 المضخمات التشغيلية", id: "Analog 1 Op-amp" }],
    "basics4": ["../basics/10-555-timer.html", { en: "Basics 10 555 and PWM", ar: "الأساسيات 10 المؤقت 555 وPWM", id: "Dasar 10 555 dan PWM" }],
    "digital1": ["../digital/1-digital-logic.html", { en: "Digital 1 Digital logic", ar: "الرقمية 1 المنطق الرقمي", id: "Digital 1 Logika digital" }],
    "instr1": ["../instruments/1-lab-safety-and-power-supply.html", { en: "Instruments 1 Safety and power supply", ar: "الأجهزة 1 السلامة ومصدر القدرة", id: "Instrumen 1 Keselamatan dan power supply" }],
    "instr2": ["../instruments/2-multimeter.html", { en: "Instruments 2 Multimeter", ar: "الأجهزة 2 المقياس المتعدد", id: "Instrumen 2 Multimeter" }],
    "instr3": ["../instruments/3-oscilloscope-show-a-signal.html", { en: "Instruments 3 Scope: show a signal", ar: "الأجهزة 3 الأوسيلوسكوب: اعرض إشارة", id: "Instrumen 3 Osiloskop: tampilkan sinyal" }],
    "instr4": ["../instruments/4-oscilloscope-measure.html", { en: "Instruments 4 Scope: measure", ar: "الأجهزة 4 الأوسيلوسكوب: القياس", id: "Instrumen 4 Osiloskop: mengukur" }],
    "instr5": ["../instruments/5-function-generator.html", { en: "Instruments 5 Function generator", ar: "الأجهزة 5 مولّد الإشارة", id: "Instrumen 5 Function generator" }],
    "instr6": ["../instruments/6-measurement-evidence.html", { en: "Instruments 6 Measurement evidence", ar: "الأجهزة 6 دليل القياس", id: "Instrumen 6 Bukti pengukuran" }],
    "design1": ["../design/1-read-a-schematic.html", { en: "Design 1 Read a schematic", ar: "التصميم 1 اقرأ مخططاً", id: "Desain 1 Membaca skema" }],
    "design2": ["../design/2-draw-a-good-schematic.html", { en: "Design 2 Draw a good schematic", ar: "التصميم 2 ارسم مخططاً جيداً", id: "Desain 2 Menggambar skema yang baik" }],
    "design3": ["../design/3-ltspice-first-simulation.html", { en: "Design 3 LTspice first simulation", ar: "التصميم 3 أول محاكاة LTspice", id: "Desain 3 Simulasi LTspice pertama" }],
    "design4": ["../design/4-ltspice-competition-format.html", { en: "Design 4 LTspice competition format", ar: "التصميم 4 LTspice بصيغة المسابقة", id: "Desain 4 LTspice format lomba" }],
    "design5": ["../design/5-pcb-basics.html", { en: "Design 5 PCB basics", ar: "التصميم 5 أساسيات PCB", id: "Desain 5 Dasar PCB" }],
    "asm1": ["../assembly/1-ipc-standards.html", { en: "Assembly 1 IPC standards", ar: "التجميع 1 معايير IPC", id: "Perakitan 1 Standar IPC" }],
    "asm2": ["../assembly/2-through-hole-soldering.html", { en: "Assembly 2 Through-hole soldering", ar: "التجميع 2 لحام الثقوب", id: "Perakitan 2 Solder through-hole" }],
    "asm3": ["../assembly/3-cleaning.html", { en: "Assembly 3 Cleaning", ar: "التجميع 3 التنظيف", id: "Perakitan 3 Pembersihan" }],
    "asm4": ["../assembly/4-testing-after-assembly.html", { en: "Assembly 4 Testing after assembly", ar: "التجميع 4 الاختبار بعد التجميع", id: "Perakitan 4 Uji setelah perakitan" }],
    "fault1": ["../faults/1-expected-values.html", { en: "Fault finding 1 Expected values", ar: "الأعطال 1 القيم المتوقعة", id: "Fault finding 1 Nilai harapan" }],
    "fault2": ["../faults/2-find-the-fault.html", { en: "Fault finding 2 Find the fault", ar: "الأعطال 2 اعثر على العطل", id: "Fault finding 2 Cari kerusakan" }],
    "fault3": ["../faults/3-record-evidence.html", { en: "Fault finding 3 Record evidence", ar: "الأعطال 3 سجّل الدليل", id: "Fault finding 3 Catat bukti" }],
    "fault4": ["../faults/4-repair.html", { en: "Fault finding 4 Repair", ar: "الأعطال 4 الإصلاح", id: "Fault finding 4 Perbaikan" }],
    "fault5": ["../faults/5-modification.html", { en: "Fault finding 5 Modification", ar: "الأعطال 5 التعديل", id: "Fault finding 5 Modifikasi" }],
    "ard5-1": ["../arduino/5-1-lcd-screen.html", { en: "Arduino 5.1 LCD screen", ar: "Arduino 5.1 شاشة LCD", id: "Arduino 5.1 Layar LCD" }],
    "ard2-5": ["../arduino/2-5-switch-bouncing.html", { en: "Arduino 2.5 Switch bouncing", ar: "Arduino 2.5 ارتداد المفتاح", id: "Arduino 2.5 Switch bouncing" }],
    "emb1": ["../embedded/1-bits-and-registers.html", { en: "Embedded 1 Bits and registers", ar: "المضمّنة 1 البتات والسجلات", id: "Embedded 1 Bit dan register" }],
    "emb2": ["../embedded/2-i2c-without-a-library.html", { en: "Embedded 2 I2C without a library", ar: "المضمّنة 2 I2C بدون مكتبة", id: "Embedded 2 I2C tanpa pustaka" }],
    "emb3": ["../embedded/3-state-machines.html", { en: "Embedded 3 State machines", ar: "المضمّنة 3 آلات الحالة", id: "Embedded 3 Mesin status" }],
    "emb4": ["../embedded/4-code-that-never-waits.html", { en: "Embedded 4 Code that never waits", ar: "المضمّنة 4 شيفرة لا تنتظر", id: "Embedded 4 Kode yang tidak menunggu" }],
    "emb5": ["../embedded/5-stm32-hal.html", { en: "Embedded 5 STM32 HAL", ar: "المضمّنة 5 STM32 HAL", id: "Embedded 5 STM32 HAL" }]
  };

  var T = function (en, ar, id) { return { en: en, ar: ar, id: id }; };

  window.ContestMaps["2024"] = {
    year: "2024",
    name: T("WSC2024 Lyon, Skill 16 Electronics", "WSC2024 ليون، المهارة 16 الإلكترونيات", "WSC2024 Lyon, Skill 16 Electronics"),
    /* marking scheme: id, name, max points, measurement points, judgement points, minutes (assumption unless official), detail */
    scheme: [
      { id: "A1", name: T("Circuit simulation (5 tasks)", "محاكاة الدوائر (5 مهام)", "Simulasi rangkaian (5 task)"), max: 15, meas: 11.7, judg: 3.3, min: 180, official: false, day: 1,
        detail: T("Per task: design from the BOM, simulation with cursor, calculation. T1 3.1 · T2 2.8 · T3 3.7 · T4 2.8 · T5 2.6.", "لكل مهمة: التصميم من BOM، المحاكاة مع المؤشر، الحساب. T1 3.1 · T2 2.8 · T3 3.7 · T4 2.8 · T5 2.6.", "Per task: desain dari BOM, simulasi dengan cursor, perhitungan. T1 3,1 · T2 2,8 · T3 3,7 · T4 2,8 · T5 2,6.") },
      { id: "A2", name: T("PCB: symbol, footprint, layout, Gerber", "PCB: الرمز والبصمة والتخطيط وGerber", "PCB: simbol, footprint, layout, Gerber"), max: 15, meas: 10.9, judg: 4.1, min: 210, official: false, day: 1,
        detail: T("Symbol and footprint 1.2 · size, holes, vias 1.1 · all tracks routed 1.5 · design rules 2.5 · polygon and thermal 1.0 · fixed positions 1.2 · country code, Gerber, drill 0.9 · not using the reference PCB 2.0 · judgement 4.1.", "الرمز والبصمة 1.2 · الأبعاد والثقوب والفتحات 1.1 · كل المسارات 1.5 · قواعد التصميم 2.5 · المساحة الحرارية 1.0 · المواقع المحددة 1.2 · رمز الدولة وGerber وdrill 0.9 · عدم استخدام PCB المرجع 2.0 · التقدير 4.1.", "Simbol dan footprint 1,2 · ukuran, lubang, via 1,1 · semua track ter-route 1,5 · design rules 2,5 · polygon dan thermal 1,0 · posisi tetap 1,2 · kode negara, Gerber, drill 0,9 · tidak memakai PCB referensi 2,0 · judgement 4,1.") },
      { id: "A3", name: T("Soldering THT and SMD", "لحام THT وSMD", "Solder THT dan SMD"), max: 12, meas: 0, judg: 12, min: 180, official: false, day: 4,
        detail: T("All judgement: fillet, coverage, amount of solder, part placement, pad damage (IPC).", "كله تقدير: الشكل والتغطية وكمية اللحام ووضع القطع وتلف الوسادات (IPC).", "Semua judgement: fillet, coverage, jumlah solder, penempatan komponen, kerusakan pad (IPC).") },
      { id: "A4", name: T("Prototype function: 9 scope captures", "وظيفة النموذج: 9 لقطات أوسيلوسكوب", "Fungsi prototipe: 9 capture osiloskop"), max: 8, meas: 8, judg: 0, min: 90, official: false, day: 4,
        detail: T("SIN 45 Hz 0.5 · SIN 90 Hz 0.5 · seven other captures 1 each.", "SIN 45 Hz 0.5 · SIN 90 Hz 0.5 · سبع لقطات أخرى 1 لكل منها.", "SIN 45 Hz 0,5 · SIN 90 Hz 0,5 · tujuh capture lain masing-masing 1.") },
      { id: "B1", name: T("Embedded 1: hardware test (STM32 HAL)", "المضمّنة 1: اختبار العتاد (STM32 HAL)", "Embedded 1: tes hardware (STM32 HAL)"), max: 11, meas: 11, judg: 0, min: 120, official: true, day: 2,
        detail: T("T1 1.25 · T2 2 · T3 2 · T4 2.5 · T5 2.25 · T6 1.", "T1 1.25 · T2 2 · T3 2 · T4 2.5 · T5 2.25 · T6 1.", "T1 1,25 · T2 2 · T3 2 · T4 2,5 · T5 2,25 · T6 1.") },
      { id: "B2", name: T("Embedded 2: slot machine state machine", "المضمّنة 2: آلة حالة لماكينة القمار", "Embedded 2: mesin status slot machine"), max: 19, meas: 19, judg: 0, min: 180, official: true, day: 2,
        detail: T("States START to PAY, 10 states. Wrong behaviour costs points (for example −2 if a win is not detected).", "الحالات من START إلى PAY، عشر حالات. السلوك الخاطئ يخسّر نقاطاً (مثلاً −2 إذا لم يُكتشف الفوز).", "Status START sampai PAY, 10 status. Perilaku salah mengurangi poin (misalnya −2 kalau menang tidak terdeteksi).") },
      { id: "C1", name: T("Fault finding: 7 faults on a PCB", "إيجاد الأعطال: 7 أعطال في لوحة", "Fault finding: 7 kerusakan di PCB"), max: 10, meas: 2.8, judg: 7.2, min: 120, official: false, day: 3,
        detail: T("7 faults × 0.4 (place and symbol) · 8 repairs × 0.9 (judgement, IPC 7711/7721).", "7 أعطال × 0.4 (المكان والرمز) · 8 إصلاحات × 0.9 (تقدير، IPC 7711/7721).", "7 kerusakan × 0,4 (lokasi dan simbol) · 8 perbaikan × 0,9 (judgement, IPC 7711/7721).") },
      { id: "C2", name: T("Measurement and documentation", "القياس والتوثيق", "Pengukuran dan dokumentasi"), max: 10, meas: 10, judg: 0, min: 120, official: false, day: 3,
        detail: T("5 fault measurements × 1.4 · 2 required measurements × 1.5.", "5 قياسات للأعطال × 1.4 · قياسان مطلوبان × 1.5.", "5 pengukuran kerusakan × 1,4 · 2 pengukuran wajib × 1,5.") }
    ],
    /* task map: what the item asks -> competency groups -> course modules. gap = something this site does not teach yet */
    items: [
      { id: "A1-T1", comp: ["K4", "K5", "K7"], mods: ["analog1", "design4"], what: T("Sine VCO with two LM13700, THD below 1 %, 30 Hz and 90 Hz", "مذبذب جيبي VCO بـ LM13700 اثنين، THD أقل من 1 %، 30 Hz و90 Hz", "VCO sinus dengan dua LM13700, THD di bawah 1 %, 30 Hz dan 90 Hz"), gap: T("OTA (LM13700) and sine oscillators: planned in Op-amp 2", "OTA (LM13700) والمذبذبات الجيبية: مخططة في Op-amp 2", "OTA (LM13700) dan osilator sinus: direncanakan di Op-amp 2") },
      { id: "A1-T2", comp: ["K4", "K5", "K1"], mods: ["basics2", "analog1", "design3", "design4"], what: T("Astable op-amp, 2.2 kHz ±10 %, calculation with units", "أستيبل بمضخم تشغيلي، 2.2 kHz ±10 %، حساب بالوحدات", "Astable op-amp, 2,2 kHz ±10 %, perhitungan dengan satuan") },
      { id: "A1-T3", comp: ["K4", "K7"], mods: ["basics2", "analog1", "design4"], what: T("Integrator, fc 100 Hz, DC gain −5.5, Bode plot, square to triangle", "مكامل، fc 100 Hz، ربح DC −5.5، مخطط بود، موجة مربعة إلى مثلثة", "Integrator, fc 100 Hz, gain DC −5,5, plot Bode, kotak ke segitiga"), gap: T("Active filters: planned in Op-amp 2", "المرشحات النشطة: مخططة في Op-amp 2", "Filter aktif: direncanakan di Op-amp 2") },
      { id: "A1-T4", comp: ["K6", "K7"], mods: ["digital1", "design4"], what: T("Logic from a timing diagram (diode AND, CD4069)", "منطق من مخطط زمني (AND بالثنائيات، CD4069)", "Logika dari diagram waktu (AND dioda, CD4069)") },
      { id: "A1-T5", comp: ["K3", "K5", "K7"], mods: ["basics3", "basics4", "design4"], what: T("Bootstrap half-bridge IR2104/IR2111, 100 Ω load, PWM 50 kHz", "نصف جسر bootstrap بـ IR2104/IR2111، حمل 100 Ω، PWM 50 kHz", "Half-bridge bootstrap IR2104/IR2111, beban 100 Ω, PWM 50 kHz"), gap: T("Gate drivers and the power stage: planned", "مشغّلات البوابة ومرحلة القدرة: مخططة", "Gate driver dan tingkat daya: direncanakan") },
      { id: "A2", comp: ["K8", "K7", "K1"], mods: ["design2", "design5"], what: T("Symbol and footprint from a datasheet, 2-layer PCB 160 × 100 mm, rules, Gerber and drill", "رمز وبصمة من datasheet، PCB بطبقتين 160 × 100 mm، القواعد، Gerber وdrill", "Simbol dan footprint dari datasheet, PCB 2 layer 160 × 100 mm, rules, Gerber dan drill"), gap: T("Footprints from a datasheet (Design 6) and PCB for production (Design 7): planned", "البصمات من datasheet (التصميم 6) وPCB للإنتاج (التصميم 7): مخططة", "Footprint dari datasheet (Desain 6) dan PCB untuk produksi (Desain 7): direncanakan") },
      { id: "A3", comp: ["K9"], mods: ["asm1", "asm2", "asm3", "asm4"], what: T("Solder THT and SMD on the inverter PCB, IPC quality", "لحام THT وSMD على PCB العاكس، جودة IPC", "Solder THT dan SMD di PCB inverter, kualitas IPC"), gap: T("SMD soldering (Assembly 5): planned", "لحام SMD (التجميع 5): مخطط", "Solder SMD (Perakitan 5): direncanakan") },
      { id: "A4", comp: ["K10", "K5", "K9"], mods: ["instr3", "instr4", "instr5", "instr6"], what: T("Nine scope captures with measurements (SIN, SQUARE, TRIANG, PWM, HO/LO, H-bridge) and trimpot tuning", "تسع لقطات أوسيلوسكوب مع القياسات (SIN وSQUARE وTRIANG وPWM وHO/LO وH-bridge) وضبط الـ trimpot", "Sembilan capture osiloskop dengan measurement (SIN, SQUARE, TRIANG, PWM, HO/LO, H-bridge) dan tuning trimpot") },
      { id: "B1-T1", comp: ["K11"], mods: ["emb4", "emb5"], what: T("Country code on the LCD, two LEDs blink at 2.5 Hz, COIN ends it", "رمز الدولة على LCD، LED يومضان 2.5 Hz، COIN ينهي", "Kode negara di LCD, dua LED kedip 2,5 Hz, COIN mengakhiri") },
      { id: "B1-T2", comp: ["K11"], mods: ["ard5-1", "emb1"], what: T("lcd_print_text: cut at column 14, add \"...\", random text on START", "lcd_print_text: القطع عند العمود 14 وإضافة \"...\"، نص عشوائي عند START", "lcd_print_text: potong di kolom 14, tambah \"...\", teks acak saat START") },
      { id: "B1-T3", comp: ["K11"], mods: ["ard2-5", "emb4"], what: T("Wheel test: random 200–500 ms delay, short or long button press", "اختبار العجلة: تأخير عشوائي 200–500 ms، ضغطة قصيرة أو طويلة", "Tes wheel: delay acak 200–500 ms, tombol ditekan singkat atau lama") },
      { id: "B1-T4", comp: ["K11"], mods: ["emb4", "emb5"], what: T("sound_play: pulse protocol (ENA, n pulses, wait for STATUS up to 500 ms)", "sound_play: بروتوكول نبضات (ENA، n نبضة، انتظار STATUS حتى 500 ms)", "sound_play: protokol pulsa (ENA, n pulsa, tunggu STATUS maks 500 ms)"), gap: T("Pulse and SPI/UART protocols: planned", "بروتوكولات النبضات وSPI/UART: مخططة", "Protokol pulsa dan SPI/UART: direncanakan") },
      { id: "B1-T5", comp: ["K11", "K6"], mods: ["emb1", "emb2"], what: T("Read the TCA9535 input port over I2C, reversed bit order of the wheel results", "قراءة منفذ دخل TCA9535 عبر I2C، ترتيب بتات معكوس لنتائج العجلات", "Baca port input TCA9535 lewat I2C, urutan bit hasil wheel terbalik") },
      { id: "B1-T6", comp: ["K11", "K6"], mods: ["emb2"], what: T("Write the TCA9535 output port, LED blink pattern, COIN exits", "كتابة منفذ خرج TCA9535، نمط وميض LED، COIN للخروج", "Tulis port output TCA9535, pola kedip LED, COIN untuk keluar") },
      { id: "B2", comp: ["K11"], mods: ["emb3", "emb4", "emb5"], what: T("Slot machine: ten states, ENA pulse width selects features, no blocking delays, no LCD flicker", "ماكينة قمار: عشر حالات، عرض نبضة ENA يحدد الميزات، بلا تأخير حاجب، بلا وميض في LCD", "Slot machine: sepuluh status, lebar pulsa ENA memilih fitur, tanpa delay yang memblokir, LCD tidak flicker") },
      { id: "C1-F1", comp: ["K12", "K10"], mods: ["fault2", "instr3"], what: T("MCU does not run: reset button shorted, RST stuck high", "المتحكم لا يعمل: زر reset متصل قصراً، RST عالق على High", "MCU tidak jalan: tombol reset korsleting, RST stuck high"), gap: T("Digital and microcontroller faults (Fault finding 6): planned", "أعطال رقمية ومتحكمات (الأعطال 6): مخططة", "Kerusakan digital dan mikrokontroler (Fault finding 6): direncanakan") },
      { id: "C1-F2", comp: ["K12", "K10"], mods: ["fault2", "instr3"], what: T("ADC does not run: clock line open", "ADC لا يعمل: خط الساعة مفتوح", "ADC tidak jalan: jalur clock putus") },
      { id: "C1-F3", comp: ["K12", "K4", "K2"], mods: ["analog1", "fault1", "fault2"], what: T("Gain must be 1833: wrong 3.3 MΩ resistor (Rf/Rin = 3.3 MΩ / 1.8 kΩ)", "الربح يجب أن يكون 1833: مقاومة 3.3 MΩ خاطئة (Rf/Rin = 3.3 MΩ / 1.8 kΩ)", "Gain harus 1833: resistor 3,3 MΩ salah (Rf/Rin = 3,3 MΩ / 1,8 kΩ)") },
      { id: "C1-F4", comp: ["K12", "K2"], mods: ["basics1", "fault1", "fault3"], what: T("Wrong Vref: 4.54 V, should be 2.5 V (divider R19)", "Vref خاطئ: 4.54 V، والصحيح 2.5 V (المقسم R19)", "Vref salah: 4,54 V, seharusnya 2,5 V (pembagi R19)") },
      { id: "C1-F5", comp: ["K12", "K6"], mods: ["digital1", "fault2"], what: T("Comparator input tied to GND and cut from the divider (0 V, should be 4.53 V)", "دخل المقارن موصول بـ GND ومقطوع عن المقسم (0 V، والصحيح 4.53 V)", "Input komparator ke GND dan terputus dari pembagi (0 V, seharusnya 4,53 V)") },
      { id: "C1-F6", comp: ["K12", "K9"], mods: ["basics7", "fault2", "asm4"], what: T("North LED fitted backwards (visual inspection)", "LED الشمال مركّب معكوساً (فحص بصري)", "LED arah utara terpasang terbalik (inspeksi visual)") },
      { id: "C1-F7", comp: ["K12", "K10", "K3"], mods: ["fault2", "instr3"], what: T("Coil pulse driver TDA2030 broken (scope on pin 2)", "مشغّل نبضات الملف TDA2030 معطوب (أوسيلوسكوب على الطرف 2)", "Driver pulsa coil TDA2030 rusak (osiloskop di pin 2)"), gap: T("Power amplifiers: planned", "مكبرات القدرة: مخططة", "Penguat daya: direncanakan") },
      { id: "C1-REP", comp: ["K9", "K12"], mods: ["fault4", "asm1", "asm2"], what: T("Eight repairs judged by IPC 7711/7721 and IPC-A-610", "ثمانية إصلاحات تُقيَّم بـ IPC 7711/7721 وIPC-A-610", "Delapan perbaikan dinilai dengan IPC 7711/7721 dan IPC-A-610") },
      { id: "C2", comp: ["K10", "K12", "K6"], mods: ["instr2", "instr4", "instr6", "fault3"], what: T("Scope and multimeter measurements, documentation (fault symbols, set-up, proof)", "قياسات الأوسيلوسكوب والمقياس المتعدد، التوثيق (رموز الأعطال، الإعداد، الدليل)", "Pengukuran osiloskop dan multimeter, dokumentasi (simbol kerusakan, setup, bukti)") }
    ],
    /* files named in the task that were NOT in the analysed folder: never invent them */
    missing: [
      T("Bill of materials WSC2024_HWD_BOM_en.xlsx", "قائمة المواد WSC2024_HWD_BOM_en.xlsx", "Daftar komponen (BOM) WSC2024_HWD_BOM_en.xlsx"),
      T("Answer sheet in .docx form (only a PDF exists)", "ورقة الإجابة بصيغة .docx (يوجد PDF فقط)", "Answer sheet dalam bentuk .docx (hanya ada PDF)"),
      T("TCA9535 datasheet", "datasheet الخاص بـ TCA9535", "Datasheet TCA9535"),
      T("Slot machine schematic mentioned in B1", "مخطط ماكينة القمار المذكور في B1", "Skema slot machine yang disebut di B1"),
      T("Demo .hex file (only .elf exists)", "ملف .hex التجريبي (يوجد .elf فقط)", "File demo .hex (hanya ada .elf)")
    ]
  };
})();

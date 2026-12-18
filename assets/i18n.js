/* Languages for the Electronics Learning site (English, Arabic, Indonesian).
   Only pages that opt in are translated:  <html lang="en" data-i18n="en ar id" data-title-ar="..." data-title-id="...">
   Load this file in <head> (before the page is drawn):  <script src="../assets/i18n.js"></script>

   Writing a page:
   - Put text for each language in its own element with a lang attribute:
       <p><span lang="en">Hello</span><span lang="ar">مرحبا</span><span lang="id">Halo</span></p>
       <ul lang="ar"> ... </ul>
     Only the chosen language stays in the page; the others are removed before common.js runs.
     Code, numbers and technical words stay in English and need no lang attribute.
   - aria-label of a picture: data-label-ar="..." / data-label-id="..." next to aria-label (English).
   - In page scripts: I18N.t({ en: "...", ar: "...", id: "..." }) gives the text in the chosen language.
   - Shared buttons and messages of common.js and tasks.js: I18N.ui("English text", { n: 3 }) (dictionary below).
   The language comes from ?lang=xx, then the saved choice, then the browser language, then English.
   Arabic pages are right-to-left (dir="rtl"); code boxes and drawings stay left-to-right (style.css).
   Arabic and Indonesian text is a draft until a native speaker has checked it: the page shows a note (DRAFT below). */
(function () {
  "use strict";
  var LANGS = {
    en: { name: "English", dir: "ltr" },
    ar: { name: "العربية", dir: "rtl" },
    id: { name: "Indonesia", dir: "ltr" }
  };
  /* set to false for a language once a native speaker has checked the text */
  var DRAFT = { ar: true, id: true };
  function store(k, v) {
    try { if (v === undefined) return window.localStorage.getItem(k); window.localStorage.setItem(k, v); } catch (e) { return null; }
  }
  var root = document.documentElement;
  var avail = (root.getAttribute("data-i18n") || "").split(/\s+/).filter(function (x) { return LANGS[x]; });

  function guess() {
    var n = ((navigator.languages && navigator.languages[0]) || navigator.language || "en").toLowerCase();
    if (/^ar/.test(n)) return "ar";
    if (/^(id|ms)/.test(n)) return "id";
    return "en";
  }
  var q = /[?&]lang=(en|ar|id)\b/.exec(location.search);
  var lang = q ? q[1] : (store("el:lang") || guess());
  if (q) store("el:lang", lang);
  if (avail.length && avail.indexOf(lang) < 0) lang = avail[0];
  if (!avail.length) lang = "en";

  /* ---------- shared texts (English is the key) ---------- */
  var UI = {
    ar: {
      "Step {i} of {n}": "الخطوة {i} من {n}",
      "← Back": "→ رجوع",
      "Next →": "التالي ←",
      "Copy": "نسخ", "Copied!": "تم النسخ!", "Select and copy": "حدِّد وانسخ",
      "Show all parts": "عرض كل الأجزاء", "One part at a time": "جزء واحد في كل مرة",
      "Part {i} of {n}": "الجزء {i} من {n}",
      "Next: {t} →": "التالي: {t} ←",
      "Next lesson →": "الدرس التالي ←",
      "Finished ✓": "انتهيت ✓",
      "{n} of {m} checked": "تم فحص {n} من {m}",
      "✓ Done": "✓ تم",
      "Your turn": "دورك", "Test project": "مشروع الاختبار",
      "Your output should look like this (example):": "يجب أن تبدو نتيجتك هكذا (مثال):",
      "Your code must:": "يجب أن يقوم الكود بما يلي:",
      "▶ Run": "▶ تشغيل", "■ Stop": "■ إيقاف", "✓ Check my code": "✓ افحص الكود",
      "💡 Hint": "💡 تلميح", "⟲ Start again": "⟲ ابدأ من جديد",
      "Stopped.": "تم الإيقاف.", "Running… press Stop to end.": "يعمل الآن… اضغط إيقاف للإنهاء.",
      " Type in the box below the Serial Monitor.": " اكتب في المربع تحت Serial Monitor.",
      " Hold a button down to press it.": " اضغط مع الاستمرار على الزر.",
      "Stopped after 2 minutes.": "توقف بعد دقيقتين.",
      "Press ▶ Run first, then type.": "اضغط ▶ تشغيل أولاً، ثم اكتب.",
      "Press ▶ Run first, then press the keys.": "اضغط ▶ تشغيل أولاً، ثم اضغط المفاتيح.",
      "Send": "إرسال", "Type here while it runs": "اكتب هنا أثناء التشغيل",
      "Line {n}: ": "السطر {n}: ",
      "Your code never finishes.": "الكود لا ينتهي أبداً.",
      "Is there an endless loop (a while or for that never stops)?": "هل توجد حلقة لا تنتهي (while أو for لا تتوقف)؟",
      "🎉 Test project passed!": "🎉 نجحت في مشروع الاختبار!",
      "This lesson is marked as done. Great work!": "تم وضع علامة على هذا الدرس كمكتمل. عمل رائع!",
      "✓ Well done!": "✓ أحسنت!",
      "Everything is correct. Try it in Tinkercad or on your board too.": "كل شيء صحيح. جرّبه أيضاً على اللوحة الحقيقية.",
      "Not yet: {n} thing to fix.": "ليس بعد: يوجد شيء واحد لإصلاحه.",
      "Not yet: {n} things to fix.": "ليس بعد: توجد {n} أشياء لإصلاحها.",
      "Look at the ✗ marks above. Compare your output with what the task asks.": "انظر إلى علامات ✗ في الأعلى. قارن نتيجتك بما تطلبه المهمة.",
      "Hint {i} of {n}:": "تلميح {i} من {n}:",
      "No hints for this task.": "لا توجد تلميحات لهذه المهمة.",
      "Start again? Your code in this box will be replaced by the starting code.": "هل تريد البدء من جديد؟ سيتم استبدال الكود في هذا المربع بكود البداية.",
      "Serial Monitor": "Serial Monitor",
      "(hold)": "(اضغط مع الاستمرار)",
      "[Nothing is shown: Serial.begin(9600); is missing in setup().]": "[لا يظهر شيء: السطر Serial.begin(9600); غير موجود في setup().]",
      "I2C bus": "ناقل I2C",
      "Bus log (newest at the bottom)": "سجل الناقل (الأحدث في الأسفل)",
      "nothing on the bus yet": "لا شيء على الناقل بعد",
      "SPI bus": "ناقل SPI", "UART": "UART", "nothing on the wires yet": "لا شيء على الأسلاك بعد", "sent": "مُرسَل", "got": "مُستلَم",
      "outputs (latched when CS goes HIGH)": "المخارج (تُثبَّت عندما يصبح CS مرتفعاً)", "Output voltage": "جهد الخرج",
      "no answer (NACK)": "لا يوجد رد (NACK)",
      "Drawer": "الدرج", "Value": "القيمة",
      "Port 0 pins (LEDs)": "منافذ Port 0 (مصابيح LED)",
      "Port 1 pins (switches, click to press)": "منافذ Port 1 (مفاتيح، انقر للضغط)",
      "Clock": "الساعة",
      "On": "تشغيل", "Off": "إيقاف", "Position": "الموضع", "Coupling": "الربط", "Probe": "المجس", "Label": "الاسم",
      "Horizontal": "الأفقي", "Trigger": "الزناد", "Source": "المصدر", "Edge": "الحافة", "Rising": "صاعدة", "Falling": "هابطة",
      "Level": "المستوى", "Mode": "الوضع", "Measure": "القياس", "Cursors": "المؤشرات", "Time": "الزمن", "Voltage": "الجهد",
      "File name": "اسم الملف", "Save picture": "حفظ الصورة", "Place": "ضع", "Red probe": "المجس الأحمر", "Black probe": "المجس الأسود",
      "Change the fuse": "غيّر المصهر", "Power: ON": "الكهرباء: موصولة", "Power: OFF": "الكهرباء: مفصولة", "closed": "مغلق", "open": "مفتوح",
      "Current limit": "حد التيار", "Connected to the output": "الموصول بالمخرج", "⟲ New LED": "⟲ LED جديد",
      "Frequency": "التردد", "Amplitude": "السعة", "Offset": "الإزاحة", "Duty": "نسبة التشغيل", "Shape": "الشكل", "Set": "اضبط",
      "Points (−1 … +1)": "النقاط (−1 … +1)", "Output load setting": "إعداد حمل الخرج",
      "Your answer should look like this (example):": "يجب أن تبدو إجابتك هكذا (مثال):", "To pass:": "للنجاح:",
      "✓ Check my answer": "✓ افحص إجابتي", "– choose –": "– اختر –",
      "Everything is correct. Now try it with a real instrument.": "كل شيء صحيح. جرّب الآن مع جهاز حقيقي.",
      "Look at the ✗ marks above.": "انظر إلى علامات ✗ في الأعلى.",
      "Errors from the code checker are in simple English.": "رسائل الخطأ من فاحص الكود مكتوبة بالإنجليزية البسيطة.",
      "Variables": "المتغيرات",
      "L light": "ضوء L",
      "Run next line →": "نفّذ السطر التالي ←",
      "▶ Play": "▶ تشغيل تلقائي",
      "❚❚ Pause": "❚❚ إيقاف مؤقت",
      "none yet": "لا شيء بعد",
      "Press <b>Run next line</b> to run the code one line at a time.": "اضغط <b>نفّذ السطر التالي</b> لتشغيل الكود سطراً بسطر.",
      "Part {k}": "الجزء {k}"
    },
    id: {
      "Step {i} of {n}": "Langkah {i} dari {n}",
      "← Back": "← Kembali",
      "Next →": "Lanjut →",
      "Copy": "Salin", "Copied!": "Tersalin!", "Select and copy": "Pilih lalu salin",
      "Show all parts": "Tampilkan semua bagian", "One part at a time": "Satu bagian saja",
      "Part {i} of {n}": "Bagian {i} dari {n}",
      "Next: {t} →": "Lanjut: {t} →",
      "Next lesson →": "Modul berikutnya →",
      "Finished ✓": "Selesai ✓",
      "{n} of {m} checked": "{n} dari {m} dicek",
      "✓ Done": "✓ Selesai",
      "Your turn": "Giliran kamu", "Test project": "Proyek uji",
      "Your output should look like this (example):": "Hasil kamu harus seperti ini (contoh):",
      "Your code must:": "Kode kamu harus:",
      "▶ Run": "▶ Jalankan", "■ Stop": "■ Berhenti", "✓ Check my code": "✓ Cek kode saya",
      "💡 Hint": "💡 Petunjuk", "⟲ Start again": "⟲ Mulai lagi",
      "Stopped.": "Dihentikan.", "Running… press Stop to end.": "Sedang jalan… tekan Berhenti untuk selesai.",
      " Type in the box below the Serial Monitor.": " Ketik di kotak di bawah Serial Monitor.",
      " Hold a button down to press it.": " Tekan dan tahan tombol.",
      "Stopped after 2 minutes.": "Berhenti setelah 2 menit.",
      "Press ▶ Run first, then type.": "Tekan ▶ Jalankan dulu, lalu ketik.",
      "Press ▶ Run first, then press the keys.": "Tekan ▶ Jalankan dulu, lalu tekan tombolnya.",
      "Send": "Kirim", "Type here while it runs": "Ketik di sini saat program jalan",
      "Line {n}: ": "Baris {n}: ",
      "Your code never finishes.": "Kode kamu tidak pernah selesai.",
      "Is there an endless loop (a while or for that never stops)?": "Apakah ada loop tanpa akhir (while atau for yang tidak pernah berhenti)?",
      "🎉 Test project passed!": "🎉 Proyek uji lulus!",
      "This lesson is marked as done. Great work!": "Modul ini ditandai selesai. Kerja bagus!",
      "✓ Well done!": "✓ Bagus sekali!",
      "Everything is correct. Try it in Tinkercad or on your board too.": "Semua benar. Coba juga di papan asli.",
      "Not yet: {n} thing to fix.": "Belum: ada {n} hal yang perlu diperbaiki.",
      "Not yet: {n} things to fix.": "Belum: ada {n} hal yang perlu diperbaiki.",
      "Look at the ✗ marks above. Compare your output with what the task asks.": "Lihat tanda ✗ di atas. Bandingkan hasil kamu dengan yang diminta tugas.",
      "Hint {i} of {n}:": "Petunjuk {i} dari {n}:",
      "No hints for this task.": "Tidak ada petunjuk untuk tugas ini.",
      "Start again? Your code in this box will be replaced by the starting code.": "Mulai lagi? Kode kamu di kotak ini akan diganti dengan kode awal.",
      "Serial Monitor": "Serial Monitor",
      "(hold)": "(tahan)",
      "[Nothing is shown: Serial.begin(9600); is missing in setup().]": "[Tidak ada yang tampil: Serial.begin(9600); belum ada di setup().]",
      "I2C bus": "Bus I2C",
      "Bus log (newest at the bottom)": "Catatan bus (yang terbaru di bawah)",
      "nothing on the bus yet": "belum ada apa-apa di bus",
      "SPI bus": "Bus SPI", "UART": "UART", "nothing on the wires yet": "belum ada apa-apa di kabel", "sent": "dikirim", "got": "diterima",
      "outputs (latched when CS goes HIGH)": "output (dikunci saat CS menjadi HIGH)", "Output voltage": "Tegangan output",
      "no answer (NACK)": "tidak menjawab (NACK)",
      "Drawer": "Laci", "Value": "Isi",
      "Port 0 pins (LEDs)": "Pin Port 0 (LED)",
      "Port 1 pins (switches, click to press)": "Pin Port 1 (saklar, klik untuk menekan)",
      "Clock": "Jam",
      "On": "Nyala", "Off": "Mati", "Position": "Posisi", "Coupling": "Kopling", "Probe": "Probe", "Label": "Label",
      "Horizontal": "Horizontal", "Trigger": "Trigger", "Source": "Sumber", "Edge": "Tepi", "Rising": "Naik", "Falling": "Turun",
      "Level": "Level", "Mode": "Mode", "Measure": "Ukur", "Cursors": "Cursor", "Time": "Waktu", "Voltage": "Tegangan",
      "File name": "Nama file", "Save picture": "Simpan gambar", "Place": "Pasang", "Red probe": "Probe merah", "Black probe": "Probe hitam",
      "Change the fuse": "Ganti sekring", "Power: ON": "Daya: NYALA", "Power: OFF": "Daya: MATI", "closed": "tertutup", "open": "terbuka",
      "Current limit": "Batas arus", "Connected to the output": "Terhubung ke output", "⟲ New LED": "⟲ LED baru",
      "Frequency": "Frekuensi", "Amplitude": "Amplitudo", "Offset": "Offset", "Duty": "Duty", "Shape": "Bentuk", "Set": "Atur",
      "Points (−1 … +1)": "Titik (−1 … +1)", "Output load setting": "Pengaturan beban output",
      "Your answer should look like this (example):": "Jawaban kamu harus seperti ini (contoh):", "To pass:": "Supaya lulus:",
      "✓ Check my answer": "✓ Cek jawaban saya", "– choose –": "– pilih –",
      "Everything is correct. Now try it with a real instrument.": "Semua benar. Sekarang coba dengan alat ukur sungguhan.",
      "Look at the ✗ marks above.": "Lihat tanda ✗ di atas.",
      "Errors from the code checker are in simple English.": "Pesan error dari pemeriksa kode memakai bahasa Inggris sederhana.",
      "Variables": "Variabel",
      "L light": "Lampu L",
      "Run next line →": "Jalankan baris berikutnya →",
      "▶ Play": "▶ Putar",
      "❚❚ Pause": "❚❚ Jeda",
      "none yet": "belum ada",
      "Press <b>Run next line</b> to run the code one line at a time.": "Tekan <b>Jalankan baris berikutnya</b> untuk menjalankan kode satu baris demi satu baris.",
      "Part {k}": "Bagian {k}"
    }
  };
  function fill(s, vars) {
    return !vars ? s : s.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] !== undefined ? vars[k] : m; });
  }
  function ui(key, vars) {
    var d = UI[lang] || {};
    return fill(Object.prototype.hasOwnProperty.call(d, key) ? d[key] : key, vars);
  }
  /* text with {name} holes: I18N.f({ en: "Line {n} is fine", ar: "...", id: "..." }, { n: 3 }) */
  function f(obj, vars) { return fill(t(obj), vars); }
  function t(obj) {
    if (obj == null) return "";
    if (typeof obj === "string") return obj;
    return obj[lang] !== undefined ? obj[lang] : obj.en;
  }

  if (avail.length) {
    root.lang = lang;
    root.dir = LANGS[lang].dir;
    root.setAttribute("data-lang", lang);
    var st = document.createElement("style");
    st.textContent = 'body [lang]:not([lang="' + lang + '"]):not(.lang-pick a) { display: none !important; }';
    document.head.appendChild(st);
    if (lang === "ar") {
      var fl = document.createElement("link");
      fl.rel = "stylesheet";
      fl.href = "https://fonts.googleapis.com/css2?family=Noto+Sans+Arabic:wght@400;600;700;800&display=swap";
      document.head.appendChild(fl);
    }
    var tt = root.getAttribute("data-title-" + lang);
    if (tt) document.title = tt;
  }

  /* Right-to-left text: an English term in brackets, like "(bit mask)", is shown the wrong way round
     without help. Wrap each such bracket in <bdi> so it keeps its own direction. */
  var LATIN_BRACKET = /\([A-Za-z0-9][^()\u0600-\u06FF]*\)/g;
  function isolate(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), list = [], n;
    while ((n = w.nextNode())) {
      if (n.parentNode.closest("pre, code, svg, script, style, textarea, bdi, .ltr")) continue;
      LATIN_BRACKET.lastIndex = 0;
      if (LATIN_BRACKET.test(n.nodeValue)) list.push(n);
    }
    list.forEach(function (node) {
      var text = node.nodeValue, frag = document.createDocumentFragment(), last = 0, m;
      LATIN_BRACKET.lastIndex = 0;
      while ((m = LATIN_BRACKET.exec(text))) {
        if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
        var b = document.createElement("bdi");
        b.textContent = m[0];
        frag.appendChild(b);
        last = m.index + m[0].length;
      }
      if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
      node.parentNode.replaceChild(frag, node);
    });
  }

  var applied = false;
  function apply() {
    if (applied || !avail.length) return;
    applied = true;
    Array.prototype.slice.call(document.body.querySelectorAll("[lang]")).forEach(function (e) {
      if (e.getAttribute("lang") !== lang && e.isConnected) e.parentNode.removeChild(e);
    });
    Array.prototype.slice.call(document.querySelectorAll("[data-label-" + lang + "]")).forEach(function (e) {
      e.setAttribute("aria-label", e.getAttribute("data-label-" + lang));
    });
    /* placeholder / title attributes: data-ph-xx / data-tt-xx next to the English attribute */
    Array.prototype.slice.call(document.querySelectorAll("[data-ph-" + lang + "]")).forEach(function (e) { e.setAttribute("placeholder", e.getAttribute("data-ph-" + lang)); });
    Array.prototype.slice.call(document.querySelectorAll("[data-tt-" + lang + "]")).forEach(function (e) { e.setAttribute("title", e.getAttribute("data-tt-" + lang)); });
    if (lang === "ar") isolate(document.body);
    /* language buttons in the top bar */
    var bar = document.querySelector(".topbar");
    if (bar && avail.length > 1) {
      var pick = document.createElement("nav");
      pick.className = "lang-pick";
      pick.setAttribute("aria-label", "Language / اللغة / Bahasa");
      avail.forEach(function (l) {
        var a = document.createElement("a");
        a.href = "?lang=" + l + location.hash;
        a.textContent = LANGS[l].name;
        a.setAttribute("lang", l);
        a.setAttribute("hreflang", l);
        if (l === lang) a.setAttribute("aria-current", "true");
        a.addEventListener("click", function () { store("el:lang", l); });
        pick.appendChild(a);
      });
      bar.appendChild(pick);
    }
    /* draft note for translations that a native speaker has not checked yet */
    if (DRAFT[lang] && bar) {
      var n = document.createElement("p");
      n.className = "draft-note";
      n.textContent = lang === "ar"
        ? "ترجمة أولية: سيراجع متحدث أصلي هذا النص. الكود والمصطلحات التقنية بالإنجليزية."
        : "Terjemahan draf: teks ini akan dicek oleh penutur asli. Kode dan istilah teknis tetap bahasa Inggris.";
      bar.parentNode.insertBefore(n, bar.nextSibling);
    }
  }

  window.I18N = { lang: lang, dir: (LANGS[lang] || LANGS.en).dir, langs: avail, t: t, f: f, ui: ui, apply: apply, isolate: isolate, draft: !!DRAFT[lang] };
})();

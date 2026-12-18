/* Contest prep: shared helpers. Reads the year file (maps/YYYY.js) and builds tables.
   Runs after common.js, so I18N.t already knows the page language. */
var Contest = (function () {
  "use strict";
  var t = function (o) { return I18N.t(o); };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function years() { return Object.keys(window.ContestMaps).sort(); }
  function year() {
    var k = null; try { k = localStorage.getItem("contest-year"); } catch (e) {}
    if (!window.ContestMaps[k]) { var ks = years(); k = ks[ks.length - 1]; }
    return k;
  }
  function setYear(k) { try { localStorage.setItem("contest-year", k); } catch (e) {} }
  function data() { return window.ContestMaps[year()]; }
  function round1(n) { return Math.round(n * 10) / 10; }
  function num(s) { return parseFloat(String(s).replace(",", ".").replace(/[^\d.\-]/g, "")); }
  function near(a, b, tol) { return isFinite(a) && Math.abs(a - b) <= (tol === undefined ? 0.051 : tol); }
  function modLink(key) { var m = window.ContestMods[key]; return m ? '<a href="' + m[0] + '">' + esc(t(m[1])) + "</a>" : esc(key); }
  function totals(d) {
    var r = { max: 0, meas: 0, judg: 0 };
    d.scheme.forEach(function (m) { r.max += m.max; r.meas += m.meas; r.judg += m.judg; });
    r.max = round1(r.max); r.meas = round1(r.meas); r.judg = round1(r.judg);
    return r;
  }
  function band(score, max) {
    var p = score / max * 100;
    if (p < 50) return { key: "none", p: p, label: { en: "Not ready", ar: "غير جاهز", id: "Belum siap" }, act: { en: "Repeat the weakest module.", ar: "أعد الوحدة الأضعف.", id: "Ulangi modul yang paling lemah." } };
    if (p < 70) return { key: "basic", p: p, label: { en: "Basic", ar: "أساسي", id: "Dasar" }, act: { en: "Do timed practice on the lowest module.", ar: "تدرّب بوقت محدد على أدنى وحدة.", id: "Latihan berwaktu pada modul dengan skor terendah." } };
    if (p < 85) return { key: "comp", p: p, label: { en: "Competitive", ar: "منافس", id: "Kompetitif" }, act: { en: "Work on speed and on the evidence routine.", ar: "اعمل على السرعة وروتين الدليل.", id: "Fokus pada kecepatan dan prosedur bukti." } };
    return { key: "ready", p: p, label: { en: "Ready for the contest", ar: "جاهز للمسابقة", id: "Siap kompetisi" }, act: { en: "Keep it up and practise under pressure.", ar: "حافظ على المستوى وتدرّب تحت الضغط.", id: "Pertahankan dan latih di bawah tekanan." } };
  }
  function yearPicker(el, onChange) {
    var ks = years(); if (ks.length < 2 || !el) return;
    var s = document.createElement("select"); s.setAttribute("aria-label", t({ en: "Competition year", ar: "سنة المسابقة", id: "Tahun lomba" }));
    ks.forEach(function (k) { var o = document.createElement("option"); o.value = k; o.textContent = window.ContestMaps[k].year; if (k === year()) o.selected = true; s.appendChild(o); });
    s.addEventListener("change", function () { setYear(s.value); onChange(); });
    el.appendChild(s);
  }
  /* the marking table (module 1 and the mock sheet) */
  function schemeTable(withDetail) {
    var d = data(), tt = totals(d), h = "";
    h += '<div class="scroll"><table style="min-width:520px"><thead><tr><th>' + t({ en: "Module", ar: "الوحدة", id: "Modul" }) + "</th><th>" + t({ en: "Max", ar: "الحد الأقصى", id: "Maks" }) + "</th><th>" + t({ en: "Measurement", ar: "قياس", id: "Measurement" }) + "</th><th>" + t({ en: "Judgement", ar: "تقدير", id: "Judgement" }) + "</th>" + (withDetail ? "<th>" + t({ en: "Where the points are", ar: "أين النقاط", id: "Di mana poinnya" }) + "</th>" : "") + "</tr></thead><tbody>";
    d.scheme.forEach(function (m) {
      h += "<tr><td><b>" + m.id + "</b> " + esc(t(m.name)) + "</td><td>" + m.max + "</td><td>" + m.meas + "</td><td>" + m.judg + "</td>" + (withDetail ? "<td>" + esc(t(m.detail)) + "</td>" : "") + "</tr>";
    });
    h += "<tr><td><b>" + t({ en: "Total", ar: "المجموع", id: "Total" }) + "</b></td><td><b>" + tt.max + "</b></td><td><b>" + tt.meas + "</b></td><td><b>" + tt.judg + "</b></td>" + (withDetail ? "<td></td>" : "") + "</tr></tbody></table></div>";
    return h;
  }
  function bars(el) {
    var d = data(), tt = totals(d);
    var mp = tt.meas / tt.max * 100, jp = tt.judg / tt.max * 100;
    el.innerHTML = '<div class="cbar" role="img" aria-label="' + esc(t({ en: "Measurement " + tt.meas + " points, judgement " + tt.judg + " points", ar: "قياس " + tt.meas + " نقطة، تقدير " + tt.judg + " نقطة", id: "Measurement " + tt.meas + " poin, judgement " + tt.judg + " poin" })) + '"><span class="m" style="width:' + mp.toFixed(1) + '%">' + tt.meas + '</span><span class="j" style="width:' + jp.toFixed(1) + '%">' + tt.judg + "</span></div>" +
      '<p class="cleg"><span class="m"></span> ' + t({ en: "Measurement: yes or no, or minus points per mistake", ar: "قياس: نعم أو لا، أو خصم لكل خطأ", id: "Measurement: ya atau tidak, atau potongan per kesalahan" }) + ' &nbsp; <span class="j"></span> ' + t({ en: "Judgement: judges score 0 to 3", ar: "تقدير: يعطي الحكام 0 إلى 3", id: "Judgement: juri memberi skor 0 sampai 3" }) + "</p>";
  }
  return { t: t, esc: esc, year: year, data: data, round1: round1, num: num, near: near, modLink: modLink, totals: totals, band: band, yearPicker: yearPicker, schemeTable: schemeTable, bars: bars };
})();

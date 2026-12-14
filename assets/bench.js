/* Small "try it" helpers for the Basic electronics course (basics/): sliders, a value read-out and a switch.
   Load after common.js and instruments.js (it uses Instr.eng for numbers with SI prefixes).

   Bench.slider(parent, opt) -> { el, get(), set(v) }
       opt = { label: text or {en, ar, id}, min, max, step, value, unit, list: [values] (the slider picks from the list),
               fmt(v) -> text (default: Instr.eng(v, unit, 3)), onInput(v) }
   Bench.readout(parent) -> { el, set([[label, value, cls], ...]) }     cls: "good" | "bad" | "warn" | ""
   Bench.toggle(parent, opt) -> { el, get(), set(on) }   opt = { label, on, onText, offText, onInput(on) }
   Bench.E12 / Bench.E24: preferred values from 1 to 9.1; Bench.series(list, from, to) gives every decade.
   Bench.nearestE(v, list) gives the nearest preferred value. */
(function () {
  "use strict";
  function L(x) { return window.I18N ? window.I18N.t(x) : (x && typeof x === "object" && x.en !== undefined ? x.en : x); }
  function eng(v, u, s) { return window.Instr ? window.Instr.eng(v, u, s || 3) : String(v) + " " + u; }
  var css = document.createElement("style");
  css.textContent =
    ".bench { display: grid; gap: 10px; margin: 12px 0; }" +
    ".bench-row { display: grid; grid-template-columns: minmax(90px, 160px) 1fr minmax(78px, auto); gap: 10px; align-items: center; background: #fff; border: 1.5px solid var(--line); border-radius: 12px; padding: 8px 12px; }" +
    ".bench-row label { font-weight: 700; }" +
    ".bench-row input[type=range] { width: 100%; min-width: 0; accent-color: var(--volt); direction: ltr; }" +
    ".bench-row output { font-family: Consolas, monospace; font-weight: 800; text-align: end; direction: ltr; }" +
    ".readout-box { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 8px; margin: 10px 0; }" +
    ".readout-box div { background: #fff; border: 1.5px solid var(--line); border-radius: 12px; padding: 8px 12px; }" +
    ".readout-box b { display: block; font-size: 0.85rem; color: var(--ink-soft); }" +
    ".readout-box span { font-family: Consolas, monospace; font-weight: 800; font-size: 1.15rem; direction: ltr; unicode-bidi: isolate; }" +
    ".readout-box .good { border-color: var(--farad); background: var(--farad-bg, #E9F7EF); }" +
    ".readout-box .bad { border-color: var(--red, #C62F2F); background: #FDECEC; }" +
    ".readout-box .warn { border-color: var(--amp, #D9621E); background: #FFF4E5; }" +
    ".bench-sw { display: inline-flex; align-items: center; gap: 8px; }" +
    ".bench-pic { display: block; width: 100%; height: auto; background: #fff; border: 1px solid var(--line); border-radius: 12px; direction: ltr; }" +
    "@media (max-width: 520px) { .bench-row { grid-template-columns: 1fr auto; } .bench-row input[type=range] { grid-column: 1 / -1; grid-row: 2; } }";
  document.head.appendChild(css);

  var E12 = [1, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2];
  var E24 = [1, 1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 2, 2.2, 2.4, 2.7, 3, 3.3, 3.6, 3.9, 4.3, 4.7, 5.1, 5.6, 6.2, 6.8, 7.5, 8.2, 9.1];
  function series(list, from, to) {
    var out = [];
    for (var d = Math.pow(10, Math.floor(Math.log10(from) + 1e-9)); d <= to * 1.0001; d *= 10) list.forEach(function (m) { var v = Math.round(m * d * 1e12) / 1e12; if (v >= from * 0.999 && v <= to * 1.0001) out.push(v); });
    return out;
  }
  function nearestE(v, list) {
    list = list || E12;
    var dec = Math.pow(10, Math.floor(Math.log10(v))), best = null;
    [dec / 10, dec, dec * 10].forEach(function (d) { list.forEach(function (m) { var x = m * d; if (best === null || Math.abs(Math.log(x / v)) < Math.abs(Math.log(best / v))) best = x; }); });
    return Math.round(best * 1e12) / 1e12;
  }

  var n = 0;
  function slider(parent, o) {
    var id = "bs" + (++n), row = document.createElement("div");
    row.className = "bench-row";
    var list = o.list, min = list ? 0 : o.min, max = list ? list.length - 1 : o.max, step = list ? 1 : (o.step || 1);
    var start = list ? Math.max(0, list.indexOf(o.value)) : o.value;
    row.innerHTML = '<label for="' + id + '"></label><input type="range" id="' + id + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + start + '"><output for="' + id + '"></output>';
    row.querySelector("label").textContent = L(o.label);
    parent.appendChild(row);
    var inp = row.querySelector("input"), out = row.querySelector("output");
    function get() { var x = +inp.value; return list ? list[x] : x; }
    function show() { var v = get(); out.textContent = o.fmt ? o.fmt(v) : eng(v, o.unit || ""); }
    inp.addEventListener("input", function () { show(); if (o.onInput) o.onInput(get()); });
    show();
    return { el: row, input: inp, get: get, set: function (v) { inp.value = list ? Math.max(0, list.indexOf(v)) : v; show(); if (o.onInput) o.onInput(get()); } };
  }
  function readout(parent) {
    var box = document.createElement("div");
    box.className = "readout-box";
    box.setAttribute("aria-live", "polite");
    parent.appendChild(box);
    return { el: box, set: function (rows) {
      box.innerHTML = "";
      rows.forEach(function (r) {
        var d = document.createElement("div");
        if (r[2]) d.className = r[2];
        d.innerHTML = "<b></b><span></span>";
        d.querySelector("b").textContent = L(r[0]);
        d.querySelector("span").textContent = L(r[1]);
        box.appendChild(d);
      });
    } };
  }
  function toggle(parent, o) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "btn bench-sw";
    parent.appendChild(b);
    var on = !!o.on;
    function show() { b.setAttribute("aria-pressed", on ? "true" : "false"); b.textContent = L(o.label) + ": " + (on ? (L(o.onText) || "ON") : (L(o.offText) || "OFF")); }
    b.addEventListener("click", function () { on = !on; show(); if (o.onInput) o.onInput(on); });
    show();
    return { el: b, get: function () { return on; }, set: function (v) { on = !!v; show(); if (o.onInput) o.onInput(on); } };
  }
  /* check a typed quantity in an Instr.task: returns true, or a message {en, ar, id}, or false */
  function checkQ(c, id, want, unit, rel) {
    var q = window.Instr.parseQ(String(c.val(id)).replace(/[\u2212\u2013]/g, "-"));
    if (!q) return c.val(id) ? { en: "Write a number, then the unit, for example 4.7 mA.", ar: "اكتب رقماً ثم الوحدة، مثلاً 4.7 mA.", id: "Tulis angka, lalu satuannya, misalnya 4.7 mA." } : false;
    if (q.unit !== unit) return unit ? { en: "The unit should be " + unit + " (with a prefix if you like).", ar: "يجب أن تكون الوحدة " + unit + " (مع بادئة إذا أردت).", id: "Satuannya harus " + unit + " (boleh dengan awalan)." } : { en: "This one has no unit. Write only the number.", ar: "هذه بدون وحدة. اكتب الرقم فقط.", id: "Yang ini tanpa satuan. Tulis angkanya saja." };
    var r = rel || 0.02, near = window.Instr.near;
    if (near(q.v, want, r)) return true;
    if (near(q.v * 1000, want, r) || near(q.v / 1000, want, r)) return { en: "1000 times off: check the prefix.", ar: "الفرق 1000 مرة: افحص البادئة.", id: "Selisih 1000 kali: cek awalannya." };
    if (near(-q.v, want, r)) return { en: "Right size, wrong sign.", ar: "الحجم صحيح والإشارة خاطئة.", id: "Besarnya benar, tandanya salah." };
    return false;
  }
  window.Bench = { checkQ: checkQ, slider: slider, readout: readout, toggle: toggle, E12: E12, E24: E24, series: series, nearestE: nearestE, eng: eng, L: L };
})();

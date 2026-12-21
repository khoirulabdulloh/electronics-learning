/* 16-Electronics header (logo, name, language dropdown) and footer (motto, licence) on every page.
   Needs assets/brand.css. Works with assets/i18n.js (I18N.lang, I18N.langs) and also on English-only pages. */
(function () {
  "use strict";
  var I = window.I18N || {};
  var lang = I.lang || document.documentElement.lang || "en";
  if (lang !== "ar" && lang !== "id") lang = "en";
  var avail = (I.langs && I.langs.length) ? I.langs : [];
  var NAMES = { en: "English", ar: "العربية", id: "Bahasa Indonesia" };
  var CODE = { en: "EN", ar: "ع", id: "ID" };
  var TEXT = {
    en: { home: "16-Electronics home", langs: "Language", motto: "Small steps, made by hand, become real skills.", lic: "Lessons: ", gh: "Source on GitHub" },
    ar: { home: "الصفحة الرئيسية 16-Electronics", langs: "اللغة", motto: "خطوات صغيرة، بيديك، تصنع مهارة حقيقية.", lic: "الدروس: ", gh: "الشيفرة على GitHub" },
    id: { home: "Beranda 16-Electronics", langs: "Bahasa", motto: "Langkah kecil yang dibuat dengan tangan sendiri menjadi keterampilan nyata.", lic: "Pelajaran: ", gh: "Sumber di GitHub" }
  }[lang];

  /* path to the site root, from the location of this script */
  var me = document.currentScript, root = "";
  if (me && me.src) root = me.src.replace(/assets\/brand\.js(\?.*)?$/, "");

  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    (kids || []).forEach(function (c) { e.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return e;
  }
  function store(v) { try { localStorage.setItem("el:lang", v); } catch (e) {} }

  function dropdown() {
    if (avail.length < 2) return null;
    var wrap = el("div", { "class": "brand-lang" });
    var btn = el("button", { type: "button", "aria-haspopup": "true", "aria-expanded": "false", "aria-label": TEXT.langs + ": " + NAMES[lang] });
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>';
    btn.appendChild(document.createTextNode(CODE[lang] + " \u25BE"));
    var ul = el("ul", { role: "list" });
    ul.hidden = true;
    avail.forEach(function (l) {
      var a = el("a", { href: "?lang=" + l + location.hash, hreflang: l }, [NAMES[l]]);
      if (l === lang) a.setAttribute("aria-current", "true");
      a.addEventListener("click", function () { store(l); });
      ul.appendChild(el("li", {}, [a]));
    });
    function open(on) { ul.hidden = !on; btn.setAttribute("aria-expanded", on ? "true" : "false"); }
    btn.addEventListener("click", function (e) { e.stopPropagation(); open(ul.hidden); if (!ul.hidden) { var c = ul.querySelector("a[aria-current]") || ul.querySelector("a"); if (c) c.focus(); } });
    document.addEventListener("click", function (e) { if (!wrap.contains(e.target)) open(false); });
    wrap.addEventListener("keydown", function (e) {
      var links = Array.prototype.slice.call(ul.querySelectorAll("a")), i = links.indexOf(document.activeElement);
      if (e.key === "Escape") { open(false); btn.focus(); }
      else if (e.key === "ArrowDown" && !ul.hidden) { e.preventDefault(); links[(i + 1) % links.length].focus(); }
      else if (e.key === "ArrowUp" && !ul.hidden) { e.preventDefault(); links[(i + links.length - 1) % links.length].focus(); }
      else if (e.key === "ArrowDown" && ul.hidden && document.activeElement === btn) { e.preventDefault(); open(true); links[0].focus(); }
    });
    wrap.appendChild(btn); wrap.appendChild(ul);
    return wrap;
  }

  function build() {
    if (document.querySelector(".brand-top")) return;
    var logo = el("span", { "class": "brand-logo", role: "img", "aria-label": "WorldSkills" });
    var home = el("a", { "class": "brand-name", href: root + "index.html", "aria-label": TEXT.home }, [logo, el("span", { "class": "brand-sep" }), el("b", {}, ["16-Electronics"])]);
    var inner = el("div", { "class": "brand-in" }, [home, el("span", { "class": "brand-sp" })]);
    var dd = dropdown();
    if (dd) inner.appendChild(dd);
    var top = el("header", { "class": "brand-top" }, [inner]);
    document.body.insertBefore(top, document.body.firstChild);

    /* footers that only repeat the licence are replaced by ours; lesson footers stay */
    Array.prototype.slice.call(document.querySelectorAll("footer")).forEach(function (f) {
      if (f.querySelector('a[href*="creativecommons"]')) f.parentNode.removeChild(f);
    });
    var lic = el("div", { "class": "brand-lic" }, [
      el("p", {}, [el("bdi", {}, ["\u00A9 2026 SkillsHUB Electronics"])]),
      (function () {
        var p = el("p", {}, [TEXT.lic]);
        p.appendChild(el("bdi", {}, [el("a", { "class": "ext", href: "https://creativecommons.org/licenses/by-nc/4.0/", target: "_blank", rel: "noopener" }, ["CC BY-NC 4.0"])]));
        p.appendChild(document.createTextNode(" \u00B7 "));
        p.appendChild(el("a", { "class": "ext", href: "https://github.com/khoirulabdulloh/electronics-learning", target: "_blank", rel: "noopener" }, [TEXT.gh]));
        return p;
      })()
    ]);
    var foot = el("footer", { "class": "brand-foot" }, [el("div", { "class": "brand-in" }, [
      el("span", { "class": "brand-logo", role: "img", "aria-label": "WorldSkills" }),
      el("p", { "class": "brand-quote" }, [TEXT.motto]),
      lic
    ])]);
    document.body.appendChild(foot);
  }

  var f = document.createElement("link");
  f.rel = "stylesheet";
  f.href = "https://fonts.googleapis.com/css2?family=Inria+Serif:ital@1&display=swap";
  document.head.appendChild(f);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
})();

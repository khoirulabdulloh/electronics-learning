/* Code tasks with automatic checking ("Your turn" and "Test project").
   Needs assets/arduino-sim.js. A page mounts a task with:

     TaskKit.mount(document.getElementById("t1"), {
       id: "arduino-1-1-turn-print",      // unique, used to save progress
       kind: "turn" | "project",          // project = the test project that completes the lesson
       title: "...", html: "<p>task text</p>",
       starter: "void setup() {\n}\n\nvoid loop() {\n}\n",
       run: { loops: 3, inputs: ["50\n"] },   // how the checker runs the code (virtual time, fast)
       input: true,                       // show a Send box for typing while the code runs live
       hints: ["...", "..."],
       checks: [ { label: "Prints ...", test: function (r) { return true | false | "hint text"; } } ]
     });

   r (given to each test): out, lines (output lines), code, clean (no comments), nostr (no comments, no strings),
   calls { "Serial.println": 2, ... }, funcs [names], ledEvents, ledOn (times the L light went on), warnings, loops.
   parts: [{ type: "led", pin, color, label }, { type: "button", pin }, { type: "sensor", pin, kind: "pot"|"light"|"temp" },
           { type: "buzzer", pin }, { type: "servo", pin }, { type: "motor", en, in1, in2 },
           { type: "lcd" } (16x2 screen), (led/button: pinName "PA5" replaces "pin N" in the label; STM32 pins: ArduinoSim.halPin("PA5")), { type: "seg7", pins: { a: 2, b: 3, ... g: 8 } } (common cathode: HIGH = on), { type: "keypad" } (4x4, click keys)]
   r also has toneAt(pin, ms), notes(pin) [{ t, f, len }], servoAt(pin, ms), servoEvents, toneEvents, lcdAt(ms) ["line 1", "line 2"], lcdEvents.
   run.keys = [[ms, "5"], ...] presses keypad keys in checks. def.monitor = title of the output box (e.g. "UART terminal"), def.ledName = name of the L light (e.g. "LD2").
   r.isrCount = how many times an interrupt function ran (attachInterrupt or HAL_GPIO_EXTI_Callback).
   TaskKit.h has helpers: outIs(text), has(text), count(text), uses(name, min), codeHas(regex), comment(). */
(function () {
  "use strict";
  var S = window.ArduinoSim;
  /* texts: def fields may be plain text or { en, ar, id } (translated pages, assets/i18n.js) */
  var tr = window.EL_TR || function (x) { return x; };
  function L(x) { return window.I18N ? window.I18N.t(x) : (x && typeof x === "object" && x.en !== undefined ? x.en : x); }
  function hex2(v) { return (v < 16 ? "0" : "") + v.toString(16).toUpperCase(); }
  function store(k, v) {
    try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; }
  }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function norm(s) { return s.replace(/\r/g, "").split("\n").map(function (l) { return l.replace(/\s+$/, ""); }).join("\n").replace(/\n+$/, ""); }
  function page() { return location.pathname.split("/").pop() || "index.html"; }

  var h = {
    outIs: function (txt) { return function (r) { return norm(r.out) === norm(txt); }; },
    has: function (txt) { return function (r) { return r.out.indexOf(txt) >= 0; }; },
    count: function (txt) { return function (r) { return r.out.split(txt).length - 1; }; },
    uses: function (name, min) { return function (r) { return (r.calls[name] || 0) >= (min || 1); }; },
    codeHas: function (re) { return function (r) { return re.test(r.nostr); }; },
    comment: function () { return function (r) { return /\/\/|\/\*/.test(r.code.replace(/"(?:[^"\\\n]|\\.)*"/g, "")); }; },
    /* change the starting value of a variable: setVar("score", 30) turns "int score = 72;" into "int score = 30;" */
    setVar: function (name, value) {
      var f = function (code) {
        var re = new RegExp("(\\b(?:int|long|float|byte)\\s+" + name + "\\s*=\\s*)-?[0-9.]+");
        return re.test(code) ? code.replace(re, "$1" + value) : null;
      };
      return f;
    },
    /* test that, with the variable set to value, the output contains text (and nothing else wrong) */
    caseOut: function (name, value, text, opts) {
      return function (r) {
        var rr = r.rerun(h.setVar(name, value), opts);
        if (rr.missing) return "Keep the line that makes " + name + " (for example: int " + name + " = ...;) so the checker can try other values.";
        if (rr.error) return "With " + name + " = " + value + " there is an error: " + rr.error.msg;
        return rr.out.indexOf(text) >= 0 || "With " + name + " = " + value + " the output should contain \"" + text + "\", but it is: " + (rr.lines.join(" / ") || "(nothing)");
      };
    }
  };

  function mount(el, def) {
    var key = "arduino-module:task:" + def.id, codeKey = key + ":code";
    var isProject = def.kind === "project";
    el.classList.add("taskbox");
    if (isProject) el.classList.add("project");
    el.innerHTML =
      '<div class="task-head"><span class="task-kind">' + (isProject ? tr("Test project") : tr("Your turn")) + '</span>' +
      '<h3></h3><span class="task-state" aria-live="polite"></span></div>' +
      '<div class="task-text"></div>' +
      (def.example ? '<div class="task-example"><b>' + (L(def.exampleTitle) || tr("Your output should look like this (example):")) + '</b><pre class="want"></pre>' + (def.exampleNote ? '<p class="note-small"></p>' : "") + "</div>" : "") +
      '<div class="task-req"><b>' + tr("Your code must:") + '</b><ul></ul></div>' + (def.i2c ? '<div class="i2c-panel" aria-label="I2C"></div>' : "") + (def.spi || def.uart ? '<div class="bus-panel" aria-label="' + (def.spi ? "SPI" : "UART") + '"><b class="bus-title"></b><div class="bus-extra"></div><pre class="bus-log" aria-live="off"></pre></div>' : "") +
      '<div class="editor"><pre class="gutter" aria-hidden="true"></pre><div class="code-wrap"><pre class="hl" aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Your code"></textarea></div></div>' +
      '<div class="lab-row">' +
      '<button type="button" class="btn go t-run">' + tr("▶ Run") + '</button>' +
      '<button type="button" class="btn primary t-check">' + tr("✓ Check my code") + '</button>' +
      '<button type="button" class="btn t-hint">' + tr("💡 Hint") + '</button>' +
      '<button type="button" class="btn t-reset">' + tr("⟲ Start again") + '</button></div>' +
      '<div class="task-msg" aria-live="polite"></div>' + (def.parts ? '<div class="board-parts" aria-label="Parts connected to the board"></div>' : "") +
      '<div class="player-mon"><div class="bar"><span>' + (def.plotter ? '<span class="seg mini" role="group" aria-label="Show"><button type="button" class="t-v-mon" aria-pressed="true">Serial Monitor</button><button type="button" class="t-v-plot" aria-pressed="false">Serial Plotter</button></span>' : (def.monitor ? L(def.monitor) : tr("Serial Monitor"))) + '</span><span class="player-led" title="L light">' + (def.ledName || "L") + '</span></div>' +
      '<pre class="t-out"></pre>' + (def.plotter ? '<canvas class="t-plot" width="720" height="240" hidden aria-label="Serial Plotter graph of the numbers printed"></canvas>' : '') +
      (def.input ? '<form class="sendrow"><input class="t-in" autocomplete="off" placeholder="' + tr("Type here while it runs") + '" aria-label="Type to the board"><button class="btn" type="submit">' + tr("Send") + '</button></form>' : "") +
      "</div>";
    el.querySelector("h3").textContent = L(def.title);
    el.querySelector(".task-text").innerHTML = L(def.html) || "";
    if (window.I18N && window.I18N.lang === "ar") { window.I18N.isolate(el.querySelector("h3")); window.I18N.isolate(el.querySelector(".task-text")); }
    if (def.example) {
      el.querySelector(".task-example .want").textContent = L(def.example);
      if (def.exampleNote) el.querySelector(".task-example .note-small").innerHTML = L(def.exampleNote);
    }
    var ul = el.querySelector(".task-req ul");
    def.checks.forEach(function (c) {
      var li = document.createElement("li");
      li.innerHTML = '<span class="mark">○</span><span class="lbl"></span><span class="why"></span>';
      li.querySelector(".lbl").innerHTML = L(c.label);
      ul.appendChild(li);
    });
    var ta = el.querySelector("textarea"), gut = el.querySelector(".gutter"), out = el.querySelector(".t-out"),
        msg = el.querySelector(".task-msg"), led = el.querySelector(".player-led"), state = el.querySelector(".task-state"),
        runBtn = el.querySelector(".t-run"), live = null, hintN = 0, hl = el.querySelector(".hl");
    ta.value = store(codeKey) || def.starter || "";
    /* parts on the board: LEDs show their brightness, buttons can be held down while the code runs */
    var partsBox = el.querySelector(".board-parts"), ledEls = {}, btnPins = [], sensorVals = {}, sensorVolts = {}, sensorNoise = {}, buzzEls = {}, servoEls = {}, motors = [], pinLv = {}, lcdEl = null, segs = [];
    (def.parts || []).forEach(function (p) {
      if (p.type === "led") {
        var s = document.createElement("span");
        s.className = "vled";
        s.style.setProperty("--c", p.color || "#E2412E");
        s.innerHTML = "<i></i><small></small>";
        s.querySelector("small").textContent = L(p.label || "LED") + " · " + (p.pinName || "pin " + p.pin);
        partsBox.appendChild(s);
        ledEls[p.pin] = s;
      } else if (p.type === "button") {
        var b = document.createElement("button");
        b.type = "button"; b.className = "vbtn";
        b.innerHTML = "<i></i><small></small>";
        b.querySelector("small").textContent = L(p.label || "Button") + " · " + (p.pinName || "pin " + p.pin) + " " + tr("(hold)");
        var down = function (e) { if (e) e.preventDefault(); b.classList.add("down"); if (live) live.setButton(p.pin, true); };
        var up = function () { b.classList.remove("down"); if (live) live.setButton(p.pin, false); };
        b.addEventListener("pointerdown", down);
        ["pointerup", "pointerleave", "pointercancel"].forEach(function (ev) { b.addEventListener(ev, up); });
        b.addEventListener("keydown", function (e) { if ((e.key === " " || e.key === "Enter") && !e.repeat) down(e); });
        b.addEventListener("keyup", function (e) { if (e.key === " " || e.key === "Enter") up(); });
        partsBox.appendChild(b);
        btnPins.push(p.pin);
      } else if (p.type === "sensor") {
        /* kind: "pot" (0…1023 directly), "light" (0 dark … 100 bright %), "temp" (°C, TMP36) */
        var w = document.createElement("label");
        w.className = "vsensor";
        var kind = p.kind || "pot";
        var rng = kind === "volts" ? [0, p.max || 5, p.start != null ? p.start : 2.5] : kind === "temp" ? [-10, 50, p.start != null ? p.start : 22] : kind === "light" ? [0, 100, p.start != null ? p.start : 50] : [0, 1023, p.start != null ? p.start : 512];
        w.innerHTML = '<small></small><input type="range"><span class="sv"></span>';
        w.querySelector("small").textContent = (p.label || (kind === "temp" ? "temperature" : kind === "light" ? "light" : "knob")) + " · pin A" + (p.pin - 14);
        var inp = w.querySelector("input");
        inp.min = rng[0]; inp.max = rng[1]; inp.value = rng[2];
        if (kind === "volts") inp.step = "0.01";
        inp.setAttribute("aria-label", w.querySelector("small").textContent);
        var sv = w.querySelector(".sv");
        var toAnalog = function (x) {
          if (kind === "temp") return Math.round((0.5 + x / 100) / 5 * 1023);            // TMP36: 10 mV per °C, 0.5 V at 0 °C
          if (kind === "light") return Math.round(40 + x / 100 * 900);                   // LDR divider: darker = lower
          return +x;
        };
        var show = function () {
          var x = +inp.value, a;
          if (kind === "volts") {
            sv.textContent = x.toFixed(2) + " V";
            sensorVolts[p.pin] = x;
            if (live) live.setVolts(p.pin, x);
            return;
          }
          a = toAnalog(x);
          sv.textContent = (kind === "temp" ? x + " °C" : kind === "light" ? x + " % light" : "") + " → analogRead = " + a;
          sensorVals[p.pin] = a;
          if (live) live.setAnalog(p.pin, a);
        };
        inp.addEventListener("input", show);
        partsBox.appendChild(w);
        show();
        if (kind === "volts" && p.noise) sensorNoise[p.pin] = p.noise;
      } else if (p.type === "buzzer") {
        var bz = document.createElement("span");
        bz.className = "vbuzz";
        bz.innerHTML = '<i><b></b></i><small></small><span class="bf">silent</span><button type="button" class="snd" aria-pressed="true">🔊 Sound on</button>';
        bz.querySelector("small").textContent = (p.label || "Buzzer") + " · pin " + p.pin;
        var sb = bz.querySelector(".snd");
        sb.addEventListener("click", function () { soundOn = !soundOn; sb.setAttribute("aria-pressed", soundOn); sb.textContent = soundOn ? "🔊 Sound on" : "🔇 Sound off"; if (!soundOn) audioStop(); });
        partsBox.appendChild(bz);
        buzzEls[p.pin] = bz;
      } else if (p.type === "servo") {
        var sv2 = document.createElement("span");
        sv2.className = "vservo";
        sv2.innerHTML = '<svg viewBox="0 0 120 80" aria-hidden="true"><path d="M14 70 A46 46 0 0 1 106 70" fill="none" stroke="#C9C2B3" stroke-width="2" stroke-dasharray="3 4"/>' +
          '<text x="104" y="78" font-size="8" fill="#8A8270" text-anchor="middle">0°</text><text x="60" y="12" font-size="8" fill="#8A8270" text-anchor="middle">90°</text><text x="16" y="78" font-size="8" fill="#8A8270" text-anchor="middle">180°</text>' +
          '<rect x="38" y="58" width="44" height="22" rx="3" fill="#2563C9" stroke="#1B2A41" stroke-width="1.5"/>' +
          '<g class="arm"><path d="M60 66 L98 63 a3 3 0 0 1 0 6 L60 74 Z" fill="#F4F1EA" stroke="#1B2A41" stroke-width="1.5"/></g><circle cx="60" cy="70" r="5" fill="#F4F1EA" stroke="#1B2A41" stroke-width="1.5"/></svg><small></small>';
        sv2.querySelector("small").textContent = (p.label || "Servo") + " · pin " + p.pin + " · not attached";
        partsBox.appendChild(sv2);
        servoEls[p.pin] = { el: sv2, label: p.label || "Servo" };
      } else if (p.type === "lcd") {
        lcdEl = document.createElement("span");
        lcdEl.className = "vlcd";
        lcdEl.innerHTML = '<span class="scr" aria-live="off"><span class="ln"></span><span class="ln"></span></span><small></small>';
        lcdEl.querySelector("small").textContent = (p.label || "LCD screen 16×2") + " · I2C (SDA A4, SCL A5)";
        partsBox.appendChild(lcdEl);
      } else if (p.type === "seg7") {
        var sg = document.createElement("span");
        sg.className = "vseg";
        var SEGP = { a: "M14 6 H46 L40 12 H20 Z", b: "M48 8 V40 L42 36 V14 Z", c: "M48 46 V78 L42 72 V50 Z", d: "M14 80 H46 L40 74 H20 Z", e: "M12 46 V78 L18 72 V50 Z", f: "M12 8 V40 L18 36 V14 Z", g: "M14 43 L20 39 H40 L46 43 L40 47 H20 Z" };
        sg.innerHTML = '<svg viewBox="0 0 60 88" aria-hidden="true"><rect width="60" height="88" rx="4" fill="#1B2A41"/>' + Object.keys(SEGP).map(function (k) { return '<path data-s="' + k + '" d="' + SEGP[k] + '"/>'; }).join("") + '<circle data-s="dp" cx="54" cy="80" r="3"/></svg><small></small>';
        sg.querySelector("small").textContent = (p.label || "7-segment") + " · pins " + ["a", "b", "c", "d", "e", "f", "g"].map(function (k) { return p.pins[k]; }).join(", ");
        partsBox.appendChild(sg);
        segs.push({ p: p, el: sg });
      } else if (p.type === "keypad") {
        var kp = document.createElement("span");
        kp.className = "vkeypad";
        var g2 = document.createElement("span"); g2.className = "keys";
        "123A456B789C*0#D".split("").forEach(function (lab) {
          var kb = document.createElement("button");
          kb.type = "button"; kb.textContent = lab; kb.setAttribute("aria-label", "Key " + lab);
          if (/[A-D]/.test(lab)) kb.className = "abc";
          kb.addEventListener("click", function () { if (live) live.pressKey(lab); else { msg.className = "task-msg"; msg.textContent = tr("Press ▶ Run first, then press the keys."); } });
          g2.appendChild(kb);
        });
        kp.appendChild(g2);
        var ks = document.createElement("small"); ks.textContent = (p.label || "Keypad 4×4") + " · click the keys";
        kp.appendChild(ks);
        partsBox.appendChild(kp);
      } else if (p.type === "motor") {
        var mo = document.createElement("span");
        mo.className = "vmotor";
        mo.innerHTML = '<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="36" fill="#E9EDF2" stroke="#1B2A41" stroke-width="2"/><g class="fan">' +
          [0, 120, 240].map(function (a) { return '<path d="M40 40 C30 30 32 10 40 6 C50 10 50 30 40 40 Z" fill="#D9621E" stroke="#1B2A41" stroke-width="1.5" transform="rotate(' + a + ' 40 40)"/>'; }).join("") +
          '</g><circle cx="40" cy="40" r="6" fill="#1B2A41"/></svg><small></small><span class="mf">stopped</span>';
        mo.querySelector("small").textContent = (p.label || "Motor") + " · EN " + p.en + ", IN1 " + p.in1 + ", IN2 " + p.in2;
        partsBox.appendChild(mo);
        motors.push({ p: p, el: mo, fan: mo.querySelector(".fan"), angle: 0, vel: 0 });
      }
    });
    /* sound for the buzzer (Web Audio), quiet square wave like a real piezo */
    var soundOn = true, actx = null, osc = null, gain = null, toneTok = 0;
    function audioStop() { if (osc) { try { osc.stop(); } catch (e) {} osc = null; } }
    function audioTone(f) {
      if (!soundOn || !f) { audioStop(); return; }
      try {
        if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
        if (actx.state === "suspended") actx.resume();
        if (!osc) {
          gain = actx.createGain(); gain.gain.value = 0.04; gain.connect(actx.destination);
          osc = actx.createOscillator(); osc.type = "square"; osc.connect(gain); osc.start();
        }
        osc.frequency.setValueAtTime(f, actx.currentTime);
      } catch (e) { /* no sound in this browser */ }
    }
    var NOTE = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
    function noteName(f) { var n = Math.round(12 * Math.log2(f / 440)) + 57, exact = 440 * Math.pow(2, (n - 57) / 12); return Math.abs(f - exact) / exact < 0.01 ? " (" + NOTE[(n % 12 + 12) % 12] + Math.floor(n / 12) + ")" : ""; }
    function setBuzz(pin, f) {
      var bz = buzzEls[pin];
      if (!bz) return;
      bz.classList.toggle("on", !!f);
      bz.querySelector(".bf").textContent = f ? f + " Hz" + noteName(f) : "silent";
    }
    function onTone(pin, f, dur) {
      if (!buzzEls[pin]) return;
      var tok = ++toneTok;
      setBuzz(pin, f); audioTone(f);
      if (f && dur) setTimeout(function () { if (tok === toneTok) { setBuzz(pin, 0); audioTone(0); } }, dur);
    }
    function setLcd(lines, light) {
      if (!lcdEl) return;
      var ls = lcdEl.querySelectorAll(".ln");
      for (var i = 0; i < 2; i++) ls[i].textContent = lines && lines[i] !== undefined ? lines[i] : "                ";
      lcdEl.classList.toggle("lit", !!light);
    }
    function updSegs() {
      segs.forEach(function (sg) { Object.keys(sg.p.pins).forEach(function (k) { var e = sg.el.querySelector('[data-s="' + k + '"]'); if (e) e.classList.toggle("on", (pinLv[sg.p.pins[k]] || 0) > 0); }); });
    }
    function setServo(pin, angle) {
      var s = servoEls[pin];
      if (!s) return;
      var txt = s.el.querySelector("small");
      if (angle === null || angle === undefined) { txt.textContent = s.label + " · pin " + pin + " · not attached"; return; }
      s.el.querySelector(".arm").style.transform = "rotate(" + (-angle) + "deg)";
      txt.textContent = s.label + " · pin " + pin + " · " + angle + "°";
    }
    function motorState(m) {
      var en = pinLv[m.p.en] || 0, a = pinLv[m.p.in1] ? 1 : 0, b = pinLv[m.p.in2] ? 1 : 0;
      var dir = a === b ? 0 : a ? 1 : -1, speed = dir ? en / 255 : 0;
      return { dir: dir, speed: speed, text: !dir || !en ? "stopped" : (dir > 0 ? "forward ↻" : "backward ↺") + " · speed " + Math.round(speed * 100) + "%" };
    }
    function updMotors() {
      motors.forEach(function (m) { var st = motorState(m); m.vel = st.dir * st.speed; m.el.querySelector(".mf").textContent = st.text; m.el.classList.toggle("on", !!m.vel); });
    }
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches, lastFrame = 0;
    function spin(ts) {
      var dt = lastFrame ? Math.min(0.05, (ts - lastFrame) / 1000) : 0; lastFrame = ts;
      motors.forEach(function (m) { if (!reduce && m.vel) { m.angle = (m.angle + m.vel * 900 * dt) % 360; m.fan.setAttribute("transform", "rotate(" + m.angle.toFixed(1) + " 40 40)"); } });
      if (motors.length && el.isConnected) requestAnimationFrame(spin);
    }
    if (motors.length) requestAnimationFrame(spin);
    function setLed(pin, level) {
      pinLv[pin] = level;
      var s = ledEls[pin];
      if (s) s.style.setProperty("--b", (level / 255).toFixed(2));
      if (motors.length) updMotors();
      if (segs.length) updSegs();
    }
    function resetParts() {
      pinLv = {}; toneTok++; audioStop();
      Object.keys(ledEls).forEach(function (p) { setLed(+p, 0); });
      Object.keys(buzzEls).forEach(function (p) { setBuzz(+p, 0); });
      Object.keys(servoEls).forEach(function (p) { setServo(+p, null); });
      updMotors(); setLcd(null, false); updSegs();
    }
    /* Serial Plotter: every printed line with numbers adds one point per number (several numbers = several lines) */
    var plot = el.querySelector(".t-plot"), plotBuf = "", plotData = [], PCOL = ["#2563C9", "#D9621E", "#1E8C5A", "#7A4BC2"];
    function plotReset() { plotBuf = ""; plotData = []; plotDraw(); }
    function plotFeed(txt) {
      if (!plot) return;
      plotBuf += txt;
      var parts = plotBuf.split("\n");
      plotBuf = parts.pop();
      parts.forEach(function (line) {
        var nums = (line.match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
        if (!nums.length) return;
        plotData.push(nums);
        if (plotData.length > 300) plotData.shift();
      });
      if (!plot.hidden) plotDraw();
    }
    function plotDraw() {
      if (!plot || plot.hidden) return;
      var c = plot.getContext("2d"), W = plot.width, H = plot.height, pad = 34;
      c.clearRect(0, 0, W, H); c.fillStyle = "#fff"; c.fillRect(0, 0, W, H);
      var all = []; plotData.forEach(function (r) { all = all.concat(r); });
      var lo = Math.min(0, Math.min.apply(null, all.length ? all : [0])), hi = Math.max.apply(null, all.length ? all : [1]);
      if (hi === lo) hi = lo + 1;
      c.strokeStyle = "#D3DFEC"; c.fillStyle = "#4A5A72"; c.font = "11px Lexend, sans-serif"; c.lineWidth = 1;
      for (var k = 0; k <= 4; k++) {
        var yv = lo + (hi - lo) * k / 4, yy = H - 10 - (H - 20) * k / 4;
        c.beginPath(); c.moveTo(pad, yy); c.lineTo(W - 6, yy); c.stroke();
        c.fillText(String(Math.round(yv * 10) / 10), 2, yy + 4);
      }
      var n = plotData.length, series = Math.max.apply(null, plotData.map(function (r) { return r.length; }).concat([0]));
      for (var sI = 0; sI < series; sI++) {
        c.strokeStyle = PCOL[sI % PCOL.length]; c.lineWidth = 2; c.beginPath();
        var started = false;
        plotData.forEach(function (r, i) {
          if (r[sI] === undefined) return;
          var x = pad + (W - pad - 6) * (n < 2 ? 0 : i / (n - 1)), y = H - 10 - (H - 20) * (r[sI] - lo) / (hi - lo);
          if (!started) { c.moveTo(x, y); started = true; } else c.lineTo(x, y);
        });
        c.stroke();
      }
      if (!n) { c.fillStyle = "#8C99AB"; c.fillText("Print numbers with Serial.println(...) to see a graph.", pad + 10, H / 2); }
    }
    if (plot) {
      var bMon = el.querySelector(".t-v-mon"), bPlot = el.querySelector(".t-v-plot");
      var view = function (p) {
        bMon.setAttribute("aria-pressed", p ? "false" : "true"); bPlot.setAttribute("aria-pressed", p ? "true" : "false");
        plot.hidden = !p; el.querySelector(".t-out").hidden = p; plotDraw();
      };
      bMon.addEventListener("click", function () { view(false); });
      bPlot.addEventListener("click", function () { view(true); });
    }
    /* I2C panel: every virtual device with its registers ("drawers"), LEDs/switches of the TCA9535, the clock of the DS3231, and a bus log */
    var i2cBox = el.querySelector(".i2c-panel"), i2cIn = {};
    function i2cSpec() {
      return (def.i2c || []).map(function (d) {
        var c = Object.assign({}, d), a = c.addr !== undefined ? c.addr : 0x20;
        if (c.type === "tca9535" && i2cIn[a] !== undefined) c.in1 = i2cIn[a];
        return c;
      });
    }
    function i2cReset() {
      if (!i2cBox) return;
      i2cBox.innerHTML = '<b class="i2c-title">' + tr("I2C bus") + ' · SDA A4 · SCL A5</b><div class="i2c-devs"></div><div class="i2c-log"><small>' + tr("Bus log (newest at the bottom)") + '</small><pre aria-live="off"></pre></div>';
      i2cBox.querySelector(".i2c-log pre").textContent = tr("nothing on the bus yet");
      i2cBox.setAttribute("data-empty", "1");
      i2cSpec().forEach(function (d) { i2cDraw(S.makeI2cDevice(d)); });
    }
    function i2cLogLine(e) {
      if (!i2cBox) return;
      var pre = i2cBox.querySelector(".i2c-log pre");
      if (i2cBox.getAttribute("data-empty")) { pre.textContent = ""; i2cBox.removeAttribute("data-empty"); }
      var line = (e.rw === "W" ? "W → 0x" : "R ← 0x") + hex2(e.addr) + "  " + (e.ack ? (e.bytes.map(hex2).join(" ") || "(—)") : tr("no answer (NACK)"));
      var lines = (pre.textContent ? pre.textContent.split("\n") : []).concat([line]).slice(-8);
      pre.textContent = lines.join("\n");
    }
    function i2cDraw(dev) {
      if (!i2cBox || !dev) return;
      var box = i2cBox.querySelector('.i2c-dev[data-addr="' + dev.addr + '"]');
      if (!box) {
        box = document.createElement("div");
        box.className = "i2c-dev";
        box.setAttribute("data-addr", dev.addr);
        var name = dev.type === "tca9535" ? "TCA9535 IO expander" : dev.type === "ds3231" ? "DS3231 RTC" : dev.type === "mcp4725" ? "MCP4725 DAC" : dev.type === "ads1115" ? "ADS1115 ADC" : "I2C device";
        box.innerHTML = '<b></b><div class="i2c-extra"></div><table class="i2c-regs"><thead><tr><th>' + tr("Drawer") + '</th><th>hex</th><th>bin</th></tr></thead><tbody></tbody></table>';
        box.querySelector("b").textContent = name + " · 0x" + hex2(dev.addr);
        i2cBox.querySelector(".i2c-devs").appendChild(box);
        var ex = box.querySelector(".i2c-extra");
        if (dev.type === "tca9535") {
          ex.innerHTML = '<small>' + tr("Port 0 pins (LEDs)") + '</small><span class="i2c-leds"></span><small>' + tr("Port 1 pins (switches, click to press)") + '</small><span class="i2c-sw"></span>';
          for (var k = 7; k >= 0; k--) {
            var li = document.createElement("i"); li.setAttribute("data-b", k); li.title = "P0." + k;
            li.innerHTML = "<em>" + k + "</em>";
            ex.querySelector(".i2c-leds").appendChild(li);
            (function (bitN) {
              var sw = document.createElement("button"); sw.type = "button"; sw.setAttribute("data-b", bitN); sw.setAttribute("aria-label", "P1." + bitN); sw.setAttribute("aria-pressed", "false");
              sw.innerHTML = "<em>" + bitN + "</em>";
              var a = dev.addr;
              if (i2cIn[a] !== undefined && !(i2cIn[a] & (1 << bitN))) sw.setAttribute("aria-pressed", "true");
              sw.addEventListener("click", function () {
                var cur = i2cIn[a] !== undefined ? i2cIn[a] : 0xFF;
                cur ^= (1 << bitN); i2cIn[a] = cur;
                sw.setAttribute("aria-pressed", cur & (1 << bitN) ? "false" : "true");
                if (live) live.setI2cInput(a, 1, cur);
              });
              ex.querySelector(".i2c-sw").appendChild(sw);
            })(k);
          }
        } else if (dev.type === "ds3231") {
          ex.innerHTML = '<small>' + tr("Clock") + '</small><span class="i2c-clock"></span>';
        } else if (dev.type === "mcp4725") {
          ex.innerHTML = '<small>' + tr("Output voltage") + '</small><span class="i2c-clock"></span>';
        }
      }
      if (dev.type === "mcp4725") i2cBox.querySelector('.i2c-dev[data-addr="' + dev.addr + '"] .i2c-clock').textContent = dev.vout.toFixed(3) + " V  (" + dev.value + " / 4096)";
      var NAMES = dev.type === "tca9535" ? ["Input 0", "Input 1", "Output 0", "Output 1", "Polarity 0", "Polarity 1", "Config 0", "Config 1"]
        : dev.type === "ads1115" ? ["Conversion MSB", "Conversion LSB", "Config MSB", "Config LSB", "Lo thresh MSB", "Lo thresh LSB", "Hi thresh MSB", "Hi thresh LSB"]
        : dev.type === "mcp4725" ? ["Data D11-D4", "Data D3-D0"]
        : dev.type === "ds3231" ? { 0: "Seconds", 1: "Minutes", 2: "Hours", 3: "Day", 4: "Date", 5: "Month", 6: "Year", 14: "Control", 15: "Status", 17: "Temp MSB", 18: "Temp LSB" } : null;
      var rows = "";
      dev.regs.forEach(function (v, r) {
        if (NAMES && !NAMES[r]) return;
        var bin = ("0000000" + v.toString(2)).slice(-8);
        rows += '<tr' + (r === dev.ptr ? ' class="ptr"' : "") + '><td>0x' + hex2(r) + (NAMES ? " " + NAMES[r] : "") + '</td><td>0x' + hex2(v) + '</td><td>' + bin.slice(0, 4) + " " + bin.slice(4) + '</td></tr>';
      });
      box.querySelector("tbody").innerHTML = rows;
      if (dev.type === "tca9535") {
        var p0 = dev.pins(0), cfg0 = dev.regs[6];
        box.querySelectorAll(".i2c-leds i").forEach(function (li) { var b = +li.getAttribute("data-b"); li.classList.toggle("on", !(cfg0 & (1 << b)) && !!(p0 & (1 << b))); li.classList.toggle("in", !!(cfg0 & (1 << b))); });
      } else if (dev.type === "ds3231") {
        var R = dev.regs, hh = R[2] & 0x40 ? hex2(R[2] & 0x1F) : hex2(R[2] & 0x3F), ap = R[2] & 0x40 ? (R[2] & 0x20 ? " PM" : " AM") : "";
        box.querySelector(".i2c-clock").textContent = hh + ":" + hex2(R[1]) + ":" + hex2(R[0]) + ap + "  20" + hex2(R[6]) + "-" + hex2(R[5] & 0x1F) + "-" + hex2(R[4]);
      }
    }
    var i2cTimer = null;
    function i2cShow(e, devs) {
      if (e) i2cLogLine(e);
      if (!i2cTimer) i2cTimer = setTimeout(function () { i2cTimer = null; Object.keys(devs).forEach(function (a) { var d = devs[a]; if (d.sync && live) d.sync(live.machine.time); i2cDraw(d); }); }, 60);
    }
    /* the clock keeps running while the code runs */
    if (def.i2c) setInterval(function () { if (live && el.isConnected) { var m = live.machine; Object.keys(m.i2cDevs).forEach(function (a) { var d = m.i2cDevs[a]; if (d.type === "ds3231") { d.sync(m.time); i2cDraw(d); } }); } }, 500);
    i2cReset();
    /* SPI / UART panel: a log of what goes over the wires, and the LEDs of a shift register */
    var busBox = el.querySelector(".bus-panel"), busTimer = null;
    function hexs(a) { return a.map(hex2).join(" "); }
    function busReset() {
      if (!busBox) return;
      busBox.querySelector(".bus-title").textContent = def.spi ? tr("SPI bus") + " · SCK 13 · MOSI 11 · MISO 12" : tr("UART") + " · TX / RX";
      busBox.querySelector(".bus-log").textContent = tr("nothing on the wires yet");
      busBox.querySelector(".bus-extra").innerHTML = "";
      busBox.setAttribute("data-empty", "1");
    }
    function busSpi(frames, devs) {
      if (!busBox || !def.spi) return;
      var rows = frames.slice(-7).map(function (f) { return "CS " + (f.cs > 99 ? "P" + String.fromCharCode(65 + Math.floor((f.cs - 100) / 16)) + (f.cs - 100) % 16 : f.cs) + "  ▸ " + tr("sent") + ": " + (hexs(f.mosi) || "—") + "   ◂ " + tr("got") + ": " + (hexs(f.miso) || "—"); });
      var pre = busBox.querySelector(".bus-log");
      pre.textContent = rows.length ? rows.join("\n") : tr("nothing on the wires yet");
      var ex = busBox.querySelector(".bus-extra"), html = "";
      (devs || []).forEach(function (d) {
        if (d.type === "sr595") {
          html += '<small>74HC595 · ' + tr("outputs (latched when CS goes HIGH)") + '</small><span class="i2c-leds">';
          for (var k = 7; k >= 0; k--) html += '<i class="' + ((d.out[d.out.length - 1] >> k) & 1 ? "on" : "") + '"><em>' + k + "</em></i>";
          html += "</span>";
        }
      });
      ex.innerHTML = html;
    }
    function busUart(log) {
      if (!busBox || !def.uart) return;
      var groups = [];
      log.slice(-120).forEach(function (e) {
        var g = groups[groups.length - 1];
        if (!g || g.dir !== e.dir) { g = { dir: e.dir, s: "" }; groups.push(g); }
        g.s += e.b === 13 ? "\\r" : e.b === 10 ? "\\n" : e.b >= 32 && e.b < 127 ? String.fromCharCode(e.b) : "<" + hex2(e.b) + ">";
      });
      busBox.querySelector(".bus-log").textContent = groups.length ? groups.slice(-8).map(function (g) { return (g.dir === "tx" ? "▸ " + tr("sent") + ":  " : "◂ " + tr("got") + ":   ") + g.s; }).join("\n") : tr("nothing on the wires yet");
    }
    function busShow(kind, a, b) {
      if (busTimer) return;
      busTimer = setTimeout(function () { busTimer = null; if (kind === "spi") busSpi(a, b); else busUart(a); }, 60);
    }
    busReset();
    resetParts();
    function gutter(errLine) {
      var n = ta.value.split("\n").length, s = "";
      for (var i = 1; i <= n; i++) s += (i === errLine ? '<b class="err">' + i + "</b>" : i) + "\n";
      gut.innerHTML = s;
      gut.scrollTop = ta.scrollTop;
      /* coloured copy of the code behind the (transparent) textarea */
      hl.innerHTML = (window.highlightArduino ? window.highlightArduino(ta.value) : esc(ta.value)) + "\n ";
      hl.scrollTop = ta.scrollTop; hl.scrollLeft = ta.scrollLeft;
    }
    function fit() { ta.rows = Math.min(Math.max(ta.value.split("\n").length + 1, 6), 28); }
    function showDone(done) {
      state.textContent = done ? tr("✓ Done") : "";
      el.classList.toggle("done", !!done);
    }
    showDone(store(key) === "done");
    gutter(); fit();
    ta.addEventListener("input", function () { store(codeKey, ta.value); gutter(); fit(); });
    ta.addEventListener("scroll", function () { gut.scrollTop = ta.scrollTop; hl.scrollTop = ta.scrollTop; hl.scrollLeft = ta.scrollLeft; });
    ta.addEventListener("keydown", function (e) {
      if (e.key === "Tab" && !e.shiftKey) {
        e.preventDefault();
        ta.setRangeText("  ", ta.selectionStart, ta.selectionEnd, "end");
        ta.dispatchEvent(new Event("input"));
      } else if (e.key === "Enter") {
        var before = ta.value.slice(0, ta.selectionStart), ind = /(^|\n)([ \t]*)[^\n]*$/.exec(before)[2];
        if (/\{\s*$/.test(before)) ind += "  ";
        e.preventDefault();
        ta.setRangeText("\n" + ind, ta.selectionStart, ta.selectionEnd, "end");
        ta.dispatchEvent(new Event("input"));
      }
    });
    function stopLive() {
      if (live) { live.stop(); live = null; }
      toneTok++; audioStop();
      runBtn.textContent = tr("▶ Run"); runBtn.className = "btn go t-run";
    }
    function showError(err) {
      gutter(err.line);
      msg.className = "task-msg bad";
      msg.innerHTML = "<b>" + (err.line ? tr("Line {n}: ", { n: err.line }) : "") + "</b>" + esc(err.msg);
    }
    function marks(results) {
      ul.querySelectorAll("li").forEach(function (li, i) {
        var r = results ? results[i] : null;
        li.className = r === null ? "" : r === true ? "ok" : "no";
        li.querySelector(".mark").textContent = r === null ? "○" : r === true ? "✓" : "✗";
        li.querySelector(".why").textContent = typeof r === "string" ? " " + r : "";
      });
    }
    runBtn.addEventListener("click", function () {
      if (live) { stopLive(); msg.className = "task-msg"; msg.textContent = tr("Stopped."); return; }
      var c = S.compile(ta.value);
      out.textContent = ""; led.classList.remove("on"); marks(null); resetParts(); plotReset(); i2cReset(); busReset();
      if (!c.ok) { showError(c.error); return; }
      gutter();
      msg.className = "task-msg"; msg.textContent = tr("Running… press Stop to end.") + (def.input ? tr(" Type in the box below the Serial Monitor.") : "") + (btnPins.length ? tr(" Hold a button down to press it.") : "");
      runBtn.textContent = tr("■ Stop"); runBtn.className = "btn stop t-run";
      live = S.runLive(c.prog, {
        buttons: btnPins,
        sensors: Object.keys(sensorVals).map(function (k) { return { pin: +k, value: sensorVals[k] }; }).concat(Object.keys(sensorVolts).map(function (k) { return { pin: +k, volts: sensorVolts[k] }; })),
        volts: def.volts, vnoise: Object.assign({}, def.vnoise || {}, sensorNoise), spi: def.spi, uart: def.uart,
        onSpi: function (f, d) { busShow("spi", f, d); }, onUart: function (l) { busShow("uart", l); },
        onI2cChange: function (d) { if (d.type === "mcp4725") i2cDraw(d); },
        noise: (def.parts || []).reduce(function (o, p) { if (p.type === "sensor" && p.noise) o[p.pin] = p.noise; return o; }, {}),
        onPin: setLed, onTone: onTone, onServo: setServo, onLcd: setLcd,
        i2c: i2cSpec(), onI2c: i2cShow,
        onOut: function (s) { plotFeed(s); out.textContent += s; if (out.textContent.length > 20000) out.textContent = out.textContent.slice(-15000); out.scrollTop = out.scrollHeight; },
        onLed: function (on) { led.classList.toggle("on", on); },
        onNote: function (n) { out.textContent += "[" + n + "]\n"; },
        onEnd: function (err, why) {
          live = null; runBtn.textContent = tr("▶ Run"); runBtn.className = "btn go t-run"; toneTok++; audioStop();
          if (err) showError(err);
          else if (why === "time") { msg.className = "task-msg"; msg.textContent = tr("Stopped after 2 minutes."); }
        }
      });
    });
    var form = el.querySelector(".sendrow");
    if (form) form.addEventListener("submit", function (e) {
      e.preventDefault();
      var inp = el.querySelector(".t-in");
      if (live && inp.value !== "") { live.send(inp.value + "\n"); out.textContent += "> " + inp.value + "\n"; }
      else if (!live) { msg.className = "task-msg"; msg.textContent = tr("Press ▶ Run first, then type."); }
      inp.value = ""; inp.focus();
    });
    el.querySelector(".t-check").addEventListener("click", function () {
      stopLive();
      var c = S.compile(ta.value);
      out.textContent = ""; led.classList.remove("on");
      if (!c.ok) { showError(c.error); marks(def.checks.map(function () { return false; })); return; }
      gutter();
      var run = def.run || {};
      function fastOpts(o) {
        o = o || {};
        return { loops: o.loops || run.loops || 3, inputs: o.inputs || run.inputs, inputAtStart: run.inputAtStart, maxMs: run.maxMs,
          buttons: btnPins, presses: o.presses || run.presses, untilMs: o.untilMs || run.untilMs, endAtMs: o.endAtMs || run.endAtMs, analog: o.analog || run.analog, keys: o.keys || run.keys,
          i2c: o.i2c || run.i2c || def.i2c, spi: o.spi || run.spi || def.spi, uart: o.uart || run.uart || def.uart,
          volts: Object.assign({}, sensorVolts, def.volts || {}, run.volts || {}, o.volts || {}),
          vnoise: o.vnoise || run.vnoise || def.vnoise, aref: o.aref || run.aref };
      }
      var res = S.runFast(c.prog, fastOpts());
      out.textContent = res.out;
      plotReset(); plotFeed(res.out + "\n");
      resetParts();
      Object.keys(ledEls).forEach(function (p) { setLed(+p, res.levelAt(+p, res.time)); });
      motors.forEach(function (m) { [m.p.en, m.p.in1, m.p.in2].forEach(function (pn) { setLed(pn, res.levelAt(pn, res.time)); }); });
      Object.keys(buzzEls).forEach(function (p) { setBuzz(+p, res.toneAt(+p, res.time)); });
      Object.keys(servoEls).forEach(function (p) { setServo(+p, res.servoAt(+p, res.time)); });
      segs.forEach(function (sg) { Object.keys(sg.p.pins).forEach(function (k) { setLed(sg.p.pins[k], res.levelAt(sg.p.pins[k], res.time)); }); });
      if (lcdEl) { var le = res.lcdEvents[res.lcdEvents.length - 1]; setLcd(le ? le.lines : null, le ? le.light : false); }
      if (res.warnings.indexOf("serial") >= 0) out.textContent += tr("[Nothing is shown: Serial.begin(9600); is missing in setup().]") + "\n";
      if (def.spi) busSpi(res.spiFrames, [0, 1, 2, 3].map(function (i) { return res.spiDev(i); }).filter(Boolean));
      if (def.uart) busUart(res.uartLog);
      if (def.i2c) { i2cReset(); res.i2cLog.slice(-8).forEach(function (e) { i2cLogLine(e); }); (run.i2c || def.i2c).forEach(function (d) { i2cDraw(res.i2cDev(d.addr !== undefined ? d.addr : (d.type === "ds3231" ? 0x68 : 0x20))); }); }
      var last = res.ledEvents.filter(function (e) { return e.pin === 13; }).pop();
      led.classList.toggle("on", !!(last && last.v));
      if (res.error) { showError(res.error); marks(def.checks.map(function () { return false; })); return; }
      var lines = norm(res.out).split("\n");
      var r = {
        out: res.out, lines: res.out ? lines : [], code: ta.value, clean: S.stripComments(ta.value), nostr: S.stripStrings(ta.value),
        calls: c.prog.calls, funcs: Object.keys(c.prog.funcs), ledEvents: res.ledEvents,
        ledOn: res.ledEvents.filter(function (e) { return e.pin === 13 && e.v; }).length,
        warnings: res.warnings, loops: res.loops, stuck: res.stuck, time: res.time, modes: res.modes,
        levelAt: res.levelAt, onCount: res.onCount, pinEvents: res.pinEvents,
        toneAt: res.toneAt, notes: res.notes, servoAt: res.servoAt, servoEvents: res.servoEvents, toneEvents: res.toneEvents,
        lcdAt: res.lcdAt, lcdEvents: res.lcdEvents, i2cLog: res.i2cLog, i2cDev: res.i2cDev, isrCount: res.isrCount,
        spiFrames: res.spiFrames, spiLost: res.spiLost, spiDev: res.spiDev, uartLog: res.uartLog, uartDev: res.uartDev, vref: res.vref, adcReads: res.adcReads
      };
      /* run the student's code again with a change (e.g. another value), to test other cases */
      r.rerun = function (change, opts) {
        var src = change(ta.value);
        if (src === null || src === ta.value && change.mustChange) return { missing: true, out: "", lines: [], ledOn: 0, ledEvents: [] };
        var c2 = S.compile(src);
        if (!c2.ok) return { error: c2.error, out: "", lines: [], ledOn: 0, ledEvents: [] };
        var o = opts || {};
        var rr = S.runFast(c2.prog, fastOpts(o));
        rr.lines = rr.out ? norm(rr.out).split("\n").map(function (l) { return l.trim(); }) : [];
        rr.ledOn = rr.ledEvents.filter(function (e) { return e.pin === 13 && e.v; }).length;
        rr.ledLast = (rr.ledEvents.filter(function (e) { return e.pin === 13; }).pop() || { v: 0 }).v;
        return rr;
      };
      r.ledLast = last ? last.v : 0;
      var results = def.checks.map(function (ch) {
        try { var v = ch.test(r); if (v && typeof v === "object") v = L(v); return v === true ? true : (typeof v === "string" ? v : false); } catch (e) { return false; }
      });
      marks(results);
      var ok = results.every(function (x) { return x === true; });
      if (res.stuck) {
        msg.className = "task-msg bad";
        msg.innerHTML = "<b>" + tr("Your code never finishes.") + "</b> " + tr("Is there an endless loop (a while or for that never stops)?");
      } else if (ok) {
        msg.className = "task-msg good";
        msg.innerHTML = isProject ? "<b>" + tr("🎉 Test project passed!") + "</b> " + tr("This lesson is marked as done. Great work!") : "<b>" + tr("✓ Well done!") + "</b> " + tr("Everything is correct. Try it in Tinkercad or on your board too.");
        store(key, "done");
        if (isProject) store("arduino-module:lesson-done:" + page(), "done");
        showDone(true);
      } else {
        var n = results.filter(function (x) { return x !== true; }).length;
        msg.className = "task-msg bad";
        msg.innerHTML = "<b>" + tr(n > 1 ? "Not yet: {n} things to fix." : "Not yet: {n} thing to fix.", { n: n }) + "</b> " + tr("Look at the ✗ marks above. Compare your output with what the task asks.");
      }
    });
    el.querySelector(".t-hint").addEventListener("click", function () {
      var hs = def.hints || [];
      msg.className = "task-msg";
      msg.innerHTML = hs.length ? "<b>" + tr("Hint {i} of {n}:", { i: hintN % hs.length + 1, n: hs.length }) + "</b> " + L(hs[hintN % hs.length]) : tr("No hints for this task.");
      hintN++;
    });
    el.querySelector(".t-reset").addEventListener("click", function () {
      if (ta.value !== (def.starter || "") && !window.confirm(tr("Start again? Your code in this box will be replaced by the starting code."))) return;
      stopLive();
      ta.value = def.starter || ""; store(codeKey, ta.value);
      out.textContent = ""; msg.className = "task-msg"; msg.textContent = ""; marks(null); gutter(); fit();
    });
  }

  window.TaskKit = { mount: mount, h: h };
})();

/* Overlap scan for the Electronics Learning site.
   Run inside a page of the site served by a local server (e.g. http://localhost:8766/index.html):
   paste this whole file into the browser console, or with Claude's javascript_tool run:
     await eval(await (await fetch('tools/overlap-scan.js?v=' + Date.now())).text())
   It returns a text report.

   For each page it opens the page in a hidden iframe at the given widths, switches on "Show all parts",
   opens every step-through frame and tab panel, then reports:
     - SVG <text> labels that overlap each other
     - boxes whose text spills out (buttons, menu pills, answers, cards ...)
     - pages wider than the screen (sideways scroll)
     - "Show answer" buttons that cover question text
   Add new pages to PAGES. Set window.SCAN_ONLY = "5-1" first to scan only matching pages. */
(async function () {
  const PAGES = [
    "index.html",
    "basics/index.html",
    "basics/1-basic-electronics.html",
    "basics/2-resistors-series-parallel.html",
    "basics/capacitor-lab.html",
    "basics/1-ohm-law.html", "basics/2-series-parallel.html", "basics/3-kvl-divider.html", "basics/4-kcl.html", "basics/5-power-law.html", "basics/6-capacitor.html", "basics/7-led.html", "basics/8-diodes.html", "basics/9-transistor-switching.html", "basics/10-555-timer.html", "analog/index.html", "analog/1-op-amps.html", "power/index.html", "power/1-rectifier.html", "power/2-regulators.html", "power/3-amplifier.html", "power/4-power-mosfet.html", "power/5-inductor-buck.html", "power/index.html?lang=ar", "power/1-rectifier.html?lang=ar", "power/2-regulators.html?lang=ar", "power/3-amplifier.html?lang=ar", "power/4-power-mosfet.html?lang=ar", "power/5-inductor-buck.html?lang=ar", "power/index.html?lang=id", "power/1-rectifier.html?lang=id", "power/2-regulators.html?lang=id", "power/3-amplifier.html?lang=id", "power/4-power-mosfet.html?lang=id", "power/5-inductor-buck.html?lang=id", "digital/index.html", "digital/1-digital-logic.html", "basics/1-ohm-power-kirchhoff.html?lang=ar", "basics/2-passive-parts-and-rc.html?lang=ar", "basics/3-diodes-and-transistor-switches.html?lang=ar", "basics/4-555-timer-and-pwm.html?lang=ar", "analog/index.html?lang=ar", "analog/1-op-amps.html?lang=ar", "digital/index.html?lang=ar", "digital/1-digital-logic.html?lang=ar", "basics/1-ohm-power-kirchhoff.html?lang=id", "basics/2-passive-parts-and-rc.html?lang=id", "basics/3-diodes-and-transistor-switches.html?lang=id", "basics/4-555-timer-and-pwm.html?lang=id", "analog/index.html?lang=id", "analog/1-op-amps.html?lang=id", "digital/index.html?lang=id", "digital/1-digital-logic.html?lang=id", "basics/index.html?lang=ar", "basics/index.html?lang=id",
    "arduino/index.html",
    "arduino/0-1-install-arduino-ide.html",
    "arduino/0-2-tinkercad-first-simulation.html",
    "arduino/0-3-board-and-breadboard.html",
    "arduino/1-1-talk-to-your-computer.html",
    "arduino/1-2-variables-and-maths.html",
    "arduino/1-3-making-decisions.html",
    "arduino/1-4-loops.html",
    "arduino/1-5-type-to-your-board.html",
    "arduino/1-6-your-own-functions.html",
    "arduino/2-1-first-led-circuit.html",
    "arduino/2-2-traffic-light.html",
    "arduino/2-3-dimming-with-pwm.html",
    "arduino/2-4-push-button.html",
    "arduino/2-5-switch-bouncing.html",
    "arduino/3-1-turn-a-knob.html", "arduino/3-2-light-sensor.html", "arduino/3-3-temperature-sensor.html", "arduino/3-4-make-readings-useful.html",
    "arduino/4-1-buzzer-beeps.html", "arduino/4-2-play-a-tune.html", "arduino/4-3-servo-motor.html", "arduino/4-4-dc-motor.html",
    "arduino/5-1-lcd-screen.html", "arduino/5-2-seven-segment.html", "arduino/5-3-joystick.html", "arduino/5-4-keypad.html",
    "arduino/6-1-reaction-game.html", "arduino/6-2-room-monitor.html", "arduino/6-3-keypad-safe.html",
    "contest/index.html", "contest/1-marking-and-evidence.html", "contest/2-task-map.html", "contest/3-mock-test.html",
    "contest/index.html?lang=ar", "contest/1-marking-and-evidence.html?lang=ar", "contest/2-task-map.html?lang=ar", "contest/3-mock-test.html?lang=ar",
    "contest/index.html?lang=id", "contest/1-marking-and-evidence.html?lang=id", "contest/2-task-map.html?lang=id", "contest/3-mock-test.html?lang=id",
    "embedded/index.html", "embedded/1-bits-and-registers.html", "embedded/2-i2c-without-a-library.html", "embedded/3-state-machines.html", "embedded/4-code-that-never-waits.html", "embedded/5-stm32-hal.html", "embedded/6-spi.html", "embedded/7-uart.html", "embedded/8-adc-dac.html",
    "embedded/index.html?lang=ar", "embedded/1-bits-and-registers.html?lang=ar", "embedded/2-i2c-without-a-library.html?lang=ar", "embedded/3-state-machines.html?lang=ar", "embedded/4-code-that-never-waits.html?lang=ar", "embedded/5-stm32-hal.html?lang=ar", "embedded/6-spi.html?lang=ar", "embedded/7-uart.html?lang=ar", "embedded/8-adc-dac.html?lang=ar",
    "embedded/index.html?lang=id", "embedded/1-bits-and-registers.html?lang=id", "embedded/2-i2c-without-a-library.html?lang=id", "embedded/3-state-machines.html?lang=id", "embedded/4-code-that-never-waits.html?lang=id", "embedded/5-stm32-hal.html?lang=id", "embedded/6-spi.html?lang=id", "embedded/7-uart.html?lang=id", "embedded/8-adc-dac.html?lang=id",
    "instruments/index.html", "instruments/1-lab-safety-and-power-supply.html", "instruments/2-multimeter.html", "instruments/3-oscilloscope-show-a-signal.html", "instruments/4-oscilloscope-measure.html", "instruments/5-function-generator.html", "instruments/6-measurement-evidence.html", "instruments/index.html?lang=ar", "instruments/1-lab-safety-and-power-supply.html?lang=ar", "instruments/2-multimeter.html?lang=ar", "instruments/3-oscilloscope-show-a-signal.html?lang=ar", "instruments/4-oscilloscope-measure.html?lang=ar", "instruments/5-function-generator.html?lang=ar", "instruments/6-measurement-evidence.html?lang=ar", "instruments/index.html?lang=id", "instruments/1-lab-safety-and-power-supply.html?lang=id", "instruments/2-multimeter.html?lang=id", "instruments/3-oscilloscope-show-a-signal.html?lang=id", "instruments/4-oscilloscope-measure.html?lang=id", "instruments/5-function-generator.html?lang=id", "instruments/6-measurement-evidence.html?lang=id",
    "design/index.html", "design/1-read-a-schematic.html", "design/2-draw-a-good-schematic.html", "design/3-ltspice-first-simulation.html", "design/4-ltspice-competition-format.html", "design/5-pcb-basics.html", "design/6-footprints-from-datasheet.html", "design/7-pcb-production.html", "design/index.html?lang=ar", "design/1-read-a-schematic.html?lang=ar", "design/2-draw-a-good-schematic.html?lang=ar", "design/3-ltspice-first-simulation.html?lang=ar", "design/4-ltspice-competition-format.html?lang=ar", "design/5-pcb-basics.html?lang=ar", "design/6-footprints-from-datasheet.html?lang=ar", "design/7-pcb-production.html?lang=ar", "design/index.html?lang=id", "design/1-read-a-schematic.html?lang=id", "design/2-draw-a-good-schematic.html?lang=id", "design/3-ltspice-first-simulation.html?lang=id", "design/4-ltspice-competition-format.html?lang=id", "design/5-pcb-basics.html?lang=id", "design/6-footprints-from-datasheet.html?lang=id", "design/7-pcb-production.html?lang=id", "assembly/index.html", "assembly/1-ipc-standards.html", "assembly/2-through-hole-soldering.html", "assembly/3-cleaning.html", "assembly/4-testing-after-assembly.html", "assembly/5-smd-soldering.html", "assembly/6-wires-cables-connectors.html", "assembly/index.html?lang=ar", "assembly/1-ipc-standards.html?lang=ar", "assembly/2-through-hole-soldering.html?lang=ar", "assembly/3-cleaning.html?lang=ar", "assembly/4-testing-after-assembly.html?lang=ar", "assembly/5-smd-soldering.html?lang=ar", "assembly/6-wires-cables-connectors.html?lang=ar", "assembly/index.html?lang=id", "assembly/1-ipc-standards.html?lang=id", "assembly/2-through-hole-soldering.html?lang=id", "assembly/3-cleaning.html?lang=id", "assembly/4-testing-after-assembly.html?lang=id", "assembly/5-smd-soldering.html?lang=id", "assembly/6-wires-cables-connectors.html?lang=id", "faults/index.html", "faults/1-expected-values.html", "faults/2-find-the-fault.html", "faults/3-record-evidence.html", "faults/4-repair.html", "faults/5-modification.html", "faults/6-digital-faults.html", "faults/7-mock-test.html", "faults/index.html?lang=ar", "faults/1-expected-values.html?lang=ar", "faults/2-find-the-fault.html?lang=ar", "faults/3-record-evidence.html?lang=ar", "faults/4-repair.html?lang=ar", "faults/5-modification.html?lang=ar", "faults/6-digital-faults.html?lang=ar", "faults/7-mock-test.html?lang=ar", "faults/index.html?lang=id", "faults/1-expected-values.html?lang=id", "faults/2-find-the-fault.html?lang=id", "faults/3-record-evidence.html?lang=id", "faults/4-repair.html?lang=id", "faults/5-modification.html?lang=id", "faults/6-digital-faults.html?lang=id", "faults/7-mock-test.html?lang=id"
  ];
  /* Arduino, the dashboard and the older basics pages are three-language too: scan their ar and id versions */
  PAGES.filter((p) => p.indexOf("?lang=") < 0 && (p.indexOf("arduino/") === 0 || p === "index.html" || p === "basics/capacitor-lab.html")).forEach((p) => { PAGES.push(p + "?lang=ar", p + "?lang=id"); });
  if (window.SCAN_ONLY) PAGES.splice(0, PAGES.length, ...PAGES.filter((p) => p.indexOf(window.SCAN_ONLY) >= 0));   // optional: scan only matching pages
  const WIDTHS = [900, 375];
  const root = location.origin + "/";
  const report = [];
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  for (const w of WIDTHS) {
    for (const p of PAGES) {
      const f = document.createElement("iframe");
      f.style.cssText = "position:fixed;left:0;top:0;width:" + w + "px;height:900px;opacity:0;pointer-events:none";
      f.src = root + p + (p.indexOf("?") >= 0 ? "&" : "?") + "scan=" + Math.random();
      document.body.appendChild(f);
      await new Promise((r) => (f.onload = r));
      await wait(700);
      const d = f.contentDocument, win = f.contentWindow;
      d.body.classList.add("showall");
      d.querySelectorAll(".stepper .frame, .paths .panel").forEach((x) => (x.style.display = "block"));
      await wait(200);
      const tag = w + "px " + p;
      if (d.documentElement.scrollWidth > w + 1) report.push(tag + ": page wider than screen (" + d.documentElement.scrollWidth + "px)");
      d.querySelectorAll("svg").forEach((svg, si) => {
        const ts = [...svg.querySelectorAll("text")].filter((t) => t.textContent.trim() && t.getBoundingClientRect().width > 0);
        for (let i = 0; i < ts.length; i++) for (let j = i + 1; j < ts.length; j++) {
          const a = ts[i].getBoundingClientRect(), b = ts[j].getBoundingClientRect();
          const ix = Math.min(a.right, b.right) - Math.max(a.left, b.left), iy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (ix > 1 && iy > 1) report.push(tag + " svg#" + si + ': "' + ts[i].textContent.trim().slice(0, 25) + '" overlaps "' + ts[j].textContent.trim().slice(0, 25) + '"');
        }
      });
      d.querySelectorAll("summary, .btn, .toc a, .lesson-card, .track, td, .info, .card, .need div, .words li, .partnav, .progress .lbl, .topbar, .bigbtn").forEach((e) => {
        if (e.closest(".toc") && w < 761) return; // the menu scrolls sideways on phones on purpose
        if (e.scrollWidth > e.clientWidth + 2) report.push(tag + ": text spills out of " + e.tagName.toLowerCase() + ' "' + e.textContent.trim().slice(0, 30) + '"');
      });
      d.querySelectorAll("summary").forEach((s) => {
        const after = win.getComputedStyle(s, "::after");
        if (after.position !== "absolute") return;
        const r = s.getBoundingClientRect(), range = d.createRange();
        range.selectNodeContents(s);
        const rects = [...range.getClientRects()];
        const rtl = win.getComputedStyle(s).direction === "rtl";
        const hit = rtl ? Math.min(...rects.map((x) => x.left)) < r.left + parseFloat(after.left) + parseFloat(after.width) + 4
                        : Math.max(...rects.map((x) => x.right)) > r.right - parseFloat(after.right) - parseFloat(after.width) - 4;
        if (hit) report.push(tag + ': "Show answer" covers "' + s.textContent.trim().slice(0, 30) + '"');
      });
      // HTML: any floated or absolutely placed element (badge, tag, button) that covers text in its parent
      d.querySelectorAll(".wrap *").forEach((e) => {
        const cs = win.getComputedStyle(e);
        if (cs.float === "none" && cs.position !== "absolute") return;
        if (e.closest("svg") || cs.display === "none" || !e.getClientRects().length) return;
        const box = e.getBoundingClientRect();
        const p = e.parentElement && (e.parentElement.closest("pre, p, li, td, summary, div, section") || e.parentElement);
        if (!p || box.width < 2) return;
        const walker = d.createTreeWalker(p, NodeFilter.SHOW_TEXT);
        let n;
        while ((n = walker.nextNode())) {
          if (e.contains(n) || !n.textContent.trim()) continue;
          const rg = d.createRange(); rg.selectNodeContents(n);
          for (const r of rg.getClientRects()) {
            const ix = Math.min(r.right, box.right) - Math.max(r.left, box.left), iy = Math.min(r.bottom, box.bottom) - Math.max(r.top, box.top);
            if (ix > 2 && iy > 2) { report.push(tag + ': "' + e.textContent.trim().slice(0, 20) + '" covers text "' + n.textContent.trim().slice(0, 25) + '"'); return; }
          }
        }
      });
      f.remove();
    }
  }
  return report.length ? report.join("\n") : "No overlap problems found (" + PAGES.length + " pages x " + WIDTHS.join("/") + " px).";
})();

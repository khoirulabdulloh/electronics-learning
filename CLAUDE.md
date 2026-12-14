# CLAUDE.md - Electronics Learning (student website)

Static website of hands-on electronics lessons for beginners (about Grade 7). Published with GitHub Pages:
https://khoirulabdulloh.github.io/electronics-learning/ (repo `khoirulabdulloh/electronics-learning`, branch `main`, folder `/`).

## Working with the user
- The user writes **Indonesian**: reply in Indonesian. All page text, code, comments and docs are in **English**.
  Exception (user, 2026-12-13): the **Embedded patterns** course (`embedded/`) is in **three languages** (English, Arabic, Indonesian), see "Languages" below. The older courses stay English until the user decides otherwise.
- Page text: short sentences, simple words, explain every new term once (word bank). Very hands-on; only the theory the project needs.
- For bigger new features, suggest options first and let the user choose.
- The site will grow beyond Arduino (basic electronics, Arduino, ARM later). Never name or structure things as Arduino-only.

## Layout
| Path | What |
|---|---|
| `index.html` | Dashboard: one card per course. A course that is not built yet is a `div.track.soon` card ("Coming soon"). |
| `assets/style.css` | Shared design: light theme, Lexend, grid-paper background, colour tokens on `:root`. |
| `assets/common.js` | Shared behaviour: one part per screen, step-throughs (`.stepper`/`.frame`), click-to-explore pictures (`.explore` + `g.hs[data-title][data-text]`), checklists (`ul.checklist[data-key]`), code colouring + Copy (`pre[data-hl]`), **code player** (`div[data-player]` with a `<script type="application/json">` of `code` lines and `steps` {line, out, vars, led, note}; runs code line by line with variables, Serial Monitor and L light; also `window.CodePlayer(div, data)` and `window.highlightArduino(src)`). |
| `basics/` | Basic electronics, 3 languages, same 7 steps. Modules `N-topic.html` + `N-topic.js`, try-its from `assets/bench.js`. Older English pages with their own inline `<style>` stay as "Older lessons". |
| `arduino/` | Arduino course. `index.html` lists the parts; lessons are `P-L-topic.html` (e.g. `0-1-install-arduino-ide.html`, label "Lesson 0.1"). |
| `embedded/` | Embedded patterns course (level 2 after Arduino), 3 languages. Lessons `N-topic.html` + `N-topic.js` (page script). |
| `instruments/` | Instruments and measurement evidence, 3 languages, same 7 steps. Lessons `N-topic.html` + `N-topic.js`; instruments from `assets/instruments.js`. |
| `arm/` | Planned. |

Course plan for Arduino (approved by the user): Part 0 getting ready (done) · 1 code basics via Serial Monitor (done 2026-11-30: 1.1 print, 1.2 variables, 1.3 if/else, 1.4 loops, 1.5 Serial input + guessing game, 1.6 functions + SOS) · 2 light and switches (done 2026-11-30: 2.1 LED circuit, 2.2 traffic light, 2.3 PWM, 2.4 push button, 2.5 switch bouncing) · 3 sensors (done 2026-11-30: 3.1 knob + map, 3.2 LDR night light, 3.3 TMP36 thermometer, 3.4 average/plotter/hysteresis/smoothing + weather station) · 4 sound and motion (done 2026-12-06: 4.1 buzzer tone/noTone + parking sensor, 4.2 notes + note() function + tempo + doorbell, 4.3 Servo library + sweep + knob + automatic gate, 4.4 L293D DC motor direction/speed + smart fan) · 5 displays and inputs (done 2026-12-06: 5.1 I2C LCD + setCursor + knob meter + LCD thermometer, 5.2 7-segment + arrays/2D lists + showDigit + dice, 5.3 joystick + dead zone + char + crane arm servo, 5.4 keypad + Keypad library + key - '0' + code lock) · 6 final projects (done 2026-12-06: 6.1 reaction game with millis + LCD, 6.2 smart room monitor TMP36/LDR/LCD/night light/alarm, 6.3 keypad safe with modes, servo, lock-out, code change). Derived from the Freenove Arduino starter kit tutorial.

Course plan for Basic electronics (coordinator note 2026-12-14, from the curriculum plan chapter 1, P1 modules): 1 Ohm's law, power, Kirchhoff + divider · 2 passive parts (colour/SMD codes, E12, capacitors, inductors) and RC timing/filter · 3 diodes, LEDs, zener, BJT and MOSFET switches, flyback · 4 op-amps (non-inverting, inverting, buffer, comparator, Schmitt) · 5 555 astable/monostable and PWM · 6 digital logic (truth tables, timing diagrams, NAND, floating inputs, CMOS levels) (all done 2026-12-14). Same 7 steps and languages as Instruments; try-it widgets from `assets/bench.js` (sliders, read-outs, toggles, E12, `Bench.checkQ` for typed quantities); tasks use `Instr.task`. Older English pages (`1-basic-electronics`, `2-resistors-series-parallel`, `capacitor-lab`) stay as "Older lessons". Planned later: op-amp 2 (filters, oscillators), power stage, ADC.

Course plan for Instruments (user, 2026-12-13, from the curriculum plan chapter 2): 1 lab safety + power supply, 2 multimeter, 3 oscilloscope show a signal, 4 oscilloscope measure, 6 measurement evidence (done 2026-12-13); 5 function/arbitrary generator (done 2026-12-14); 7 logic analyzer planned. Languages: like Embedded patterns.

Course plan for Embedded patterns (user, 2026-12-13; competency-based, reusable across WorldSkills years): 1 bits and registers (done 2026-12-13: hex/bin, masks, set/clear/toggle/test, bit-fields, BCD) · 2 I2C without a library (done 2026-12-13: Wire, scanner, register write/read, TCA9535 IO expander, DS3231 RTC with BCD) · 3 state machines (done 2026-12-14: enum + switch, transition table, timed states) · 4 code that never waits (done 2026-12-14: millis, many timers, attachInterrupt, volatile, debounce) · 5 the same patterns on STM32 HAL (done 2026-12-14: HAL GPIO, HAL_GetTick, EXTI callback, HAL I2C; runs in the simulator HAL mode). Every module has 7 steps: why (#why), new words (#words), try first (#try), the pattern (#pattern), your turn (#turn, auto-checked), level up (#levelup, `details.level` basic/mid/adv = SMP/SMK/university+competition), if it does not work (#help). Style: very simple words, one idea per sentence, example first then the term, fixed analogies (register = numbered drawer in the chip; I2C = calling a friend by roll number, then asking for drawer N).

## Languages (Basic electronics, Embedded patterns and Instruments)
- `<html lang="en" data-i18n="en ar id" data-title-ar=… data-title-id=…>` and `../assets/i18n.js` in `<head>` (before common.js). Write every text block three times as siblings with `lang="en"`, `lang="ar"`, `lang="id"`; the others are removed before `common.js` runs. `data-label-ar`/`data-label-id` for aria-label.
- In page scripts: `I18N.t({en, ar, id})`; task fields (title, html, example notes, hint, check label, check message) may be such objects. UI words of common.js/tasks.js live in the dictionary in `i18n.js` (add new ones there).
- Language comes from `?lang=`, then the saved choice, then the browser. Arabic is right-to-left; code, drawings, bit rows and registers stay left-to-right (style.css). English words in brackets inside Arabic text are wrapped in `<bdi>` automatically.
- Code and technical terms stay English. Simulator error messages are English. Arabic and Indonesian are drafts (`DRAFT` in i18n.js shows a note) until a native speaker checks them.

## Lesson rules (from the user)
- **Tasks (user, 2026-11-30):** every part of a lesson ends with a **"Your turn"** task and every lesson has a **Test project** (section `#test` before "If it does not work"), both auto-checked in the page with `assets/tasks.js`. Students also try the code in Tinkercad or on a board; the page is where they check it. Results stay in the student's browser only (no teacher view yet). **Every task shows its expected output** (`example`, `exampleTitle`, `exampleNote` in the task definition), not only the list of requirements (user, 2026-11-30).
- **One part per screen.** Every `section.part[id]` becomes a screen with Back/Next, a progress bar, its own `#id` link and a "Show all parts" button (all done by `common.js` when the page has `nav .toc`). Sections with `data-os="win"` / `data-os="mac"` follow the Windows/Mac choice (`.os-pick` buttons).
- **Every web address is a clickable link**: `<a class="ext" href="…" target="_blank" rel="noopener">`. Never plain text that students must copy. Use `.bigbtn` for the main "Open …" button.
- **No overlapping text**, also at phone width (375 px). Long text must never run under a button.
- Every project lesson: schematic + wiring diagram + Tinkercad steps (students may only have Tinkercad); Arduino IDE **2**; programming taught through projects with Serial Monitor output; interactive animations on the page (no video files); an "If it does not work" checklist.
- **Pictures for project lessons (user, 2026-11-30):** the cover (hero) is the **schematic**; the build part has three separate figures: **1. Schematic**, **2. Wiring on the breadboard** (realistic Uno + breadboard, like Tinkercad) and **3. Pin map** (the Uno with the used pins marked and labelled), plus a wire table. Draw wiring and pin maps with `assets/circuit.js` (`Circuit.wiring`, `Circuit.pinmap`); put them in `<figure class="wide">` so phones can swipe. Avoid wires crossing: a wire from a pin further left must go to a target further right (nested), and use a higher `lane`. Rail holes do not exist in columns 6, 12, 18, 24, 30. **Schematic symbols must be correct:** an LED is a triangle + bar with **two arrows pointing outwards** (light going out); resistors are boxes (IEC).
- Hero: title across the full width, picture big below it. **No time/kit pills** under the title (the "What you need" cards cover that).
- Page structure: top bar (← All courses / course) → hero → part menu (`nav .toc`) → Start here (word bank) → numbered Parts → If it does not work → Practice (`<details>`) + cheat sheet → pager → footer.
- Pictures: inline SVG only. Mock screens are drawings, marked "Your screen may look a little different". Check button names against the live site (Arduino download page, Tinkercad) when possible.
- No logos or branding of other companies in drawings. Under-13 students join Tinkercad with a class code, not a personal account.
- Respect `prefers-reduced-motion`. Wrap every `localStorage` access in try/catch.
- Paths are relative (`../assets/style.css`), so the site works both on GitHub Pages and opened from disk.

## Skills and tools (use them)
| What | Where | Use when |
|---|---|---|
| `new-lesson` skill | `.claude/skills/new-lesson/` | Making a new lesson or course (starts from `templates/lesson-template.html`). |
| `check-site` skill | `.claude/skills/check-site/` | After any change: static check + local server + overlap scan + clicking through. |
| `publish-site` skill | `.claude/skills/publish-site/` | Change is done: CHANGELOG, commit, push, wait for Pages, verify live. |
| `tools/check_site.py` | `python tools/check_site.py` | Missing files/anchors, web addresses not linked, TODO left, menu vs parts mismatch. |
| `tools/overlap-scan.js` | run in the browser on the local site | Overlapping SVG labels, text spilling out of boxes, sideways scroll, "Show answer" covering text (900 px + 375 px). |
| `assets/circuit.js` | `Circuit.wiring(svg, spec)`, `Circuit.pinmap(svg, spec)` | Realistic Arduino Uno, breadboard, LEDs, resistors (colour bands from the value), buttons, knob, LDR, TMP36, buzzer, servo (plug + cable, body to the right: use `bb.cols: 22`), L293D chip, DC motor, 7-segment (`seg7`), modules with a plug and cable (`module` kind lcd | keypad | joystick), numbered wires (`badge: [x, y]` to move a number); pin map with callouts (top + bottom pins: viewBox height 560, `y: 80`). Test page: `tools/circuit-test.html`. |
| `templates/lesson-template.html` | copy into a course folder | Skeleton of a lesson with every required section. |
| `assets/arduino-sim.js` | loaded by lessons with tasks | Arduino mini simulator (subset of the language taught; beginner error messages). Test with `node tools/sim-test.js`. |
| `assets/tasks.js` | `TaskKit.mount(el, def)` | Code tasks: editor + Run (live) + Check (fast, virtual time) + ✓/✗ per requirement + hints. `kind: "project"` marks the lesson done (tick on the course page). See lessons 1.1–1.6 for examples; `TaskKit.h.setVar(name, value)` + `r.rerun(change)` test other values. Parts: led, button, sensor, buzzer, servo, motor; checks get `toneAt`/`notes`/`servoAt`. Simulator has arrays (1D/2D) since Part 5; Part 4 melodies still use a `note()` function. Also lcd, seg7 and keypad parts (`run.keys`, `r.lcdAt`). `run.loops` and `run.untilMs` both must be reached: use `loops: 1` when the time decides. `digitalRead`/`millis` cost a little time so busy-wait loops end; keypad presses during `delay()` are lost. |
| I2C in the simulator | `def.i2c` / `run.i2c` | `[{type:"tca9535", addr:0x20, in0/in1: value or [[ms, value]]}, {type:"ds3231", addr:0x68, time:"YYYY-MM-DD hh:mm:ss", temp, osf}, {type:"regs", addr, regs:[...]}]`. Shows an I2C panel; checks get `r.i2cLog` (`{rw, addr, ack, bytes}`) and `r.i2cDev(addr).regs`; `r.rerun(change, {i2c: [...]})` tries another bus. Bit helpers and `uint8_t`-style types are supported. |
| Simulator extras (2026-12-14) | `assets/arduino-sim.js` | `enum`/`typedef enum`, `switch`/`case`, `static` locals, interrupts (`attachInterrupt` on pins 2/3, CHANGE/FALLING/RISING; `delay` inside an ISR is an error; `r.isrCount`), and an **STM32 HAL mode**: a program with `main()` + `while (1)` and `HAL_GPIO_WritePin/TogglePin/ReadPin`, `HAL_GetTick`, `HAL_Delay`, `HAL_GPIO_EXTI_Callback` (auto for button pins), `HAL_I2C_Mem_Read/Write`, `printf`. Pin names `GPIOA, GPIO_PIN_5` map via `ArduinoSim.halPin("PA5")` (PA5 = 13 = LED). Task options `monitor` (output box title) and `ledName`. |
| `assets/i18n.js` | `I18N.t`, `I18N.ui`, `I18N.isolate` | Three-language pages (see Languages). |
| `assets/instruments.js` | `Instr.scope`, `Instr.dmm`, `Instr.psu`, `Instr.gen`, `Instr.task` | Instruments on the page and answer tasks (typed values with SI prefixes via `Instr.parseQ`, checks read the instrument state). Test page `tools/instruments-test.html`; each task box keeps `el.__task.inst` for automated tests. |

## Workflow
1. Edit files here (this folder is the only copy that is published; `..\module\` and the HTML files in `..\` are older originals).
2. Check in the browser through a local server, not `file://` (the browser pane cannot run page tools on files):
   `python -m http.server 8766 --bind 127.0.0.1` in this folder, then open `http://localhost:8766/`.
   Run `python tools/check_site.py` and `tools/overlap-scan.js` (see the `check-site` skill), then click through: console errors, Next/Back, interactive parts.
3. Add a line to `CHANGELOG.md` (newest on top) and update the course `index.html` / dashboard card and `README.md` if a lesson or course was added.
4. Commit and push to `main`. GitHub Pages rebuilds in about a minute; open the live link to confirm.

## Gotchas
- Large heredocs through the Bash tool can fail: write big files with the Write tool.
- After changing `assets/common.js` or `style.css`, the browser may show the cached old file: reload with a cache-busting query (`?v=2`).
- The breadboard in `arduino/0-3-…` is drawn by page JS (30 columns); the Uno pin headers are drawn by page JS too.

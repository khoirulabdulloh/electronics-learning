# Changelog

All notable changes to the Electronics Learning site. Newest first.

## 2026-12-21 (new course: Power analog electronics)
- New course `power/` (EN/AR/ID, same 7 steps, 3 checked tasks + 3 level-up tasks each): 1 Rectifier and filter, 2 Zener and linear regulators, 3 The transistor as an amplifier, 4 Power MOSFET and heat, 5 Inductor, flyback and buck. Course 5 on the dashboard (later courses renumbered 6-12); analog and power pager links updated; overlap-scan list extended.

## 2026-12-21 (Capacitor lab inside Basic module 6)
- `basics/6-capacitor`: the charge/discharge capacitor lab (battery, switch, tank, LED) now sits in step 3 next to the RC curve, EN/AR/ID. Script moved into `6-capacitor.js`, styles into `style.css`. `capacitor-lab.html` stays as the old standalone page.

## 2026-12-21 (Basic electronics reorder, part 3 of 3)

### Changed
- New order complete: 9 Transistor switching and 10 The 555 timer and PWM. Module 9 is the old "Diodes, LEDs and transistor switches" without the LED, zener and rectifier parts (LED is module 7, diodes module 8), with two new level-up tasks (which part, relay driver). Module 10 is the old 555 module with a new bistable part (words, text and a checked task).
- `3-diodes-and-transistor-switches.html` and `4-555-timer-and-pwm.html` now redirect (to module 8 and module 10). Task keys changed (`basics-3-…`, `basics-4-…` became `basics-9-…`, `basics-10-…`), so old ticks of those modules are not carried over.
- Contest map: `basics3` points to module 9, `basics4` to module 10, new `basics7` (LED) is used for the "LED fitted backwards" fault.
- The "Being moved" block on the course page is gone: all ten modules are in the new order.

## 2026-12-21 (Basic electronics reorder, part 2 of 3)

### Changed
- New modules 6 The capacitor (charge and discharge, τ, values and codes, rating and polarity, RC filter; links to the capacitor lab), 7 The LED (Vf, resistor, series and parallel LEDs) and 8 Diodes: forward and reverse (reverse protection, diode OR gate with HIGH and LOW). EN/AR/ID, same 7 steps, checked tasks, job sheets.
- The old module 2 "Passive parts and RC timing" is replaced: colour/SMD codes and E12 moved to module 2, capacitor and RC to module 6. `2-passive-parts-and-rc.html` redirects to module 6. The short inductor text is not carried over (it can go to the power analog notes).
- The old module 3 stays for now (it still holds the transistor switches and the flyback diode for module 9). The LED and diode parts of it are now modules 7 and 8.
- Contest map: `basics2` points to module 6. Rectifiers and zener regulators are not in Diodes: they are notes for a power analog course.

## 2026-12-21 (Basic electronics reorder, part 1 of 3)

### Changed
- Basic electronics is being rebuilt in the order the user chose: 1 Ohm's law, 2 Resistors in series and parallel, 3 KVL and the voltage divider, 4 KCL, 5 The power law, then (next updates) 6 Capacitor, 7 LED, 8 Diodes, 9 Transistor switching, 10 The 555 timer.
- New modules 1-5 (EN/AR/ID, same 7 steps, checked tasks, job sheets). They replace the old module 1 "Ohm's law, power and Kirchhoff"; `1-ohm-power-kirchhoff.html` now redirects to module 1. Task keys changed (`basics-1-…` became `basics-1-current` etc.), so old ticks of that module are not carried over.
- The old modules 2-4 (passive parts and RC, diodes and transistor switches, 555) stay for now under "Being moved". Their order changes in the next two updates.
- Contest map: `basics1` now points to module 3 (KVL and divider).
- Rectifiers and transistor amplification are no longer in Basic. They are notes for a future power analog course (not created yet).

## 2026-12-21 (Dashboard picture)

### Changed
- Dashboard hero: the building-block pattern is replaced by an original circuit board (PCB) drawing in SVG (traces, SMD parts, IC, header, LED). It is our own drawing, so it needs no outside licence.

## 2026-12-21 (16-Electronics theme)

### Changed
- New name and theme: the site is now **16-Electronics** (Skill 16 = Electronics). Tab titles are "16-Electronics" on the dashboard and "Lesson · 16-Electronics" on every other page, in EN/AR/ID.
- WorldSkills look from the official brand book v3.1: navy header and footer, official white logo (`assets/brand/worldskills-white.png`, copied unchanged from the logo pack), palette tokens (`--ws-*`) and a brighter marker yellow, magenta rule under part titles, Inter font (the brand's free web substitute for Frutiger).
- One header on every page (`assets/brand.js` + `assets/brand.css`): logo, name, and a single language dropdown (keyboard: Esc, arrows) that replaces the three language buttons.
- One footer on every page: motto (EN/AR/ID), copyright and CC BY-NC 4.0 link. Old footers that only repeated the licence are removed; lesson footers stay.
- Dashboard: isometric building-block art, coloured card shadows, the "suggested order" row removed.
- The logo is not covered by the CC BY-NC licence; see `assets/brand/README.md`.

## 2026-12-20 (Shorter dashboard text)

### Changed
- Dashboard: removed the long "Choose a course" intro, shortened the hero sentence and every course card description to one short line (EN/AR/ID).

## 2026-12-20 (Dashboard button)

### Changed
- Dashboard: "Open course" is now a real full-width button at the bottom of each course card, text centred, same gap in all cards, EN/AR/ID, checked at 900 and 375 px.

## 2026-12-20 (Analog and Digital electronics split from Basic)

### Changed
- **Op-amps and digital logic are no longer in Basic electronics** (too advanced for a first course). Op-amps are now **Analog electronics** (`analog/`, module 1) and logic gates are **Digital electronics** (`digital/`, module 1). Both are new courses in EN/AR/ID with their own course page.
- Basic electronics now has 4 modules: Ohm/Kirchhoff, passive parts and RC, diodes and transistors, 555 and PWM (`4-555-timer-and-pwm`, was module 5). Its course page text is shorter.
- Course order on the dashboard: 1 Basic, 2 Instruments, 3 Digital, 4 Analog, 5 Circuit design, 6 Assembly, 7 Fault finding, 8 Arduino, 9 Embedded patterns, 10 Contest prep, 11 ARM. Pagers link the courses in this order.
- Contest task map (`contest/maps/2024.js`): lesson keys `analog1`, `digital1`, and `basics4` is now the 555 module.
- Saved task progress of the moved modules starts again (the keys are now `analog-1-*`, `digital-1-*`, `basics-4-*`).

## 2026-12-18 (Circuit design, Assembly and Fault finding completed)

### Added
- **Circuit design 6** "Footprints from a datasheet" (pad coordinates builder, five footprint errors, hole and pad size) and **7** "PCB 2: ready for production" (two origins, thermal relief and pour mistakes, Gerber package check, job sheets D6/D7).
- **Assembly 5** "SMD soldering" (size explorer, 0805 order, five defects on a picture, cause and cure, reflow phases) and **6** "Wires, cables and connectors" (wire size and voltage drop, crimped cable order, crimp defects, job sheets A5/A6).
- **Fault finding 6** "Digital and microcontroller faults" (logic levels, six symptoms, I2C waveform, level compatibility, I2C pull-up) and **7** "Mock test: competition format" (60-minute timer, three random FB-1 faults and one modification, job sheet F7).
- All six modules: EN/AR/ID, same 7 steps, three levels, auto-checked tasks, printable job sheets; standards paraphrased and marked `trainer: check`. Arabic and Indonesian are drafts.
- `tools/overlap-scan.js` covers the six new pages in three languages. Module pagers of design 5, assembly 4 and faults 5 now link to the next module; the three course pages show the new modules as links.

## 2026-12-18 (Contest prep course)

### Added
- **Contest prep** (`contest/`, English, Arabic, Indonesian, same 7 steps): 1 marking and evidence (Measurement vs
  Judgement, 73.4 of 100 points are Measurement, evidence format per kind of task), 2 task map (WSC2024 items to
  competency groups K1-K12 and to lessons on this site, gaps marked, blank template with print), 3 mock test (timer,
  contest days, score calculator, printable 100-point sheet with rubric, evidence checklist and error log).
- Reuse for a new year: copy `contest/maps/2024.js` to `maps/YYYY.js` (marking scheme, times, items, missing files) and
  add one `<script>` line in modules 1-3. The tables, sheet, calculator and task answers follow the data.
- Files named in the 2024 task but not in the project (BOM, answer sheet .docx, TCA9535 datasheet, slot machine
  schematic, demo .hex) are listed as "not available", never invented. Times other than B1/B2 are marked as suggestions.
- Dashboard: new card "Contest prep" (Course 8); ARM is now Course 9.

## 2026-12-18 (Embedded patterns modules 6-8: SPI, UART, ADC and DAC)

### Added
- **Embedded module 6, Fast chips with SPI**: four wires, chip select, modes 0-3, a register sensor (SENS-1), the 74HC595, burst reads, HAL SPI.
- **Embedded module 7, Talking with text: UART**: baud rate, `available`/`read`, building a line, timeouts, packets with an XOR checksum, HAL UART.
- **Embedded module 8, Measure and make voltages: ADC and DAC**: counts to volts, sensor scaling, averaging noise, MCP3008 (SPI), ADS1115 (I2C), MCP4725 DAC, HAL ADC.
- All three in English, Arabic and Indonesian (AR/ID are drafts), 7 steps each, with auto-checked tasks and three levels.
- `assets/arduino-sim.js`: `SPI` library (modes, bit order, transactions), virtual SPI chips (`spisensor`, `sr595`, `mcp3008`), `SoftwareSerial` with virtual UART devices (baud mismatch garbles bytes), analog voltages (`volts`, `vnoise`, `analogReference`), I2C chips `mcp4725` and `ads1115`, HAL SPI/UART/ADC calls, run option `endAtMs`.
- `assets/tasks.js`: SPI/UART bus panel, sensor kind `volts` (slider in volts with optional noise), task options `spi`, `uart`, `volts`, `vnoise`.
- Module 5 and the course page link on to modules 6-8.

## 2026-12-14 (Arduino course, dashboard and menus in three languages)

### Changed
- **Arduino course in English, Arabic and Indonesian**: all 29 lessons (0.1 to 6.3), the course page, the main
  dashboard (cards, menus, "Coming soon"), the capacitor lab and the 404 page. Same mechanism as the other courses
  (`assets/i18n.js`, `?lang=en|ar|id`, Arabic right-to-left). Code, program output and technical terms stay English;
  task messages, hints, labels and checker diagnostics are translated (`I18N.t` / `I18N.f`). Arabic and Indonesian
  are drafts until a native speaker checks them.
- `assets/common.js`: code player, hotspot explorer and part badges read the three languages.
- `assets/i18n.js`: `I18N.f` (text with `{name}` holes), `data-ph-xx` / `data-tt-xx` for placeholders and titles.
- Rule: every new page, course, menu and dashboard card must be English, Arabic and Indonesian from the start.
- Still English only: the older lessons `basics/1-basic-electronics.html` and `basics/2-resistors-series-parallel.html`
  (replaced by the new Basic electronics modules; kept as "Older lessons").

### Tools
- `tools/tri.py`, `tri_show.py`, `tri_remap.py`, `tri_fix.py`, `tri-glossary.json`: helpers that extract the English
  texts of a page and write the three-language copy. `tools/overlap-scan.js` also scans the Arabic and Indonesian
  versions of the Arduino pages, the dashboard and the capacitor lab.

## 2026-12-14 (Circuit design, Assembly, Fault finding)

### Added
- **Three new courses** in English, Arabic and Indonesian, with the same 7 steps as Instruments. Every task is checked
  on the page, every module has a printable job sheet (🖨 button prints only the sheet). Standards (IPC-2221,
  IPC-A-610, J-STD-001, IPC-7711/7721) are explained in simple words and marked "trainer: check" where limits matter.
  - **Circuit design** (`design/`): 1 read a schematic (IEC/ANSI symbols, designators, nets, board FB-1), 2 draw a
    schematic to the standard (find 6 mistakes, CAD order, ERC, revisions), 3 LTspice first simulation (.tran, PULSE,
    cursor, SPICE units, τ), 4 LTspice competition format (.ac with AC 1, .meas, .step, .four/THD), 5 PCB basics
    (IPC-2221 track width calculator, find 6 layout errors, footprints, DRC).
  - **Assembly** (`assembly/`): 1 IPC standards (gallery of 9 joints, rate joints, classes, wetting angle, hole fill),
    2 through-hole soldering (soldering simulator, 8 steps, polarity on a board), 3 cleaning (flux types, cleaning
    simulator, find residue), 4 testing after assembly (power-off Ω check, safe power-up with current limit, test
    points, test record).
  - **Fault finding** (`faults/`): 1 expected values and bands, 2 find the fault (half-splitting, fault signatures,
    random faults on FB-1), 3 record evidence (10-field fault record, printable), 4 repair (replace and retest, rework
    vs repair), 5 modification (E24 values, new R2/R3, change note).
- Shared tools: `assets/practice.js` (click-to-mark pictures, put-in-order lists, explore pictures, a very small
  LTspice-style simulator, job sheet printing), `assets/practice.css`, `assets/fb1.js` (training board FB-1 with
  7 faults, measured with the multimeter from `instruments.js`).
- Dashboard: cards for the three courses (Courses 3–5); Arduino, Embedded patterns and ARM are now Courses 6–8.
## 2026-12-14 (Embedded patterns 3–5, function generator)

### Added
- **Embedded patterns module 3 "State machines"** (`embedded/3-state-machines.html`): lamp lab (OFF/ON/BLINK map with
  the running code line), gate diagram + transition table, `enum` + `switch`, timed states with `millis()`. Tasks: lamp
  modes, coin gate (Serial input), test project stair light; level up: traffic light, crossing, parking gate.
- **Module 4 "Code that never waits"** (`embedded/4-code-that-never-waits.html`): three-lane lab (delay / millis /
  interrupt) with a short press and a 1 ms pulse, `attachInterrupt`, `volatile` flags, short ISRs. Tasks: blink and
  listen, two rhythms, test project pulse counter; level up: stopwatch, debounce with millis, ISR lock-out.
- **Module 5 "The same patterns on STM32"** (`embedded/5-stm32-hal.html`): Arduino → HAL phrase book, pin-name decoder,
  CubeIDE `main.c` skeleton. Tasks run in a HAL mode of the simulator (`HAL_GPIO_*`, `HAL_GetTick`, `HAL_Delay`,
  EXTI callback, `HAL_I2C_Mem_Read/Write`, `printf`): blink LD2, 3-mode lamp with B1, test project EXTI flag;
  level up: two pins one mask, stair light, DS3231 over HAL.
- **Instruments module 5 "Function generator"** (`instruments/5-function-generator.html`): generator wired to the
  scope (shape incl. ramp, pulse and arbitrary points, typed values with units, offset limits, Output ON/OFF,
  High-Z vs 50 Ω load setting with a 50 Ω output). Tasks: 1 kHz 2 Vpp sine, 0–5 V square, PWM test signal with
  scope proof; level up: Vpp/Vpk/Vrms, the 50 Ω trap, arbitrary staircase.
- `assets/arduino-sim.js`: `enum`/`typedef enum`, `switch`/`case`, `static` locals, interrupts (`attachInterrupt`,
  CHANGE/FALLING/RISING, `noInterrupts`), STM32 HAL mode (`main()` + `while (1)`, GPIO/EXTI/I2C/UART). Tests in
  `tools/sim-test.js`. `assets/tasks.js`: `monitor` and `ledName` options, `r.isrCount`.
- `assets/instruments.js`: `Instr.gen` (function / arbitrary generator), wave shapes `ramp` and `arb`.

## 2026-12-14 (Basic electronics)

### Added
- **Basic electronics is now a three-language course** (English, Arabic, Indonesian) with the same 7 steps as Instruments.
  Every task is checked on the page; every module has three levels and a lab job sheet.
  - Module 1 **Ohm's law, power and Kirchhoff**: series circuit with sliders (current, V1 + V2, resistor heat).
    Tasks: current/power/rating, KVL, divider, KCL; level up: double the voltage, loaded divider, mixed circuit.
  - Module 2 **Passive parts and RC timing**: capacitor charge curve. Tasks: colour codes, SMD codes, τ, RC filter;
    level up: capacitor rating and polarity, discharge, 1 kHz filter with E12 values.
  - Module 3 **Diodes, LEDs and transistor switches**: LED and NPN switch try-its. Tasks: LED resistor, base resistor,
    MOSFET choice and heat, flyback diode; level up: blue LED, zener reference, MOSFET temperature.
  - Module 4 **Op-amps**: input/output waves with clipping and comparator. Tasks: non-inverting, inverting, clipping,
    comparator; level up: buffer, design for a gain, Schmitt trigger thresholds.
  - Module 5 **The 555 timer and PWM**: 555 on the scope of `assets/instruments.js`, PWM average. Tasks: astable f and
    duty, monostable, read the scope, PWM motor; level up: 1 Hz blinker, 5 s timer, 25 % duty with a diode.
  - Module 6 **Digital logic and gates**: clickable gates with a truth table. Tasks: mystery gate, XOR timing diagram,
    combined gates, floating input; level up: sentences to gates, NAND only, CMOS logic levels.
- `assets/bench.js`: sliders, read-outs, toggles, E12/E24 values and `Bench.checkQ` for typed quantities.
- `basics/index.html` in three languages; the older English pages are listed as "Older lessons".
- Dashboard: Course 1 card text and languages.

## 2026-12-13 (Instruments)

### Added
- **New course "Instruments and measurement evidence"** (`instruments/`), in English, Arabic and Indonesian, with the
  same 7 steps as Embedded patterns. Every task is checked on the page; every module also has a lab job sheet.
  - Module 1 **Lab safety and the power supply**: power supply on the page (voltage, current limit, CV/CC, LED, short
    circuit), the 5 power-up steps, ESD, capacitors, meter ratings. Tasks: safe LED power-up, LED without resistor
    protected by CC, safety quiz; level up: step order, limit from Ohm's law, resistor power.
  - Module 2 **The multimeter**: meter with dial, sockets, fuse and a test circuit with test points and a link J1.
    Tasks: battery voltage, R1 with the power off, LED current in series; level up: diode test, Kirchhoff, I = V/R.
  - Module 3 **Oscilloscope 1: show a signal**: V/div, time/div, position, coupling, probe ×1/×10, trigger
    (edge, level, Auto/Normal). Tasks: PWM standing still, ripple with AC coupling, falling-edge trigger; level up:
    read the screen, the ×10 trap, two channels and gain.
  - Module 4 **Oscilloscope 2: measure**: Measure (Freq, Period, Vpp, Vmax, Vmin, Vavg, Duty, Rise) that shows "?"
    or "<" when the screen is not good enough, time and voltage cursors. Tasks: frequency with cursors, PWM values,
    rise time; level up: T to f, 555 error in %, phase shift.
  - Module 6 **Measurement evidence**: six rules for a capture, channel label, Stop, Save picture with a file name,
    prefixes, expected vs measured with error in %, meter accuracy ±(% + digits).
  - Module 5 (function generator) is a "coming soon" card.
- `assets/instruments.js`: oscilloscope, multimeter, power supply and answer tasks (`Instr.task`); test page
  `tools/instruments-test.html`. New UI words in `assets/i18n.js`, styles in `assets/style.css`.
- Dashboard: Instruments is Course 2 (Arduino 3, Embedded patterns 4, ARM 5).

## 2026-12-13 (Embedded patterns)

### Added
- **New course "Embedded patterns"** (`embedded/`), level 2 after Arduino, in **three languages**: English, Arabic
  (right to left) and Indonesian. Code and technical terms stay English. Arabic and Indonesian are drafts until a
  native speaker checks them (the page says so). Every module has the same 7 steps: Why it matters, New words,
  Try it first, See the pattern, Your turn (auto-checked), Level up (Basic / Middle / Advanced) and If it does not work.
  - Module 1 **Bits and registers**: drawer lab with 8 switches (DEC/HEX/BIN), mask tool (AND, OR, XOR, NOT, shift),
    hex nibbles, the four tricks (set, clear, toggle, test), bit-fields, BCD. 6 tasks incl. test project "BCD clock".
  - Module 2 **I2C without a library**: "listen to the bus" lab (START, address, ACK/NACK, STOP), schematic,
    breadboard wiring, pin map, scanner, register write/read, IO expander (TCA9535) and RTC DS3231 with BCD.
    6 tasks incl. test project "Read the clock chip yourself".
- `assets/i18n.js`: language picker, `?lang=` links, right-to-left layout, translated buttons and task texts.
- Simulator: `&= |= ^= <<= >>=`, `uint8_t`/`int8_t`/..., `bitRead/bitSet/bitClear/bitWrite/bit/highByte/lowByte`,
  `Wire` library with virtual I2C chips (TCA9535 IO expander, DS3231 clock, generic register chip) and a bus log;
  tasks show an I2C panel (chips, drawers, LEDs, switches, clock, last bytes on the wire).
- `assets/circuit.js`: IO expander and RTC modules.
- Dashboard: Embedded patterns is Course 3, ARM is Course 4.

## 2026-12-06 (Part 6)

### Added
- **Arduino Part 6 "Final projects"**, three project lessons that combine earlier parts, each with schematic, wiring diagram,
  pin map, wire table, Tinkercad steps, a "Your turn" task per part and a test project:
  6.1 Reaction game (reaction lab, random wait, millis() stopwatch, catching early presses, best time, game on the LCD)
  · 6.2 Smart room monitor (room lab, TMP36 + LDR on the LCD, night light, heat alarm with two thresholds, min/max records)
  · 6.3 Keypad safe (working safe lab, stars, modes, servo bolt, lock-out after three wrong codes, changing the code).
- Simulator: `digitalRead()` and `millis()` take a tiny bit of time, so `while (digitalRead(2) == HIGH) { }` and
  `while (millis() - t0 < wait) { }` waits end. Keypad presses during a `delay()` are lost, like on a real keypad.

### Fixed
- Lesson 5.4 test wiring: the servo plug moved to columns 19–21 (column 18 has no rail hole).

## 2026-12-06 (Part 5)

### Added
- **Arduino Part 5 "Displays and inputs"**, four lessons, each with schematic, wiring diagram, pin map, wire table, Tinkercad steps,
  a "Your turn" task per part and a test project:
  5.1 LCD screen (I2C screen with 4 wires, cursor grid lab, setCursor, old digits, knob meter, LCD thermometer test project)
  · 5.2 7-segment display (segment clicker lab, lists/arrays, 2D list of digits, showDigit(), press counter, electronic dice test project)
  · 5.3 Joystick (drag-the-stick lab, X/Y, directions with a dead zone and char, click button, servo steering, crane arm test project)
  · 5.4 Keypad (matrix lab, Keypad library, char keys, typing a number, lists of keys, code lock test project).
- Simulator: arrays (1D and 2D, `{...}` lists, char lists, beginner bounds errors), `LiquidCrystal_I2C` / `Adafruit_LiquidCrystal`
  screens (init, backlight, setCursor, print, clear ...), `Keypad` with `makeKeymap` and `NO_KEY`. Checks can use `lcdAt`,
  `lcdEvents` and `run.keys`.
- Task boxes: LCD screen, 7-segment display and clickable 4×4 keypad parts.
- circuit.js: 7-segment display and modules (LCD with I2C board, joystick, keypad) with plug and cable.
- tools/overlap-scan.js: `window.SCAN_ONLY` to scan only some pages.

## 2026-12-06 (Part 4)

### Added
- **Arduino Part 4 "Sound and motion"**, four lessons, each with schematic, wiring diagram, pin map, wire table, Tinkercad steps,
  a "Your turn" task per part and a test project:
  4.1 Buzzer: beeps and alarms (frequency lab, tone/noTone, tone with a length, siren, parking sensor test project)
  · 4.2 Play a tune (piano lab, notes as numbers, a note() function, tempo with one variable, doorbell test project)
  · 4.3 Servo motor (angle and pulse lab, Servo library, slow sweeps, knob control, automatic gate test project)
  · 4.4 DC motor (H-bridge lab, L293D motor driver, direction, speed with PWM, motor functions, smart fan test project).
- Simulator: `tone()` / `noTone()` (with or without a length; tone does not wait, like the real board), Servo objects
  (`#include <Servo.h>`, `Servo myServo;`, attach / write / read / detach, beginner error messages). Checks can use
  `toneAt`, `notes`, `servoAt` and `servoEvents`.
- Task boxes: buzzer part (shows the frequency and note, plays the sound with a 🔊 on/off button), servo part (arm moves to the angle)
  and motor part (fan spins with the direction and speed from EN/IN1/IN2).
- circuit.js: buzzer, servo (3-pin plug + cable), L293D chip (leg numbers shown) and DC motor drawings.

### Changed
- Lesson 3.4 now links on to Lesson 4.1.

## 2026-11-30

### Added
- **Arduino Part 3 complete:** 3.2 Light sensor (LDR lab, voltage divider, dark/dim/bright, smart night light test project),
  3.3 Temperature sensor (thermometer lab, reading to °C, heat warning, Fahrenheit, Freenove thermistor code, comfort thermometer test project),
  3.4 Make readings useful (noise lab, average with a for loop, raw vs average in the Serial Plotter, hysteresis lab and night light without flicker,
  smoothing, mini weather station test project with a light sensor on A0 and a TMP36 on A1).
- Simulator: each `analogRead` takes 0.1 ms; sensor sliders can add noise (`noise` on a sensor part) so averaging shows a real effect.
- **Arduino Part 3** started: Lesson 3.1 "Turn a knob" (knob lab, volts, Serial Plotter, map(), knob level meter test project).
- Simulator: analog sensors on A0–A5 (sliders while running, scripted values for checks). Task boxes: sensor sliders (knob, light, temperature) and a Serial Plotter view.
- circuit.js: potentiometer, light sensor (LDR) and TMP36 drawings; wires from the bottom header (5V, GND, A0–A5).
- **Arduino Part 2 complete:** 2.2 Many LEDs: traffic light (night-mode test project), 2.3 Dimming with PWM (PWM lab, sunrise lamp),
  2.4 Push button (pull-up lab, on/off switch), 2.5 Switch bouncing (oscilloscope demo, debounce with delay and with millis(), reliable switch).
  Every lesson has schematic + wiring diagram + wire list, Tinkercad steps, a task per part and a test project.
- **Arduino Part 2** started: Lesson 2.1 "Your first LED circuit" (LED and resistor lab, schematic with current-flow animation, wiring diagram with wire list, Tinkercad steps, 4 tasks + heartbeat test project).
- Simulator: LEDs on any pin, PWM brightness (`analogWrite`, only on ~ pins), push buttons (`digitalRead`, `INPUT_PULLUP`), loose inputs read random values,
  and scripted button presses with contact bounce for checks. Task boxes can show LEDs and press-and-hold buttons (`parts`).
- Code typed in the task editors is now coloured like the code examples (keywords, functions, text, numbers, comments).
- Tasks for Lessons 1.2–1.6: a "Your turn" task at the end of every part (19 tasks) and a test project per lesson
  (Pocket money calculator, Grade report, Star triangle, Times table on request, Morse: HI).
- The checker can run the student's code again with other values (`h.setVar`, `h.caseOut`, `r.rerun`), so both sides of an if/else are tested.
- **Code tasks with automatic checking.** `assets/arduino-sim.js` runs Arduino code in the browser (the part of the language the course teaches, with beginner error messages);
  `assets/tasks.js` adds task boxes with an editor, Run, Check (✓/✗ per requirement) and hints.
- Lesson 1.1 (sample): a "Your turn" task at the end of every part and a Test project; passing it marks the lesson done (tick on the Arduino course page).
- Every task shows the expected output in a box above its requirements.
- `tools/sim-test.js`: quick tests of the simulator with sample sketches and typical mistakes.
- **Arduino Part 1 "Code basics"**, six lessons, all with Serial Monitor output and no wiring:
  1.1 Talk to your computer (name card, bug hunt, baud rate demo) · 1.2 Variables and maths (code calculator, seconds counter, age in days)
  · 1.3 Making decisions (temperature slider, weather advice, even/odd blinker) · 1.4 Loops (loop builder, times table, rocket countdown)
  · 1.5 Type to your board (dice, playable guessing game) · 1.6 Your own functions (SOS light, functions that return).
- Code player in `assets/common.js`: runs code one line at a time with a variables table, Serial Monitor and L light.
- `tools/overlap-scan.js` now also finds badges, tags or buttons that cover text.
- `LICENSE`: CC BY-NC 4.0 (free for non-commercial teaching, with credit). Noted in README and on the dashboard footer.
- Claude Code skills in `.claude/skills/`: `new-lesson`, `check-site`, `publish-site`.
- `templates/lesson-template.html`: skeleton for new lessons with every required section.
- `tools/check_site.py` (missing links/anchors, unlinked web addresses, TODO, menu vs parts) and `tools/overlap-scan.js` (layout check at 900 px and 375 px).
- Repo housekeeping: `CLAUDE.md` (conventions and workflow), this changelog, a longer `README.md`, `.gitignore`, `.gitattributes`, a friendly `404.html` page and a site icon.
- Site published on GitHub Pages: https://khoirulabdulloh.github.io/electronics-learning/
- Dashboard (`index.html`) with course cards: Basic electronics, Arduino, ARM (coming soon).
- **Basic electronics** course page (`basics/index.html`) with Lesson 1 (basic electronics), Lesson 2 (resistors in series and parallel) and the Capacitor lab.
- **Arduino** course, Part 0 "Getting ready":
  - 0.1 Install Arduino IDE 2 (Windows and Mac, clickable installer walk-throughs, IDE tour, first upload).
  - 0.2 Tinkercad: your first simulation (join a class or sign up, circuit editor tour, Code panel, Serial Monitor, mini simulator).
  - 0.3 Meet your board and breadboard (clickable Uno board, interactive breadboard with X-ray view, wiring 5V/GND).
- Shared `assets/style.css` and `assets/common.js`.

### Changed
- Lesson pages: the title goes across the full width and the cover picture is big below it; the time/kit pills under the title are removed (the "What you need" cards already say this).
- Part 2 lessons: the cover is the schematic, and every circuit has three separate drawings: schematic, wiring on the breadboard (realistic Arduino Uno + breadboard, like Tinkercad) and a pin map. New `assets/circuit.js` draws them; lessons 2.3 and 2.5 now have their own circuit drawings. On phones these drawings scroll sideways.
- Simulator: a button input without INPUT_PULLUP floats (random) when not pressed, like a real button wired to GND.
- Lessons show one part per screen with Back/Next, a progress bar and "Show all parts".
- Lesson 0.1 asks Windows or Mac first and hides the other system's steps.
- Every web address is a clickable link that opens in a new tab.
- The Arduino download drawing now matches the live page (drop-down + DOWNLOAD button, macOS 12 or newer).

### Fixed
- LED symbols in all Part 2 schematics now have the two outward arrows (light going out).
- Lesson 2.1 top picture: the GND wire now goes back to the board's GND pin, the pins are labelled (GND, ~9), the LED + and − legs are marked, and the caption is no longer cut off.
- The "✓ Done" ticks on the Arduino course page did not show, because the page did not load `assets/common.js`.
- Copy buttons no longer cover the first code line on phones.
- Basic electronics lesson 1: no sideways scroll on phones (multimeter table), and the "n / nano" labels no longer touch.
- "Show answer" buttons no longer overlap long practice questions (on phones they sit below the question).
- Part labels in the Tinkercad parts list and the editor drawing no longer overlap.

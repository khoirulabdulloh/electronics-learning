# 16-Electronics

Hands-on electronics lessons for beginners (about Grade 7), in simple words, in English, Arabic and Indonesian.
Pictures, animations you can click, and step-by-step projects. Every project also works in the free Tinkercad simulator.

**Open the site:** https://khoirulabdulloh.github.io/electronics-learning/

## For students
1. Open the link above (phone, tablet or computer).
2. Pick a course. New here? Start with **Basic electronics**, then **Instruments**, **Digital** and **Analog electronics**, then **Arduino**.
3. In a lesson, read one part, try it, then press **Next**. Your place is remembered in your browser.

You do not need a GitHub account or any download to use the lessons.

## For teachers
- Share the main link, or a direct link to one lesson or one part, for example
  `…/arduino/0-2-tinkercad-first-simulation.html#first`.
- **Show all parts** (top right in a lesson) shows the whole lesson on one page, for printing.
- Students without a kit can do everything in Tinkercad. Students under 13 should join your Tinkercad class with a class code.

## Courses

| Folder | Course | Status |
|---|---|---|
| `basics/` | Basic electronics (English, العربية, Indonesia): Ohm's law, series/parallel, KVL + divider, KCL, power, capacitor, LED, diodes, transistor switching, 555 with PWM and bistable (10 modules) | Modules 1–10 done; older lessons (English only) |
| `analog/` | Analog electronics (English, العربية, Indonesia): op-amps (op-amp 2, ADC planned) | Module 1 done |
| `power/` | Power analog electronics (English, العربية, Indonesia): rectifier, regulators, amplifier, power MOSFET, buck | 5 modules done |
| `digital/` | Digital electronics (English, العربية, Indonesia): logic gates, truth tables, timing diagrams (flip-flops, counters planned) | Module 1 done |
| `instruments/` | Instruments and measurement evidence (English, العربية, Indonesia): power supply, multimeter, oscilloscope, function generator, evidence | Modules 1–6 done; 7 logic analyzer planned |
| `design/` | Circuit design (English, العربية, Indonesia): read and draw schematics, LTspice, PCB basics | Modules 1–7 done |
| `assembly/` | Assembly (English, العربية, Indonesia): IPC standards, through-hole soldering, cleaning, testing | Modules 1–6 done |
| `faults/` | Fault finding and repair (English, العربية, Indonesia): expected values, finding faults, evidence, repair, modification | Modules 1–7 done |
| `arduino/` | Arduino (English, العربية, Indonesia): from installing the IDE to final projects | Parts 0–6 done (complete) |
| `contest/` | Contest prep (English, العربية, Indonesia): marking scheme and evidence format, task map to the lessons, timed mock test with printable sheet; one data file per year in `contest/maps/` | Modules 1–3 done (WSC2024 data) |
| `embedded/` | Embedded patterns (English, العربية, Indonesia): bits and registers, I2C without a library, state machines, code that never waits, STM32 HAL, SPI, UART, ADC and DAC | Modules 1–8 done |
| `arm/` | ARM microcontrollers | Coming soon |

All courses (Basic electronics, Instruments, Analog electronics, Digital electronics, Circuit design, Assembly, Fault finding, Arduino, Embedded patterns, Contest prep), the dashboard and the menus: pages in English, Arabic and Indonesian (`?lang=en|ar|id`). Arabic and Indonesian are drafts until a native speaker checks them.

Arduino plan: Part 0 getting ready · 1 code basics (Serial Monitor) · 2 light and switches · 3 sensors · 4 sound and motion · 5 displays and inputs · 6 final projects.

## How it is built
- Plain HTML, CSS and JavaScript. No build step and no installs: open any `.html` file in a browser.
- `index.html` is the dashboard. Each course folder has its own `index.html` with the lesson list.
- `assets/style.css` and `assets/common.js` are shared by the newer lessons
  (one part per screen, step-throughs, click-to-explore pictures, checklists, code colouring).
- Published with GitHub Pages from the `main` branch, root folder.

```
index.html        dashboard
404.html          "page not found" page
assets/           shared style.css, common.js, icon.svg
basics/           Basic electronics course
analog/           Analog electronics course (3 languages)
power/            Power analog electronics course (3 languages)
digital/          Digital electronics course (3 languages)
instruments/      Instruments course (3 languages; instruments on the page: assets/instruments.js)
design/           Circuit design course (3 languages; small SPICE in assets/practice.js)
assembly/         Assembly course (3 languages)
faults/           Fault finding course (3 languages; training board FB-1 in assets/fb1.js)
arduino/          Arduino course
embedded/         Embedded patterns course (3 languages, assets/i18n.js)
contest/          Contest prep course (3 languages; yearly data in contest/maps/YYYY.js)
templates/        lesson-template.html (start of every new lesson)
tools/            check_site.py (link/text checks), overlap-scan.js (layout checks in the browser)
.claude/skills/   Claude Code skills: new-lesson, check-site, publish-site
CHANGELOG.md      what changed, newest first
CLAUDE.md         conventions for editing (also used by Claude Code)
```

## Editing and adding lessons
1. Preview locally: run `python -m http.server 8766` in this folder and open http://localhost:8766/
   (opening the files directly also works).
2. Check: `python tools/check_site.py` (and the browser overlap scan, see `tools/overlap-scan.js`).
3. New lesson: copy `templates/lesson-template.html` into the course folder, replace every TODO, keep its structure
   (Start here, numbered parts, If it does not work, Practice), and add a card to the course `index.html`.
4. New course: make a folder (for example `arm/`) with an `index.html`, then turn its "Coming soon" card on the dashboard into a link.
5. Add a line to `CHANGELOG.md`, commit and push. The site updates in about a minute.

With Claude Code, the skills in `.claude/skills/` do these steps for you (`new-lesson`, `check-site`, `publish-site`).
See `CLAUDE.md` for the full rules (simple English, clickable links, no overlapping text, phone checks).

## License
[CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/): teachers and students may use, share and adapt these lessons
for non-commercial teaching, with credit to "Electronics Learning by SkillsHUB Electronics". See `LICENSE`.
The WorldSkills logo in `assets/brand/` belongs to WorldSkills International and is not covered by this licence.

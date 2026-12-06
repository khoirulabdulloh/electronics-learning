// Quick tests for assets/arduino-sim.js:  node tools/sim-test.js
// Prints the output or the error message for many sample sketches and typical student mistakes.
global.window = {};
require(process.argv[2] || require("path").join(__dirname, "../assets/arduino-sim.js"));
const S = window.ArduinoSim;
function t(name, src, opts, expect) {
  const c = S.compile(src);
  if (!c.ok) { console.log(name, "COMPILE ERR line", c.error.line, ":", c.error.msg); return; }
  const r = S.runFast(c.prog, opts || {});
  console.log(name, JSON.stringify(r.out).slice(0, 160), r.error ? "ERR " + r.error.line + " " + r.error.msg : "", r.stuck ? "STUCK" : "", r.warnings.join(","), "leds=" + r.ledEvents.length);
}
t("hello", `void setup(){ Serial.begin(9600); Serial.println("Hello!"); } void loop(){ Serial.println("Again..."); delay(1000); }`, {loops:3});
t("print", `void setup(){ Serial.begin(9600); Serial.print("Red "); Serial.print("Green "); Serial.println("Blue"); Serial.println("Yellow"); Serial.println(5 + 3); Serial.println("5 + 3"); } void loop(){}`);
t("bug1", `void setup() {\n  Serial.begin(9600)\n  serial.println("My robot");\n}\nvoid loop(){}`);
t("bug2", `void setup() {\n  Serial.begin(9600);\n  serial.println("My robot");\n}\nvoid loop(){}`);
t("bug3", `void setup() {\n  Serial.begin(9600);\n  Serial.println("is ready);\n}\nvoid loop(){}`);
t("bug4", `void setup() {\n  Serial.begin(9600);\n  Serial.println("x");\n\nvoid loop(){}`);
t("nobegin", `void setup(){ Serial.println("hi"); } void loop(){}`);
t("intdiv", `void setup(){ Serial.begin(9600); int a=7; int b=2; Serial.println(a/b); Serial.println(a%b); float c = 7.0/2; Serial.println(c); int big = 300*200; Serial.println(big); long h = 4745 * 24L; Serial.println(h); int bad = 4745*24; Serial.println(bad);} void loop(){}`);
t("ifelse", `int temperature = 30; void setup(){ Serial.begin(9600); pinMode(LED_BUILTIN, OUTPUT); if (temperature > 35) { Serial.println("Very hot"); } else if (temperature > 25) { Serial.println("Hot"); digitalWrite(LED_BUILTIN, HIGH);} else { Serial.println("cold"); } } void loop(){}`);
t("for", `void setup(){ Serial.begin(9600); for (int i = 1; i <= 3; i++) { Serial.print("Round "); Serial.println(i); } Serial.println("Done!"); } void loop(){}`);
t("forcomma", `void setup(){ for (int i = 1, i <= 3, i++) { } } void loop(){}`);
t("countdown", `int count = 3; void setup(){ Serial.begin(9600); pinMode(13, OUTPUT); while (count > 0) { Serial.println(count); digitalWrite(13, HIGH); delay(200); digitalWrite(13, LOW); delay(800); count = count - 1; } Serial.println("Lift off!"); } void loop(){}`);
t("endless", `void setup(){ Serial.begin(9600); int i = 1; while (i > 0) { i = 1; } } void loop(){}`);
t("guess", `int secret; int tries = 0;
void setup() { Serial.begin(9600); randomSeed(analogRead(A0)); secret = 37; Serial.println("go"); }
void loop() { if (Serial.available() > 0) { int guess = Serial.parseInt(); while (Serial.available() > 0) { Serial.read(); }
 if (guess >= 1 && guess <= 100) { tries = tries + 1; Serial.print(guess); if (guess > secret) { Serial.println(" big"); } else if (guess < secret) { Serial.println(" small"); } else { Serial.print(" correct "); Serial.println(tries); } } else { Serial.println("Please"); } } }`, {inputs:["50\n","25\n","37\n"], loops:5});
t("guessNoClear", `void setup(){Serial.begin(9600);} void loop(){ if (Serial.available() > 0) { int g = Serial.parseInt(); Serial.print("got "); Serial.println(g);} }`, {inputs:["42\n"], loops:5});
t("funcs", `void setup(){ Serial.begin(9600); printStars(3); int a = square(4); Serial.println(a); } void loop(){} void printStars(int n){ for(int i=0;i<n;i++){Serial.print("*");} Serial.println(); } int square(int x){ return x*x; }`);
t("sos", `int unit = 200; void setup(){ Serial.begin(9600); pinMode(LED_BUILTIN, OUTPUT);} void loop(){ letterS(); letterO(); letterS(); Serial.println(); delay(2000);} void dot(){ digitalWrite(LED_BUILTIN, HIGH); Serial.print("."); delay(unit); digitalWrite(LED_BUILTIN, LOW); delay(unit);} void dash(){ digitalWrite(LED_BUILTIN, HIGH); Serial.print("-"); delay(unit*3); digitalWrite(LED_BUILTIN, LOW); delay(unit);} void letterS(){ dot(); dot(); dot(); delay(unit*2);} void letterO(){ dash(); dash(); dash(); delay(unit*2);}`, {loops:2});
t("strplus", `void setup(){ Serial.begin(9600); int s=5; Serial.println("Score: " + s);} void loop(){}`);
t("undeclared", `void setup(){ Serial.begin(9600); Serial.println(scroe); } void loop(){} int score = 1;`);
t("Delay", `void setup(){ Delay(100);} void loop(){}`);
t("nosetup", `void loop(){}`);
t("outside", `Serial.begin(9600); void setup(){} void loop(){}`);
t("Void", `Void setup(){} void loop(){}`);
t("voidval", `void f(){} void setup(){ Serial.begin(9600); Serial.println(f()); } void loop(){}`);
t("char", `void setup(){ Serial.begin(9600); char c = 'A'; Serial.println(c); Serial.println(c + 1); Serial.println(3.14159, 3); Serial.println(255, HEX);} void loop(){}`);
t("random", `void setup(){ Serial.begin(9600); for(int i=0;i<5;i++){ Serial.print(random(1,7)); Serial.print(" ");} } void loop(){}`);
t("millis", `void setup(){ Serial.begin(9600);} void loop(){ Serial.println(millis()); delay(500);}`, {loops:3});
t("curly", `void setup(){ Serial.begin(9600); Serial.println(“hi”); } void loop(){}`);
t("elseNoIf", `void setup(){ int x=1; if (x>0) { x=2; } ; else { x=3; } } void loop(){}`);
t("fnInFn", `void setup(){ Serial.begin(9600); void dot() { } } void loop(){}`);
t("typoInBranch", `int t = 10; void setup(){ Serial.begin(9600); if (t > 50) { Serial.prntln("x"); } } void loop(){}`);
t("typoVarBranch", `int t = 10; void setup(){ Serial.begin(9600); if (t > 50) { Serial.println(temp); } } void loop(){}`);
t("scopeLoopVar", `void setup(){ Serial.begin(9600); for (int i=0;i<2;i++){} Serial.println(i); } void loop(){}`);
t("argcount", `void f(int n){} void setup(){ f(); } void loop(){}`);
t("forcomma2", `void setup(){ for (int i = 1, i <= 3, i++) { } } void loop(){}`);
// Part 2: LEDs, PWM and buttons
function tb(name, src, opts, show) {
  const c = S.compile(src);
  if (!c.ok) { console.log(name, "COMPILE ERR", c.error.line, c.error.msg); return; }
  const r = S.runFast(c.prog, opts || {});
  console.log(name, JSON.stringify(r.out).slice(0, 120), r.error ? "ERR " + r.error.msg : "", r.warnings.join(","), show ? show(r) : "");
}
tb("blink9", `void setup(){ pinMode(9, OUTPUT);} void loop(){ digitalWrite(9, HIGH); delay(500); digitalWrite(9, LOW); delay(500);}`, {loops:3}, r => "on9=" + r.onCount(9) + " at600=" + r.levelAt(9, 600));
tb("fade", `void setup(){ pinMode(9, OUTPUT);} void loop(){ for(int b=0;b<=255;b+=51){ analogWrite(9,b); delay(10);} }`, {loops:1}, r => "levels=" + r.pinEvents(9).map(e=>e.level).join(","));
tb("pwm8", `void setup(){ pinMode(8, OUTPUT); analogWrite(8, 100);} void loop(){}`, {loops:1}, r => "level8=" + r.levelAt(8, 10));
tb("button", `void setup(){ Serial.begin(9600); pinMode(2, INPUT_PULLUP); pinMode(9, OUTPUT);} void loop(){ if (digitalRead(2) == LOW) { digitalWrite(9, HIGH);} else { digitalWrite(9, LOW);} }`, {buttons:[2], presses:[{pin:2, at:100, dur:200}], untilMs:500}, r => "on9=" + r.onCount(9) + " at150=" + r.levelAt(9,150) + " at400=" + r.levelAt(9,400));
tb("countBounce", `int count=0; int last=HIGH; void setup(){ Serial.begin(9600); pinMode(2, INPUT_PULLUP);} void loop(){ int now = digitalRead(2); if (last == HIGH && now == LOW) { count++; Serial.println(count);} last = now; }`, {buttons:[2], presses:[{pin:2, at:100, dur:300, bounce:true}], untilMs:600});
tb("countDebounce", `int count=0; int last=HIGH; void setup(){ Serial.begin(9600); pinMode(2, INPUT_PULLUP);} void loop(){ int now = digitalRead(2); if (last == HIGH && now == LOW) { count++; Serial.println(count); delay(50);} last = now; }`, {buttons:[2], presses:[{pin:2, at:100, dur:300, bounce:true},{pin:2, at:800, dur:300, bounce:true}], untilMs:1400});
tb("floating", `void setup(){ Serial.begin(9600); pinMode(2, INPUT);} void loop(){ Serial.print(digitalRead(2)); delay(10);}`, {loops:8});
// Part 3: sensors
tb("pot", `void setup(){ Serial.begin(9600);} void loop(){ int v = analogRead(A0); Serial.println(v); delay(100);}`, {loops:3, analog:{A0:[[0,0],[150,512],[250,1023]]}});
tb("potMap", `void setup(){ pinMode(9, OUTPUT);} void loop(){ analogWrite(9, map(analogRead(A0), 0, 1023, 0, 255)); delay(10);}`, {loops:2, analog:{A0:512}}, r => "level9=" + r.levelAt(9, r.time));
tb("tmp36", `void setup(){ Serial.begin(9600);} void loop(){ int raw = analogRead(A1); float v = raw * 5.0 / 1023; float c = (v - 0.5) * 100; Serial.println(c); delay(500);}`, {loops:1, analog:{A1:153}});
tb("pin0", `void setup(){ Serial.begin(9600);} void loop(){ Serial.println(analogRead(0)); delay(100);}`, {loops:1, analog:{A0:777}});
// Part 4: sound and motion
function tn(name, src, opts) {
  const c = S.compile(src);
  if (!c.ok) { console.log(name, "COMPILE ERR line", c.error.line, ":", c.error.msg); return; }
  const r = S.runFast(c.prog, opts || {});
  console.log(name, r.error ? "ERR " + r.error.line + " " + r.error.msg : "", r.warnings.join(","), "notes=" + JSON.stringify(r.notes(8)).slice(0, 120), "servo=" + JSON.stringify(r.servoEvents).slice(0, 120));
}
tn("tone", `void setup(){} void loop(){ tone(8, 440); delay(200); noTone(8); delay(300); tone(8, 880, 100); delay(500);}`, {loops:1});
tn("toneLow", `void setup(){ tone(8, 10); } void loop(){}`);
tn("servo", `#include <Servo.h>\nServo s;\nvoid setup(){ s.attach(9); } void loop(){ s.write(0); delay(500); s.write(180); delay(500); }`, {loops:1});
tn("servoNoInclude", `Servo s;\nvoid setup(){ s.attach(9); } void loop(){}`);
tn("servoTypo", `#include <Servo.h>\nServo myServo;\nvoid setup(){ myservo.attach(9); } void loop(){}`);
tn("servoNoAttach", `#include <Servo.h>\nServo s;\nvoid setup(){ s.write(9); } void loop(){}`);
tn("servoRange", `#include <Servo.h>\nServo s;\nvoid setup(){ s.attach(9); s.write(200);} void loop(){}`);
// Part 5: lists, LCD, keypad
function tl(name, src, opts) {
  const c = S.compile(src);
  if (!c.ok) { console.log(name, "COMPILE ERR line", c.error.line, ":", c.error.msg); return; }
  const r = S.runFast(c.prog, opts || {});
  const l = r.lcdAt(r.time);
  console.log(name, JSON.stringify(r.out).slice(0, 100), r.error ? "ERR " + r.error.line + " " + r.error.msg : "", r.warnings.join(","), l ? "lcd=" + JSON.stringify(l) : "");
}
tl("array", `int pins[] = {2, 3, 4}; int n[3]; void setup(){ Serial.begin(9600); for (int i = 0; i < 3; i++) { n[i] = pins[i] * 2; Serial.print(n[i]); Serial.print(" "); } n[1]++; n[2] += 10; Serial.println(n[1]); Serial.println(n[2]); } void loop(){}`);
tl("array2d", `char keys[2][3] = { {'a','b','c'}, {'d','e','f'} }; void setup(){ Serial.begin(9600); Serial.println(keys[1][2]); } void loop(){}`);
tl("bounds", `int a[3] = {1,2,3}; void setup(){ Serial.begin(9600); Serial.println(a[3]); } void loop(){}`);
tl("binary", `byte d[2] = {B00111111, B00000110}; void setup(){ Serial.begin(9600); Serial.println(d[0]); Serial.println(d[1]); } void loop(){}`);
tl("charstr", `char code[] = "1234"; void setup(){ Serial.begin(9600); Serial.println(code); Serial.println(code[1]); } void loop(){}`);
tl("arrmath", `int a[3]; void setup(){ Serial.begin(9600); Serial.println(a + 1); } void loop(){}`);
tl("lcd", `#include <Wire.h>\n#include <LiquidCrystal_I2C.h>\nLiquidCrystal_I2C lcd(0x27, 16, 2);\nvoid setup(){ lcd.init(); lcd.backlight(); lcd.setCursor(0, 0); lcd.print("Hello!"); lcd.setCursor(0, 1); lcd.print(3.14159, 1); } void loop(){}`);
tl("lcdNoInit", `#include <LiquidCrystal_I2C.h>\nLiquidCrystal_I2C lcd(0x27, 16, 2);\nvoid setup(){ lcd.print("Hi"); } void loop(){}`);
tl("lcdNoInclude", `LiquidCrystal_I2C lcd(0x27, 16, 2);\nvoid setup(){ lcd.init(); } void loop(){}`);
tl("lcdTypo", `#include <LiquidCrystal_I2C.h>\nLiquidCrystal_I2C lcd(0x27, 16, 2);\nvoid setup(){ lcd.init(); lcd.setcursor(0,0); } void loop(){}`);
tl("lcdRow", `#include <LiquidCrystal_I2C.h>\nLiquidCrystal_I2C lcd(0x27, 16, 2);\nvoid setup(){ lcd.init(); lcd.setCursor(1, 5); } void loop(){}`);
tl("adafruit", `#include <Adafruit_LiquidCrystal.h>\nAdafruit_LiquidCrystal lcd_1(0);\nvoid setup(){ lcd_1.begin(16, 2); lcd_1.setBacklight(1); lcd_1.print("Tinkercad"); } void loop(){}`);
tl("keypad", `#include <Keypad.h>
const byte ROWS = 4; const byte COLS = 4;
char keys[ROWS][COLS] = { {'1','2','3','A'}, {'4','5','6','B'}, {'7','8','9','C'}, {'*','0','#','D'} };
byte rowPins[ROWS] = {9, 8, 7, 6}; byte colPins[COLS] = {5, 4, 3, 2};
Keypad keypad = Keypad(makeKeymap(keys), rowPins, colPins, ROWS, COLS);
void setup(){ Serial.begin(9600); }
void loop(){ char key = keypad.getKey(); if (key != NO_KEY) { Serial.println(key); } }`, {keys: [[100, "1"], [300, "#"], [500, "D"]], untilMs: 800, loops: 5});
// Part 6: busy-wait loops must end
t("busyWait", `void setup(){ Serial.begin(9600); pinMode(2, INPUT_PULLUP); unsigned long s = millis(); while (digitalRead(2) == HIGH) { } Serial.println(millis() - s); unsigned long t0 = millis(); while (millis() - t0 < 500) { } Serial.println(millis() - t0); }
void loop(){}`, {presses: [{pin: 2, at: 1200, dur: 100}], untilMs: 2000, loops: 1});

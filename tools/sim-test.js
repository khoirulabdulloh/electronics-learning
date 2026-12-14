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
// Embedded patterns: bit operators, fixed-size types, bit helpers, Wire + virtual I2C devices
function ti(name, src, opts, show) {
  const c = S.compile(src);
  if (!c.ok) { console.log(name, "COMPILE ERR line", c.error.line, ":", c.error.msg); return; }
  const r = S.runFast(c.prog, opts || {});
  console.log(name, JSON.stringify(r.out).slice(0, 220), r.error ? "ERR " + r.error.line + " " + r.error.msg : "", r.warnings.join(","), show ? show(r) : "");
}
ti("bitops", `void setup(){ Serial.begin(9600); uint8_t r = 0b00000000; r |= (1 << 3); r |= 0x01; Serial.println(r, BIN); r &= ~(1 << 0); Serial.println(r, BIN); r ^= 0xFF; Serial.println(r, BIN); r <<= 1; Serial.println(r); r >>= 4; Serial.println(r, HEX); uint16_t w = 0x1234; Serial.println(highByte(w), HEX); Serial.println(lowByte(w), HEX); } void loop(){}`);
ti("bithelpers", `byte reg = 0; void setup(){ Serial.begin(9600); bitSet(reg, 7); bitSet(reg, 1); Serial.println(reg, BIN); bitClear(reg, 7); Serial.println(reg); bitWrite(reg, 4, 1); Serial.println(bitRead(reg, 4)); Serial.println(reg, HEX); Serial.println(bit(5)); } void loop(){}`);
ti("bcd", `void setup(){ Serial.begin(9600); byte b = 0x59; int v = (b >> 4) * 10 + (b & 0x0F); Serial.println(v); byte back = ((v / 10) << 4) | (v % 10); Serial.println(back, HEX); } void loop(){}`);
ti("scan", `#include <Wire.h>
void setup(){ Serial.begin(9600); Wire.begin(); for (byte a = 1; a < 127; a++) { Wire.beginTransmission(a); if (Wire.endTransmission() == 0) { Serial.print("Found 0x"); Serial.println(a, HEX); } } }
void loop(){}`, { i2c: [{ type: "tca9535", addr: 0x20 }, { type: "ds3231", addr: 0x68 }] });
ti("noWireInclude", `void setup(){ Wire.begin(); } void loop(){}`);
ti("noWireBegin", `#include <Wire.h>\nvoid setup(){ Wire.beginTransmission(0x20); } void loop(){}`);
ti("addr8bit", `#include <Wire.h>\nvoid setup(){ Wire.begin(); Wire.beginTransmission(0xD0); } void loop(){}`);
ti("wireTypo", `#include <Wire.h>\nvoid setup(){ Wire.begin(); Wire.begintransmission(0x20); } void loop(){}`);
ti("tca", `#include <Wire.h>
void writeReg(byte reg, byte v){ Wire.beginTransmission(0x20); Wire.write(reg); Wire.write(v); Wire.endTransmission(); }
byte readReg(byte reg){ Wire.beginTransmission(0x20); Wire.write(reg); Wire.endTransmission(); Wire.requestFrom(0x20, 1); return Wire.read(); }
void setup(){ Serial.begin(9600); Wire.begin(); writeReg(0x06, 0x00); writeReg(0x02, 0b10100101); Serial.println(readReg(0x00), BIN); Serial.println(readReg(0x01), BIN); }
void loop(){}`, { i2c: [{ type: "tca9535", addr: 0x20, in1: 0b11111101 }] }, r => { const d = r.i2cDev(0x20); return "regs=" + d.regs.map(x => x.toString(16)).join(",") + " p0=" + d.pins(0).toString(2) + " log=" + r.i2cLog.length; });
ti("rtc", `#include <Wire.h>
byte bcd2dec(byte b){ return (b >> 4) * 10 + (b & 0x0F); }
void setup(){ Serial.begin(9600); Wire.begin(); }
void loop(){ Wire.beginTransmission(0x68); Wire.write(0x00); Wire.endTransmission(); Wire.requestFrom(0x68, 3); byte s = bcd2dec(Wire.read()); byte m = bcd2dec(Wire.read()); byte h = bcd2dec(Wire.read()); Serial.print(h); Serial.print(":"); Serial.print(m); Serial.print(":"); Serial.println(s); delay(5000); }`,
  { i2c: [{ type: "ds3231", addr: 0x68, time: "2026-12-31 23:59:50" }], loops: 3 }, r => "regs=" + r.i2cDev(0x68).regs.slice(0, 7).map(x => x.toString(16)).join(","));
ti("rtcSet", `#include <Wire.h>
byte dec2bcd(byte v){ return ((v / 10) << 4) | (v % 10); }
void setup(){ Serial.begin(9600); Wire.begin(); Wire.beginTransmission(0x68); Wire.write(0x00); Wire.write(dec2bcd(30)); Wire.write(dec2bcd(15)); Wire.write(dec2bcd(7)); Wire.endTransmission();
 Wire.beginTransmission(0x68); Wire.write(0x11); Wire.endTransmission(); Wire.requestFrom(0x68, 2); int8_t msb = Wire.read(); byte lsb = Wire.read(); float t = msb + (lsb >> 6) * 0.25; Serial.println(t); }
void loop(){}`, { i2c: [{ type: "ds3231" }], loops: 1, untilMs: 2500 }, r => "regs=" + r.i2cDev(0x68).regs.slice(0, 3).map(x => x.toString(16)).join(","));
ti("nack", `#include <Wire.h>\nvoid setup(){ Serial.begin(9600); Wire.begin(); Wire.beginTransmission(0x21); Serial.println(Wire.endTransmission()); Serial.println(Wire.requestFrom(0x21, 1)); Serial.println(Wire.read()); } void loop(){}`, { i2c: [{ type: "tca9535" }] });
// Embedded patterns 3-5: switch, enum, static, interrupts, STM32 HAL mode
ti("switchEnum", `enum State { IDLE, RUN = 5, DONE };
State s = IDLE;
void setup(){ Serial.begin(9600); for (int i = 0; i < 4; i++) { switch (s) { case IDLE: Serial.println("idle"); s = RUN; break; case RUN: Serial.println("run"); s = DONE; break; default: Serial.println("other"); } } Serial.println(DONE); }
void loop(){}`);
ti("fallthrough", `void setup(){ Serial.begin(9600); int x = 1; switch (x) { case 1: Serial.print("a"); case 2: Serial.print("b"); break; case 3: Serial.print("c"); } Serial.println(); char k = 'B'; switch (k) { case 'A': Serial.println("A"); break; case 'B': Serial.println("B"); break; } } void loop(){}`);
ti("typedefEnum", `typedef enum { OFF, ON } Lamp;
Lamp lamp = ON;
void setup(){ Serial.begin(9600); if (lamp == ON) Serial.println("on"); } void loop(){}`);
ti("enumAssignConst", `enum State { A, B }; void setup(){ A = 3; } void loop(){}`);
ti("caseNoColon", `void setup(){ int x = 0; switch (x) { case 0 Serial.println(1); } } void loop(){}`);
ti("staticLocal", `void setup(){ Serial.begin(9600); } void loop(){ static int n = 0; n++; Serial.println(n); }`, { loops: 3 });
ti("isr", `volatile int count = 0;
void onPress() { count++; }
void setup(){ Serial.begin(9600); pinMode(2, INPUT_PULLUP); attachInterrupt(digitalPinToInterrupt(2), onPress, FALLING); }
void loop(){ Serial.println(count); delay(1000); }`, { buttons: [2], presses: [{ pin: 2, at: 300, dur: 200 }, { pin: 2, at: 1500, dur: 200, bounce: true }], loops: 3 }, r => "isr=" + r.isrCount);
ti("isrDelay", `void onPress() { delay(100); }
void setup(){ pinMode(2, INPUT_PULLUP); attachInterrupt(digitalPinToInterrupt(2), onPress, FALLING); } void loop(){ delay(10); }`, { buttons: [2], presses: [{ pin: 2, at: 30, dur: 50 }], loops: 10 });
ti("isrPin", `void onPress() { } void setup(){ attachInterrupt(digitalPinToInterrupt(7), onPress, FALLING); } void loop(){}`);
ti("isrParen", `void onPress() { } void setup(){ attachInterrupt(digitalPinToInterrupt(2), onPress(), FALLING); } void loop(){}`);
ti("halBlink", `#include "main.h"
int main(void) {
  HAL_Init();
  uint32_t last = 0;
  while (1) {
    if (HAL_GetTick() - last >= 500) { last = HAL_GetTick(); HAL_GPIO_TogglePin(GPIOA, GPIO_PIN_5); printf("tick %lu\\r\\n", last); }
  }
}`, { loops: 1, untilMs: 1600 }, r => "L=" + r.pinEvents(13).map(e => e.t + ":" + e.v).join(","));
ti("halButton", `int main(void) {
  while (1) {
    if (HAL_GPIO_ReadPin(GPIOC, GPIO_PIN_13) == GPIO_PIN_RESET) HAL_GPIO_WritePin(GPIOA, GPIO_PIN_5, GPIO_PIN_SET);
    else HAL_GPIO_WritePin(GPIOA, GPIO_PIN_5, GPIO_PIN_RESET);
    HAL_Delay(10);
  }
}`, { buttons: [145], presses: [{ pin: 145, at: 100, dur: 100 }], loops: 1, untilMs: 400 }, r => "L=" + r.pinEvents(13).map(e => e.t + ":" + e.v).join(","));
ti("halExti", `volatile uint8_t flag = 0;
void HAL_GPIO_EXTI_Callback(uint16_t GPIO_Pin) { if (GPIO_Pin == GPIO_PIN_13) flag = 1; }
int main(void) { int n = 0; while (1) { if (flag) { flag = 0; n++; printf("press %d\\r\\n", n); } HAL_Delay(5); } }`, { buttons: [145], presses: [{ pin: 145, at: 100, dur: 100 }, { pin: 145, at: 400, dur: 100 }], loops: 1, untilMs: 700 });
ti("halI2c", `uint8_t buf[3];
int main(void) { if (HAL_I2C_Mem_Read(&hi2c1, 0x68 << 1, 0x00, I2C_MEMADD_SIZE_8BIT, buf, 3, 100) == HAL_OK) printf("%02X:%02X:%02X\\n", buf[2], buf[1], buf[0]);
 if (HAL_I2C_Mem_Read(&hi2c1, 0x68, 0x00, I2C_MEMADD_SIZE_8BIT, buf, 3, 100) != HAL_OK) printf("error\\n");
 buf[0] = 0x00; HAL_I2C_Mem_Write(&hi2c1, 0x68 << 1, 0x0F, I2C_MEMADD_SIZE_8BIT, buf, 1, 100); printf("%d %5d|%-4d|%x %s\\n", HAL_I2C_IsDeviceReady(&hi2c1, 0xD0, 3, 100), 42, 7, 255, "ok"); while (1) { } }`, { i2c: [{ type: "ds3231", time: "2026-12-14 09:05:07" }], loops: 1 }, r => "osf=" + r.i2cDev(0x68).regs[15].toString(16) + " w=" + r.warnings);
ti("halPinNum", `int main(void) { HAL_GPIO_WritePin(GPIOA, 5, GPIO_PIN_SET); while (1) {} }`, { loops: 1 }, r => "pins=" + Object.keys(r.pins));
ti("mainAndSetup", `void setup(){} void loop(){} int main(void){ return 0; }`);

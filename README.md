# ⚡ VoltMaster

**Electrical calculations, converters, tables, pinouts and equipment guides for electricians, installers and designers.**

267 tools in one app. It works without internet, on a phone or a computer, in dark or light mode.

![Home screen, dark mode](docs/home-dark.jpg)

| Cable sizing | Breaker trip time |
| --- | --- |
| ![Cable sizing, dark mode](docs/cable-sizing-dark.jpg) | ![Breaker trip time, light mode](docs/breaker-trip-light.jpg) |

<p align="center">
  <img src="docs/phone-pinout-dark.jpg" width="260" alt="RJ-45 pinout on a phone, dark mode">
  &nbsp;&nbsp;
  <img src="docs/phone-short-circuit-light.jpg" width="260" alt="Short circuit calculation on a phone, light mode">
</p>

## What is inside

| Group | Tools | Examples |
| --- | --- | --- |
| Cables and power | 33 | cable sizing with its breaker, voltage drop, load current, power factor correction, busbars, conduit and trunking, maximum length |
| Protection | 18 | short circuit along a line, earthing and RCD, K²S², power loss, cable temperature, neutral current, breaker trip time |
| Motors | 19 | current, torque, slip, speed, efficiency, starting methods, star and delta terminals, three-phase motor on one phase |
| Electronics | 37 | resistor, capacitor and inductor codes, SMD, LED resistor, dividers, zener, battery life, resonance |
| Converters | 37 | AWG and SWG, delta-star, energy, temperature, pressure, Ah and kWh, var and µF, tesla and gauss, rpm |
| Tables | 63 | cable ratings, tripping curves, TT/TN/IT, IP/IK/NEMA, ATEX, ANSI codes, plugs, symbols, thermocouples |
| Pinouts | 42 | RJ-45, PoE, USB, HDMI, RS-232, Raspberry Pi, OBD II, XLR, MIDI, trailers, EV connectors |
| Industrial | 18 | guides for MCB, MCCB, MPCB, ELCB, vacuum and SF₆ breakers; transformer, motor, MCC, contactor, drive, isolator, CT and VT, relay, surge arrester, capacitor bank, generator, battery |

Each industrial guide covers 220 V, 440 V, 3.3 kV and 33 kV at 50 Hz, and has a picture with numbered parts, circuit diagrams, installation steps, tests, a maintenance plan, common faults, safety rules and the protection system. The pictures are computer-made models, not photos.

Every calculation shows:

- the **result**, live as you type
- a **diagram** that changes with your values
- the **formula** in plain words, then again with your numbers in it
- a **real-life example** you can load with one tap

You can also save calculations to a project and make a **PDF report** with your name, logo and signature lines.

## Standards

Choose IEC, CEI (Italy), NEC (USA) or CEC (Canada), and your supply voltage. Wire sizes, limits and default values change to match.

## ⚠️ Read this before you rely on a number

The formulas have automated tests, but not every table value has been compared with the official standard.

**Compared with published copies**
- NEC table 310.16 with its correction factors, and most of NEC 430.250
- IEC cable ratings for methods A1, A2, C, E and F, and for B1 and B2 up to 120 mm²
- IEC temperature, ground, grouping and K factors
- CEC table 2 from 14 to 2 AWG
- Breaker guides: insulation levels and trip coil limits (IS/IEC 62271-1), MCCB trip limits (IS/IEC 60947-2), ELCB trip times (IS 12640-1), MCB overload limits (IEC 60898-1), and example values from two ABB manuals
- Equipment guides: care plans for transformers and motors (IS 10028-3, IS 900), oil strength (IS 1866), relay curves, the five safety rules, contactor coil limits, waiting time and insulation test of an ABB drive, discharge rule for capacitors, generator test runs, battery charging voltages

**Not compared yet**
- IEC methods B1 and B2 above 120 mm², and method D1
- NEC 430.248, 250.122 and the chapter 9 tables
- CEC tables 4 and 5C, and larger sizes
- busbar ratings, motor efficiency classes and IEC motor currents
- wire and conduit diameters
- most of the other reference tables and most pinouts
- Breaker guides: B, C and D trip ranges, motor breaker trip classes, usual current and breaking ranges, and low-voltage insulation limits
- Equipment guides: the 0.3 s time step between relays, capacitor fuses and harmonics limits, placing of surge arresters, engine and first-aid advice, and values marked as usual or typical

Check these against your own copy of the standard, or the maker's data sheet. The current standard, local rules and a qualified person always have the last word.

VoltMaster is not affiliated with or endorsed by IEC, CEI, NFPA or CSA.

## Run it

Needs Node 20.19 or newer (or 22.12 or newer).

```bash
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm test` | Runs all the tests |
| `npm run typecheck` | Checks the types |
| `npm run build` | Builds the whole app into one file, `dist/index.html` |

`dist/index.html` works on its own. Copy it to a computer and open it in a browser.

## Android

Every push to `main` builds a test APK. Open the **Actions** tab, choose the latest run and download `voltmaster-debug-apk`.

To build it yourself you need JDK 21 and the Android SDK:

```bash
npm run android:sync
cd android
./gradlew assembleDebug
```

For a signed Google Play file, see [Make a Google Play release](docs/PLAY_STORE.md).

## How it is built

React, TypeScript, Vite, Tailwind CSS and Capacitor. Each tool is a plain object in `src/tools`, so adding one means adding data, not a new screen.

| Folder | Holds |
| --- | --- |
| `src/tools` | every tool: inputs, formula, example |
| `src/data` | the standards' tables |
| `src/engine` | cable sizing |
| `src/diagrams` | the drawings |
| `art/breakers` | the 3D models behind the breaker and equipment pictures |
| `src/report` | the PDF report |
| `tests` | tests for formulas, tables, drawings and PDFs |

## Licence

[MIT](LICENSE). The bundled fonts (Inter, Barlow Condensed, JetBrains Mono) use the SIL Open Font License 1.1.

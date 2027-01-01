# Signals

Byte offsets count from zero after the 11-bit ID. `U(i)` is two bytes, high byte first. "Seen" means received with sensible values on the one test car, an i-MiEV of 2011. That is not a calibration. The meaning comes from the projects named in the README.

| ID | Meaning | Seen |
|---|---|---|
| 373 | Current (U(2) − 32700) / 100 A, positive into the battery. Voltage U(4) / 10 V | yes |
| 374 | State of charge (b1 − 10) / 2 %. Capacity b6 / 2 Ah as the BMU reports it | yes |
| 215 | Speed U(0) / 128 km/h | yes |
| 412 | Dash speed b1 km/h, distance b2–b4 km | yes |
| 418 | Gear b0: 50 P, 52 R, 4E N, 44 D, 83 B, 32 C (hex) | yes |
| 346 | Range b7 in the unit of the car's dash. Parking brake b4 bit 5, READY b3 bit 5 | yes |
| 298 | Motor speed U(6) − 10000 rpm | yes |
| 286 | Charging with AC: b1 bit 5 | yes |
| 697 | Fast charging: b0 = 1 | |
| 389 | Charger: DC 2 × b0 + 1 V and b2 / 10 A, mains b1 V and b6 / 10 A, temperatures b3 and b4 − 50 °C | yes |
| 384 | Heater b4 / 10 A, compressor U(0) / 1000 A, on the main battery | |
| 3A4 | Climate controls: fan b1 low half, direction b1 high half, AC, recirculation and max heat in b0 | yes |
| 424 | Lights and indicators in b0 and b1: side lights b1 bit 6, low beam bit 5. Front wiper b1 bit 3, rear wiper b1 bit 4, driver's belt undone b0 bit 6, any door or tailgate b2 bit 0, driver's door b2 bit 1, heated rear window b6 bit 3 (tried one by one on a 2011 car) | yes |
| 231 | Brake pedal: b4 = 2 | yes |
| 236 | Steering angle (U(0) − 4096) / 2 | |
| 6E1–6E4 | Twelve cell modules: module number in the low half of b0, voltages 2.1 + 0.005 × U(4) and U(6), temperatures − 50 °C | yes |
| 720 | Not from the car: heartbeat of the open source battery module imiev-bmu-mitm, version in b0 and b1 | |

With the ignition off and the charger connected, 215, 231, 236, 384 and 3A4 are silent.

**Zero of the current.** A car that is switched off sends 32697–32698, so the app uses 32700 and not 32768.

**Adapters.** An ELM327 can only follow a few IDs at a time, so `www/core.js` takes turns, depending on the screen. With an STN chip (OBDLink) everything comes at once.

# Fault codes

Request and answer address per control unit, 500 kbit/s, ISO-TP with flow control `30 00 00`.

| Unit | Request | Answer |
|---|---|---|
| EV-ECU | 751 | 752 |
| BMU | 761 | 762 |
| MCU | 755 | 756 |
| OBC / DC-DC | 765 | 766 |
| Heater / compressor | 771 | 772 |
| ETACS | 7A0 | 7A1 |
| Meter | 782 | 783 |
| ABS / ASC | 784 | 785 |
| Power steering | 796 | 797 |
| Steering angle sensor | 622 | 484 |
| Cell modules | 61E–6CE | 61F–6CF |

Airbag and climate control are on another line and are not read.

| Request | Purpose |
|---|---|
| `18 00 FF 00` | List of codes: `58 n`, then two bytes code and one byte status each |
| `1A 87` | Identification |
| `10 92` / `10 81` | Diagnostic and normal session |
| `14 FF 00` | Clear all codes of one unit |

The charger did not answer `18 00 FF 00` on the test car; the EV-ECU stores its faults. Silence is always shown as "no answer", never as "no faults".

**Before every unit** the app checks: gear in P, speed 0, not charging. **Clearing** is one request per unit, after reading, saving a report and confirming, followed by reading again. It is not possible for ABS, power steering, the steering angle sensor and the cell modules. `Guard.java` enforces addresses, requests and order.

The descriptions are short texts of our own. They explain; they do not diagnose your car.

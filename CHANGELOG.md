# Changes

## Unreleased

- **WiFi adapters.** A WiFi OBD adapter is a TCP socket, so the app now offers a WiFi option beside BLE and Classic. Type the adapter's `host:port` (default port 35000). The transport is picked at runtime; Elm, Pack, Guard and every screen are reused unchanged, and every command still passes Guard. Tested on an ELM327 WiFi adapter against a Citroën C-Zero.

## 1.0.0-beta.4

- **Faster**: speed and power come about twice as often. The app tests every new adapter once, picks the highest reliable speed, remembers it and goes back a step by itself if problems show up later. Strong adapters get an extra step in which most messages keep coming in without a pause.
- **No navigation?** Standing still, tap *Enter distance* on the main screen, and the app shows how much charge is left on arrival, there and back if you like. A route in OsmAnd can be ended from the app.
- **Usage on the main screen** is now the average over the last 5 km, remembered after the car is switched off, with its unit.
- **Analyse a log file** in the app: your own or one somebody sent you. A short verdict first, then connection errors with their meaning, adapter, refresh, battery, charging, 12 V, fault codes and signals. The report is in Dutch or English. All on your device.
- The **log** has one line a minute for a whole trip or a whole night of charging: connection, battery and charger. Messages and errors are kept when the app closes. It stays on your device until you share it.
- Charging times are more accurate: they follow the ampere-hours.
- **Warnings** for a forgotten seat belt, an open door and hazard lights that are still on. Lamps for the wipers and the heated rear window. Each one can be switched off.
- Every screen reads first what matters there. Indicators and brake light get priority when they are used.
- **Cars with 80 cells** are recognised by themselves, with the right modules. Two modules that do not exist in these cars are no longer shown.
- **Music**: volume, mute, your own music or radio app, and titles of any app if you allow it in Android.
- **Look for updates** from within the app. Only after you press the button and confirm; nothing is sent about you or your car.
- Reading fault codes with an OBDLink adapter got stuck; that should be solved. Tried in a simulation only, so please report how it goes. The battery computer's own measured capacity is shown on the battery page after a scan.
- Side lights and low beam were swapped. The steering direction is right from the start on new installs.
- The connection survives a car that falls asleep or wakes up, and a refused connection is tried again sooner, with a message that says what to do.
- After charging you see when it finished. Energy that was charged while the app was closed is added as an estimate.
- Tells you when heating and air conditioning still need READY.

## 1.0.0-beta.3

- **Go back to the previous version from within the app**, without internet: More → Connection → Previous version. Trips and settings stay. If a new version does not start at all, the app offers this by itself.
- Works on older tablets and car radios again. With an old Android System WebView the screens stayed empty and in Dutch.
- Classic: ends BLE properly first, tries two more ways to connect, stops after a while and tells you what you can do.
- Starting a connection during the adapter test no longer blocks the test button.
- When Android puts the app to sleep, it lets go of the adapter after ten minutes instead of keeping it occupied.
- Manual: cars and adapters confirmed by owners.

## 1.0.0-beta.2

- Adapters that do not know silent mode (`ATCSM1`), such as the Veepeak OBDCheck BLE, are no longer refused. Found in a log sent by an owner.
- The adapter test now checks every command the app needs.

## 1.0.0-beta.1

- First public test version. Not tried yet: DC fast charging and a car with its original battery. Tell us what works and what does not.

## 1.0.0-rc.6

- Open source under the MIT licence, with a new package name (`nl.tripletdash.app`). It installs next to older test versions: save a backup in the old one, load it in the new one, then remove the old one.
- Website with a download button and a full manual and a page to report a problem, in English and Dutch.

## 1.0.0-rc.5

- New charging screen: time for every 10 %, this session, cost, range per hour, power graph, alert, charger details.
- Opens by itself once per session. Faster while charging with the ignition off.

## 1.0.0-rc.4

- Test adapter button; clear message for an adapter that cannot work.
- Capacity follows the car unless you fill it in. Better zero point of the current. Recognises the open source battery module.

## Before that

- Formerly "i-MiEV Connect".

# TripletDash

Dashboard, battery, charging and fault codes for the **Mitsubishi i-MiEV**, **Peugeot iOn** and **Citroën C-Zero**, on an Android phone or Android car radio with a Bluetooth OBD adapter.

Free, open source, no advertisements, no account. The app **only goes online when you look for updates yourself**, and then sends nothing about you or your car. Nothing leaves your device unless you share it.

> **Test version.** Developed on one car: an i-MiEV HA3W (Europe, 2011) with a replaced battery. Feedback from other cars, above all with the original battery, is very welcome.
>
> Unofficial. Not made or approved by Mitsubishi, Peugeot or Citroën. While driving, always trust the car's own dash.

<p><img src="docs/images/intro.png" width="32%" alt="Main screen"> <img src="docs/images/looks.png" width="32%" alt="Different looks"> <img src="docs/images/battery.png" width="32%" alt="Battery page"></p>

## What it does

- **Driving**: speed, power, gear, range, usage, lights, climate, trips. Navigation through OsmAnd and music control.
- **Battery**: voltage of every cell, temperature of every module, a clear mark on anything that differs.
- **Charging**: opens by itself, also with the ignition off. Time left for every 10 %, energy, cost, power graph, charger details and an alert. It cannot stop the charging.
- **Fault codes**: read them per control unit with an explanation in plain language, and clear them after a saved report.
- 6 looks, 29 languages, km or miles, °C or °F.

## What you need

- Android 10 or newer
- A Bluetooth OBD adapter that can filter messages. Tested: **Vgate iCar Pro**. Confirmed by owners: vLinker MC+, iCar 2, Veepeak OBDCheck BLE and OBDLink LX (Classic only). Many cheap "ELM327 mini" copies do not work; the app has a **Test adapter** button that tells you.

## Install

The website of this project, linked under *About* on this page, has a download button and a full manual in English and Dutch. The text is in [site/content](site/content).

Or download the APK from [Releases](../../releases), open it on your device and allow installing from this source. Then: plug in the adapter, ignition on, open **Connection**, choose BLE or Classic SPP, pick your adapter.

## Something wrong?

Use **Connection → Share log file** and add it to an [issue](../../issues/new/choose), or mail tripletdash@proton.me. The log holds technical data of the app, phone, adapter and car, sometimes the odometer, and no location. Have a look at it before you post it in public.

## Build it yourself

```
npm ci
npm test
npm run sync
cd android && ./gradlew :app:assembleRelease
```

Needs Node 22, Java 21 and the Android SDK. More in [CONTRIBUTING](CONTRIBUTING.md), [signals](docs/SIGNALS.md), [fault codes](docs/FAULT-CODES.md) and [releasing](docs/RELEASING.md).

## Thanks

The meaning of the car's messages was worked out over the years by many owners. This app has its own code, but could not exist without what they published: [OVMS](https://github.com/openvehicles/Open-Vehicle-Monitoring-System-3), [OBDZero](https://github.com/DavidCecil50/OBDZero), caniOn, [imiev-hacking-tools](https://github.com/bonybrown/imiev-hacking-tools), [imiev-dbc](https://github.com/devclef/imiev-dbc) and the [i-MiEV forum](https://myimiev.com).

## Licence

[MIT](LICENSE): use it, change it, share it. Licences of the parts by others are in [www/licenses.txt](www/licenses.txt) and in the app. All trade marks belong to their owners. No warranty.

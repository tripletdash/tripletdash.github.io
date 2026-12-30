# Changes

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

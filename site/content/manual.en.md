## Before you start {#start}

You need three things:

- A **Mitsubishi i-MiEV, Peugeot iOn or Citroën C-Zero**.
- An **Android phone, tablet or car radio** with Android 10 or newer.
- A **Bluetooth OBD adapter** that suits this car. Not every adapter does, so read [Choosing an adapter](#adapter) before you buy one.

!!! TripletDash is a test version, made by an owner. It has been developed on one i-MiEV from 2011. Other cars should work, but not everything has been tried on them. While driving, always trust the car's own dash, and leave the app alone while the car moves.

The app listens to the messages the car already sends. Only the fault code page asks the car something.

## Installing {#install}

1. Open this page on your phone or radio and tap **Download**.
2. Open the downloaded file. Android asks whether your browser may install apps: allow it, go back and tap **Install**.
3. Android may warn that it does not know the maker. That is normal for an app that does not come from the Play Store. You can check the file with the SHA-256 code under the download button.
4. Open TripletDash and allow what it asks. On Android 12 and newer that is **Nearby devices**. On Android 10 and 11 it is **Location**: those versions do not allow a Bluetooth search without it. The app never reads your location.

**Updating** works from within the app: **More → Connection → Updates → Look for updates**. The app first explains what happens and only goes online when you tap **Continue**. You can also download the new version here and install it over the old one. Trips and settings stay.

### Back to the previous version {#previous}

Every new version carries a copy of the one before it. If something stops working after an update, open **More → Connection → Previous version** and tap the button. You need no internet and keep your trips and settings. A button at the top of the same page takes you back to the new version.

If a new version does not start at all, the app offers the previous one by itself. The Bluetooth part always belongs to the new version. After the next update the app starts with the newest version again.

### Coming from i-MiEV Connect or an older test version {#old}

TripletDash has a new internal name, so Android installs it next to the old app.

1. In the old app, open **More → Settings → Backup** and tap **Make a copy**. Very old versions do not have this.
2. Install TripletDash and choose **Restore a copy** in the same place.
3. Remove the old app. Otherwise both try to use the adapter.
4. Connect your adapter once more and check the language and the battery capacity.

## Connecting for the first time {#connect}

{shots connect "The connection page" | adapter-good "A suitable adapter"}

1. Plug the adapter into the OBD socket under the dashboard and switch the **ignition on**.
2. Open **More → Connection** and tap **BLE**.
3. Choose your adapter in the list. The name is often something like *Vlink*, *OBDLink* or *OBDII*.
4. Tap **Connect**. After a few seconds the dot at the top turns green and the first numbers appear.

**Not in the list?** Pair the adapter in Android's own Bluetooth settings (the code is usually 1234 or 0000), go back and tap **Classic SPP**. Many car radios only work this way.

From now on the app connects by itself. **Release connection** frees the adapter for another phone or app; only one can use it at a time.

### Cells and capacity {#capacity}

Below the adapter you see two values:

- **Cells**: 88 for most cars. Some later cars have 80. On **Automatic** the app measures it, from the battery voltage.
- **Capacity**: filled in by itself with what the car reports. If you have a different battery and know its real size, type that in. Empty the field to go back to automatic.

## Choosing an adapter {#adapter}

The car sends hundreds of messages a second. A good adapter lets the app choose which ones it wants. Many cheap copies cannot do that, whatever the box says.

| Adapter | Experience |
|---|---|
| Vgate iCar Pro | Tested, works well with BLE and Classic |
| Vgate iCar Pro BT 3.0 | Works with Classic, according to an owner |
| Veepeak OBDCheck BLE | Works since beta.2, according to an owner |
| Vgate vLinker MC+ | Works, according to an owner of an i-MiEV and a C-Zero |
| Vgate iCar 2 | Works, according to an owner of a 2019 iOn. There are several models |
| OBDLink LX | Works, according to an owner. Classic SPP only |
| OBDLink MX+ | Not yet tested with TripletDash |
| Blue "ELM327 mini" | The one we tested does **not** work |
| Wi-Fi adapters | Do not work: the app only connects over Bluetooth |

{shots adapter-bad "An adapter that cannot do it"}

**Test adapter** on the connection page tells you within half a minute. Switch the ignition on first. If the adapter is suitable, the app then looks for its best speed as well.

- **Suitable**: everything works, and the app connects right away.
- **Limited**: the text says what does and does not work.
- **Unsuitable**: this adapter cannot read this car.
- **The car sends nothing**: switch the ignition on and test again.

### Speed of your adapter {#speed}

When you connect an adapter the app does not know yet, it asks whether you want to test it. Stand still with the ignition on. In about a minute the app speeds up step by step, picks the highest speed that stays reliable and shows a short report.

The app remembers this for each adapter, also after an update. BLE and Classic are tested separately, because they are not equally fast. If something goes wrong later, it goes back a step by itself. You can test again at any time with **Test adapter**.

## The dashboard {#dashboard}

{shots dashboard "Driving, with navigation" | radio "On a car radio"}

At the top you see the gear, the connection and the voltage of the 12 V battery. Below that:

- **Speed and power.** The ring fills to one side when you use power and to the other when you win it back.
- **Will I make it?** With a route you see how much charge is left on arrival. Without one, tap **Enter distance** while the car is in P. The app counts down while you drive. Is a route still running in OsmAnd? Tap **Stop navigation** first.
- **Charge and range.** The large range is the car's own number. "Own usage" is calculated from your last trips.
- **The car** with its lights, indicators, brake lights and steering.
- **Climate, usage and trip.** Usage is the average over the last 5 km, including your previous trip. Climate only shows; you cannot operate it from here. Heating and air conditioning need the car in READY.
- **Music.** Previous, pause, next, volume and mute. Under **Settings → Music** you choose which music or radio app opens. Titles from Spotify come by themselves if Spotify broadcasts them. For titles of other apps Android asks for notification access; that is off until you switch it on. If the volume buttons do nothing on your radio, switch them off.
- **More data** opens cards with the finer details.

Everything can be switched off or moved under **Settings**.

### Warnings {#warnings}

From about 8 km/h the app warns you when your **seat belt** is undone, when a **door or the tailgate** is open and when the **hazard lights** are still on. Tap the warning to close it. Belt and doors come from the car's own messages and were tested on a 2011 i-MiEV. Always trust the car's own lamps.

Each warning can be switched off under **Settings → Warnings and lamps**. The lamps for the wipers and the heated rear window are there as well.

- **Parking brake is still on** while you drive. This one always shows.
- **Lights are still on** after you have parked.
- **12V battery is low**: switch off, or start to READY.
- **Battery is very warm** or **cold**. Take it easy, and wait with fast charging when it is hot.

Tap a warning to close it.

## The battery {#battery}

{shots battery "Temperature per module" | cells "Voltage per cell"}

The battery has twelve modules. Tap one to see its sensors and cells. Something that differs gets an orange mark.

The text under **Cell voltage** gives a quick verdict, based on the difference between the lowest and the highest cell:

| Difference | Verdict |
|---|---|
| up to 30 mV | Good |
| 30 to 80 mV | Keep an eye on it, and look again after a full charge |
| more than 80 mV | Have a closer look |

Judge this **while parked**. Under load weak cells drop further, so the app gives no verdict then. One reading says little; the same cell standing out again and again says more.

**Capacity over time** saves once a month what the car reports. With an added battery module this can be a fixed number that says nothing about ageing.

!!! The battery carries more than 300 volts. The app helps you to look, not to repair. Leave work on the battery to someone qualified for high voltage.

## Charging {#charging}

{shots charging "Times for every step" | charging-details "Power and details" | charging-radio "On a car radio"}

When charging starts, the charging screen opens by itself. For normal AC charging the **ignition can stay off**.

- **Time left** and the clock time for every 10 %, based on the present power. Near the end charging often slows down, so treat it as an estimate.
- **Added** in this session, in kWh and per cent. **Cost** appears after you fill in your electricity price under **More → Trips**.
- **Range added per hour**, and a graph of the power.
- **Alert at** gives a sound at the level you choose. The app has to stay open and the device awake.
- **More details** shows the mains voltage, the charger, its temperature and the estimated loss.

The app **cannot stop** the charging. If you go back to the dashboard yourself, the app leaves you there. Fast charging (CHAdeMO) has not been tested yet.

## Trips {#trips}

{shots trips "Recent trips"}

**More → Trips** keeps every trip and charging session while the app is connected. After a stop of fifteen minutes a new trip begins. Fill in your electricity price here to see costs. Energy is measured at the battery, so your meter at home shows somewhat more.

## Navigation {#navigation}

TripletDash works together with **OsmAnd**, a free navigation app with maps that work offline.

1. Install OsmAnd from the Play Store or F-Droid and download the map of your country in it.
2. Open OsmAnd once and allow location.
3. In TripletDash, tap **Allow** in the navigation block. OsmAnd asks for permission once: allow search, location and navigation.
4. Tap **Search**, type an address, choose a result and tap **Start**.

You can save **Home** and **Work**. Typing an address only works while standing still. If a route drops out, **Resume route** brings it back.

**Our menu bar over the map** puts one button on the map to return. Android asks to allow "display over other apps" for it.

Rather use another navigation app? Switch the navigation block off under Settings.

## Fault codes {#faults}

{shots faults "Result per module" | faults-clear "Before clearing"}

### Reading

1. Park in **P**, parking brake on, **charging cable unplugged**, ignition on. READY is not needed.
2. Open **Diagnostics** and tap **Read fault codes**. This can take a minute.
3. Tap a module for its codes and **Explanation**.

- **No fault codes**: the module answered and has nothing stored.
- **No answer – state unknown**: the module said nothing. That is common and does not mean there is a fault, nor that all is well. Faults of the charger, for example, are stored in the EV-ECU.
- **Present now** or **stored**: whether the fault is there at this moment.

Some codes are harmless, such as a missing message from equipment your car never had. The app says so.

### Clearing

Clearing repairs nothing. A fault that still exists comes back. The app first saves a report, asks for confirmation, clears one module and reads it again. Brakes, power steering and the cell modules cannot be cleared, and airbags are not read at all.

!!! Never just clear a code about high voltage, insulation or the battery. Have it checked first.

**Look up a fault code** also works without a car.

## Looks and settings {#settings}

{shots look-light "Light" | look-eighties "Eighties" | look-future "Futuristic" | look-classic "Classic"}

Everything is under **More → Settings**.

- **Look**: Modern in three colours, Eighties, Futuristic and Classic. The app icon can follow your choice.
- **What do you want to see?** Switch parts off that you do not use. The rest then also updates a little faster.
- **Units**: kilometres or miles, °C or °F.
- **The car's own dash shows** km or miles: only for the range. Is the range clearly wrong? Choose the other one.
- **Match the speed to the dashboard**: normally 0.
- **Night mode**: off, always, or when the low beam is on.
- **Car colour**, the order of the cards, and keeping the screen on.

The **language** is on the connection page. There are 29.

## On a car radio {#radio}

{shots settings-radio "Settings for a car radio"}

1. Install the app on the radio in the same way, for example with a USB stick.
2. Pair the adapter in the radio's Bluetooth settings and connect with **Classic SPP**. If that fails, try BLE.
3. Under **Settings → Connecting and car radio**, switch on **Open when the car radio starts**. If the radio only sleeps, switch on **Also open when the screen turns on** too.
4. Android asks to allow the app to come forward by itself. Does it say "denied access"? Open **App info**, tap the three dots, choose **Allow restricted settings** and try again.

Some radios have their own list of apps that may start. Allow TripletDash there. If the app looks odd, update [Android System WebView](https://play.google.com/store/apps/details?id=com.google.android.webview) in the Play Store. If the radio does not find the adapter with BLE, use Classic SPP.

## Backup {#backup}

**Settings → Backup → Make a copy** saves trips, sessions, settings and saved addresses in one file. You choose where it goes. **Restore a copy** reads it back, also on another device. The adapter is not included.

The file contains your home and work addresses, so do not post it in public.

## When something does not work {#problems}

| What you see | What to do |
|---|---|
| The adapter is not in the list | Ignition on, Bluetooth on, permission given? Then pair it in Android and try Classic SPP |
| It connects, but there are no numbers | Turn the key to **ON**, not ACC. Close other apps that use the adapter. Run **Test adapter** |
| It worked, and now it does not | Unplug the adapter, wait ten seconds and plug it in again |
| Classic does not connect | Close the app on your other phone or radio: the adapter takes one connection at a time. Unplug it for ten seconds and pair it again in Android. BLE is just as good |
| It stops after ten minutes | The car is asleep. The app disconnects on purpose to spare the 12 V battery |
| Screens stay empty | Update **Android System WebView** in the Play Store |
| Something broke after an update | Go [back to the previous version](#previous) and tell us |
| Everything is slow | Run **Test adapter**, and the app picks the best speed again. Switch off parts of the dashboard you do not use |
| The range is far off | Settings → Units → the car's own dash |
| The remaining kWh are wrong | Check the capacity on the connection page |
| No sound at the charging alert | The app must be open and the media volume up |
| OsmAnd does not answer | Open OsmAnd once, then return |

If the car stands still for a long time, unplug the adapter. It always uses a little power.

### Asking for help {#help}

Open **More → Connection**, write what happened under **Help with problems** and tap **Share log file**. Do this **while it goes wrong** or right after. Send it to [tripletdash@proton.me](mailto:tripletdash@proton.me). Without a log, use the page [Report a problem]({{report}}). Please mention your car, year, adapter and device.

The log holds technical data and sometimes the odometer reading. It has no location, contacts or addresses, and the chassis number is left out. Have a look before you post it in public.

The app keeps one line a minute on your device, up to 25 hours back. **Delete trips and sessions** on the Trips page removes it as well.

**Analyse** lets the app make a report of the log by itself, with a short verdict and an explanation of errors. **Open another log file** does the same with somebody else's log. Everything happens on your own device. The app only recognises known problems.

## Live data for the curious {#live}

**More → Live data** shows raw signals with a graph and the formula. You do not need it for daily use. What each message means is described in the [signal list]({{repo}}/blob/main/docs/SIGNALS.md).

## Privacy {#privacy}

The app **only goes online when you look for updates** and confirm it. It then reads the list of versions from GitHub. No data about your car, trips or phone is sent; GitHub does see your internet address, as with this website. There is no account, no advertising and no statistics, and nothing is sent by itself. Trips, addresses and settings stay on your device until you share a file yourself.

This website sets no cookies and loads nothing from other companies. It is hosted by GitHub, which handles your visit and download under its own privacy statement.

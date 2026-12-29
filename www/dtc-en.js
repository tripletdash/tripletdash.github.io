'use strict'
// Own English wording for the Dutch fault descriptions. # stands for the cell module number.
const dtcEnglish=new Map(`Communicatie met het klimaatbedieningspaneel|Communication with the climate control panel
Opslaggeheugen (EEPROM) van de regeling|Memory (EEPROM) of the controller
Elektrische aircocompressor: blijvende storing|Electric A/C compressor: permanent fault
Elektrische aircocompressor: stroom|Electric A/C compressor: current
Elektrische aircocompressor: voeding|Electric A/C compressor: supply
Elektrische aircocompressor: temperatuur|Electric A/C compressor: temperature
Elektrische aircocompressor: communicatie|Electric A/C compressor: communication
Elektrische aircocompressor: ingangsspanning te laag|Electric A/C compressor: input voltage too low
Elektrische aircocompressor: ingangsspanning te hoog|Electric A/C compressor: input voltage too high
Elektrische waterverwarmer, fout 1|Electric water heater, fault 1
Elektrische waterverwarmer, fout 2|Electric water heater, fault 2
Elektrische waterverwarmer, fout 3|Electric water heater, fault 3
Waterverwarmer: ingangssensor te laag|Water heater: inlet sensor too low
Waterverwarmer: ingangssensor te hoog|Water heater: inlet sensor too high
Waterverwarmer: uitgangssensor te laag|Water heater: outlet sensor too low
Waterverwarmer: uitgangssensor te hoog|Water heater: outlet sensor too high
Elektrische waterpomp van de verwarming|Electric heater water pump
Elektrische waterpomp van de verwarming: bedrading|Electric heater water pump: wiring
Elektrische aircocompressor: regeling|Electric A/C compressor: control
Elektrische aircocompressor: temperatuursensor|Electric A/C compressor: temperature sensor
Recirculatieklep: signaal te hoog|Recirculation flap: signal too high
Recirculatieklep: signaal te laag|Recirculation flap: signal too low
Recirculatieklep werkt niet goed|Recirculation flap not working properly
Kilometerteller|Odometer
Zekering knipperlichten doorgebrand|Indicator fuse blown
Knipperlichtcircuit onderbroken|Indicator circuit open
Opslaggeheugen (EEPROM) van ETACS|Memory (EEPROM) of ETACS
Codeergegevens komen niet overeen|Coding data does not match
IOD-zekering niet goed geplaatst|IOD fuse not fitted correctly
Lichtschakelaar|Light switch
Ruitenwisserschakelaar|Wiper switch
Zekering van de regeleenheid|Fuse of the control unit
Wielsensor rechtsvoor: circuit|Front right wheel sensor: circuit
Wielsensor rechtsvoor: signaal|Front right wheel sensor: signal
Wielsensor linksvoor: circuit|Front left wheel sensor: circuit
Wielsensor linksvoor: signaal|Front left wheel sensor: signal
Wielsensor rechtsachter: circuit|Rear right wheel sensor: circuit
Wielsensor rechtsachter: signaal|Rear right wheel sensor: signal
Wielsensor linksachter: circuit|Rear left wheel sensor: circuit
Wielsensor linksachter: signaal|Rear left wheel sensor: signal
Wielsensor: afwijkend uitgangssignaal|Wheel sensor: abnormal output signal
Inlaatklep rechtsvoor|Front right inlet valve
Uitlaatklep rechtsvoor|Front right outlet valve
Inlaatklep linksvoor|Front left inlet valve
Uitlaatklep linksvoor|Front left outlet valve
Inlaatklep rechtsachter|Rear right inlet valve
Uitlaatklep rechtsachter|Rear right outlet valve
Inlaatklep linksachter|Rear left inlet valve
Uitlaatklep linksachter|Rear left outlet valve
Pompmotor zit vast|Pump motor seized
Pompmotorrelais schakelt niet in|Pump motor relay does not switch on
Pompmotorrelais blijft ingeschakeld|Pump motor relay stays on
Kleprelais|Valve relay
Kleprelais schakelt niet in|Valve relay does not switch on
Kleprelais blijft ingeschakeld|Valve relay stays on
Scheidingsklep rechtsvoor/linksachter|Cut valve front right/rear left
Aanzuigklep rechtsvoor/linksachter|Suction valve front right/rear left
Scheidingsklep linksvoor/rechtsachter|Cut valve front left/rear right
Aanzuigklep linksvoor/rechtsachter|Suction valve front left/rear right
Remlichtschakelaar|Brake light switch
Remdruksensor|Brake pressure sensor
Zijwaartse G-sensor: signaal|Lateral G-sensor: signal
Giersensor: signaal|Yaw rate sensor: signal
Giersensor werkt beperkt|Yaw rate sensor working with limits
Zijwaartse G-sensor werkt beperkt|Lateral G-sensor working with limits
Neutrale stand van de stuurhoeksensor niet ingeleerd|Steering angle sensor neutral position not learned
Koppelverzoek geweigerd|Torque request rejected
Motorkoppel|Motor torque
Stuurhoeksensor|Steering angle sensor
Koppelsensor, hoofdkanaal|Torque sensor, main channel
Koppelsensor, tweede kanaal|Torque sensor, second channel
Koppelsensor: te groot verschil tussen de kanalen|Torque sensor: difference between channels too large
Koppelsensor: voeding|Torque sensor: supply
Koppelsensor: versterkercircuit|Torque sensor: amplifier circuit
Snelheidssignaal|Speed signal
READY-signaal|READY signal
Klemspanning van de stuurmotor|Terminal voltage of the steering motor
Stroom van de stuurmotor te hoog|Steering motor current too high
Overstroom van de stuurmotor|Steering motor overcurrent
Stroom van de stuurmotor te laag|Steering motor current too low
Veiligheidsrelais blijft ingeschakeld|Safety relay stays on
Veiligheidsrelais schakelt niet in|Safety relay does not switch on
Stuurhoeksensor: uitgangsfout|Steering angle sensor: output fault
Regeleenheid ASC|ASC control unit
Regeleenheid van de stuurbekrachtiging|Power steering control unit
G-/giersensor verkeerd gemonteerd|G/yaw rate sensor fitted incorrectly
Voedingsspanning te hoog|Supply voltage too high
Voedingsspanning te laag|Supply voltage too low
Voedingsspanning van de G-/giersensor|Supply voltage of the G/yaw rate sensor
Vacuümpomp rem: voedingsspanning laag (1)|Brake vacuum pump: supply voltage low (1)
Vacuümpomp rem: voedingsspanning laag (2)|Brake vacuum pump: supply voltage low (2)
Vacuümpomp rem: voedingsspanning hoog|Brake vacuum pump: supply voltage high
Vacuümpomp rem: spoel hoofdrelais|Brake vacuum pump: main relay coil
Vacuümpomp rem: hoofdrelais blijft ingeschakeld|Brake vacuum pump: main relay stays on
Vacuümpomp rem: hoofdrelais schakelt niet in|Brake vacuum pump: main relay does not switch on
Vacuümpomp rem: spoel regelrelais 1|Brake vacuum pump: control relay 1 coil
Vacuümpomp rem: spoel regelrelais 2|Brake vacuum pump: control relay 2 coil
Vacuümpomp rem: regelrelais 1 of 2 blijft ingeschakeld|Brake vacuum pump: control relay 1 or 2 stays on
Vacuümpomp rem: regelrelais 1 schakelt niet in|Brake vacuum pump: control relay 1 does not switch on
Vacuümpomp rem: regelrelais 2 schakelt niet in|Brake vacuum pump: control relay 2 does not switch on
Vacuümpomp rem: motor zit vast|Brake vacuum pump: motor seized
Vacuümsensor rembekrachtiger: voedingsspanning|Brake booster vacuum sensor: supply voltage
Vacuümsensor rembekrachtiger: uitgangsspanning|Brake booster vacuum sensor: output voltage
Vacuümsensor rembekrachtiger: waarde verandert niet|Brake booster vacuum sensor: value does not change
Vacuümpomp rem: motor loopt te lang|Brake vacuum pump: motor runs too long
Rembekrachtiger: ongewoon hoog vacuümverbruik|Brake booster: unusually high vacuum use
Rembekrachtiger: langdurig te weinig vacuüm|Brake booster: too little vacuum for a long time
Vacuümpomp rem: bewaking van de werking|Brake vacuum pump: function monitoring
Koelwatertemperatuursensor: sluiting naar massa|Coolant temperature sensor: short to ground
Koelwatertemperatuursensor: onderbroken|Coolant temperature sensor: open circuit
Onjuiste sleutel voor de startonderbreker|Wrong key for the immobiliser
Afwijkende 12V-regelspanning (MCU)|Abnormal 12V control voltage (MCU)
12V-accuspanning te laag|12V battery voltage too low
12V-accuspanning te hoog|12V battery voltage too high
Werkgeheugen (RAM) van de regeleenheid|Working memory (RAM) of the control unit
Programmageheugen (ROM) van de regeleenheid|Program memory (ROM) of the control unit
Regeleenheid: fout in analoog-digitaalomzetting|Control unit: analogue-to-digital conversion fault
Regeleenheid: fout in de microprocessor|Control unit: microprocessor fault
Regeleenheid: fout in het opslaggeheugen (EEPROM)|Control unit: memory (EEPROM) fault
Chassisnummer niet geprogrammeerd|Chassis number not programmed
Relais aircocompressor: signaal te laag|A/C compressor relay: signal too low
Relais aircocompressor: signaal te hoog|A/C compressor relay: signal too high
Relais koelventilator laag: signaal te laag|Cooling fan low-speed relay: signal too low
Relais koelventilator laag: signaal te hoog|Cooling fan low-speed relay: signal too high
Relais koelventilator hoog: signaal te laag|Cooling fan high-speed relay: signal too low
Relais koelventilator hoog: signaal te hoog|Cooling fan high-speed relay: signal too high
Schakelaar rijstand|Gear position switch
Koelventilator (lage en hoge stand)|Cooling fan (low and high speed)
Koelwaterpomp: aanstuursignaal|Coolant pump: control signal
DC/DC-omvormer (1)|DC/DC converter (1)
Schakelaar van de serviceplug|Service plug switch
Spanning van de motoraandrijving te hoog (hardwaredetectie)|Motor drive voltage too high (hardware detection)
DC/DC-omvormer (2)|DC/DC converter (2)
Temperatuursensor motorwikkeling (MCU)|Motor winding temperature sensor (MCU)
IGBT 1 in de inverter te warm|Inverter IGBT 1 too hot
IGBT 2 in de inverter te warm|Inverter IGBT 2 too hot
Positiesensor (resolver) van de motor: onderbroken of sluiting|Motor position sensor (resolver): open or shorted
Motortoerental afwijkend|Abnormal motor speed
Stroomsensor in de inverter|Inverter current sensor
Aanhoudende storing in de IGBT's van de inverter|Permanent fault in the inverter IGBTs
Aanhoudende overstroom van de motor|Permanent motor overcurrent
Hoofdcontactor plus kleeft|Main contactor plus stuck closed
Hoofdcontactor min kleeft|Main contactor minus stuck closed
Spanningssensor van de motoraandrijving|Motor drive voltage sensor
Accustroomsensor (BMU)|Battery current sensor (BMU)
Hoofdcontactor plus: signaal te laag|Main contactor plus: signal too low
Hoofdcontactor min: signaal te laag|Main contactor minus: signal too low
Laadcontactor kleeft|Charging contactor stuck closed
Laadcontactor: signaal te laag|Charging contactor: signal too low
Laadcontactor: signaal te hoog|Charging contactor: signal too high
Temperatuursensor IGBT (MCU)|IGBT temperature sensor (MCU)
Temperatuursensor IGBT 1: massa of onderbroken|IGBT 1 temperature sensor: ground or open
Temperatuursensor IGBT 1: sluiting|IGBT 1 temperature sensor: short circuit
Temperatuursensor IGBT 2: massa of onderbroken|IGBT 2 temperature sensor: ground or open
Temperatuursensor IGBT 2: sluiting|IGBT 2 temperature sensor: short circuit
Motorwikkeling fase U te warm|Motor winding phase U too hot
Motorwikkeling fase V te warm|Motor winding phase V too hot
Motorwikkeling fase W te warm|Motor winding phase W too hot
Koelwaterpomp: toerental te laag|Coolant pump: speed too low
Koelwaterpomp: toerental te hoog|Coolant pump: speed too high
Gegevens van ABS/ASC niet plausibel|Data from ABS/ASC not plausible
Communicatie met de systeemchip in de EV-ECU|Communication with the system chip in the EV-ECU
Gaspedaalsensor hoofdkanaal: voeding|Accelerator pedal sensor main channel: supply
Gaspedaalsensor tweede kanaal: voeding|Accelerator pedal sensor second channel: supply
Schakelaar rijstand P|Gear position switch P
Schakelaar rijstand R|Gear position switch R
Schakelaar rijstand N|Gear position switch N
Schakelaar rijstand D|Gear position switch D
Schakelaar rijstand B (EU)|Gear position switch B (EU)
Schakelaar rijstand C (EU)|Gear position switch C (EU)
Rijstandbeveiliging P|Gear position safeguard P
Rijstandbeveiliging R|Gear position safeguard R
Rijstandbeveiliging N|Gear position safeguard N
Rijstandbeveiliging D|Gear position safeguard D
Rijstandbeveiliging B (EU)|Gear position safeguard B (EU)
Rijstandbeveiliging C (EU)|Gear position safeguard C (EU)
Relais achteruitrijlicht: signaal te laag|Reversing light relay: signal too low
Relais achteruitrijlicht: signaal te hoog|Reversing light relay: signal too high
Voedingsrelais boordlader: signaal te laag|On-board charger supply relay: signal too low
Voedingsrelais boordlader: signaal te hoog|On-board charger supply relay: signal too high
Boordlader onverwacht gestopt|On-board charger stopped unexpectedly
Snellaadcontactor: signaal te laag|Fast charging contactor: signal too low
Fout in het hoogspanningssysteem (1)|High-voltage system fault (1)
Fout in het hoogspanningssysteem (2)|High-voltage system fault (2)
Fout in het hoogspanningssysteem (3)|High-voltage system fault (3)
Uitschakelcircuit van de MCU|MCU shutdown circuit
Uitschakelcircuit van de MCU: interne fout|MCU shutdown circuit: internal fault
Interne fout in de processor van de MCU|Internal fault in the MCU processor
Spanning van de motoraandrijving te laag|Motor drive voltage too low
Spanning van de motoraandrijving te hoog|Motor drive voltage too high
Opslaggeheugen (EEPROM) van de MCU|Memory (EEPROM) of the MCU
Motorwikkeling te warm|Motor winding too hot
Fout in het motortoerental|Motor speed fault
Fout in de positiesensor (resolver) van de motor|Motor position sensor (resolver) fault
Spanning van de motoraandrijving extreem hoog|Motor drive voltage extremely high
Bedrijfsmodus van de EV-ECU instabiel (MCU)|EV-ECU operating mode unstable (MCU)
MCU wachtte te lang op READY|MCU waited too long for READY
MCU: opdracht om condensator te ontladen bleef uit|MCU: no command to discharge the capacitor
MCU: einde van condensatorontlading bleef uit|MCU: end of capacitor discharge not received
Fout in de koppelopdracht van de EV-ECU|Fault in the torque command from the EV-ECU
MCU meldt een fout in de EV-ECU|MCU reports a fault in the EV-ECU
Overstroom van de motor|Motor overcurrent
Overstroom in de IGBT's|Overcurrent in the IGBTs
Fout in de driefasenkabel van de motor|Fault in the three-phase motor cable
Koelventilator van de tractieaccu|Traction battery cooling fan
Celfout in de tractieaccu|Cell fault in the traction battery
Celspanning te laag|Cell voltage too low
Celspanning te hoog|Cell voltage too high
Accutemperatuur buiten bereik|Battery temperature out of range
Sensor voor celspanning|Cell voltage sensor
Sensor voor accutemperatuur|Battery temperature sensor
Celbalancering|Cell balancing
Aantal gevonden celmodules (CMU) klopt niet|Number of cell modules (CMU) found is wrong
Laadstatussignaal van de accu|Battery state of charge signal
Referentiespanning van de MCU|MCU reference voltage
Processoromgeving in de MCU te warm|Processor area in the MCU too hot
Temperatuursensor van de MCU-processor|MCU processor temperature sensor
Accustroomsensor, hoog bereik|Battery current sensor, high range
Accustroomsensor, laag bereik|Battery current sensor, low range
Accustroomsensor: voeding|Battery current sensor: supply
Accustroomsensor: meetcircuit|Battery current sensor: measuring circuit
Elektrische lekkage (isolatiefout) gemeld door de BMU|Electrical leakage (insulation fault) reported by the BMU
Isolatiefout: elektrische lekkage naar massa gedetecteerd|Insulation fault: electrical leakage to ground detected
Meetcircuit voor elektrische lekkage|Measuring circuit for electrical leakage
Isolatiebewaking: meetcircuit|Insulation monitoring: measuring circuit
Relais accukoelventilator: voeding (sluiting naar plus of onderbroken)|Battery cooling fan relay: supply (short to plus or open)
Relais accukoelventilator: uitgang|Battery cooling fan relay: output
Celspanning afwijkend|Abnormal cell voltage
Voedingsspanning van de BMU|Supply voltage of the BMU
Voedingsspanning van de EV-ECU|Supply voltage of the EV-ECU
Relais accukoelventilator: voeding (sluiting naar massa)|Battery cooling fan relay: supply (short to ground)
Programmageheugen (ROM) van de BMU|Program memory (ROM) of the BMU
Werkgeheugen (RAM) van de BMU|Working memory (RAM) of the BMU
Opslaggeheugen (EEPROM) van de BMU|Memory (EEPROM) of the BMU
Celmodule (CMU) #: celspanning te laag|Cell module (CMU) #: cell voltage too low
Celmodule (CMU) #: celspanning te hoog|Cell module (CMU) #: cell voltage too high
Celmodule (CMU) #: moduletemperatuur afwijkend (hoog signaal)|Cell module (CMU) #: abnormal module temperature (high signal)
Celmodule (CMU) #: sensor voor celspanning|Cell module (CMU) #: cell voltage sensor
Celmodule (CMU) #: temperatuursensor|Cell module (CMU) #: temperature sensor
Celmodule (CMU) #: celbalancering|Cell module (CMU) #: cell balancing
Geen bericht van de EV-ECU|No message from the EV-ECU
Geen bericht op de interne accu-CAN|No message on the internal battery CAN
Celmodule (CMU) #: moduletemperatuur afwijkend (laag signaal)|Cell module (CMU) #: abnormal module temperature (low signal)
Accukoelventilator draait niet zoals gevraagd|Battery cooling fan does not run as requested
Accukoelventilator: sluiting naar plus|Battery cooling fan: short to plus
Accukoelventilator stopt niet zoals gevraagd|Battery cooling fan does not stop as requested
Rekenfout in de BMU|Calculation error in the BMU
BMU mist de MCU|BMU does not receive the MCU
MCU werd niet op tijd READY|MCU was not READY in time
Terugmelding condensatorontlading van de MCU|Capacitor discharge feedback from the MCU
BMU werd niet op tijd READY|BMU was not READY in time
Automatische nummering van celmodules (CMU) mislukt|Automatic numbering of cell modules (CMU) failed
Normaal laden duurde te lang|Normal charging took too long
Boordlader werd niet op tijd gereed|On-board charger was not ready in time
Boordlader stopte niet op tijd|On-board charger did not stop in time
Snellader: begincontrole duurde te lang|Fast charger: initial check took too long
Snellader werd niet op tijd gereed|Fast charger was not ready in time
Snelladen duurde te lang|Fast charging took too long
Afwijkende stroom bij snelladen|Abnormal current during fast charging
Afwijkende spanning bij snelladen|Abnormal voltage during fast charging
Snellader meldt een fout|Fast charger reports a fault
Vergrendeling van de snellaadstekker|Fast charging plug lock
Snellader en accu passen niet bij elkaar|Fast charger and battery do not match
Snellader meldt een fout in de auto|Fast charger reports a fault in the car
Snellaadstroom stopte niet op tijd|Fast charging current did not stop in time
Afronden van snelladen duurde te lang|Finishing the fast charge took too long
Hoogste celspanning afwijkend tijdens laden|Highest cell voltage abnormal while charging
Laagste celspanning afwijkend tijdens laden|Lowest cell voltage abnormal while charging
Hoogste celtemperatuur afwijkend tijdens laden|Highest cell temperature abnormal while charging
Totale accuspanning afwijkend tijdens laden|Total battery voltage abnormal while charging
Condensatorspanning afwijkend tijdens laden|Capacitor voltage abnormal while charging
Geen bericht van de MCU, of niet aanwezig|No message from the MCU, or not fitted
Snellaadcontactor: signaal te hoog|Fast charging contactor: signal too high
Snelheidsgegevens van ABS onjuist|Speed data from ABS incorrect
Te hoge stroom bij normaal laden|Current too high during normal charging
Te hoge stroom bij snelladen|Current too high during fast charging
Temperatuursensor motorwikkeling U: sluiting|Motor winding U temperature sensor: short circuit
Temperatuursensor motorwikkeling U: massa of onderbroken|Motor winding U temperature sensor: ground or open
Temperatuursensor motorwikkeling V: sluiting|Motor winding V temperature sensor: short circuit
Temperatuursensor motorwikkeling V: massa of onderbroken|Motor winding V temperature sensor: ground or open
Temperatuursensor motorwikkeling W: sluiting|Motor winding W temperature sensor: short circuit
Temperatuursensor motorwikkeling W: massa of onderbroken|Motor winding W temperature sensor: ground or open
EV-ECU meldt afwijkende temperatuur|EV-ECU reports abnormal temperature
EV-ECU meldt afwijkende spanning|EV-ECU reports abnormal voltage
EV-ECU meldt afwijkend vermogen|EV-ECU reports abnormal power
EV-ECU meldt oververhitte IGBT|EV-ECU reports overheated IGBT
EV-ECU 300 ms niet ontvangen|EV-ECU not received for 300 ms
Rempedaalsensor: signaal te hoog|Brake pedal sensor: signal too high
Rempedaalsensor: signaal te laag|Brake pedal sensor: signal too low
Rempedaalsensor: voeding|Brake pedal sensor: supply
MCU mist ETACS|MCU does not receive ETACS
MCU mist het instrumentenpaneel|MCU does not receive the instrument cluster
BMU mist ETACS|BMU does not receive ETACS
BMU mist het instrumentenpaneel|BMU does not receive the instrument cluster
Uitgangsstroom van de boordlader afwijkend|Abnormal on-board charger output current
Wielsnelheid linksvoor onjuist|Front left wheel speed incorrect
Wielsnelheid rechtsvoor onjuist|Front right wheel speed incorrect
Wielsnelheid linksachter onjuist|Rear left wheel speed incorrect
Wielsnelheid rechtsachter onjuist|Rear right wheel speed incorrect
Verschillende banddiameters voor en achter (na inleren)|Different tyre diameters front and rear (after learning)
Verschillende banddiameters voor en achter (niet ingeleerd)|Different tyre diameters front and rear (not learned)
Hoogspanning uitgeschakeld na gemelde botsing|High voltage switched off after a reported collision
Aansluitsignaal laadkabel: sluiting naar voeding|Charging cable connection signal: short to supply
Aansluitsignaal laadkabel: sluiting naar massa|Charging cable connection signal: short to ground
Voedingsrelais koelwaterpomp: onderbroken of sluiting naar massa|Coolant pump supply relay: open or short to ground
Chassisnummers komen niet overeen|Chassis numbers do not match
Sleutelcode niet geprogrammeerd|Key code not programmed
Controle van het chassisnummer duurde te lang|Chassis number check took too long
Tractieaccu te koud|Traction battery too cold
Sensor in een celmodule (CMU)|Sensor in a cell module (CMU)
Gegevens van de stuurhoeksensor|Steering angle sensor data
Gegevens van de gier-/G-sensor|Yaw rate/G-sensor data
Rempedaalsensor: waarde verandert niet|Brake pedal sensor: value does not change
Gaspedaalsensor hoofdkanaal: signaal te laag|Accelerator pedal sensor main channel: signal too low
Gaspedaalsensor hoofdkanaal: signaal te hoog|Accelerator pedal sensor main channel: signal too high
Gaspedaalsensor tweede kanaal: signaal te laag|Accelerator pedal sensor second channel: signal too low
Gaspedaalsensor tweede kanaal: signaal te hoog|Accelerator pedal sensor second channel: signal too high
Gaspedaalsensor: beide kanalen wijken af|Accelerator pedal sensor: both channels abnormal
Rijstandschakelaar: hoofd- en tweede signaal verschillen|Gear position switch: main and second signal differ
CAN-bus uitgeschakeld door te veel fouten (bus-off)|CAN bus switched off after too many errors (bus-off)
Voertuig-CAN bus-off, gemeld door de motorregeling (MCU)|Vehicle CAN bus-off, reported by the motor controller (MCU)
Voertuig-CAN bus-off, gemeld door de accuregeling (BMU)|Vehicle CAN bus-off, reported by the battery controller (BMU)
Interne accu-CAN bus-off|Internal battery CAN bus-off
Fout op de interne accu-CAN, gemeld door de BMU|Internal battery CAN fault, reported by the BMU
CAN-communicatiefout|CAN communication error
Geen bericht van ABS/ASC, of niet aanwezig|No message from ABS/ASC, or not fitted
Geen bericht van de stuurhoeksensor, of niet aanwezig|No message from the steering angle sensor, or not fitted
Geen bericht van de gier-/G-sensor, of niet aanwezig|No message from the yaw rate/G-sensor, or not fitted
Geen bericht van de stuurbekrachtiging, of niet aanwezig|No message from the power steering, or not fitted
Geen bericht van het instrumentenpaneel|No message from the instrument cluster
Geen bericht van ETACS (carrosserieregeling)|No message from ETACS (body control)
Geen bericht van de compressor-/verwarmingsregeling|No message from the compressor/heater controller
Geen bericht van het multimediadisplay, of niet aanwezig|No message from the multimedia display, or not fitted
Geen bericht van de EV-Remote-module (afstandsbediening), of niet aanwezig|No message from the EV Remote module, or not fitted
Geen bericht van het sleutelloze systeem (KOS), of niet aanwezig|No message from the keyless system (KOS), or not fitted
Geen bericht van de startonderbreker, of niet aanwezig|No message from the immobiliser, or not fitted
Geen bericht van de motorregeling (MCU)|No message from the motor controller (MCU)
Geen bericht van de accuregeling (BMU)|No message from the battery controller (BMU)
Geen bericht van de boordlader|No message from the on-board charger
Ongeldige gegevens van de EV-ECU|Invalid data from the EV-ECU
Ongeldig bericht over de aandrijving|Invalid message about the drivetrain
Ongeldige gegevens van het remsysteem|Invalid data from the brake system
Ongeldige gegevens van het instrumentenpaneel|Invalid data from the instrument cluster
Snelheidssignaal gemeld als defect|Speed signal reported as faulty
MCU mist de EV-ECU|MCU does not receive the EV-ECU
BMU mist de EV-ECU|BMU does not receive the EV-ECU
Bus-off op de CAN-verbinding met de snellader|Bus-off on the CAN link to the fast charger
Geen bericht van de snellader|No message from the fast charger
Vrijgavesignaal voor CAN-foutdetectie niet ontvangen|Enable signal for CAN fault detection not received
Geen bericht van celmodule (CMU) #|No message from cell module (CMU) #
Pariteitsfout stuurhoeksensor|Steering angle sensor parity error
Pariteitsfout giersensor|Yaw rate sensor parity error
Tellerfout in berichten van de stuurhoeksensor|Counter error in steering angle sensor messages
Tellerfout in berichten van de gier-/G-sensor|Counter error in yaw rate/G-sensor messages
Afwijking in het slaapstandsignaal|Abnormal sleep mode signal
Ongeldige gegevens ontvangen van de EV-ECU|Invalid data received from the EV-ECU
ETACS meldt een CAN-communicatiefout|ETACS reports a CAN communication error
LIN-communicatiefout|LIN communication error
Airbag-communicatielijn: sluiting naar massa|Airbag communication line: short to ground
Airbag-communicatielijn: onderbroken of sluiting naar voeding|Airbag communication line: open or short to supply
Airbagsignaal: fout in berichtopbouw|Airbag signal: message format error
Airbagsignaal: pariteitsfout|Airbag signal: parity error
Airbagsignaal: verkeerde ontvangstfrequentie|Airbag signal: wrong receive frequency
Airbagsignaal: ongeldige gegevens|Airbag signal: invalid data
K-line met MCU: module reageert niet|K-line with MCU: module does not respond
K-line met BMU: module reageert niet|K-line with BMU: module does not respond
K-line met MCU: ontvangstfout|K-line with MCU: receive error
K-line met BMU: ontvangstfout|K-line with BMU: receive error
K-line-fout, gemeld door de MCU|K-line fault, reported by the MCU
K-line-fout, gemeld door de BMU|K-line fault, reported by the BMU
K-line: fout in ontvangen signaal|K-line: error in received signal
EV-ECU meldt een CAN-storing|EV-ECU reports a CAN fault`.split('\n').map(line=>line.split('|')))
function englishFault(text){
 const number=text.match(/\(CMU\) (\d+)/)
 const found=dtcEnglish.get(number?text.replace('(CMU) '+number[1],'(CMU) #'):text)
 return found&&number?found.replace('#',number[1]):found||text
}
if(typeof module!=='undefined')module.exports={englishFault}

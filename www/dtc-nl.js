'use strict';
// Own short Dutch descriptions per control unit (English in dtc-en.js). No diagnosis and no repair instruction.
(function(root,factory){
 const api=factory()
 if(typeof module==='object')module.exports=api
 else root.dtcNl=api
})(globalThis,function(){
 const parse=text=>Object.fromEntries(text.trim().split('\n').map(line=>{const i=line.indexOf(' ');return [line.slice(0,i),line.slice(i+1)]}))
 const network=parse(`U1073 CAN-bus uitgeschakeld door te veel fouten (bus-off)
U1080 Voertuig-CAN bus-off, gemeld door de motorregeling (MCU)
U1081 Voertuig-CAN bus-off, gemeld door de accuregeling (BMU)
U1082 Interne accu-CAN bus-off
U1090 Fout op de interne accu-CAN, gemeld door de BMU
U1100 Geen bericht van de EV-ECU
U1102 Geen bericht van ABS/ASC, of niet aanwezig
U1104 Geen bericht van de stuurhoeksensor, of niet aanwezig
U1105 Geen bericht van de gier-/G-sensor, of niet aanwezig
U1106 Geen bericht van de stuurbekrachtiging, of niet aanwezig
U1108 Geen bericht van het instrumentenpaneel
U1109 Geen bericht van ETACS (carrosserieregeling)
U1110 Geen bericht van de compressor-/verwarmingsregeling
U1111 Geen bericht van het multimediadisplay, of niet aanwezig
U1113 Geen bericht van de EV-Remote-module (afstandsbediening), of niet aanwezig
U1116 Geen bericht van het sleutelloze systeem (KOS), of niet aanwezig
U1117 Geen bericht van de startonderbreker, of niet aanwezig
U111B Geen bericht van de motorregeling (MCU)
U111C Geen bericht van de accuregeling (BMU)
U111D Geen bericht van de boordlader
U1120 Ongeldige gegevens van de EV-ECU
U1121 Ongeldig bericht over de aandrijving
U1122 Ongeldige gegevens van het remsysteem
U1128 Ongeldige gegevens van het instrumentenpaneel
U1150 Snelheidssignaal gemeld als defect
U1160 MCU mist de EV-ECU
U1161 BMU mist de EV-ECU
U116A Bus-off op de CAN-verbinding met de snellader
U116B Geen bericht van de snellader
U1190 Vrijgavesignaal voor CAN-foutdetectie niet ontvangen
U1200 Pariteitsfout stuurhoeksensor
U1201 Pariteitsfout giersensor
U1204 Tellerfout in berichten van de stuurhoeksensor
U1205 Tellerfout in berichten van de gier-/G-sensor
U1206 Afwijking in het slaapstandsignaal
U1207 Ongeldige gegevens ontvangen van de EV-ECU
U1432 ETACS meldt een CAN-communicatiefout
U1801 Airbag-communicatielijn: sluiting naar massa
U1802 Airbag-communicatielijn: onderbroken of sluiting naar voeding
U1803 Airbagsignaal: fout in berichtopbouw
U1804 Airbagsignaal: pariteitsfout
U1805 Airbagsignaal: verkeerde ontvangstfrequentie
U1806 Airbagsignaal: ongeldige gegevens
U1900 K-line met MCU: module reageert niet
U1901 K-line met BMU: module reageert niet
U1910 K-line met MCU: ontvangstfout
U1911 K-line met BMU: ontvangstfout
U1920 K-line-fout, gemeld door de MCU
U1921 K-line-fout, gemeld door de BMU
U1922 K-line: fout in ontvangen signaal
U1926 EV-ECU meldt een CAN-storing`)
 const ev=parse(`C2005 Vacuümpomp rem: voedingsspanning laag (1)
C2006 Vacuümpomp rem: voedingsspanning laag (2)
C2007 Vacuümpomp rem: voedingsspanning hoog
C200A Vacuümpomp rem: spoel hoofdrelais
C200E Vacuümpomp rem: hoofdrelais blijft ingeschakeld
C200F Vacuümpomp rem: hoofdrelais schakelt niet in
C2010 Vacuümpomp rem: spoel regelrelais 1
C2011 Vacuümpomp rem: spoel regelrelais 2
C2016 Vacuümpomp rem: regelrelais 1 of 2 blijft ingeschakeld
C2018 Vacuümpomp rem: regelrelais 1 schakelt niet in
C2019 Vacuümpomp rem: regelrelais 2 schakelt niet in
C201A Vacuümpomp rem: motor zit vast
C2020 Vacuümsensor rembekrachtiger: voedingsspanning
C2021 Vacuümsensor rembekrachtiger: uitgangsspanning
C2022 Vacuümsensor rembekrachtiger: waarde verandert niet
C202A Vacuümpomp rem: motor loopt te lang
C202B Rembekrachtiger: ongewoon hoog vacuümverbruik
C202C Rembekrachtiger: langdurig te weinig vacuüm
C202E Vacuümpomp rem: bewaking van de werking
P00B3 Koelwatertemperatuursensor: sluiting naar massa
P00B4 Koelwatertemperatuursensor: onderbroken
P0513 Onjuiste sleutel voor de startonderbreker
P0560 Afwijkende 12V-regelspanning (MCU)
P0562 12V-accuspanning te laag
P0563 12V-accuspanning te hoog
P0604 Werkgeheugen (RAM) van de regeleenheid
P0605 Programmageheugen (ROM) van de regeleenheid
P060B Regeleenheid: fout in analoog-digitaalomzetting
P060C Regeleenheid: fout in de microprocessor
P062F Regeleenheid: fout in het opslaggeheugen (EEPROM)
P0630 Chassisnummer niet geprogrammeerd
P0646 Relais aircocompressor: signaal te laag
P0647 Relais aircocompressor: signaal te hoog
P0691 Relais koelventilator laag: signaal te laag
P0692 Relais koelventilator laag: signaal te hoog
P0693 Relais koelventilator hoog: signaal te laag
P0694 Relais koelventilator hoog: signaal te hoog
P0705 Schakelaar rijstand
P0A01 Koelventilator (lage en hoge stand)
P0A05 Koelwaterpomp: aanstuursignaal
P0A09 DC/DC-omvormer (1)
P0A0A Schakelaar van de serviceplug
P0A10 DC/DC-omvormer (2)
P0A2A Temperatuursensor motorwikkeling (MCU)
P0A3D IGBT 2 in de inverter te warm
P0A51 Stroomsensor in de inverter
P0A78 Aanhoudende storing in de IGBT's van de inverter
P0A90 Aanhoudende overstroom van de motor
P0AA1 Hoofdcontactor plus kleeft
P0AA4 Hoofdcontactor min kleeft
P0ABA Spanningssensor van de motoraandrijving
P0ABF Accustroomsensor (BMU)
P0ADB Hoofdcontactor plus: signaal te laag
P0ADF Hoofdcontactor min: signaal te laag
P0AE2 Laadcontactor kleeft
P0AE6 Laadcontactor: signaal te laag
P0AE7 Laadcontactor: signaal te hoog
P0AED Temperatuursensor IGBT (MCU)
P0C73 Koelwaterpomp: toerental te laag
P0C74 Koelwaterpomp: toerental te hoog
P1231 Gegevens van ABS/ASC niet plausibel
P1602 Communicatie met de systeemchip in de EV-ECU
P1A00 Gaspedaalsensor hoofdkanaal: voeding
P1A01 Gaspedaalsensor tweede kanaal: voeding
P1A02 Schakelaar rijstand P
P1A03 Schakelaar rijstand R
P1A04 Schakelaar rijstand N
P1A05 Schakelaar rijstand D
P1A06 Schakelaar rijstand B (EU)
P1A07 Schakelaar rijstand C (EU)
P1A08 Rijstandbeveiliging P
P1A09 Rijstandbeveiliging R
P1A0A Rijstandbeveiliging N
P1A0B Rijstandbeveiliging D
P1A0C Rijstandbeveiliging B (EU)
P1A0D Rijstandbeveiliging C (EU)
P1A0E Relais achteruitrijlicht: signaal te laag
P1A0F Relais achteruitrijlicht: signaal te hoog
P1A10 Voedingsrelais boordlader: signaal te laag
P1A11 Voedingsrelais boordlader: signaal te hoog
P1A12 Boordlader onverwacht gestopt
P1A14 Snellaadcontactor: signaal te laag
P1A15 Fout in het hoogspanningssysteem (1)
P1A16 Fout in het hoogspanningssysteem (2)
P1A17 Fout in het hoogspanningssysteem (3)
P1A18 Uitschakelcircuit van de MCU
P1A19 Uitschakelcircuit van de MCU: interne fout
P1A1A Interne fout in de processor van de MCU
P1A1B Spanning van de motoraandrijving te laag
P1A1C Spanning van de motoraandrijving te hoog
P1A1E Opslaggeheugen (EEPROM) van de MCU
P1A1F Motorwikkeling te warm
P1A20 Fout in het motortoerental
P1A21 Fout in de positiesensor (resolver) van de motor
P1A22 Spanning van de motoraandrijving extreem hoog
P1A23 Bedrijfsmodus van de EV-ECU instabiel (MCU)
P1A24 MCU wachtte te lang op READY
P1A25 MCU: opdracht om condensator te ontladen bleef uit
P1A26 MCU: einde van condensatorontlading bleef uit
P1A27 Fout in de koppelopdracht van de EV-ECU
P1A28 MCU meldt een fout in de EV-ECU
P1A29 Overstroom van de motor
P1A2A Overstroom in de IGBT's
P1A2B Fout in de driefasenkabel van de motor
P1A2D Koelventilator van de tractieaccu
P1A2F Celfout in de tractieaccu
P1A30 Celspanning te laag
P1A31 Celspanning te hoog
P1A32 Accutemperatuur buiten bereik
P1A33 Sensor voor celspanning
P1A34 Sensor voor accutemperatuur
P1A35 Celbalancering
P1A38 Aantal gevonden celmodules (CMU) klopt niet
P1A39 Laadstatussignaal van de accu
P1A3D Referentiespanning van de MCU
P1A3E Processoromgeving in de MCU te warm
P1A3F Temperatuursensor van de MCU-processor
P1A44 Elektrische lekkage (isolatiefout) gemeld door de BMU
P1A45 Meetcircuit voor elektrische lekkage
P1AC5 BMU mist de MCU
P1AE6 Opslaggeheugen (EEPROM) van de BMU
P1AF1 MCU werd niet op tijd READY
P1AF2 Terugmelding condensatorontlading van de MCU
P1AF3 BMU werd niet op tijd READY
P1AF4 Voedingsspanning van de BMU
P1AF5 Automatische nummering van celmodules (CMU) mislukt
P1AF6 Normaal laden duurde te lang
P1AF7 Boordlader werd niet op tijd gereed
P1AF8 Boordlader stopte niet op tijd
P1AF9 Snellader: begincontrole duurde te lang
P1AFA Snellader werd niet op tijd gereed
P1AFB Snelladen duurde te lang
P1AFC Afwijkende stroom bij snelladen
P1AFD Afwijkende spanning bij snelladen
P1AFE Snellader meldt een fout
P1AFF Vergrendeling van de snellaadstekker
P1B00 Snellader en accu passen niet bij elkaar
P1B01 Snellader meldt een fout in de auto
P1B02 Snellaadstroom stopte niet op tijd
P1B03 Afronden van snelladen duurde te lang
P1B04 Hoogste celspanning afwijkend tijdens laden
P1B05 Laagste celspanning afwijkend tijdens laden
P1B06 Hoogste celtemperatuur afwijkend tijdens laden
P1B07 Totale accuspanning afwijkend tijdens laden
P1B08 Condensatorspanning afwijkend tijdens laden
P1B09 Geen bericht van de MCU, of niet aanwezig
P1B0A Snellaadcontactor: signaal te hoog
P1B0B Snelheidsgegevens van ABS onjuist
P1B0C Te hoge stroom bij normaal laden
P1B0D Te hoge stroom bij snelladen
P1B19 Rempedaalsensor: signaal te hoog
P1B1A Rempedaalsensor: signaal te laag
P1B1B Rempedaalsensor: voeding
P1B1C MCU mist ETACS
P1B1D MCU mist het instrumentenpaneel
P1B1E BMU mist ETACS
P1B1F BMU mist het instrumentenpaneel
P1B21 Uitgangsstroom van de boordlader afwijkend
P1B22 Wielsnelheid linksvoor onjuist
P1B23 Wielsnelheid rechtsvoor onjuist
P1B24 Wielsnelheid linksachter onjuist
P1B25 Wielsnelheid rechtsachter onjuist
P1B26 Verschillende banddiameters voor en achter (na inleren)
P1B27 Verschillende banddiameters voor en achter (niet ingeleerd)
P1B28 Hoogspanning uitgeschakeld na gemelde botsing
P1B29 Aansluitsignaal laadkabel: sluiting naar voeding
P1B2A Aansluitsignaal laadkabel: sluiting naar massa
P1B2B Voedingsrelais koelwaterpomp: onderbroken of sluiting naar massa
P1B2D Chassisnummers komen niet overeen
P1B2E Sleutelcode niet geprogrammeerd
P1B31 Remdruksensor
P1B32 Controle van het chassisnummer duurde te lang
P1B33 Tractieaccu te koud
P1B34 Sensor in een celmodule (CMU)
P1B35 Gegevens van de stuurhoeksensor
P1B36 Gegevens van de gier-/G-sensor
P1B37 Rempedaalsensor: waarde verandert niet
P2122 Gaspedaalsensor hoofdkanaal: signaal te laag
P2123 Gaspedaalsensor hoofdkanaal: signaal te hoog
P2127 Gaspedaalsensor tweede kanaal: signaal te laag
P2128 Gaspedaalsensor tweede kanaal: signaal te hoog
P2138 Gaspedaalsensor: beide kanalen wijken af
P2805 Rijstandschakelaar: hoofd- en tweede signaal verschillen`)
 const mcu={...ev,...parse(`P0A0D Spanning van de motoraandrijving te hoog (hardwaredetectie)
P0A3C IGBT 1 in de inverter te warm
P0A43 Positiesensor (resolver) van de motor: onderbroken of sluiting
P0A44 Motortoerental afwijkend
P0AEF Temperatuursensor IGBT 1: massa of onderbroken
P0AF0 Temperatuursensor IGBT 1: sluiting
P0AF4 Temperatuursensor IGBT 2: massa of onderbroken
P0AF5 Temperatuursensor IGBT 2: sluiting
P0C11 Motorwikkeling fase U te warm
P0C12 Motorwikkeling fase V te warm
P0C13 Motorwikkeling fase W te warm
P1B0E Temperatuursensor motorwikkeling U: sluiting
P1B0F Temperatuursensor motorwikkeling U: massa of onderbroken
P1B10 Temperatuursensor motorwikkeling V: sluiting
P1B11 Temperatuursensor motorwikkeling V: massa of onderbroken
P1B12 Temperatuursensor motorwikkeling W: sluiting
P1B13 Temperatuursensor motorwikkeling W: massa of onderbroken
P1B14 EV-ECU meldt afwijkende temperatuur
P1B15 EV-ECU meldt afwijkende spanning
P1B16 EV-ECU meldt afwijkend vermogen
P1B17 EV-ECU meldt oververhitte IGBT
P1B18 EV-ECU 300 ms niet ontvangen`)}
 const bmu=parse(`P1A40 Accustroomsensor, hoog bereik
P1A41 Accustroomsensor, laag bereik
P1A42 Accustroomsensor: voeding
P1A43 Accustroomsensor: meetcircuit
P1A44 Isolatiefout: elektrische lekkage naar massa gedetecteerd
P1A46 Isolatiebewaking: meetcircuit
P1A47 Relais accukoelventilator: voeding (sluiting naar plus of onderbroken)
P1A48 Relais accukoelventilator: uitgang
P1A4B Celspanning afwijkend
P1A4C Voedingsspanning van de BMU
P1A4D Voedingsspanning van de EV-ECU
P1A4E Relais accukoelventilator: voeding (sluiting naar massa)
P1A4F Programmageheugen (ROM) van de BMU
P1A50 Werkgeheugen (RAM) van de BMU
P1A51 Opslaggeheugen (EEPROM) van de BMU
P1AA7 Geen bericht van de EV-ECU
P1AA8 Geen bericht op de interne accu-CAN
P1AC1 Accukoelventilator draait niet zoals gevraagd
P1AC2 Accukoelventilator: sluiting naar plus
P1AC3 Accukoelventilator stopt niet zoals gevraagd
P1AC4 Rekenfout in de BMU`)
 // Reeksen met één code per celmodule (CMU 1 t/m 12).
 const series=[[0x1a52,'celspanning te laag'],[0x1a5e,'celspanning te hoog'],[0x1a6a,'moduletemperatuur afwijkend (hoog signaal)'],[0x1a76,'sensor voor celspanning'],[0x1a82,'temperatuursensor'],[0x1a8e,'celbalancering'],[0x1ab5,'moduletemperatuur afwijkend (laag signaal)']]
 for(const [start,label] of series)for(let i=0;i<12;i++)bmu['P'+(start+i).toString(16).toUpperCase()]='Celmodule (CMU) '+(i+1)+': '+label
 for(let i=0;i<12;i++)bmu['U'+(0x11a0+i).toString(16).toUpperCase()]='Geen bericht van celmodule (CMU) '+(i+1)
 const comp=parse(`B1081 Communicatie met het klimaatbedieningspaneel
B1083 Opslaggeheugen (EEPROM) van de regeling
B1101 Elektrische aircocompressor: blijvende storing
B1102 Elektrische aircocompressor: stroom
B1103 Elektrische aircocompressor: voeding
B1104 Elektrische aircocompressor: temperatuur
B1105 Elektrische aircocompressor: communicatie
B1106 Elektrische aircocompressor: ingangsspanning te laag
B1107 Elektrische aircocompressor: ingangsspanning te hoog
B1108 Elektrische waterverwarmer, fout 1
B1109 Elektrische waterverwarmer, fout 2
B1110 Elektrische waterverwarmer, fout 3
B1111 Waterverwarmer: ingangssensor te laag
B1112 Waterverwarmer: ingangssensor te hoog
B1113 Waterverwarmer: uitgangssensor te laag
B1114 Waterverwarmer: uitgangssensor te hoog
B1115 Elektrische waterpomp van de verwarming
B1116 Elektrische waterpomp van de verwarming: bedrading
B1117 Elektrische aircocompressor: regeling
B1118 Elektrische aircocompressor: temperatuursensor
B1121 Recirculatieklep: signaal te hoog
B1122 Recirculatieklep: signaal te laag
B1123 Recirculatieklep werkt niet goed`)
 const etacs=parse(`B1706 Zekering knipperlichten doorgebrand
B1707 Knipperlichtcircuit onderbroken
B1709 Opslaggeheugen (EEPROM) van ETACS
B1760 Codeergegevens komen niet overeen
B1762 IOD-zekering niet goed geplaatst
B1763 Lichtschakelaar
B1764 Ruitenwisserschakelaar
B1765 Zekering van de regeleenheid
U1101 CAN-communicatiefout
U1500 LIN-communicatiefout
U1507 LIN-communicatiefout
U1530 LIN-communicatiefout
U1570 LIN-communicatiefout`)
 const meter=parse('B1200 Kilometerteller')
 const abs=parse(`C1200 Wielsensor rechtsvoor: circuit
C1201 Wielsensor rechtsvoor: signaal
C1205 Wielsensor linksvoor: circuit
C1206 Wielsensor linksvoor: signaal
C1210 Wielsensor rechtsachter: circuit
C1211 Wielsensor rechtsachter: signaal
C1215 Wielsensor linksachter: circuit
C1216 Wielsensor linksachter: signaal
C1225 Wielsensor: afwijkend uitgangssignaal
C1226 Inlaatklep rechtsvoor
C1231 Uitlaatklep rechtsvoor
C1236 Inlaatklep linksvoor
C1241 Uitlaatklep linksvoor
C1246 Inlaatklep rechtsachter
C1251 Uitlaatklep rechtsachter
C1256 Inlaatklep linksachter
C1261 Uitlaatklep linksachter
C1266 Pompmotor zit vast
C1273 Pompmotorrelais schakelt niet in
C1274 Pompmotorrelais blijft ingeschakeld
C1276 Kleprelais
C1278 Kleprelais schakelt niet in
C1279 Kleprelais blijft ingeschakeld
C1300 Scheidingsklep rechtsvoor/linksachter
C1305 Aanzuigklep rechtsvoor/linksachter
C1310 Scheidingsklep linksvoor/rechtsachter
C1315 Aanzuigklep linksvoor/rechtsachter
C1340 Remlichtschakelaar
C1364 Remdruksensor
C1366 Zijwaartse G-sensor: signaal
C1371 Giersensor: signaal
C1385 Giersensor werkt beperkt
C1387 Zijwaartse G-sensor werkt beperkt
C1394 Neutrale stand van de stuurhoeksensor niet ingeleerd
C1396 Koppelverzoek geweigerd
C139A Motorkoppel
C1505 Stuurhoeksensor
C1555 Stuurhoeksensor: uitgangsfout
C1607 Regeleenheid ASC
C1621 G-/giersensor verkeerd gemonteerd
C1860 Voedingsspanning te hoog
C1861 Voedingsspanning te laag
C1864 Voedingsspanning van de G-/giersensor`)
 const eps=parse(`C1511 Koppelsensor, hoofdkanaal
C1512 Koppelsensor, tweede kanaal
C1513 Koppelsensor: te groot verschil tussen de kanalen
C1514 Koppelsensor: voeding
C1515 Koppelsensor: versterkercircuit
C1521 Snelheidssignaal
C1522 READY-signaal
C1531 Klemspanning van de stuurmotor
C1532 Stroom van de stuurmotor te hoog
C1533 Overstroom van de stuurmotor
C1534 Stroom van de stuurmotor te laag
C1541 Veiligheidsrelais blijft ingeschakeld
C1542 Veiligheidsrelais schakelt niet in
C1607 Regeleenheid van de stuurbekrachtiging
C1860 Voedingsspanning te hoog
C1861 Voedingsspanning te laag`)
 const tables={'EV-ECU':ev,BMU:bmu,MCU:mcu,COMP_HTR:comp,ETACS:etacs,METER:meter,'ABS/ASC':abs,EPS:eps}
 const describe=(ecu,code)=>{
  const table=tables[ecu]
  return table?(Object.hasOwn(table,code)?table[code]:Object.hasOwn(network,code)?network[code]:null):null
 }
 // Codes that point to danger around the high voltage: never just clear these.
 const highVoltage=(ecu,code)=>/isolatie|lekkage|hoogspanning|contactor|celspanning|serviceplug|botsing/i.test(describe(ecu,code)||'')
 // Modules most European cars do not have. The code then returns right after clearing.
 const optional=(ecu,code)=>({'EV-ECU':'U1113',ETACS:'U1111',METER:'U1116'})[ecu]===code
 // One row per code and meaning, with the ECUs that use it.
 const index=new Map()
 for(const [ecu,table] of Object.entries(tables))for(const [code,text] of Object.entries(table)){
  if(ecu==='MCU'&&table===mcu&&Object.hasOwn(ev,code)&&ev[code]===text)continue
  const key=code+text,row=index.get(key)
  if(row){if(!row.ecus.includes(ecu))row.ecus.push(ecu)}else index.set(key,{code,text,ecus:[ecu]})
 }
 for(const [code,text] of Object.entries(network))index.set(code+text,{code,text,ecus:['CAN / K-line']})
 const search=query=>{
  const q=query.trim().toUpperCase()
  return [...index.values()].filter(r=>r.code.includes(q)||r.text.toUpperCase().includes(q)||r.ecus.includes(q)).sort((a,b)=>a.code<b.code?-1:a.code>b.code?1:0)
 }
 return {describe,highVoltage,optional,search,ecus:Object.keys(tables)}
})

'use strict'
const techTerms='tech live replay measured derived estimated disconnected location time formula save pump fan motor brake wheel angle pedal air flow lights gear reset candidate'.split(' ')
const techLanguages=`nl|Techniek|Live|Afspelen|Gemeten|Berekend|Geschat|Niet verbonden|Meetpunt|Tijd|Formule|Bewaren|Pomp|Ventilator|Motor|Rem|Stuur|Hoek|Pedaal|Lucht|Stroomrichting|Verlichting|Rijstand|Herstart|Onbevestigd
en|Live data|Live|Replay|Measured|Calculated|Estimated|Disconnected|Sensor location|Time|Formula|Store|Pump|Fan|Motor|Brake|Steering|Angle|Pedal|Air|Direction|Lights|Gear|Restart|Unverified
de|Technik|Live|Wiedergabe|Gemessen|Berechnet|Geschätzt|Getrennt|Messstelle|Zeit|Formel|Speichern|Pumpe|Lüfter|Motor|Bremse|Lenkung|Winkel|Pedal|Luft|Richtung|Licht|Fahrstufe|Neustart|Unbestätigt
fr|Technique|Direct|Relecture|Mesuré|Calculé|Estimé|Déconnecté|Point de mesure|Heure|Formule|Enregistrer|Pompe|Ventilateur|Moteur|Frein|Direction|Angle|Pédale|Air|Orientation|Éclairage|Rapport|Relancer|Non vérifié
zh|技术数据|实时|回放|测量值|计算值|估算值|已断开|测量位置|时间|公式|保存|泵|风扇|电机|制动|转向|角度|踏板|空气|方向|灯光|挡位|重新开始|未验证
es|Datos técnicos|En vivo|Reproducir|Medido|Calculado|Estimado|Desconectado|Punto de medición|Hora|Fórmula|Guardar|Bomba|Ventilador|Motor|Freno|Dirección|Ángulo|Pedal|Aire|Orientación|Luces|Marcha|Reiniciar|Sin verificar
it|Tecnica|In diretta|Riproduci|Misurato|Calcolato|Stimato|Disconnesso|Punto di misura|Ora|Formula|Salva|Pompa|Ventola|Motore|Freno|Sterzo|Angolo|Pedale|Aria|Direzione|Luci|Marcia|Riavvia|Non verificato
pt|Dados técnicos|Ao vivo|Reproduzir|Medido|Calculado|Estimado|Desligado|Ponto de medição|Hora|Fórmula|Guardar|Bomba|Ventoinha|Motor|Travão|Direção|Ângulo|Pedal|Ar|Orientação|Luzes|Mudança|Reiniciar|Não verificado
pl|Technika|Na żywo|Odtwórz|Pomiar|Obliczenie|Szacunek|Rozłączono|Punkt pomiaru|Czas|Wzór|Zapisz|Pompa|Wentylator|Silnik|Hamulec|Kierownica|Kąt|Pedał|Powietrze|Kierunek|Światła|Bieg|Uruchom ponownie|Niepotwierdzone
sv|Teknik|Direkt|Spela upp|Uppmätt|Beräknat|Uppskattat|Frånkopplad|Mätpunkt|Tid|Formel|Spara|Pump|Fläkt|Motor|Broms|Styrning|Vinkel|Pedal|Luft|Riktning|Ljus|Växel|Starta om|Obekräftat
nb|Teknikk|Direkte|Spill av|Målt|Beregnet|Anslått|Frakoblet|Målepunkt|Tid|Formel|Lagre|Pumpe|Vifte|Motor|Brems|Styring|Vinkel|Pedal|Luft|Retning|Lys|Gir|Start på nytt|Ubekreftet
da|Teknik|Direkte|Afspil|Målt|Beregnet|Anslået|Afbrudt|Målepunkt|Tid|Formel|Gem|Pumpe|Blæser|Motor|Bremse|Styring|Vinkel|Pedal|Luft|Retning|Lys|Gear|Genstart|Ubekræftet
fi|Tekniikka|Reaaliaika|Toisto|Mitattu|Laskettu|Arvioitu|Ei yhteyttä|Mittauspiste|Aika|Kaava|Tallenna|Pumppu|Puhallin|Moottori|Jarru|Ohjaus|Kulma|Poljin|Ilma|Suunta|Valot|Vaihde|Käynnistä uudelleen|Vahvistamaton
cs|Technika|Živě|Přehrát|Měřeno|Výpočet|Odhad|Odpojeno|Místo měření|Čas|Vzorec|Uložit|Čerpadlo|Ventilátor|Motor|Brzda|Řízení|Úhel|Pedál|Vzduch|Směr|Světla|Převod|Restartovat|Neověřeno
sk|Technika|Naživo|Prehrať|Merané|Výpočet|Odhad|Odpojené|Miesto merania|Čas|Vzorec|Uložiť|Čerpadlo|Ventilátor|Motor|Brzda|Riadenie|Uhol|Pedál|Vzduch|Smer|Svetlá|Prevod|Reštartovať|Neoverené
ro|Tehnică|În direct|Redare|Măsurat|Calculat|Estimat|Deconectat|Punct de măsură|Ora|Formulă|Salvare|Pompă|Ventilator|Motor|Frână|Direcție|Unghi|Pedală|Aer|Sens|Lumini|Treaptă|Repornire|Neverificat
hu|Műszaki adatok|Élő|Lejátszás|Mért|Számított|Becsült|Nincs kapcsolat|Mérési pont|Idő|Képlet|Mentés|Szivattyú|Ventilátor|Motor|Fék|Kormány|Szög|Pedál|Levegő|Irány|Világítás|Fokozat|Újraindítás|Nem ellenőrzött
el|Τεχνικά|Ζωντανά|Αναπαραγωγή|Μέτρηση|Υπολογισμός|Εκτίμηση|Αποσύνδεση|Σημείο μέτρησης|Ώρα|Τύπος|Αποθήκευση|Αντλία|Ανεμιστήρας|Κινητήρας|Φρένο|Τιμόνι|Γωνία|Πεντάλ|Αέρας|Κατεύθυνση|Φώτα|Σχέση|Επανεκκίνηση|Ανεπιβεβαίωτο
bg|Техника|На живо|Възпроизвеждане|Измерено|Изчислено|Оценка|Няма връзка|Точка на измерване|Час|Формула|Запази|Помпа|Вентилатор|Мотор|Спирачка|Волан|Ъгъл|Педал|Въздух|Посока|Светлини|Предавка|Рестарт|Непотвърдено
hr|Tehnika|Uživo|Reprodukcija|Izmjereno|Izračunato|Procjena|Odspojeno|Mjerno mjesto|Vrijeme|Formula|Spremi|Pumpa|Ventilator|Motor|Kočnica|Upravljač|Kut|Papučica|Zrak|Smjer|Svjetla|Stupanj|Ponovi|Nepotvrđeno
sl|Tehnika|V živo|Predvajaj|Izmerjeno|Izračunano|Ocena|Brez povezave|Merilno mesto|Čas|Formula|Shrani|Črpalka|Ventilator|Motor|Zavora|Volan|Kot|Pedal|Zrak|Smer|Luči|Prestava|Ponovi|Nepotrjeno
et|Tehnika|Otse|Taasesitus|Mõõdetud|Arvutatud|Hinnang|Ühendus puudub|Mõõtepunkt|Aeg|Valem|Salvesta|Pump|Ventilaator|Mootor|Pidur|Rool|Nurk|Pedaal|Õhk|Suund|Tuled|Käik|Taaskäivita|Kinnitamata
lv|Tehnika|Tiešraidē|Atskaņot|Mērīts|Aprēķināts|Aplēse|Atvienots|Mērījuma vieta|Laiks|Formula|Saglabāt|Sūknis|Ventilators|Motors|Bremzes|Stūre|Leņķis|Pedālis|Gaiss|Virziens|Gaismas|Pārnesums|Atsākt|Neapstiprināts
lt|Technika|Tiesiogiai|Atkurti|Išmatuota|Apskaičiuota|Įvertis|Atjungta|Matavimo vieta|Laikas|Formulė|Išsaugoti|Siurblys|Ventiliatorius|Variklis|Stabdys|Vairas|Kampas|Pedalas|Oras|Kryptis|Žibintai|Pavara|Pradėti iš naujo|Nepatvirtinta
ga|Teicnic|Beo|Athsheinm|Tomhaiste|Ríofa|Measta|Dícheangailte|Pointe tomhais|Am|Foirmle|Sábháil|Caidéal|Gaothrán|Mótar|Coscán|Stiúradh|Uillinn|Troitheán|Aer|Treo|Soilse|Giar|Atosaigh|Neamhdheimhnithe
mt|Teknika|Dirett|Erġa’ aqra|Imkejjel|Ikkalkulat|Stmat|Skonnettjat|Punt tal-kejl|Ħin|Formula|Issejvja|Pompa|Fann|Mutur|Brejk|Tmun|Angolu|Pedala|Arja|Direzzjoni|Dwal|Ger|Erġa’ ibda|Mhux ivverifikat
uk|Техніка|Наживо|Відтворити|Виміряно|Обчислено|Оцінено|Відключено|Точка виміру|Час|Формула|Зберегти|Насос|Вентилятор|Двигун|Гальмо|Кермо|Кут|Педаль|Повітря|Напрямок|Світло|Передача|Перезапуск|Не підтверджено
ru|Техника|В эфире|Повтор|Измерено|Вычислено|Оценка|Отключено|Точка измерения|Время|Формула|Сохранить|Насос|Вентилятор|Мотор|Тормоз|Руль|Угол|Педаль|Воздух|Направление|Свет|Передача|Перезапуск|Не подтверждено
tr|Teknik|Canlı|Oynat|Ölçülen|Hesaplanan|Tahmini|Bağlı değil|Ölçüm yeri|Zaman|Formül|Kaydet|Pompa|Fan|Motor|Fren|Direksiyon|Açı|Pedal|Hava|Yön|Işıklar|Vites|Yeniden başlat|Doğrulanmadı`
const techDict={}
for(const row of techLanguages.split('\n')){
 const [lang,...words]=row.split('|')
 if(words.length!==techTerms.length)throw Error(lang)
 techDict[lang]=Object.fromEntries(techTerms.map((k,i)=>[k,words[i]]))
}
function techText(key){return techDict[locale][key]||tr(key)}
if(typeof module!=='undefined')module.exports=techDict
const explanations=`nl|Overzicht|Koeling|Hulpverbruik|Positieve accustroom laadt de accu. Positief accuvermogen betekent ontladen.|Temperatuurverschil geldt voor dezelfde sensorgroep. Toerental bewijst geen doorstroming.|Een pedaalstand is geen koppelmeting. Gebruik de voertuigmeters tijdens het rijden.|Zonder arbeidsfactor is VA geen werkelijk vermogen in W. Laadstatus bewijst geen energiestroom.|Bediening en werkelijk stroomverbruik kunnen verschillen.|B0 is de eerste databyte. U combineert twee bytes, hoogste eerst.|Bestand
en|Overview|Cooling|Auxiliaries|Positive pack current charges the battery. Positive pack power means discharge.|Temperature spread uses comparable sensors. RPM does not prove coolant flow.|Pedal position does not measure torque. Use the vehicle instruments when driving.|Without power factor, VA is not real watts. Charging status does not prove energy flow.|Control settings may differ from actual electrical load.|B0 is the first data byte. U combines two bytes, high byte first.|File
de|Übersicht|Kühlung|Nebenverbraucher|Positiver Akkustrom lädt, positive Akkuleistung entlädt.|Temperaturdifferenz vergleichbarer Sensoren. Drehzahl belegt keinen Durchfluss.|Pedalstellung misst kein Drehmoment. Beim Fahren Fahrzeuginstrumente nutzen.|Ohne Leistungsfaktor sind VA keine Wirkleistung in W. Ladestatus belegt keinen Energiefluss.|Bedienung und tatsächlicher Verbrauch können abweichen.|B0 ist das erste Datenbyte. U kombiniert zwei Bytes, höherwertiges zuerst.|Datei
fr|Vue générale|Refroidissement|Auxiliaires|Un courant positif charge la batterie. Une puissance positive la décharge.|Écart entre capteurs comparables. Le régime ne prouve pas le débit.|La pédale ne mesure pas le couple. En roulant, utilisez les instruments du véhicule.|Sans facteur de puissance, VA ne donne pas les watts réels. L’état de charge ne prouve pas le transfert.|La commande peut différer de la consommation réelle.|B0 est le premier octet. U combine deux octets, poids fort en premier.|Fichier
zh|概览|冷却|辅助用电|电池电流为正表示充电，电池功率为正表示放电。|温差仅比较同组传感器。转速不能证明冷却液流动。|踏板位置不代表扭矩。驾驶时请以车辆仪表为准。|没有功率因数时，VA 不等于实际功率 W。充电状态不能证明有能量传输。|控制设置可能与实际用电不同。|B0 为首个数据字节。U 合并两字节，高位在先。|文件
es|Resumen|Refrigeración|Auxiliares|Corriente positiva indica carga y potencia positiva descarga.|Diferencia entre sensores comparables. Las rpm no prueban el caudal.|El pedal no mide el par. Usa los instrumentos del coche al conducir.|Sin factor de potencia, VA no indica W reales. El estado no prueba flujo de energía.|El ajuste puede diferir del consumo real.|B0 es el primer byte. U combina dos bytes, primero el más significativo.|Archivo
it|Panoramica|Raffreddamento|Ausiliari|Corrente positiva in carica, potenza positiva in scarica.|Differenza tra sensori simili. I giri non provano il flusso.|Il pedale non misura la coppia. Usare gli strumenti di bordo durante la guida.|Senza fattore di potenza i VA non indicano i W reali. Lo stato non prova il flusso.|Le impostazioni possono differire dal consumo reale.|B0 è il primo byte. U unisce due byte, prima il più significativo.|File
pt|Resumo|Arrefecimento|Auxiliares|Corrente positiva indica carga e potência positiva descarga.|Diferença entre sensores comparáveis. As rotações não provam caudal.|O pedal não mede binário. Use os instrumentos do veículo ao conduzir.|Sem fator de potência, VA não indica W reais. O estado não prova fluxo de energia.|O ajuste pode diferir do consumo real.|B0 é o primeiro byte. U combina dois bytes, primeiro o mais significativo.|Ficheiro
pl|Przegląd|Chłodzenie|Odbiorniki|Dodatni prąd oznacza ładowanie, dodatnia moc rozładowanie.|Różnica porównywalnych czujników. Obroty nie dowodzą przepływu.|Pedał nie mierzy momentu. Podczas jazdy korzystaj ze wskaźników pojazdu.|Bez współczynnika mocy VA nie daje W. Stan ładowania nie dowodzi przepływu energii.|Nastawy mogą różnić się od zużycia.|B0 to pierwszy bajt. U łączy dwa bajty, starszy pierwszy.|Plik
sv|Översikt|Kylning|Hjälpsystem|Positiv ström laddar, positiv effekt laddar ur.|Skillnad mellan jämförbara givare. Varvtal bevisar inte flöde.|Pedalen mäter inte vridmoment. Använd bilens instrument under körning.|Utan effektfaktor ger VA inte W. Laddstatus bevisar inte energiflöde.|Inställning och förbrukning kan skilja sig.|B0 är första byten. U kombinerar två byte, högsta först.|Fil
nb|Oversikt|Kjøling|Hjelpeutstyr|Positiv strøm lader, positiv effekt lader ut.|Forskjell mellom like sensorer. Turtall beviser ikke strømning.|Pedalen måler ikke dreiemoment. Bruk bilens instrumenter ved kjøring.|Uten effektfaktor gir ikke VA reelle W. Ladestatus beviser ikke energiflyt.|Innstilling og forbruk kan avvike.|B0 er første byte. U kombinerer to byte, høyeste først.|Fil
da|Oversigt|Køling|Hjælpeudstyr|Positiv strøm oplader, positiv effekt aflader.|Forskel mellem ens sensorer. Omdrejninger beviser ikke gennemstrømning.|Pedalen måler ikke moment. Brug bilens instrumenter under kørsel.|Uden effektfaktor giver VA ikke W. Ladestatus beviser ikke energiflow.|Indstilling og forbrug kan variere.|B0 er første byte. U kombinerer to byte, højeste først.|Fil
fi|Yleiskuva|Jäähdytys|Apulaitteet|Positiivinen virta lataa, positiivinen teho purkaa.|Vertailukelpoisten anturien ero. Kierrosluku ei osoita virtausta.|Poljin ei mittaa vääntöä. Käytä ajossa auton mittareita.|Ilman tehokerrointa VA ei kerro watteja. Lataustila ei osoita energiavirtaa.|Asetus voi poiketa kulutuksesta.|B0 on ensimmäinen tavu. U yhdistää kaksi tavua, merkitsevin ensin.|Tiedosto
cs|Přehled|Chlazení|Příslušenství|Kladný proud nabíjí, kladný výkon vybíjí.|Rozdíl srovnatelných čidel. Otáčky nedokazují průtok.|Pedál neměří moment. Za jízdy používejte přístroje vozu.|Bez účiníku VA neurčuje činné W. Stav neprokazuje tok energie.|Nastavení se může lišit od spotřeby.|B0 je první bajt. U spojuje dva bajty, vyšší první.|Soubor
sk|Prehľad|Chladenie|Príslušenstvo|Kladný prúd nabíja, kladný výkon vybíja.|Rozdiel porovnateľných snímačov. Otáčky nedokazujú prietok.|Pedál nemeria moment. Pri jazde používajte prístroje vozidla.|Bez účinníka VA neurčuje činné W. Stav nedokazuje tok energie.|Nastavenie sa môže líšiť od spotreby.|B0 je prvý bajt. U spája dva bajty, vyšší prvý.|Súbor
ro|Prezentare|Răcire|Auxiliare|Curentul pozitiv încarcă, puterea pozitivă descarcă.|Diferența între senzori similari. Turația nu dovedește debitul.|Pedala nu măsoară cuplul. Folosiți instrumentele mașinii la condus.|Fără factor de putere, VA nu indică W reali. Starea nu dovedește fluxul.|Setarea poate diferi de consum.|B0 este primul octet. U combină doi octeți, întâi cel superior.|Fișier
hu|Áttekintés|Hűtés|Segédberendezések|Pozitív áram tölt, pozitív teljesítmény kisüt.|Hasonló érzékelők különbsége. A fordulatszám nem igazol áramlást.|A pedál nem mér nyomatékot. Vezetéskor az autó műszereit figyelje.|Teljesítménytényező nélkül a VA nem ad valós W értéket. Az állapot nem igazol energiaáramlást.|A beállítás eltérhet a fogyasztástól.|B0 az első bájt. U két bájtot egyesít, a magasabb az első.|Fájl
el|Επισκόπηση|Ψύξη|Βοηθητικά|Θετικό ρεύμα φορτίζει, θετική ισχύς εκφορτίζει.|Διαφορά όμοιων αισθητήρων. Οι στροφές δεν αποδεικνύουν ροή.|Το πεντάλ δεν μετρά ροπή. Οδηγείτε με τα όργανα του οχήματος.|Χωρίς συντελεστή ισχύος τα VA δεν δίνουν πραγματικά W. Η κατάσταση δεν αποδεικνύει ροή.|Η ρύθμιση μπορεί να διαφέρει από την κατανάλωση.|B0 το πρώτο byte. U συνδυάζει δύο byte, πρώτο το υψηλό.|Αρχείο
bg|Преглед|Охлаждане|Консуматори|Положителен ток зарежда, положителна мощност разрежда.|Разлика между сходни датчици. Оборотите не доказват дебит.|Педалът не измерва момент. Следете уредите на колата.|Без фактор на мощността VA не дава реални W. Статусът не доказва поток.|Настройката може да се различава от разхода.|B0 е първият байт. U събира два байта, старшият е първи.|Файл
hr|Pregled|Hlađenje|Trošila|Pozitivna struja puni, pozitivna snaga prazni.|Razlika sličnih senzora. Okretaji ne dokazuju protok.|Papučica ne mjeri moment. U vožnji pratite instrumente vozila.|Bez faktora snage VA ne daje stvarne W. Stanje ne dokazuje protok.|Postavke se mogu razlikovati od potrošnje.|B0 je prvi bajt. U spaja dva bajta, viši prvi.|Datoteka
sl|Pregled|Hlajenje|Porabniki|Pozitiven tok polni, pozitivna moč prazni.|Razlika podobnih tipal. Vrtljaji ne dokazujejo pretoka.|Pedal ne meri navora. Med vožnjo spremljajte instrumente vozila.|Brez faktorja moči VA ne da dejanskih W. Stanje ne dokazuje pretoka.|Nastavitev se lahko razlikuje od porabe.|B0 je prvi bajt. U združi dva bajta, višji prvi.|Datoteka
et|Ülevaade|Jahutus|Lisaseadmed|Positiivne vool laeb, positiivne võimsus tühjendab.|Sarnaste andurite vahe. Pöörded ei tõenda voolu.|Pedaal ei mõõda pöördemomenti. Sõites kasutage auto näidikuid.|Võimsustegurita ei anna VA vatte. Olek ei tõenda energiavoogu.|Seadistus võib tarbimisest erineda.|B0 on esimene bait. U ühendab kaks baiti, vanem enne.|Fail
lv|Pārskats|Dzesēšana|Papildierīces|Pozitīva strāva uzlādē, pozitīva jauda izlādē.|Līdzīgu sensoru starpība. Apgriezieni nepierāda plūsmu.|Pedālis nemēra griezes momentu. Braucot izmantojiet auto mērinstrumentus.|Bez jaudas koeficienta VA nedod reālus W. Stāvoklis nepierāda plūsmu.|Iestatījumi var atšķirties no patēriņa.|B0 ir pirmais baits. U apvieno divus baitus, vecākais pirmais.|Fails
lt|Apžvalga|Aušinimas|Pagalbiniai įrenginiai|Teigiama srovė įkrauna, teigiama galia iškrauna.|Panašių jutiklių skirtumas. Apsukos neįrodo srauto.|Pedalas nematuoja sukimo momento. Vairuodami stebėkite automobilio prietaisus.|Be galios koeficiento VA nerodo tikrųjų W. Būsena neįrodo srauto.|Nustatymas gali skirtis nuo sąnaudų.|B0 pirmas baitas. U jungia du baitus, vyresnis pirmas.|Failas
ga|Forléargas|Fuarú|Áiseanna|Luchtaíonn sruth dearfach, díluchtaíonn cumhacht dhearfach.|Difríocht braiteoirí cosúla. Ní chruthaíonn luas rothlaithe sreabhadh.|Ní thomhaiseann an troitheán casmhóimint. Úsáid uirlisí an chairr agus tú ag tiomáint.|Gan fachtóir cumhachta ní thugann VA fíor-W. Ní chruthaíonn stádas sreabhadh.|D’fhéadfadh an socrú a bheith difriúil ón tomhaltas.|B0 an chéad bheart. Nascann U dhá bheart, an ceann ard ar dtús.|Comhad
mt|Ħarsa ġenerali|Tkessiħ|Awżiljarji|Kurrent pożittiv jiċċarġja, qawwa pożittiva tiskarika.|Differenza bejn sensuri simili. Id-dawriet ma jurux il-fluss.|Il-pedala ma tkejjilx it-torque. Uża l-istrumenti tal-karozza waqt is-sewqan.|Mingħajr fattur tal-qawwa VA ma jagħtix W reali. L-istat ma jurix il-fluss.|Is-settings jistgħu jkunu differenti mill-konsum.|B0 huwa l-ewwel byte. U jgħaqqad żewġ bytes, l-għoli l-ewwel.|Fajl
uk|Огляд|Охолодження|Споживачі|Додатний струм заряджає, додатна потужність розряджає.|Різниця подібних датчиків. Оберти не доводять потік.|Педаль не вимірює момент. Користуйтеся приладами авто під час руху.|Без коефіцієнта потужності ВА не дає дійсних Вт. Стан не доводить потік.|Налаштування можуть відрізнятися від споживання.|B0 перший байт. U об’єднує два байти, старший перший.|Файл
ru|Обзор|Охлаждение|Потребители|Положительный ток заряжает, положительная мощность разряжает.|Разность однотипных датчиков. Обороты не доказывают поток.|Педаль не измеряет момент. При движении используйте приборы автомобиля.|Без коэффициента мощности ВА не даёт реальных Вт. Статус не доказывает поток.|Настройка может отличаться от потребления.|B0 первый байт. U объединяет два байта, старший первый.|Файл
tr|Genel bakış|Soğutma|Yardımcılar|Pozitif akım şarj eder, pozitif güç deşarj eder.|Benzer sensörlerin farkı. Devir akışı kanıtlamaz.|Pedal tork ölçmez. Sürüşte araç göstergelerini kullanın.|Güç faktörü olmadan VA gerçek W vermez. Durum enerji akışını kanıtlamaz.|Ayar tüketimden farklı olabilir.|B0 ilk bayttır. U iki baytı birleştirir, yüksek bayt önce gelir.|Dosya`
for(const row of explanations.split('\n')){
 const [lang,...items]=row.split('|')
 if(items.length!==10)throw Error(lang)
 Object.assign(techDict[lang],Object.fromEntries('overview cooling aux g0 g1 g2 g3 g4 encoding file'.split(' ').map((k,i)=>[k,items[i]])))
}
const equipment=`nl|Voor|Achter|Mistlicht|Grootlicht|Rijlicht|Deuren|Vergrendeld|Verstreken|Per stap|Kwaliteit
en|Front|Rear|Fog light|High beam|Driving lights|Doors|Locked|Elapsed|Per step|Quality
de|Vorne|Hinten|Nebellicht|Fernlicht|Fahrlicht|Türen|Verriegelt|Vergangen|Pro Schritt|Qualität
fr|Avant|Arrière|Antibrouillard|Feux de route|Feux de circulation|Portes|Verrouillé|Écoulé|Par pas|Qualité
zh|前|后|雾灯|远光灯|行车灯|车门|已锁定|已过时间|每步|质量
es|Delantero|Trasero|Antiniebla|Luces largas|Luces de marcha|Puertas|Bloqueadas|Transcurrido|Por paso|Calidad
it|Anteriore|Posteriore|Fendinebbia|Abbaglianti|Luci di marcia|Porte|Bloccate|Trascorso|Per passo|Qualità
pt|Dianteiro|Traseiro|Farol de nevoeiro|Máximos|Luzes de marcha|Portas|Trancadas|Decorrido|Por passo|Qualidade
pl|Przód|Tył|Przeciwmgielne|Drogowe|Światła jazdy|Drzwi|Zablokowane|Upłynęło|Na krok|Jakość
sv|Fram|Bak|Dimljus|Helljus|Körljus|Dörrar|Låsta|Förflutet|Per steg|Kvalitet
nb|Foran|Bak|Tåkelys|Fjernlys|Kjørelys|Dører|Låst|Forløpt|Per trinn|Kvalitet
da|For|Bag|Tågelys|Fjernlys|Kørelys|Døre|Låst|Forløbet|Pr. trin|Kvalitet
fi|Etu|Taka|Sumuvalo|Kaukovalot|Ajovalot|Ovet|Lukittu|Kulunut|Askel|Laatu
cs|Přední|Zadní|Mlhovky|Dálková světla|Jízdní světla|Dveře|Zamčeno|Uplynulo|Na krok|Kvalita
sk|Predné|Zadné|Hmlovky|Diaľkové svetlá|Jazdné svetlá|Dvere|Zamknuté|Uplynulo|Na krok|Kvalita
ro|Față|Spate|Ceață|Fază lungă|Lumini de mers|Uși|Blocate|Timp scurs|Pe pas|Calitate
hu|Első|Hátsó|Ködlámpa|Távolsági fény|Menetfény|Ajtók|Zárva|Eltelt|Lépésenként|Minőség
el|Εμπρός|Πίσω|Ομίχλης|Μεγάλη σκάλα|Φώτα πορείας|Πόρτες|Κλειδωμένες|Πέρασαν|Ανά βήμα|Ποιότητα
bg|Предни|Задни|За мъгла|Дълги светлини|Дневни светлини|Врати|Заключени|Изминало|На стъпка|Качество
hr|Prednja|Stražnja|Maglenka|Duga svjetla|Vozna svjetla|Vrata|Zaključana|Proteklo|Po koraku|Kvaliteta
sl|Spredaj|Zadaj|Meglenka|Dolge luči|Vozne luči|Vrata|Zaklenjena|Preteklo|Na korak|Kakovost
et|Ees|Taga|Udutuli|Kaugtuled|Sõidutuled|Uksed|Lukus|Möödunud|Sammu kohta|Kvaliteet
lv|Priekšā|Aizmugurē|Miglas lukturi|Tālās gaismas|Braukšanas gaismas|Durvis|Aizslēgtas|Pagājis|Solis|Kvalitāte
lt|Priekyje|Gale|Rūko žibintai|Tolimosios šviesos|Važiavimo šviesos|Durys|Užrakintos|Praėjo|Žingsnis|Kokybė
ga|Tosaigh|Cúil|Solas ceo|Ardsoilse|Soilse tiomána|Doirse|Faoi ghlas|Caite|In aghaidh céime|Cáilíocht
mt|Quddiem|Wara|Dawl taċ-ċpar|Dwal għoljin|Dwal tas-sewqan|Bibien|Imsakkra|Għadda|Kull pass|Kwalità
uk|Передні|Задні|Протитуманні|Дальнє світло|Ходові вогні|Двері|Замкнено|Минуло|Крок|Якість
ru|Передние|Задние|Противотуманные|Дальний свет|Ходовые огни|Двери|Заперты|Прошло|Шаг|Качество
tr|Ön|Arka|Sis farı|Uzun far|Sürüş ışıkları|Kapılar|Kilitli|Geçen süre|Adım başına|Kalite`
for(const row of equipment.split('\n')){
 const [lang,...items]=row.split('|')
 if(items.length!==10)throw Error(lang)
 Object.assign(techDict[lang],Object.fromEntries('front rear fog highBeam drivingLights doors locked elapsed step quality'.split(' ').map((k,i)=>[k,items[i]])))
}

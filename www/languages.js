'use strict'
// Older radios: small gaps in the built-in browser.
if(!Object.hasOwn)Object.hasOwn=(o,k)=>Object.prototype.hasOwnProperty.call(o,k)
if(!Object.fromEntries)Object.fromEntries=list=>{const o={};for(const [k,v] of list)o[k]=v;return o}
const languages={nl:'Nederlands',en:'English',de:'Deutsch',fr:'Français',zh:'简体中文'}
const translations={}
const terms=`dash|Dashboard|Dashboard|Cockpit|Tableau de bord|仪表盘
battery|Accu|Battery|Akku|Batterie|电池
cells|Cellen|Cells|Zellen|Cellules|电芯
charging|Laden|Charging|Laden|Recharge|充电
widgets|Widgets|Widgets|Widgets|Widgets|组件
connectTab|Verbinding|Connection|Verbindung|Connexion|连接
log|CAN & Log|CAN log|CAN-Protokoll|Journal CAN|CAN 日志
diagnostics|Diagnose|Diagnostics|Diagnose|Diagnostic|诊断
speed|Snelheid|Speed|Geschwindigkeit|Vitesse|速度
power|Vermogen|Power|Leistung|Puissance|功率
driving|Rijden|Driving|Fahrt|Conduite|行驶
range|Bereik & rit|Range & trip|Reichweite & Fahrt|Autonomie et trajet|续航与行程
car|Auto|Vehicle|Fahrzeug|Véhicule|车辆
estimate|Berekend|Estimated|Berechnet|Estimation|估算
trip|Rit|Trip|Fahrt|Trajet|行程
usage|Verbruik|Consumption|Verbrauch|Consommation|能耗
now|Actueel|Current|Aktuell|Actuel|当前
average|Gemiddeld|Average|Mittelwert|Moyenne|平均
recovered|Teruggewonnen|Recovered|Zurückgewonnen|Récupération|回收电量
pack|Accupack|Battery pack|Akkupack|Bloc batterie|电池组
voltage|Spanning|Voltage|Spannung|Tension|电压
current|Stroom|Current (A)|Strom|Courant|电流
difference|Verschil|Difference|Differenz|Écart|压差
temp|Temperatuur|Temperature|Temperatur|Température|温度
climate|Klimaat · passief|Climate · read only|Klima · passiv|Climatisation · lecture seule|空调 · 只读
heat|Verwarming|Heating|Heizung|Chauffage|制热
cool|Airco|Cooling|Kühlung|Climatisation|制冷
total|Totaal|Total|Gesamt|Total|合计
energy|Energie|Energy|Energie|Énergie|能量
net|Netto rit|Net trip|Fahrt netto|Trajet net|行程净耗电
regen|Regeneratie|Regeneration|Rekuperation|Régénération|能量回收
charged|Geladen|Charged|Geladen|Rechargé|充入电量
discharge|Ontladen|Discharging|Entladen|Décharge|放电
stop|Stop|Stop|Stopp|Arrêter|停止
connect|Verbind|Connect|Verbinden|Connecter|连接设备
capacity|Capaciteit|Capacity|Kapazität|Capacité|容量
signals|Alle bekende signalen|All known signals|Alle bekannten Signale|Tous les signaux connus|所有已知信号
search|Zoeken|Search|Suche|Rechercher|搜索
off|Uit|Off|Aus|Arrêt|关闭
listen|luisteren|listening|Empfang|écoute|监听
stale|data verouderd|stale data|Daten veraltet|données périmées|数据过期
sim|Simulatie|Simulation|Simulation|Simulation|模拟
scan|Testscan|Test scan|Testscan|Scan de test|模拟扫描
cancel|Annuleren|Cancel|Abbrechen|Annuler|取消
history|Geschiedenis|History|Verlauf|Historique|历史记录
export|Exporteren|Export|Exportieren|Exporter|导出
unknown|Onbekend|Unknown|Unbekannt|Inconnu|未知
unsupported|Niet ondersteund|Unsupported|Nicht unterstützt|Non pris en charge|不支持
clear|Wissen|Clear|Löschen|Effacer|清除
checked|Gecontroleerd|Checked|Geprüft|Vérifiés|已检查
pending|In wachtrij|Pending|Ausstehend|En attente|待处理
found|Foutcodes|Fault codes|Fehlercodes|Codes défaut|故障码
clean|Geen foutcodes|No fault codes|Keine Fehlercodes|Aucun code défaut|无故障码
noReply|Geen antwoord|No response|Keine Antwort|Sans réponse|无响应
invalid|Ongeldig antwoord|Invalid response|Ungültige Antwort|Réponse invalide|响应无效
cancelled|Geannuleerd|Cancelled|Abgebrochen|Annulé|已取消
unavailable|Niet beschikbaar|Unavailable|Nicht verfügbar|Indisponible|不可用
idle|Niet gescand|Not scanned|Nicht geprüft|Non analysé|未扫描
scanning|Bezig|Scanning|Scan läuft|Analyse|扫描中
source|Bron|Source|Quelle|Source|来源
status|Status|Status|Status|État|状态
confirm|Bevestigen|Confirm|Bestätigen|Confirmer|确认
vehicle|Voertuig|Vehicle profile|Fahrzeugprofil|Profil véhicule|车辆
restore|Standaardindeling|Default layout|Standardlayout|Par défaut|默认布局
view|Bekijk dashboard|View dashboard|Cockpit anzeigen|Voir le tableau|查看仪表盘
arrange|Dashboard indelen|Arrange dashboard|Cockpit anpassen|Organiser le tableau|调整布局
auto|Laadscherm automatisch openen vanuit Dashboard|Open charging screen automatically from dashboard|Beim Laden automatisch vom Cockpit zur Ladeansicht wechseln|Afficher automatiquement la recharge depuis le tableau de bord|从仪表盘自动切换到充电页面
choose|Kies adapter|Choose adapter|Adapter wählen|Choisir un adaptateur|选择适配器
empty|Geen apparaat gevonden|No devices found|Kein Gerät gefunden|Aucun appareil détecté|未发现设备
retry|herstel|retry|Neuverbindung|reconnexion|重连
setup|Initialisatie|Initializing|Initialisierung|Initialisation|初始化
errors|fouten|errors|Fehler|erreurs|错误
stand|Stand-by|Standby|Bereit|Veille|待机
inflow|Instroom|Inflow|Zufluss|Entrée|流入
neutral|Neutraal|Neutral|Neutral|Neutre|空挡
supply|OBD-voeding|OBD supply|OBD-Versorgung|Alimentation OBD|OBD 供电
received|Ontvangen|Received|Empfangen|Reçue|已接收
left|Resterend in accu|Battery remaining|Restenergie|Énergie restante|剩余电量
chargeState|Laadstatus|Charge status|Ladestatus|État de charge|充电状态
chargeNote|Laadenergie sinds verbinding, gemeten aan het accupack. Een gedetecteerde lader kan ook gepauzeerd zijn.|Energy at pack since connection. A detected charger may be paused.|Energie am Akku seit Verbindung. Ein erkanntes Ladegerät kann pausieren.|Énergie à la batterie depuis la connexion. La charge peut être en pause.|连接以来电池接收的能量。充电器可能已暂停。
move|Vink kaarten aan en verplaats ze met de pijlen. De volgorde wordt automatisch bewaard.|Select cards and move them with the arrows. Order is saved automatically.|Karten auswählen und mit Pfeilen verschieben. Reihenfolge wird gespeichert.|Sélectionnez les cartes et déplacez-les avec les flèches. Ordre enregistré automatiquement.|选择卡片并用箭头移动，顺序自动保存。
adapter|Adapter · alleen luisteren|Adapter · listen only|Adapter · nur Empfang|Adaptateur · écoute seule|适配器 · 仅监听
help|Zoek via BLE of Classic SPP bovenaan. Koppel Classic zo nodig eerst in Android. Kies uitsluitend een bekende OBD-adapter.|Search with BLE or Classic SPP above. Pair Classic in Android if needed. Only select a trusted OBD adapter.|Oben BLE oder Classic SPP suchen. Classic ggf. in Android koppeln. Nur vertraute OBD-Adapter wählen.|Recherchez via BLE ou Classic SPP. Si nécessaire, associez Classic dans Android. Choisissez un adaptateur OBD fiable.|请在上方通过 BLE 或 Classic SPP 搜索。必要时先在安卓系统配对。仅选择可信的 OBD 适配器。
rotation|Forceer ELM-rotatie|Force ELM rotation|ELM-Rotation erzwingen|Forcer la rotation ELM|强制 ELM 轮换
settings|Automatisch STN met passfilters of ELM met ATCRA. Nieuwe instellingen gelden bij verbinden.|Automatic STN filters or ELM with ATCRA. Reconnect to apply changes.|Automatische STN-Filter oder ELM mit ATCRA. Änderungen gelten ab Verbindung.|Filtres STN automatiques ou ELM avec ATCRA. Reconnectez-vous pour appliquer.|自动 STN 过滤或 ELM ATCRA。重新连接后生效。
disabled|Live diagnose en wissen geblokkeerd. Geen gevalideerd voertuigprofiel.|Live diagnosis and clearing blocked. No validated vehicle profile.|Live-Diagnose und Löschen gesperrt. Kein validiertes Fahrzeugprofil.|Diagnostic réel et effacement bloqués. Aucun profil validé.|无经验证的车辆配置，已禁用实车诊断和清除。
notice|Alleen testgegevens. Geen voertuigopdrachten.|Test data only. No vehicle commands.|Nur Testdaten. Keine Fahrzeugbefehle.|Données de test uniquement. Aucune commande au véhicule.|仅测试数据。不会向车辆发送指令。
warn|Wissen is geen reparatie. Historie, freeze-frames en gereedheid kunnen verloren gaan. Fouten kunnen terugkeren.|Clearing is not a repair. History, freeze frames and readiness may be lost. Faults can return.|Löschen ist keine Reparatur. Verlauf, Freeze Frames und Bereitschaft können verloren gehen. Fehler können wiederkehren.|Effacer ne répare pas. Historique, données figées et état de préparation peuvent être perdus. Les défauts peuvent revenir.|清除不等于修复。历史、冻结帧和就绪信息可能丢失。故障可能再次出现。
safe|Testcondities bevestigen · stilstand, handrem, contact aan, stabiele voeding, geen laadproces, na reparatie|Confirm simulated conditions · stationary, brake set, ignition on, stable voltage, not charging, repaired|Testbedingungen bestätigen · Stillstand, Feststellbremse, Zündung an, stabile Spannung, kein Laden, repariert|Confirmer la simulation · arrêt, frein de stationnement, contact, tension stable, hors charge, réparation faite|确认模拟条件 · 停车、驻车制动、点火开启、电压稳定、未充电、已维修
excluded|Uitgesloten|Excluded|Ausgeschlossen|Exclus|排除
before|Vooraf opgeslagen|Saved before|Vorher gespeichert|Sauvegardé avant|操作前保存
after|Hercontrole|Recheck|Nachkontrolle|Nouvelle vérification|复查
negative|Geweigerd|Rejected|Abgelehnt|Refusé|已拒绝
remains|Nog aanwezig|Still present|Weiter vorhanden|Toujours présent|仍存在
cleared|Afwezig bij hercontrole|Absent on recheck|Bei Nachkontrolle nicht vorhanden|Absent au second contrôle|复查未发现
saveFail|Opslaan mislukt|Save failed|Speichern fehlgeschlagen|Échec de sauvegarde|保存失败
partial|Gedeeltelijk|Partial|Teilweise|Partiel|部分
meaning|Betekenis|Meaning|Bedeutung|Signification|含义
detectionConditions|Detectie na contact aan of laadstart|Detection after ignition on or charging starts|Erkennung nach Zündung ein oder Ladebeginn|Détection après contact ou début de charge|开启点火或开始充电后检测
possibleCauses|Mogelijke oorzaken|Possible causes|Mögliche Ursachen|Causes possibles|可能原因
symptoms|Symptomen|Symptoms|Symptome|Symptômes|症状
severity|Ernst|Severity|Schweregrad|Gravité|严重程度
severityRationale|Onderbouwing|Rationale|Begründung|Justification|依据
safetyGuidance|Veiligheid|Safety|Sicherheit|Sécurité|安全
diagnosticChecks|Controle|Checks|Prüfung|Contrôles|检查
possibleRemedies|Mogelijke oplossing|Possible remedy|Mögliche Abhilfe|Solution possible|可能措施
clearConditions|Wisvoorwaarden|Clear conditions|Löschbedingungen|Conditions d’effacement|清除条件
recurrence|Terugkeer|Recurrence|Wiederauftreten|Récidive|复发
specialist|Geen rijadvies. Laat CAN en hoogspanning door een gekwalificeerde specialist controleren.|No driving clearance. Have a qualified technician check CAN and high voltage.|Keine Fahrfreigabe. CAN und Hochvolt nur durch Fachpersonal prüfen lassen.|Aucune autorisation de rouler. Confiez le CAN et la haute tension à un spécialiste qualifié.|不表示可以继续驾驶。请由专业人员检查 CAN 和高压系统。
repair|Bij bevestigde kabelschade de CAN-lijn professioneel laten herstellen.|Have confirmed CAN wiring damage repaired professionally.|Bestätigte CAN-Leitungsschäden fachgerecht beheben lassen.|Faire réparer tout dommage confirmé du câblage CAN par un professionnel.|如确认 CAN 线路损坏，请由专业人员维修。
wiring|CAN-kabels, stekkers of BMU|CAN wiring, connectors or BMU|CAN-Leitungen, Stecker oder BMU|Câblage CAN, connecteurs ou BMU|CAN 线束、连接器或 BMU
timeoutEV|EV-ECU time-out|EV-ECU timeout|EV-ECU Zeitüberschreitung|Délai EV-ECU dépassé|EV-ECU 超时
timeoutEVInfo|De BMU ontvangt het verwachte EV-ECU-signaal niet via CAN.|The BMU does not receive the expected EV-ECU signal over CAN.|Das erwartete CAN-Signal der EV-ECU fehlt an der BMU.|Le BMU ne reçoit pas le signal CAN attendu de l’EV-ECU.|BMU 未收到预期的 EV-ECU CAN 信号。
timeoutCMU|Lokale CAN-time-out|Local CAN timeout|Lokaler CAN-Timeout|Délai CAN local dépassé|本地 CAN 超时
timeoutCMUInfo|Een CMU-signaal ontbreekt op de accubus zonder actieve U1082.|A CMU signal is missing on the battery bus without U1082 set.|Ein CMU-Signal fehlt am Akkubus, ohne gesetzten U1082.|Un signal CMU manque sur le bus de batterie sans code U1082.|电池总线缺少一个 CMU 信号，且无 U1082。
busOff|BMU bus-off|BMU bus-off|BMU Bus-Off|BMU hors bus|BMU 总线关闭
busOffInfo|De BMU meldt bus-off tijdens CAN-communicatie.|The BMU reports bus-off during CAN communication.|Die BMU meldet Bus-Off während der CAN-Kommunikation.|Le BMU signale un état hors bus pendant la communication CAN.|BMU 在 CAN 通信期间报告总线关闭。
evCAN|CAN-storing EV-ECU|EV-ECU CAN fault|EV-ECU CAN-Fehler|Défaut CAN EV-ECU|EV-ECU CAN 故障
evCANInfo|De BMU meldt een EV-ECU-fout U1073 of U111C. Controleer ook de EV-ECU.|The BMU reports EV-ECU code U1073 or U111C. Check the EV-ECU too.|Die BMU meldet U1073 oder U111C der EV-ECU. Auch EV-ECU prüfen.|Le BMU signale U1073 ou U111C de l’EV-ECU. Contrôler aussi l’EV-ECU.|BMU 报告 EV-ECU 故障码 U1073 或 U111C。请同时检查 EV-ECU。`
for(const line of terms.split('\n')){
 const [k,...values]=line.split('|')
 if(values.length!==5)throw Error(k)
 translations[k]=values
}
translations.gear=['Rijstand','Gear','Fahrstufe','Rapport','挡位']
translations.up=['Omhoog','Up','Auf','Monter','上移']
translations.down=['Omlaag','Down','Ab','Descendre','下移']

'use strict'
// Kilometres or miles, Celsius or Fahrenheit. Everything is stored and calculated in km and °C; only the screen changes.
// Speed and odometer arrive in kilometres. The range follows the unit of the car's own dash, so that is a separate choice.
const KM=1.609344
const inMiles=()=>homePrefs.distance==='mi',inFahrenheit=()=>homePrefs.heat==='F'
const convert=(x,f)=>typeof x==='number'?f(x):x
const dist=km=>inMiles()?convert(km,x=>x/KM):km
const heat=c=>inFahrenheit()?convert(c,x=>x*1.8+32):c
const distUnit=()=>inMiles()?'mi':'km',speedUnit=()=>inMiles()?'mph':'km/h',heatUnit=()=>inFahrenheit()?'°F':'°C'
const usageUnit=()=>'kWh/100 '+distUnit()
/** Usage is per distance, so the factor goes the other way. */
const usage=x=>inMiles()?convert(x,v=>v*KM):x
/** One technical value in the chosen unit. A temperature difference has no 32 degrees offset. */
function shownUnit(unit){return unit==='km'?distUnit():unit==='km/h'?speedUnit():unit==='°C'?heatUnit():unit}
function shownValue(d,x){
 if(d.unit==='km'||d.unit==='km/h')return inMiles()?convert(x,v=>+(v/KM).toFixed(2)):x
 if(d.unit==='°C')return inFahrenheit()?convert(x,v=>+(d.key==='spread'?v*1.8:v*1.8+32).toFixed(1)):x
 return x
}
/** First start: miles and Fahrenheit only where both the phone and its time zone say so. */
function homeUnits(language,zone){
 const region=(String(language).split('-').pop()||'').toUpperCase(),us=region==='US'&&/^(America|Pacific)\//.test(zone)
 const miles=us||region==='GB'&&zone==='Europe/London'?'mi':'km'
 return {distance:miles,heat:us?'F':'C',car:miles}
}
const unitChoices=[['unitDistance','distance'],['unitHeat','heat'],['unitCar','car']]
function drawUnits(){
 for(const e of document.querySelectorAll('[data-u]'))e.textContent=e.dataset.u==='usage'?usageUnit():speedUnit()
 for(const [root,k] of unitChoices)for(const b of $(root).children)b.setAttribute('aria-pressed',String(b.dataset.v===homePrefs[k]))
 $('speedLess').setAttribute('aria-label','−1 '+speedUnit());$('speedMore').setAttribute('aria-label','+1 '+speedUnit())
}
function setUnit(key,value){
 if(homePrefs[key]===value)return
 // The correction is in the unit of the dial.
 if(key==='distance')homePrefs.speedFix=Math.round(homePrefs.speedFix*(value==='mi'?1/KM:KM))
 // The old range was read in the other unit.
 if(key==='car')delete pack.v.range
 homePrefs[key]=value;saveHome();refreshUnits()
}
function refreshUnits(){
 if(homePrefs.distance!=='mi')homePrefs.distance='km'
 if(homePrefs.heat!=='F')homePrefs.heat='C'
 if(homePrefs.car!=='mi')homePrefs.car='km'
 Pack.milesDash=homePrefs.car==='mi'
 buildGauge();$('lang').onchange()
}
function setupUnits(){
 Pack.milesDash=homePrefs.car==='mi'
 for(const [root,k] of unitChoices)for(const b of $(root).children)b.onclick=()=>setUnit(k,b.dataset.v)
 drawUnits()
}
if(typeof module!=='undefined')module.exports={homeUnits}

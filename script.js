(()=>{"use strict";
if(document.body.classList.contains("help-page")){
 const color=new URLSearchParams(window.location.search).get("color");
 if(/^#[0-9a-f]{6}$/i.test(color||""))document.documentElement.style.setProperty("--segment-on",color);
 return;
}
const COLOR_KEY="simpleClockDisplayColor",BRIGHTNESS_KEY="simpleClockDisplayBrightness",ALARM_KEY="simpleClockAlarms",BEEP_KEY="simpleClockBeepSettings",DEFAULT_COLOR="#32ff45";
function openHelpWindow(){
 const color=getComputedStyle(document.documentElement).getPropertyValue("--segment-on").trim();
 const helpWindow=window.open(`help.html?color=${encodeURIComponent(color)}`,"simpleClockHelp","width=300,height=150,resizable=yes,scrollbars=yes");
 if(helpWindow)helpWindow.focus();
}
const segmentNames=["a1","a2","b","c","d1","d2","e","f","g1","g2","h1","i","j","k","l","m"];
const letters={
" ":"","0":"a1a2bcd1d2ef","1":"bci","2":"a1a2bg1g2ed1d2","3":"a1a2bcg1g2d1d2","4":"fg1g2bc","5":"a1a2fg1g2cd1d2","6":"a1a2feg1g2cd1d2","7":"a1a2bc","8":"a1a2bcd1d2efg1g2","9":"a1a2fbg1g2cd1d2",
"A":"a1a2bcefg1g2","B":"a1a2bcd1d2g1g2lm","C":"a1a2fed1d2","D":"a1a2bcd1d2lm","E":"a1a2fed1d2g1g2","F":"a1a2feg1g2","G":"a1a2fecd1d2g2","H":"fbceg1g2","I":"a1a2d1d2lm","J":"bced1d2","K":"feg1ik","L":"fed1d2","M":"fbceh1i","N":"fbceh1k","O":"a1a2bcd1d2ef","P":"a1a2bfeg1g2","Q":"a1a2bcd1d2efk","R":"a1a2bfeg1g2k","S":"a1a2fg1g2cd1d2","T":"a1a2lm","U":"fbc ed1d2".replace(/ /g,""),"V":"feij","W":"fbcej k".replace(/ /g,""),"X":"h1ijk","Y":"h1im","Z":"a1a2ijd1d2","-":"g1g2","+":"g1g2lm","_":"d1d2","?":"a1a2bg2m","!":"lm",".":"d2",">":"g1h1j"
};
const digits=[...document.querySelectorAll(".digit")],colon=document.querySelector(".colon"),amIndicator=document.querySelector(".period.am"),pmIndicator=document.querySelector(".period.pm"),dayLabels=[...document.querySelectorAll(".weekday")],dateDigits=[...document.querySelectorAll(".date-digit")],dateDisplay=document.querySelector(".date-display"),display=document.querySelector(".display"),clock=document.querySelector(".clock-case"),accessible=document.getElementById("accessible-time"),appShell=document.querySelector(".app-shell"),wheelPanel=document.querySelector(".virtual-wheel-panel"),virtualWheel=document.querySelector(".virtual-wheel");
function segmentType(n){return ["a1","a2","g1","g2","d1","d2"].includes(n)?"h":["h1","i","j","k"].includes(n)?"diag":"v"}
digits.forEach(d=>segmentNames.forEach(n=>{const e=document.createElement("span");e.className=`segment ${segmentType(n)} ${n}`;e.dataset.segment=n;d.appendChild(e)}));
const dateSegmentNames=["a","b","c","d","e","f","g"],dateMap={" ":"","0":"abcdef","1":"bc","2":"abdeg","3":"abcdg","4":"bcfg","5":"acdfg","6":"acdefg","7":"abc","8":"abcdefg","9":"abcdfg","O":"abcdef","N":"abcef","F":"aefg","B":"cdefg","E":"adefg","P":"abefg"};
dateDigits.forEach(d=>dateSegmentNames.forEach(n=>{const e=document.createElement("span");e.className=`date-segment ${["a","d","g"].includes(n)?"date-h":"date-v"} date-${n}`;e.dataset.segment=n;d.appendChild(e)}));
function drawDateDigit(el,value){const active=dateMap[String(value||" ").toUpperCase()]||"";el.querySelectorAll(".date-segment").forEach(seg=>seg.classList.toggle("on",active.includes(seg.dataset.segment)))}
function drawDateText(text,label=text){const slash=dateDisplay.querySelector(".date-slash"),chars=(String(text||"")+"    ").slice(0,4);dateDigits.forEach((el,i)=>drawDateDigit(el,chars[i]));if(slash)slash.style.visibility="hidden";dateDisplay.setAttribute("aria-label",label||text||"")}
function clearDateText(){const slash=dateDisplay.querySelector(".date-slash");dateDigits.forEach(el=>drawDateDigit(el," "));if(slash)slash.style.visibility="hidden";dateDisplay.setAttribute("aria-label","")}
function normalizeHex(v){return /^#[0-9a-f]{6}$/i.test(v||"")?v:DEFAULT_COLOR}
function applyColor(v,save=true){const c=normalizeHex(v),n=parseInt(c.slice(1),16),r=n>>16,g=(n>>8)&255,b=n&255,root=document.documentElement.style;root.setProperty("--segment-on",c);root.setProperty("--segment-glow",`${r},${g},${b}`);root.setProperty("--segment-off",`rgba(${r},${g},${b},.075)`);if(save)try{localStorage.setItem(COLOR_KEY,c)}catch{}return c}
function savedColor(){try{return normalizeHex(localStorage.getItem(COLOR_KEY))}catch{return DEFAULT_COLOR}}
function normalizeBrightness(v){const n=Number(v);return Number.isFinite(n)?Math.max(0.15,Math.min(1,n)):1}
function savedBrightness(){try{return normalizeBrightness(localStorage.getItem(BRIGHTNESS_KEY)??1)}catch{return 1}}
function applyBrightness(v,save=true){const b=normalizeBrightness(v),root=document.documentElement.style;root.setProperty("--segment-brightness",b.toFixed(2));root.setProperty("--glow-primary",(0.18+0.74*b).toFixed(2));root.setProperty("--glow-secondary",(0.08+0.44*b).toFixed(2));if(save)try{localStorage.setItem(BRIGHTNESS_KEY,String(b))}catch{}return b}
function loadAlarms(){try{const a=JSON.parse(localStorage.getItem(ALARM_KEY)||"[]");return Array.isArray(a)?a.filter(x=>Number.isInteger(x.minute)&&typeof x.memo==="string").map(x=>({...x,days:Array.isArray(x.days)?x.days.filter(d=>Number.isInteger(d)&&d>=0&&d<7):[0,1,2,3,4,5,6],oneShot:x.oneShot===true,beep:x.beep!==false})):[]}catch{return[]}}
function saveAlarms(){try{localStorage.setItem(ALARM_KEY,JSON.stringify(alarms))}catch{}}
function loadBeepSettings(){try{const v=JSON.parse(localStorage.getItem(BEEP_KEY)||"{}");return{scroll:v.scroll!==false,alarm:v.alarm!==false}}catch{return{scroll:true,alarm:true}}}
function saveBeepSettings(){try{localStorage.setItem(BEEP_KEY,JSON.stringify(beepSettings))}catch{}}
let audioContext=null;
function ensureAudio(){if(!audioContext){const AudioCtx=window.AudioContext||window.webkitAudioContext;if(AudioCtx)audioContext=new AudioCtx()}if(audioContext&&audioContext.state==="suspended")audioContext.resume().catch(()=>{});return audioContext}
function tone(frequency=880,duration=.045,volume=.035,delay=0){const ctx=ensureAudio();if(!ctx)return;const start=ctx.currentTime+delay,osc=ctx.createOscillator(),gain=ctx.createGain();osc.type="square";osc.frequency.setValueAtTime(frequency,start);gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(volume,start+.006);gain.gain.exponentialRampToValueAtTime(.0001,start+duration);osc.connect(gain);gain.connect(ctx.destination);osc.start(start);osc.stop(start+duration+.015)}
const NOTE_G7=3135.96,NOTE_A7=3520.00,NOTE_B7=3951.07;
function feedbackSequence(notes,spacing=.095,duration=.06,volume=.028){if(!beepSettings.scroll)return;notes.forEach((note,index)=>tone(note,duration,volume,index*spacing))}
function scrollBeep(){feedbackSequence([NOTE_G7],0,.04,.024)}
function selectBeep(){feedbackSequence([NOTE_A7],0,.055,.028)}
function acceptBeep(){feedbackSequence([NOTE_G7,NOTE_G7,NOTE_A7],.095,.06,.03)}
function openMenuBeep(){feedbackSequence([NOTE_G7,NOTE_A7,NOTE_B7],.105,.065,.03)}
function closeMenuBeep(){feedbackSequence([NOTE_B7,NOTE_A7,NOTE_G7],.105,.065,.03)}
function alarmBeepBurst(){
 const notes=[NOTE_G7,NOTE_G7,NOTE_B7,NOTE_B7,NOTE_G7,NOTE_G7,NOTE_B7,NOTE_B7];
 notes.forEach((note,index)=>tone(note,.105,.055,index*.145));
}
function drawChar(el,ch){const key=(ch??" ").toUpperCase(),active=Object.prototype.hasOwnProperty.call(letters,key)?letters[key]:letters["?"];el.querySelectorAll(".segment").forEach(x=>x.classList.toggle("on",active.includes(x.dataset.segment)))}
function drawText(text){[...(text+"    ").slice(0,4)].forEach((v,i)=>drawChar(digits[i],v))}
function scrollingWindow(text,step){const p="    "+text+"    ",span=Math.max(1,p.length-3);return p.slice(step%span,step%span+4)}
function formatTime(min){const h24=Math.floor(min/60)%24,m=min%60,h=(h24%12)||12;return `${String(h).padStart(2," ")}${String(m).padStart(2,"0")}`}
function showPeriod(isPM,visible=true){amIndicator.classList.toggle("on",visible&&!isPM);pmIndicator.classList.toggle("on",visible&&isPM)}
function mondayIndex(date){return(date.getDay()+6)%7}
function renderStatus(now){
 const slash=dateDisplay.querySelector(".date-slash");
 if(mode==="beepmenu")drawDateText((beepMenuIndex===0?beepSettings.scroll:beepSettings.alarm)?"ON  ":"OFF ","Beep setting on or off");
 else if(mode==="alarmbeep")drawDateText(pendingAlarmBeep?"ON  ":"OFF ","Alarm beep on or off");
 else if(mode==="alarmoverview")drawDateText(formatTime(setMinute),`Alarm time ${formatTime(setMinute)}`);
 else if(mode==="alarmlist"&&alarmListIndex<alarms.length){if(alarms[alarmListIndex].beep!==false)drawDateText("bEEP","Alarm beep enabled");else clearDateText()}
 else{const dateValue=`${String(now.getMonth()+1).padStart(2,"0")}${String(now.getDate()).padStart(2,"0")}`;[...dateValue].forEach((v,i)=>drawDateDigit(dateDigits[i],v));if(slash)slash.style.visibility="visible";dateDisplay.setAttribute("aria-label",`${String(now.getMonth()+1).padStart(2,"0")}/${String(now.getDate()).padStart(2,"0")}`)}
 const today=mondayIndex(now),listed=mode==="alarmlist"&&alarmListIndex<alarms.length?new Set(alarms[alarmListIndex].days):null,overview=mode==="alarmoverview"?selectedDays:null;
 dayLabels.forEach((el,i)=>{el.classList.toggle("current",!["days","alarmlist","alarmoverview"].includes(mode)&&i===today);el.classList.toggle("selected",mode==="days"?selectedDays.has(i):overview?overview.has(i):listed?listed.has(i):false);el.classList.toggle("cursor",mode==="days"&&i===dayCursor)})}
function hexToHue(hex){const n=parseInt(normalizeHex(hex).slice(1),16),r=(n>>16)/255,g=((n>>8)&255)/255,b=(n&255)/255,max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min;if(!d)return 0;let h=max===r?((g-b)/d)%6:max===g?(b-r)/d+2:(r-g)/d+4;return(h*60+360)%360}
function hueToHex(h){const x=1-Math.abs((h/60)%2-1),m=.08;let r=0,g=0,b=0;if(h<60){r=1;g=x}else if(h<120){r=x;g=1}else if(h<180){g=1;b=x}else if(h<240){g=x;b=1}else if(h<300){r=x;b=1}else{r=1;b=x}return`#${[r,g,b].map(v=>Math.round((v*(1-m)+m)*255).toString(16).padStart(2,"0")).join("")}`}
function illuminateAll(){digits.forEach(d=>d.querySelectorAll(".segment").forEach(x=>x.classList.add("on")));colon.classList.remove("hidden","dim")}
function wait(ms){return new Promise(resolve=>setTimeout(resolve,ms))}
function clearMainDisplay(){drawText("    ");colon.classList.add("hidden");showPeriod(false,false)}
function drawSegmentFrame(frame){clearMainDisplay();frame.forEach((active,i)=>digits[i].querySelectorAll(".segment").forEach(seg=>seg.classList.toggle("on",active.includes(seg.dataset.segment))))}
async function runStartup(){
 const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 const factor=reduced?.45:1,pause=ms=>wait(Math.round(ms*factor));
 const frames=[
  ["m","","",""],["l","m","",""],["h1i","l","m",""],
  ["a1a2h1ifb","h1i","l","m"],["fba1a2g1g2h1i","a1a2h1ifb","h1i","l"],
  ["h1ifbg1g2jk","fba1a2g1g2h1i","a1a2h1ifb","h1i"],
  ["a1a2d1d2fbech1ijk","h1ifbg1g2jk","fba1a2g1g2h1i","a1a2h1ifb"],
  ["h1ijk","a1a2d1d2fbech1ijk","h1ifbg1g2jk","fba1a2g1g2h1i"],
  ["","h1ijk","a1a2d1d2fbech1ijk","h1ifbg1g2jk"],["g1g2","","h1ijk","a1a2d1d2fbech1ijk"],
  ["","g1g2","","h1ijk"],
  ["a1a2bcd1d2efg1g2h1ijklm","a1a2bcd1d2efg1g2h1ijklm","a1a2bcd1d2efg1g2h1ijklm","a1a2bcd1d2efg1g2h1ijklm"],
  ["h1ijk","a1a2d1d2","h1ijk","a1a2d1d2"],["fbce","h1ijk","fbce","h1ijk"],["","","",""]
 ];
 for(const frame of frames){drawSegmentFrame(frame);await pause(95)}
 for(const title of ["COOL","TIME","COOL","TIME"]){drawText(title);await pause(480);clearMainDisplay();await pause(110)}
 clearMainDisplay();await pause(650);startupActive=false;render();checkAlarms();startRuntime();
}
let startupActive=true,alarms=loadAlarms(),beepSettings=loadBeepSettings(),mode="clock",menuIndex=0,beepMenuIndex=0,alarmListIndex=0,editMenuIndex=0,editingAlarmId=null,setMinute=0,memo="",memoView=0,pendingAlarmBeep=true,colorOriginal=savedColor(),colorPreview=colorOriginal,colorHue=hexToHue(colorOriginal),brightnessOriginal=savedBrightness(),brightnessPreview=brightnessOriginal,dayCursor=0,selectedDays=new Set(),lastMinuteKey="",alarmUntil=0,alarmText="",activeAlarmBeep=false,alarmStep=0,alarmOverviewStep=0,testText="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789",testPosition=0,testTimer=null,tabTimer=null,tabHeld=false;
applyColor(colorOriginal,false);applyBrightness(brightnessOriginal,false);
function currentDate(){return new Date()}
function syncClock(){render();checkAlarms()}
function render(){if(startupActive)return;const now=currentDate();
 renderStatus(now);display.classList.remove("alarm-flash");
 if(mode==="menu"){colon.classList.add("hidden");showPeriod(false,false);drawText(["ALRM","COLR","BRGT","BEEP","HELP"][menuIndex]);accessible.textContent=["Alarm menu","Color menu","Brightness menu","Beep menu","Help menu"][menuIndex];return}
 if(mode==="alarmlist"){
  colon.classList.add("hidden");showPeriod(false,false);
  if(alarmListIndex>=alarms.length){drawText("+NEW");accessible.textContent="New alarm";return}
  const listedAlarm=alarms[alarmListIndex],memoText=(listedAlarm.memo||"ALRM").toUpperCase(),memoSpan=Math.max(1,("    "+memoText+"    ").length-3),phase=alarmStep%(3+memoSpan),isPM=Math.floor(listedAlarm.minute/60)>=12;
  if(phase<3){drawText(formatTime(listedAlarm.minute));colon.classList.remove("hidden","dim");showPeriod(isPM,true)}
  else{drawText(scrollingWindow(memoText,phase-3));colon.classList.add("hidden");showPeriod(false,false)}
  accessible.textContent=`Alarm ${formatTime(listedAlarm.minute)} ${isPM?"PM":"AM"} ${memoText}`;return
 }
 if(mode==="alarmedit"){colon.classList.add("hidden");showPeriod(false,false);drawText(["TIME","MEMO","DAYS","BEEP","DLET"][editMenuIndex]);accessible.textContent="Alarm edit menu";return}
 if(mode==="beepmenu"){colon.classList.add("hidden");showPeriod(false,false);drawText(beepMenuIndex===0?"SCRO":"ALRM");accessible.textContent=beepMenuIndex===0?"Scroll beep":"Master alarm beep";return}
 if(mode==="alarmbeep"){colon.classList.add("hidden");showPeriod(false,false);drawText("BEEP");accessible.textContent="Alarm beep setting";return}
 if(mode==="color"){display.classList.remove("invert");showPeriod(false,false);illuminateAll();accessible.textContent="Color selection";return}
 if(mode==="brightness"){display.classList.remove("invert");showPeriod(false,false);illuminateAll();accessible.textContent="Brightness selection";return}
 if(mode==="test"){colon.classList.add("hidden");showPeriod(false,false);drawText(scrollingWindow(testText,testPosition));return}
 if(alarmUntil>Date.now()){
   colon.classList.add("hidden");showPeriod(false,false);display.classList.remove("invert");
   const scrollLength=Math.max(1,("    "+alarmText+"    ").length-3),cycleLength=6+scrollLength,phase=alarmStep%cycleLength;
   if(phase<6){drawText("    ");if(phase%2===0)display.classList.add("alarm-flash")}
   else drawText(scrollingWindow(alarmText,phase-6));
   accessible.textContent=`Alarm ${alarmText}`;return
 }
 display.classList.remove("invert");
 if(mode==="settime"){drawText(formatTime(setMinute));colon.classList.remove("hidden","dim");showPeriod(Math.floor(setMinute/60)>=12);return}
 if(mode==="memo"){drawText((memo+"        ").slice(memoView,memoView+4));colon.classList.add("hidden");showPeriod(false,false);return}
 if(mode==="days"){
  colon.classList.add("hidden");showPeriod(false,false);
  const dayWord=Math.floor(Date.now()/1000)%2===0?"DA":"YS";
  const arrowVisible=dayCursor!==7||Math.floor(Date.now()/400)%2===0;
  drawText(dayWord+(arrowVisible?"->":"  "));
  accessible.textContent=dayCursor===7?"Continue to beep setting":`Select ${["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"][dayCursor]}`;return
 }
 if(mode==="acceptblank"){clearMainDisplay();clearDateText();dayLabels.forEach(el=>el.classList.remove("current","selected","cursor"));accessible.textContent="Alarm accepted";return}
 if(mode==="alarmoverview"){
  colon.classList.add("hidden");showPeriod(false,false);
  const overviewMemo=(memo.trim()||"ALRM").toUpperCase();
  drawText(overviewMemo.length<=4?overviewMemo:scrollingWindow(overviewMemo,alarmOverviewStep));
  accessible.textContent=`Alarm overview. ${overviewMemo}, ${formatTime(setMinute)}, ${[...selectedDays].map(i=>["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"][i]).join(", ")||"one time"}. Double click to accept.`;return
 }
 mode="clock";let h=now.getHours()%12;h=h||12;drawText(`${h<10?" ":Math.floor(h/10)}${h%10}${String(now.getMinutes()).padStart(2,"0")}`);colon.classList.remove("hidden");colon.classList.toggle("dim",now.getSeconds()%2===1);showPeriod(now.getHours()>=12);accessible.dateTime=now.toISOString();accessible.textContent=now.toLocaleTimeString([],{hour:"numeric",minute:"2-digit",second:"2-digit",hour12:true})}
function openMenu(){if(mode==="test"||alarmUntil>Date.now())return;menuIndex=0;mode="menu";render()}
function beginAlarmEdit(index){const a=alarms[index];if(!a)return;editingAlarmId=a.id;editMenuIndex=0;mode="alarmedit"}
function loadAlarmForEdit(a){setMinute=a.minute;memo=a.memo||"";memoView=Math.max(0,memo.length-4);selectedDays=new Set(a.oneShot?[]:a.days);dayCursor=mondayIndex(currentDate());pendingAlarmBeep=a.beep!==false}
function savePendingAlarm(){const clean=memo.trim();if(!clean)return false;const oneShot=selectedDays.size===0,days=oneShot?[mondayIndex(currentDate())]:[...selectedDays].sort();if(editingAlarmId!==null){const a=alarms.find(x=>x.id===editingAlarmId);if(a)Object.assign(a,{minute:setMinute,memo:clean.slice(0,8),days,oneShot,beep:pendingAlarmBeep})}else{editingAlarmId=Date.now();alarms.push({id:editingAlarmId,minute:setMinute,memo:clean.slice(0,8),days,oneShot,beep:pendingAlarmBeep})}alarms.sort((a,b)=>a.minute-b.minute);saveAlarms();alarmListIndex=Math.max(0,alarms.findIndex(a=>a.id===editingAlarmId));editingAlarmId=null;alarmStep=0;mode="alarmlist";return true}
function acceptPendingAlarm(){
 if(!savePendingAlarm())return;
 mode="acceptblank";render();
 setTimeout(()=>{if(mode==="acceptblank"){memo="";mode="clock";render()}},650)
}
function continueForward(){
 if(mode==="menu"){
  if(menuIndex===0){alarmListIndex=0;alarmStep=0;mode="alarmlist"}
  else if(menuIndex===1){colorOriginal=savedColor();colorPreview=colorOriginal;colorHue=hexToHue(colorPreview);applyColor(colorPreview,false);mode="color"}
  else if(menuIndex===2){brightnessOriginal=savedBrightness();brightnessPreview=brightnessOriginal;applyBrightness(brightnessPreview,false);mode="brightness"}
  else if(menuIndex===3){beepMenuIndex=0;mode="beepmenu"}
  else{openHelpWindow();mode="clock"}
 }else if(mode==="beepmenu"){
  if(beepMenuIndex===0)beepSettings.scroll=!beepSettings.scroll;else beepSettings.alarm=!beepSettings.alarm;saveBeepSettings()
 }else if(mode==="alarmlist"){
  if(alarmListIndex>=alarms.length){const n=currentDate();editingAlarmId=null;setMinute=n.getHours()*60+n.getMinutes();memo="";memoView=0;dayCursor=mondayIndex(n);selectedDays=new Set();pendingAlarmBeep=true;mode="settime"}
 }else if(mode==="alarmedit"){
  const a=alarms.find(x=>x.id===editingAlarmId);if(!a)return;
  if(editMenuIndex===4){alarms=alarms.filter(x=>x.id!==editingAlarmId);saveAlarms();editingAlarmId=null;alarmListIndex=Math.min(alarmListIndex,alarms.length);mode="alarmlist"}
  else{loadAlarmForEdit(a);mode=["settime","memo","days","alarmbeep"][editMenuIndex]}
 }else if(mode==="settime"){memoView=Math.max(0,memo.length-4);mode="memo"}
 else if(mode==="memo"){if(memo.trim()){dayCursor=mondayIndex(currentDate());mode="days"}}
 else if(mode==="days"){
  if(dayCursor===7)mode="alarmbeep";
  else if(selectedDays.has(dayCursor))selectedDays.delete(dayCursor);else selectedDays.add(dayCursor)
 }
 else if(mode==="alarmbeep"){alarmOverviewStep=0;mode="alarmoverview"}
 render()
}
function commit(){
 if(mode==="alarmlist"&&alarmListIndex<alarms.length)beginAlarmEdit(alarmListIndex);
 else if(mode==="color"){applyColor(colorPreview,true);colorOriginal=colorPreview;mode="clock"}
 else if(mode==="brightness"){applyBrightness(brightnessPreview,true);brightnessOriginal=brightnessPreview;mode="clock"}
 else if(mode==="beepmenu"){saveBeepSettings();mode="menu"}
 else if(mode==="alarmoverview")acceptPendingAlarm();
 else if(["settime","memo","days","alarmbeep"].includes(mode))continueForward();
 render()
}
function exitToClock(){
 if(mode==="color")applyColor(colorOriginal,false);
 if(mode==="brightness")applyBrightness(brightnessOriginal,false);
 alarmUntil=0;activeAlarmBeep=false;display.classList.remove("invert","alarm-flash");memo="";mode="clock";render()
}
function checkAlarms(){const n=currentDate(),key=`${n.getFullYear()}-${n.getMonth()}-${n.getDate()}-${n.getHours()}-${n.getMinutes()}`;if(key===lastMinuteKey)return;lastMinuteKey=key;const today=mondayIndex(n),a=alarms.find(x=>x.minute===n.getHours()*60+n.getMinutes()&&x.days.includes(today));if(a){alarmText=a.memo||"ALRM";alarmUntil=Date.now()+30000;activeAlarmBeep=beepSettings.alarm&&a.beep!==false;alarmStep=0;if(activeAlarmBeep)alarmBeepBurst();mode="clock";if(a.oneShot){alarms=alarms.filter(x=>x.id!==a.id);saveAlarms()}}}
function startTest(){if(mode!=="clock")return;mode="test";testPosition=0;clearInterval(testTimer);testTimer=setInterval(()=>{testPosition++;if(testPosition>testText.length+4){clearInterval(testTimer);testTimer=null;mode="clock"}render()},400);render()}
function scrollInterface(direction){let changed=false;
 if(mode==="menu"){menuIndex=(menuIndex+(direction)+5)%5;changed=true}
 else if(mode==="alarmlist"){alarmListIndex=(alarmListIndex+(direction)+alarms.length+1)%(alarms.length+1);alarmStep=0;changed=true}
 else if(mode==="alarmedit"){editMenuIndex=(editMenuIndex+(direction)+5)%5;changed=true}
 else if(mode==="beepmenu"){beepMenuIndex=(beepMenuIndex+(direction)+2)%2;changed=true}
 else if(mode==="alarmbeep"){pendingAlarmBeep=!pendingAlarmBeep;changed=true}
 else if(mode==="settime"){setMinute=(setMinute+(direction<0?1:-1)+1440)%1440;changed=true}
 else if(mode==="color"){colorHue=(colorHue+(direction<0?5:-5)+360)%360;colorPreview=hueToHex(colorHue);applyColor(colorPreview,false);changed=true}
 else if(mode==="brightness"){brightnessPreview=normalizeBrightness(brightnessPreview+(direction<0?.05:-.05));applyBrightness(brightnessPreview,false);changed=true}
 else if(mode==="days"){dayCursor=(dayCursor+(direction<0?1:-1)+8)%8;changed=true}
 if(changed)scrollBeep();render();return changed}
clock.addEventListener("wheel",e=>{e.preventDefault();scrollInterface(e.deltaY>0?1:-1)},{passive:false});
clock.addEventListener("keydown",e=>{if(e.key==="Tab"){e.preventDefault();if(!e.repeat&&!tabHeld){tabHeld=true;tabTimer=setTimeout(startTest,3000)}return}if(mode!=="memo")return;if(e.key==="Backspace"){memo=memo.slice(0,-1);memoView=Math.max(0,memo.length-4);e.preventDefault()}else if(e.key.length===1&&/[A-Za-z0-9 _\-?.!]/.test(e.key)&&memo.length<8){memo+=(e.key===" "?" ":e.key.toUpperCase());memoView=Math.max(0,memo.length-4);e.preventDefault()}render()});
clock.addEventListener("keyup",e=>{if(e.key==="Tab"){e.preventDefault();tabHeld=false;clearTimeout(tabTimer);tabTimer=null}});window.addEventListener("blur",()=>{tabHeld=false;clearTimeout(tabTimer);tabTimer=null});
let leftHold=null,leftLong=false,leftClicks=0,leftClickTimer=null,startX=0,startY=0,casePointerId=null,caseSwipe=false,helpClickCount=0,helpClickReset=null;
function cancelLeftHold(){clearTimeout(leftHold);leftHold=null}
function doubleClickUsesSelectBeep(){return ["alarmlist","alarmedit","settime","memo","days","alarmbeep","alarmoverview"].includes(mode)}
function registerLeftClick(){
 if(mode==="menu"&&menuIndex===4){
  clearTimeout(leftClickTimer);leftClicks=0;selectBeep();openHelpWindow();mode="clock";render();return
 }
 leftClicks++;clearTimeout(leftClickTimer);leftClickTimer=setTimeout(()=>{if(leftClicks>=2){if(doubleClickUsesSelectBeep())selectBeep();else acceptBeep();commit()}else{selectBeep();continueForward()}leftClicks=0},260)
}
clock.addEventListener("pointerdown",e=>{ensureAudio();clock.focus();startX=e.clientX;startY=e.clientY;casePointerId=e.pointerId;caseSwipe=false;if(e.button===0){leftLong=false;cancelLeftHold();leftHold=setTimeout(()=>{leftHold=null;leftLong=true;leftClicks=0;clearTimeout(leftClickTimer);if(mode==="clock"&&alarmUntil<=Date.now()){openMenuBeep();openMenu()}else{closeMenuBeep();exitToClock()}},700)}});
clock.addEventListener("pointermove",e=>{const dx=e.clientX-startX,dy=e.clientY-startY;if(Math.hypot(dx,dy)>12)cancelLeftHold();if(e.pointerId===casePointerId&&Math.abs(dx)>24&&Math.abs(dx)>Math.abs(dy)*1.25){caseSwipe=true;if(dx<-42)appShell.classList.add("wheel-open");else if(dx>42)appShell.classList.remove("wheel-open")}});
clock.addEventListener("pointerup",e=>{if(e.button===0){cancelLeftHold();if(caseSwipe){leftLong=false;leftClicks=0;clearTimeout(leftClickTimer)}else if(leftLong){leftLong=false;helpClickCount=0;clearTimeout(helpClickReset)}else{helpClickCount++;clearTimeout(helpClickReset);helpClickReset=setTimeout(()=>{helpClickCount=0},2500);if(helpClickCount>=7){helpClickCount=0;clearTimeout(helpClickReset);leftClicks=0;clearTimeout(leftClickTimer);selectBeep();openHelpWindow()}else registerLeftClick()}}casePointerId=null;caseSwipe=false});
clock.addEventListener("pointercancel",cancelLeftHold);clock.addEventListener("pointerleave",cancelLeftHold);clock.addEventListener("contextmenu",e=>e.preventDefault());
let wheelPointerId=null,wheelStartY=0,wheelLastStep=0,wheelMoved=false,wheelLong=false,wheelHold=null,wheelRoll=0;
const wheelStepPixels=14;
function cancelWheelHold(){clearTimeout(wheelHold);wheelHold=null}
function runWheelLongClick(){wheelHold=null;wheelLong=true;wheelMoved=false;leftClicks=0;clearTimeout(leftClickTimer);if(mode==="clock"&&alarmUntil<=Date.now()){openMenuBeep();openMenu()}else{closeMenuBeep();exitToClock()}}
function rollWheel(direction){wheelRoll+=direction*4;virtualWheel.style.setProperty("--wheel-roll",`${wheelRoll}px`)}
virtualWheel.addEventListener("pointerdown",e=>{if(e.button!==0)return;ensureAudio();clock.focus();wheelPointerId=e.pointerId;wheelStartY=e.clientY;wheelLastStep=0;wheelMoved=false;wheelLong=false;cancelWheelHold();wheelHold=setTimeout(runWheelLongClick,700);virtualWheel.classList.add("pressed");virtualWheel.setPointerCapture(e.pointerId);e.preventDefault()});
virtualWheel.addEventListener("pointermove",e=>{if(e.pointerId!==wheelPointerId)return;const delta=e.clientY-wheelStartY,step=Math.trunc(delta/wheelStepPixels);if(Math.abs(delta)>12)cancelWheelHold();if(step!==wheelLastStep){const dir=step>wheelLastStep?1:-1;for(let n=Math.min(4,Math.abs(step-wheelLastStep));n>0;n--){rollWheel(dir);scrollInterface(dir)}wheelLastStep=step;wheelMoved=true}e.preventDefault()});
function releaseVirtualWheel(e){if(e.pointerId!==wheelPointerId)return;cancelWheelHold();virtualWheel.classList.remove("pressed");if(!wheelMoved&&!wheelLong)registerLeftClick();wheelPointerId=null;wheelLong=false;e.preventDefault()}
virtualWheel.addEventListener("pointerup",releaseVirtualWheel);virtualWheel.addEventListener("pointercancel",e=>{if(e.pointerId===wheelPointerId){cancelWheelHold();virtualWheel.classList.remove("pressed");wheelPointerId=null;wheelLong=false}});
wheelPanel.addEventListener("dblclick",e=>e.preventDefault());
window.addEventListener("storage",e=>{if(e.key===COLOR_KEY&&mode!=="color"){colorOriginal=normalizeHex(e.newValue);applyColor(colorOriginal,false)}if(e.key===BRIGHTNESS_KEY&&mode!=="brightness"){brightnessOriginal=normalizeBrightness(e.newValue);applyBrightness(brightnessOriginal,false)}if(e.key===ALARM_KEY)alarms=loadAlarms();if(e.key===BEEP_KEY)beepSettings=loadBeepSettings()});
let lastRenderedSecond=-1;
function clockTick(){
 const now=new Date();
 if(now.getSeconds()!==lastRenderedSecond){
  lastRenderedSecond=now.getSeconds();
  checkAlarms();
  render();
 }
}
function startRuntime(){
 setInterval(clockTick,250);
 setInterval(()=>{if(alarmUntil>Date.now()||mode==="alarmlist"||mode==="alarmoverview"||mode==="days"){alarmStep++;if(mode==="alarmoverview")alarmOverviewStep++;render()}},400);
 setInterval(()=>{if(alarmUntil>Date.now()&&activeAlarmBeep)alarmBeepBurst()},1750);
 setInterval(syncClock,300000);
 document.addEventListener("visibilitychange",syncClock);
 window.addEventListener("focus",syncClock);
 window.addEventListener("pageshow",syncClock);
}
runStartup();
})();
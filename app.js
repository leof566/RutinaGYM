
const store={get:(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set:(k,v)=>localStorage.setItem(k,JSON.stringify(v))};
const WEEKS=26,DAYS=3;
const nameInput=document.querySelector("#athleteName");nameInput.value=store.get("athleteName","Leo");nameInput.addEventListener("change",()=>store.set("athleteName",nameInput.value.trim()||"Leo"));
const weekSel=document.querySelector("#planWeek");for(let w=1;w<=WEEKS;w++){const o=document.createElement("option");o.value=w;o.textContent=`Semana ${w}`;weekSel.appendChild(o)}weekSel.value=store.get("currentWeek",1);weekSel.addEventListener("change",()=>{store.set("currentWeek",Number(weekSel.value));render()});
const daySel=document.querySelector("#planDay");daySel.value=store.get("currentDay",1);daySel.addEventListener("change",()=>{store.set("currentDay",Number(daySel.value));render()});
const LOG=store.get("log",{});
const baseline=store.get("baselineLoads",{"Back Squat (Barra)":60,"Bench Press (Barra)":50,"Deadlift (Barra)":80,"Overhead Press (Barra)":35,"Row con Barra":50,"Kettlebell Swing":24,"Goblet Squat (Kettlebell)":24,"Remo TRX":0,"Press Mancuernas Plano":22,"Press Mancuernas Inclinado":20,"Remo Mancuernas Unilateral":24,"Peso Muerto Rumano (Barra/Mancuernas)":60,"Zancadas con Mancuernas":18,"Hip Thrust (Barra/Banco)":60,"Face Pull TRX":0,"Fondos en Banco (Peso corporal + lastre opc.)":0,"Chin-Up/TRX Supino (con lastre opc.)":0});
function updateBaselineIfHeavier(n,w){if(w>0 && (!baseline[n]||w>baseline[n])){baseline[n]=w;store.set("baselineLoads",baseline)}}
function blockWeekFactor(week){const inBlock=((week-1)%5)+1;if(inBlock===5)return{intensity:0.95,sets:0.7};const mult=1+(inBlock-1)*0.025;return{intensity:mult,sets:1}}
function getDayLabel(d){return["Día 1 • Tren Superior","Día 2 • Tren Inferior","Día 3 • Full/Accesorios"][d-1]}
function sessionPlan(week,day){const f=blockWeekFactor(week);
if(day===1){return[{name:"Bench Press (Barra)",sets:4*f.sets,reps:"6–8",rir:1,loadPct:0.77,base:"Bench Press (Barra)"},{name:"Row con Barra",sets:4*f.sets,reps:"6–8",rir:2,loadPct:0.75,base:"Row con Barra"},{name:"Overhead Press (Barra)",sets:3*f.sets,reps:"8–10",rir:2,loadPct:0.7,base:"Overhead Press (Barra)"},{name:"Press Mancuernas Inclinado",sets:3*f.sets,reps:"10–12",rir:2,loadPct:0.6,base:"Press Mancuernas Inclinado"},{name:"Face Pull TRX",sets:3*f.sets,reps:"12–15",rir:2,loadPct:1.0,base:"Face Pull TRX"},{name:"Chin-Up/TRX Supino (con lastre opc.)",sets:3*f.sets,reps:"6–10",rir:1,loadPct:1.0,base:"Chin-Up/TRX Supino (con lastre opc.)"}]}
if(day===2){return[{name:"Back Squat (Barra)",sets:4*f.sets,reps:"6–8",rir:1,loadPct:0.77,base:"Back Squat (Barra)"},{name:"Peso Muerto Rumano (Barra/Mancuernas)",sets:3*f.sets,reps:"8–10",rir:2,loadPct:0.72,base:"Peso Muerto Rumano (Barra/Mancuernas)"},{name:"Goblet Squat (Kettlebell)",sets:3*f.sets,reps:"10–12",rir:2,loadPct:1.0,base:"Goblet Squat (Kettlebell)"},{name:"Zancadas con Mancuernas",sets:3*f.sets,reps:"10–12 c/pierna",rir:2,loadPct:1.0,base:"Zancadas con Mancuernas"},{name:"Hip Thrust (Barra/Banco)",sets:3*f.sets,reps:"8–12",rir:1,loadPct:0.7,base:"Hip Thrust (Barra/Banco)"},{name:"Kettlebell Swing",sets:3*f.sets,reps:"12–15",rir:2,loadPct:1.0,base:"Kettlebell Swing"}]}
return[{name:"Deadlift (Barra)",sets:3*f.sets,reps:"4–6",rir:2,loadPct:0.78,base:"Deadlift (Barra)"},{name:"Press Mancuernas Plano",sets:4*f.sets,reps:"8–12",rir:2,loadPct:0.65,base:"Press Mancuernas Plano"},{name:"Remo Mancuernas Unilateral",sets:3*f.sets,reps:"10–12 c/lado",rir:2,loadPct:0.7,base:"Remo Mancuernas Unilateral"},{name:"Overhead Press (Barra)",sets:2*f.sets,reps:"8–10",rir:2,loadPct:0.7,base:"Overhead Press (Barra)"},{name:"Remo TRX",sets:3*f.sets,reps:"10–15",rir:2,loadPct:1.0,base:"Remo TRX"},{name:"Fondos en Banco (Peso corporal + lastre opc.)",sets:3*f.sets,reps:"8–12",rir:1,loadPct:1.0,base:"Fondos en Banco (Peso corporal + lastre opc.)"}]}
const sessionEl=document.querySelector("#session"),summaryEl=document.querySelector("#summary"),pbar=document.querySelector("#progressBar");
function setsFor(s){return Math.round(s.sets)}
const rnd=(x)=>Math.round(x*2)/2;
function suggestedWeight(ex){const base=baseline[ex.base]??20;const factor=blockWeekFactor(Number(weekSel.value)).intensity;const pct=ex.loadPct??1.0;return rnd(base*factor*pct)}
function render(){
  sessionEl.innerHTML="";
  const week=Number(weekSel.value),day=Number(daySel.value),plan=sessionPlan(week,day);
  const h=document.createElement("div");h.className="card";h.innerHTML=`<h3>${getDayLabel(day)} — Semana ${week}</h3><div class="small">RIR 1–3 • Descanso 60–120s</div>`;sessionEl.appendChild(h);
  plan.forEach(ex=>{
    const key=`${week}-${day}-${ex.name}`;const weight=suggestedWeight(ex);const cached=LOG[key]||[];
    const exEl=document.createElement("div");exEl.className="exercise";
    exEl.innerHTML=`<div class="name">${ex.name}<div class="small">Objetivo: ${ex.reps} • RIR ${ex.rir}</div></div>
    <div class="small">Sugerido (kg)</div><input type="number" step="0.5" value="${weight}" class="w"/>
    <div class="small">Reps</div><input type="number" class="r"/>
    <div class="small">RIR</div><input type="number" value="2" class="i"/>
    <button class="btn add">Agregar set</button>`;
    sessionEl.appendChild(exEl);
    exEl.querySelector(".add").addEventListener("click",()=>{
      const w=Number(exEl.querySelector(".w").value),r=Number(exEl.querySelector(".r").value),i=Number(exEl.querySelector(".i").value);
      if(!LOG[key]) LOG[key]=[];const set=LOG[key].length+1;LOG[key].push({set,weight:w,reps:r,rir:i,done:true,ts:Date.now()});
      updateBaselineIfHeavier(ex.base,w);store.set("log",LOG);render();
    });
    // existing logs
    if(cached.length){
      cached.forEach(s=>{
        const row=document.createElement("div");row.className="exercise";row.style.opacity=".6";
        row.innerHTML=`<div class="small">Set ${s.set} — ${ex.name}</div><div class="small">Peso</div><div class="small">${s.weight} kg</div><div class="small">Reps</div><div class="small">${s.reps}</div><div class="small">RIR</div><div class="small">${s.rir}</div><button class="btn del">Borrar</button>`;
        sessionEl.appendChild(row);row.querySelector(".del").addEventListener("click",()=>{const i=LOG[key].findIndex(x=>x.set===s.set);if(i>-1){LOG[key].splice(i,1);store.set("log",LOG);render();}});
      });
    }
  });
  let completed=0;for(let w=1;w<=WEEKS;w++){for(let d=1;d<=DAYS;d++){const has=Object.keys(LOG).filter(k=>k.startsWith(`${w}-${d}-`)).reduce((a,k)=>a+(LOG[k]?.length||0),0);if(has>=4) completed++;}}
  const total=WEEKS*DAYS;summaryEl.textContent=`${completed}/${total} sesiones`;pbar.style.width=Math.round(100*completed/total)+"%";
}
document.querySelector("#epleyCalc").addEventListener("click",()=>{const w=Number(document.querySelector("#epleyWeight").value),r=Number(document.querySelector("#epleyReps").value);if(w>0&&r>0){const oneRM=w*(1+r/30);document.querySelector("#epleyOut").value=Math.round(oneRM*2)/2}});
document.querySelector("#markComplete").addEventListener("click",()=>{const k=`${Number(weekSel.value)}-${Number(daySel.value)}-__flag`;if(!LOG[k]) LOG[k]=[{set:1,weight:0,reps:0,rir:0,done:true}];store.set("log",LOG);render()});
document.querySelector("#resetToday").addEventListener("click",()=>{const w=Number(weekSel.value),d=Number(daySel.value);Object.keys(LOG).forEach(k=>{if(k.startsWith(`${w}-${d}-`)) delete LOG[k]});store.set("log",LOG);render()});
document.querySelector("#exportData").addEventListener("click",()=>{const blob=new Blob([JSON.stringify({log:LOG,baseline},null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="leo-hypertrophy-progreso.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)});
document.querySelector("#importData").addEventListener("click",()=>{const i=document.createElement("input");i.type="file";i.accept="application/json";i.onchange=(e)=>{const f=e.target.files[0];const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(d.log) Object.assign(LOG,d.log);if(d.baseline) Object.assign(baseline,d.baseline);store.set("log",LOG);store.set("baselineLoads",baseline);render()}catch{alert("Archivo no válido")}};r.readAsText(f)};i.click()});
let deferredPrompt;const installBtn=document.getElementById("installBtn");window.addEventListener("beforeinstallprompt",(e)=>{e.preventDefault();deferredPrompt=e;installBtn.hidden=false});installBtn.addEventListener("click",async()=>{if(deferredPrompt){deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;installBtn.hidden=true}});
if("serviceWorker" in navigator){window.addEventListener("load",()=>{navigator.serviceWorker.register("sw.js")})}
render();

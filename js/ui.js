// ═══════════════════════════════════════════════════════════
import { EX, exById, EX_MEDIA, EX_MEDIA_FEMALE, EX_QUICK_DEMO_VIDEO, EX_MUSCLE_IDS } from "./exercises.js?v=h676986ade5f8";
import {
  goalFromFocus, equipmentSet as equipSetOf, substituteEid, exerciseNeeds,
  wkFactorFor, phaseRepsFor, phaseSetsFor, peakIsMaxTest, phaseLabel as goalPhaseLabel,
  warmupText, recentBestE1RM, workingMax,
  rankPlans, bestPlanId, whyPlan, toEmbedUrl,
  e1rmSeries, detectPlateau, projectWeeksToGoal,
  accessoryRx, mergeEvents,
  setLoggedFromLog, setDeletedEvent, projectLogs, fromLegacyLogs,
  VIBE_SCHEMES,
  AB_TEMPLATES, abTemplateById, selectAbTemplate, buildAbFinisher,
  paceZonesFromBenchmark, latestBenchmark, progressiveDistance,
  steadyRun, longRun, intervalSession, fartlek, progressionRun, recoveryRun, mindfulRun, benchmarkWorkout,
  calendarBlockWeek, weekFromAnchor, weekDates, defaultPlacement, overridesFromBoard, dowOf, DOW_LABELS
} from "./programming.js?v=h676986ade5f8";
import { mountSocial, mountProfileSettings, mountPlan, mountExerciseCard, mountReadinessCard, mountSessionFeelCard, mountWarmupChecklist, mountWorkoutToolsCard, mountFocusShell, mountSessionSummary, mountPersonalRecords, mountStrengthProgress, mountTrainingHeatmap, mountAchievements, mountBodyMetrics, mountPartnerApp, mountSchedulePlanner,mountSessionPlayer,unmountSessionPlayer,mountCoachCard,mountCalibrationSheet} from "./ui-components.js?v=h676986ade5f8";

const DAYS=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const TAB_TRAIN="train",TAB_PLAN="plan",TAB_PROGRESS="progress",TAB_YOU="you",TAB_SOCIAL="social";
function socialViewActive(){return tab===TAB_YOU&&youSub==="community"}
const PLANS=(function(){
  const G=["strength","hybrid","fat_loss","muscle","beginner","powerlifting","endurance","hybrid_runner"];
  const gN=["Strength","Hybrid Athlete","Fat Loss","Hypertrophy","Beginner Foundations","Powerlifting","Endurance","Hybrid Runner"];
  const fN=["3-4 Day","5-6 Day"];
  const dN=["Express","Full"];
  const vN=["Classic","Sculpt"]; // slot-structure emphasis — user- and goal-driven, never assigned by identity
  const eN=["Foundation","Advanced"];
  const base={
    strength:{"00":["FB","SR","FB"],"01":["HP","SR","HL","TR"],"10":["HP","SR","HL","TR","HB"],"11":["HP","HPL","HL","SR","PW"]},
    hybrid:{"00":["FB","SR","FB"],"01":["HP","SR","HL","TR"],"10":["HP","SR","HL","TR","HB"],"11":["HP","SR","HL","TR","HB"]},
    fat_loss:{"00":["CT","SR","FBC"],"01":["HB","SR","CT","TR"],"10":["CT","SR","HB","TR","CT"],"11":["HB","SR","HL","TR","CT"]},
    muscle:{"00":["FB","FB","FB"],"01":["HYP","HYG","HYL"],"10":["HYP","HYL","HYG","HB","CT"],"11":["HYP","HYL","HYG","HP","HL"]},
    // Beginner: full-body, form-first, gentle ramp (no max test).
    beginner:{"00":["FB","FB","FB"],"01":["FB","FBC","FB","FB"],"10":["FB","FBC","FB","FBC","FB"],"11":["FB","HP","HL","FBC","FB"]},
    // Powerlifting: squat/bench/deadlift focus, low reps, peak to a test.
    powerlifting:{"00":["HP","HL","HPL"],"01":["HP","HL","HPL","FB"],"10":["HP","HL","HPL","HL","HP"],"11":["HP","HL","HPL","HL","HP"]},
    // Endurance: run-dominant base→build→taper with minimal supporting strength.
    endurance:{"00":["TR","SR","TR"],"01":["TR","SR","TR","FB"],"10":["TR","SR","TR","SR","FB"],"11":["TR","SR","TR","SR","HL"]},
    // Hybrid Runner: the Holistic Hybrid Running framework's weekly template —
    // Day1 endurance · Day2 functional strength · Day3 speed · Day4 recovery/mind-body · Day5 long run.
    hybrid_runner:{"00":["TR","SR","LR"],"01":["TR","FB","SR","LR"],"10":["TR","FB","SR","MB","LR"],"11":["TR","FB","SR","MB","LR"]}
  };
  function sculptSlots(goal,slots,isExpress){
    let out=slots.map(sl=>{
      const map={
        HP:"HYL",
        HPL:"HYL",
        HL:"GL",
        HYG:"GL",
        PW:"GL",
        SR:isExpress?"CT":"HB",
        TR:isExpress?"CT":"HB",
        FB:"HB"
      };
      return map[sl]||sl;
    });
    if(goal==="fat_loss"){
      out=out.map(sl=>sl==="HB"?"CT":sl);
    }
    if(!out.includes("GL"))out[0]="GL";
    if(!out.includes("HYL")&&!out.includes("HPL"))out[Math.min(1,out.length-1)]="HYL";
    if(!out.includes("CT"))out[Math.min(2,out.length-1)]="CT";
    return out;
  }
  const plans=[];
  for(let g=0;g<G.length;g++)for(let f=0;f<2;f++)for(let d=0;d<2;d++)for(let s=0;s<2;s++)for(let e=0;e<2;e++){
    let sl=[...base[G[g]][""+f+d]];
    if(s===1&&g<4)sl=sculptSlots(G[g],sl,d===0); // only the original 4 goals get the sculpt slot remap; archetypes keep their structure (e.g. endurance runs)
    if(e===0)sl=sl.map(x=>x==="PW"?"FB":x==="HPL"?"FB":x);
    plans.push({id:g*16+f*8+d*4+s*2+e,name:`${gN[g]} · ${vN[s]} · ${fN[f]} ${dN[d]} (${eN[e]})`,goal:G[g],slots:sl,variant:s?"sculpt":"classic"});
  }
  return plans;
})();

function isoFromDate(d){const x=d instanceof Date?d:new Date(d);return`${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,"0")}-${String(x.getDate()).padStart(2,"0")}`}
const iso=()=>isoFromDate(new Date());
let trainSessionDate=null;
let trainFocusIdx=null;
function activeTrainIso(){
  if(trainSessionDate&&/^\d{4}-\d{2}-\d{2}$/.test(trainSessionDate)&&!Number.isNaN(parseIsoNoon(trainSessionDate).getTime()))return trainSessionDate;
  return iso();
}
const DEF={
  v:7,
  profile:{name:"",sex:"male",age:24,height:70,bench1RM:0,squat1RM:0,dead1RM:0,run4mi:0,weight:0,startWt:0,goalWt:0,waist:0,hips:0,shoulders:0,bodyFat:0,neckCirc:0,onboarded:false,prefs:{equipment:"gym",equipmentInv:null,experienceMonths:0,primaryGoal:"",style:"balanced",lifeStage:"general",barrier:"none",womenMode:"auto",appearance:"light",units:"imperial",quickSessionMin:0,uiMode:"",accentTheme:"",homeGym:null}},
  goals:{bench:0,squat:0,deadlift:0,fiveK:0,fatLoss:0,focusAreas:[]},
  schedule:{days:[1,2,3,4,5],sessionMin:45},
  scheduleAdjust:{catchUpQueue:[],missChoices:{},missSnoozed:{},extraTrainingIso:null,catchUpClearedDate:null},
  program:{week:1,start:iso()},
  adapt:{bench:1,squat:1,dead:1,run:1,setsBonus:{bench:0,squat:0,dead:0},runRestAdj:0},
  logs:[],events:[],weightLog:[],healthLog:[],
  planId:null,
  sync:{on:false,cfg:"",uid:""},
  pdfs:{"28DayPlan_FinalVersion.pdf":"","Copy of OffSeason_2ndEdition_Final.pdf":"","IN Season workouts.pdf":"","WrestlingEBook2_FINAL.compressed.pdf":""},
  lastLiftByEid:{},
  skippedEidsByDate:{},
  exerciseSwapsByDate:{},
  sessionFeelByDate:{},
  sessionAdaptedByDate:{},
  trustBannerLastShown:0,
  extraActivities:[],
  warmupDoneByDate:{},
  exerciseOrderByDate:{},
  scheduleOverrides:{},
  homeSessionByDate:{},
  sessionReadinessByDate:{},
  exerciseNotes:{},
  shoes:[],
  dailyHealth:{},
  painLog:{},
  parkedPrograms:[]
};

// Runtime state/auth/persistence extracted from inline script
// ═══════════════════════════════════════════════════════════
//  PERSISTENCE & AUTH
// ═══════════════════════════════════════════════════════════
function idbAvailable(){return typeof indexedDB!=="undefined"}
function idbOpen(){
  if(!idbAvailable())return Promise.resolve(null);
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open("hw5-db",2);
    req.onupgradeneeded=()=>{
      const db=req.result;
      if(!db.objectStoreNames.contains("kv"))db.createObjectStore("kv");
      if(!db.objectStoreNames.contains("queue"))db.createObjectStore("queue",{keyPath:"id"});
      if(!db.objectStoreNames.contains("photos"))db.createObjectStore("photos",{keyPath:"id"});
    };
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>resolve(null);
  });
}
async function idbPut(store,key,val){const db=await idbOpen();if(!db)return;await new Promise(r=>{const tx=db.transaction(store,"readwrite");const os=tx.objectStore(store);if(store==="queue")os.put(val);else os.put(val,key);tx.oncomplete=()=>r();tx.onerror=()=>r()});db.close()}
async function idbGet(store,key){const db=await idbOpen();if(!db)return null;const out=await new Promise(r=>{const tx=db.transaction(store,"readonly");const q=tx.objectStore(store).get(key);q.onsuccess=()=>r(q.result||null);q.onerror=()=>r(null)});db.close();return out}
async function idbDel(store,key){const db=await idbOpen();if(!db)return;await new Promise(r=>{const tx=db.transaction(store,"readwrite");tx.objectStore(store).delete(key);tx.oncomplete=()=>r();tx.onerror=()=>r()});db.close()}
async function idbAll(store){const db=await idbOpen();if(!db)return[];const out=await new Promise(r=>{const tx=db.transaction(store,"readonly");const q=tx.objectStore(store).getAll();q.onsuccess=()=>r(q.result||[]);q.onerror=()=>r([])});db.close();return out}
async function photoCryptoKey(){
  const seed=(currentUser&&currentUser.uid)||"hw-local-key";
  const enc=new TextEncoder().encode(seed);
  const raw=await crypto.subtle.digest("SHA-256",enc);
  return crypto.subtle.importKey("raw",raw,{name:"AES-GCM"},false,["encrypt","decrypt"]);
}
async function encryptBlob(blob){
  const key=await photoCryptoKey();
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const buf=await blob.arrayBuffer();
  const ct=await crypto.subtle.encrypt({name:"AES-GCM",iv},key,buf);
  return{iv:Array.from(iv),ct:new Uint8Array(ct),type:blob.type};
}
async function decryptPhoto(rec){
  const key=await photoCryptoKey();
  const iv=new Uint8Array(rec.iv);
  const plain=await crypto.subtle.decrypt({name:"AES-GCM",iv},key,rec.ct);
  return new Blob([plain],{type:rec.type||"image/jpeg"});
}
async function saveBodyPhoto(dateIso,blob){
  const enc=await encryptBlob(blob);
  const id="photo-"+dateIso;
  await idbPut("photos",null,{id,date:dateIso,iv:enc.iv,ct:enc.ct,type:enc.type,ts:Date.now()});
}
async function getBodyPhoto(dateIso){
  const rec=await idbGet("photos","photo-"+dateIso);
  if(!rec)return null;
  return decryptPhoto(rec);
}
async function getAllBodyPhotoDates(){
  const all=await idbAll("photos");
  return all.map(r=>r.date).sort();
}
function todaySteps(){
  const today=iso();
  let total=0;
  for(const h of S.healthLog||[]){if(h.date===today&&h.steps>0)total+=h.steps}
  const dh=(S.dailyHealth||{})[today];
  if(dh&&dh.steps>0)total+=dh.steps;
  return total;
}
const STEP_GOAL=9800;
function stepGaugeHtml(steps,goal){
  const pct=Math.min(1,steps/goal);
  const r=32,circ=2*Math.PI*r;
  const dash=Math.round(pct*circ);
  const color=pct>=1?"var(--mint)":pct>=0.6?"var(--gold)":"var(--text3)";
  const label=pct>=1?"Goal reached!":Math.round(pct*100)+"% of goal";
  return`<div class="step-gauge-wrap"><svg class="step-gauge-svg" width="80" height="80" viewBox="0 0 80 80"><circle cx="40" cy="40" r="${r}" fill="none" stroke="var(--border)" stroke-width="6"/><circle cx="40" cy="40" r="${r}" fill="none" stroke="${color}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${dash} ${circ}" transform="rotate(-90 40 40)" style="transition:stroke-dasharray .5s ease"/></svg><span class="step-gauge-num" style="color:${color}">${steps.toLocaleString()}</span><span class="step-gauge-label">${label}</span></div>`;
}
function sessionVolumeEstimate(plan){
  let vol=0;
  for(const ex of plan.exs||[]){
    const e=exById(ex.eid);
    const name=e?e.name:ex.eid;
    if(isRunExerciseName(name))continue;
    const sets=Number(ex.sets)||0,reps=Number(ex.reps)||0,load=Number(ex.target)||0;
    vol+=sets*reps*load;
  }
  return vol;
}
function fuelingAdviceHtml(plan){
  const vol=sessionVolumeEstimate(plan);
  if(vol<15000||!plan.exs.length)return"";
  const level=vol>=40000?"very high":vol>=25000?"high":"moderate-high";
  const carbs=vol>=40000?75:50;
  return`<div class="card section fueling-advice-banner"><div class="fueling-advice-inner"><span class="fueling-advice-icon">🍌</span><div class="fueling-advice-body"><div class="fueling-advice-title">${level==="very high"?"Very High":"High"}-Volume Session Today</div><div class="fueling-advice-text">Estimated session volume: <b>${Math.round(vol/1000)}k ${useMetric()?"kg":"lb"}</b>. Consider increasing carb intake by ${carbs}g pre- or intra-workout for optimal performance and recovery.</div></div></div></div>`;
}
let caffeineEndMs=0,caffeineTimerId=null;
function startCaffeineTimer(){
  caffeineEndMs=Date.now()+45*60*1000;
  triggerHaptic("light");
  const tick=()=>{
    const left=caffeineEndMs-Date.now();
    const lbl=document.getElementById("caffeine-time");
    if(lbl){
      if(left<=0){lbl.textContent="☕ Peak caffeine NOW!";lbl.style.color="var(--mint)";stopCaffeineTimer();triggerHaptic("heavy");toast("Caffeine is peaking — time to train!")}
      else{const m=Math.floor(left/60000),s=Math.floor((left%60000)/1000);lbl.textContent=`☕ Peak in ${m}:${String(s).padStart(2,"0")}`;lbl.style.color="var(--gold)"}
    }
  };
  tick();
  if(caffeineTimerId)clearInterval(caffeineTimerId);
  caffeineTimerId=setInterval(tick,1000);
}
function stopCaffeineTimer(){if(caffeineTimerId){clearInterval(caffeineTimerId);caffeineTimerId=null}}
function photoUploadRowHtml(){
  return`<div class="photo-upload-row"><div class="photo-upload-head"><span style="font-size:13px;font-weight:600">Body Photo Log</span><span style="font-size:10px;color:var(--text3)">Encrypted on-device only</span></div><div class="photo-upload-actions"><label class="btn btn-sm btn-secondary-solid photo-upload-label" for="photo-file-input">Upload photo</label><input type="file" id="photo-file-input" accept="image/*" capture="environment" style="display:none"><button type="button" class="btn btn-sm btn-ghost" id="photo-gallery-btn">View gallery</button></div><div id="photo-preview" class="photo-preview"></div><div id="photo-gallery" class="photo-gallery" hidden></div></div>`;
}
function parkCurrentProgram(label){
  if(!Array.isArray(S.parkedPrograms))S.parkedPrograms=[];
  const snap={
    id:(typeof crypto!=="undefined"&&crypto.randomUUID)?crypto.randomUUID():("park_"+Date.now()),
    label:label||`${PLANS[S.planId||0].name} — Week ${S.program.week}`,
    parkedAt:iso(),
    planId:S.planId,
    program:{...S.program},
    adapt:{...S.adapt},
    schedule:{...S.schedule},
    logs:S.logs.slice(),
    events:Array.isArray(S.events)?S.events.slice():[],
    weightLog:S.weightLog.slice(),
    lastLiftByEid:{...S.lastLiftByEid},
    sessionAdaptedByDate:{...(S.sessionAdaptedByDate||{})}
  };
  S.parkedPrograms.push(snap);
  if(S.parkedPrograms.length>5)S.parkedPrograms=S.parkedPrograms.slice(-5);
  return snap;
}
function resumeParkedProgram(parkId){
  if(!Array.isArray(S.parkedPrograms))return false;
  const idx=S.parkedPrograms.findIndex(p=>p.id===parkId);
  if(idx<0)return false;
  const parked=S.parkedPrograms[idx];
  const currentSnap=parkCurrentProgram();
  S.parkedPrograms.splice(idx,1);
  S.planId=parked.planId;
  S.program={...parked.program};
  S.adapt={...parked.adapt};
  S.schedule={...parked.schedule};
  S.events=Array.isArray(parked.events)?parked.events.slice():fromLegacyLogs(parked.logs||[]);
  reprojectLogs();
  S.weightLog=parked.weightLog||[];
  S.lastLiftByEid=parked.lastLiftByEid||{};
  S.sessionAdaptedByDate=parked.sessionAdaptedByDate||{};
  return true;
}
function startTrialProgram(planId){
  parkCurrentProgram();
  S.planId=planId;
  S.program={week:1,start:iso()};
  S.adapt={bench:1,squat:1,dead:1,run:1,setsBonus:{bench:0,squat:0,dead:0},runRestAdj:0};
  S.sessionAdaptedByDate={};
}
async function webAuthnRegister(){
  if(!window.PublicKeyCredential||!navigator.credentials)return false;
  try{
    const available=await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
    if(!available)return false;
    const uid=currentUser?currentUser.uid:("local_"+Date.now());
    const challenge=new Uint8Array(32);crypto.getRandomValues(challenge);
    const cred=await navigator.credentials.create({publicKey:{
      challenge,rp:{name:"Hybrid Training",id:location.hostname},
      user:{id:new TextEncoder().encode(uid),name:currentUser?currentUser.email:"local",displayName:"Hybrid Athlete"},
      pubKeyCredParams:[{type:"public-key",alg:-7},{type:"public-key",alg:-257}],
      authenticatorSelection:{authenticatorAttachment:"platform",userVerification:"required",residentKey:"preferred"},
      timeout:60000
    }});
    if(!cred)return false;
    const credId=btoa(String.fromCharCode(...new Uint8Array(cred.rawId)));
    localStorage.setItem("hw-webauthn-cred",credId);
    return true;
  }catch{return false}
}
async function webAuthnVerify(){
  if(!window.PublicKeyCredential||!navigator.credentials)return false;
  const credId=localStorage.getItem("hw-webauthn-cred");
  if(!credId)return true;
  try{
    const rawId=Uint8Array.from(atob(credId),c=>c.charCodeAt(0));
    const challenge=new Uint8Array(32);crypto.getRandomValues(challenge);
    const assertion=await navigator.credentials.get({publicKey:{
      challenge,rpId:location.hostname,
      allowCredentials:[{type:"public-key",id:rawId,transports:["internal"]}],
      userVerification:"required",timeout:60000
    }});
    return!!assertion;
  }catch{return false}
}
function validateImportSchema(obj){
  if(!obj||typeof obj!=="object")return"Import is not a valid object.";
  const errors=[];
  if(obj.profile&&typeof obj.profile!=="object")errors.push("profile must be an object");
  if(obj.goals&&typeof obj.goals!=="object")errors.push("goals must be an object");
  if(obj.logs&&!Array.isArray(obj.logs))errors.push("logs must be an array");
  if(obj.weightLog&&!Array.isArray(obj.weightLog))errors.push("weightLog must be an array");
  if(obj.healthLog&&!Array.isArray(obj.healthLog))errors.push("healthLog must be an array");
  if(obj.schedule&&typeof obj.schedule!=="object")errors.push("schedule must be an object");
  if(obj.adapt&&typeof obj.adapt!=="object")errors.push("adapt must be an object");
  if(obj.program&&typeof obj.program!=="object")errors.push("program must be an object");
  if(obj.shoes&&!Array.isArray(obj.shoes))errors.push("shoes must be an array");
  if(obj.logs&&Array.isArray(obj.logs)){
    for(let i=0;i<Math.min(5,obj.logs.length);i++){
      const l=obj.logs[i];
      if(!l||typeof l!=="object")errors.push(`logs[${i}] is not an object`);
      else if(!l.date||!l.exercise)errors.push(`logs[${i}] missing date or exercise`);
    }
  }
  if(obj.profile){
    const p=obj.profile;
    if(p.bench1RM!=null&&typeof p.bench1RM!=="number")errors.push("profile.bench1RM must be a number");
    if(p.weight!=null&&typeof p.weight!=="number")errors.push("profile.weight must be a number");
    if(p.sex&&!["male","female"].includes(p.sex))errors.push("profile.sex must be 'male' or 'female'");
  }
  if(obj.planId!=null&&typeof obj.planId!=="number")errors.push("planId must be a number");
  if(obj.parkedPrograms&&!Array.isArray(obj.parkedPrograms))errors.push("parkedPrograms must be an array");
  return errors.length?errors.join("; "):null;
}
function normalizeProgramStart(st){
  if(!st.program)st.program={week:1,start:iso()};
  const x=String(st.program.start||"").trim();
  if(!/^\d{4}-\d{2}-\d{2}$/.test(x))st.program.start=iso();
  else if(Number.isNaN(parseIsoNoon(x).getTime()))st.program.start=iso();
}
function load(){try{const r=localStorage.getItem("hw5");const s=r?merge(structuredClone(DEF),JSON.parse(r)):structuredClone(DEF);trimStaleSkipped(s);normalizeProgramStart(s);backfillEventsOnce(s);return s}catch{return structuredClone(DEF)}}
function merge(b,s){if(!s||typeof s!=="object")return b;for(const k of Object.keys(s)){if(s[k]&&typeof s[k]==="object"&&!Array.isArray(s[k]))b[k]=merge(b[k]||{},s[k]);else b[k]=s[k]}return b}
// ── Event-sourced log (overhaul 2b): S.events is the source of truth; S.logs
// is a derived projection. These helpers keep them in lock-step and never let a
// log/delete fail (try/catch falls back to the legacy array mutation). ──
function makeLogId(){return(typeof crypto!=="undefined"&&crypto.randomUUID)?crypto.randomUUID():("log_"+Date.now()+"_"+Math.random().toString(36).slice(2,10))}
function ensureEvents(){if(!Array.isArray(S.events))S.events=[]}
function reprojectLogs(){ensureEvents();try{S.logs=projectLogs(S.events).slice(-1000)}catch(e){}}
function recordLoggedSet(log){
  try{ensureEvents();if(!log.id)log.id=makeLogId();S.events.push(setLoggedFromLog(log));reprojectLogs();}
  catch(e){try{if(!Array.isArray(S.logs))S.logs=[];S.logs.push(log);S.logs=S.logs.slice(-1000);}catch(_){}}
  return log;
}
function tombstoneLogs(pred){
  const removed=[];
  try{ensureEvents();for(const l of (S.logs||[])){if(l&&pred(l)){removed.push(l);if(l.id)S.events.push(setDeletedEvent(String(l.id)));}}reprojectLogs();}
  catch(e){try{S.logs=(S.logs||[]).filter(l=>!pred(l));}catch(_){}}
  return removed;
}
function backfillEventsOnce(st){
  try{
    if(!Array.isArray(st.events))st.events=[];
    if(st.events.length===0&&Array.isArray(st.logs)&&st.logs.length)st.events=fromLegacyLogs(st.logs);
    if(st.events.length)st.logs=projectLogs(st.events).slice(-1000);
  }catch(e){if(!Array.isArray(st.logs))st.logs=[];}
  return st;
}
function save(){if(Array.isArray(S.events)&&S.events.length>5000)S.events=S.events.slice(-5000);localStorage.setItem("hw5",JSON.stringify(S));idbPut("kv","state",JSON.parse(JSON.stringify(S))).catch(()=>{})}
async function persist(){save();if(currentUser)await cloudPush()}

let fbApp=null,fbDb=null,fbAuth=null,fbUnsub=null,lastPushAt=0;
async function loadFBSDK(){
  if(typeof firebase!=="undefined"&&firebase.app)return;
  const ld=(src,timeoutMs=8000)=>new Promise((resolve,reject)=>{
    const el=document.createElement("script");
    const t=setTimeout(()=>{el.remove();reject(new Error("Timed out loading Firebase SDK: "+src))},timeoutMs);
    el.src=src;
    el.onload=()=>{clearTimeout(t);resolve()};
    el.onerror=()=>{clearTimeout(t);reject(new Error("Failed loading Firebase SDK: "+src))};
    document.head.appendChild(el);
  });
  await ld("https://www.gstatic.com/firebasejs/10.12.4/firebase-app-compat.js");
  await ld("https://www.gstatic.com/firebasejs/10.12.4/firebase-auth-compat.js");
  await ld("https://www.gstatic.com/firebasejs/10.12.4/firebase-firestore-compat.js");
}
function normalizeFirebaseConfigObject(obj){
  if(!obj||typeof obj!=="object")throw new Error("Invalid Firebase config.");
  const required=["apiKey","authDomain","projectId","appId","messagingSenderId"];
  const missing=required.filter(k=>!obj[k]);
  if(missing.length)throw new Error("Missing fields: "+missing.join(", "));
  return obj;
}
function getEmbeddedFirebaseConfig(){
  try{
    const emb=typeof window!=="undefined"?window.__HYBRID_FIREBASE_CONFIG__:null;
    if(emb&&typeof emb==="object"&&emb.apiKey)return normalizeFirebaseConfigObject(emb);
  }catch(e){console.warn("Embedded Firebase config invalid:",e&&e.message)}
  try{
    const el=document.getElementById("embedded-firebase-config");
    const txt=el&&el.textContent&&el.textContent.trim();
    if(txt)return normalizeFirebaseConfigObject(JSON.parse(txt));
  }catch(e){console.warn("embedded-firebase-config JSON invalid:",e&&e.message)}
  return null;
}
function getResolvedFirebaseConfig(){
  const emb=getEmbeddedFirebaseConfig();
  if(emb)return emb;
  const fallback={apiKey:"",authDomain:"",projectId:"",appId:"",messagingSenderId:""};
  try{return normalizeFirebaseConfigObject(fallback)}catch{return null}
}
async function initFB(cfg){
  try{
    await loadFBSDK();
  }catch(err){
    const auth=document.getElementById("authScreen");if(auth)auth.style.display="flex";
    const setup=document.getElementById("auth-setup"),login=document.getElementById("auth-login"),loading=document.getElementById("auth-loading");
    if(loading)loading.style.display="none";
    if(login)login.style.display="none";
    if(setup)setup.style.display="block";
    const e=document.getElementById("authErr");
    if(e){e.textContent="Failed to connect to cloud. Check network or ad-blocker.";e.classList.add("show")}
    throw err;
  }
  const APP_NAME="hw-main";
  try{
    const existing=firebase.apps.find(a=>a.name===APP_NAME);
    if(existing)await existing.delete();
  }catch{}
  fbApp=firebase.initializeApp(cfg,APP_NAME);
  fbAuth=firebase.auth(fbApp);
  fbDb=firebase.firestore(fbApp);
  try{
    await fbDb.enablePersistence({synchronizeTabs:true});
  }catch(e){
    if(e.code==="failed-precondition")console.warn("Firestore persistence: multiple tabs or incompatible mode.");
    else if(e.code==="unimplemented")console.warn("Firestore persistence not available in this browser.");
    else console.warn("Firestore persistence:",e);
  }
  // Keep auth session across reloads/devices until explicit sign-out.
  await fbAuth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);
}
function startSync(){if(!fbDb||!currentUser)return;if(fbUnsub)fbUnsub();fbUnsub=fbDb.collection("hw").doc(currentUser.uid).onSnapshot(doc=>{if(!doc.exists)return;if(Date.now()-lastPushAt<3000)return;const d=doc.data();if(d&&d.state){
  // Event-sourced conflict-free merge: whole-document sync would let the remote
  // snapshot overwrite our logs (last-write-wins). Instead, union both devices'
  // event streams by id so no logged set — or delete — is ever lost. Handles
  // both event-native and legacy logs-only remotes.
  const localEv=(Array.isArray(S.events)&&S.events.length)?S.events.slice():fromLegacyLogs(S.logs||[]);
  S=merge(S,d.state);
  try{
    const remoteEv=(d.state&&Array.isArray(d.state.events)&&d.state.events.length)?d.state.events:fromLegacyLogs((d.state&&d.state.logs)||[]);
    S.events=mergeEvents(localEv,remoteEv);
    reprojectLogs();
  }catch(e){}
  normalizeProgramStart(S);save();render()}})}
async function cloudPush(){
  if(offlineMode||!fbDb||!currentUser)return;
  const payload={state:S,at:new Date().toISOString()};
  try{
    lastPushAt=Date.now();
    await fbDb.collection("hw").doc(currentUser.uid).set(payload,{merge:true});
    const queued=(await idbAll("queue")).sort((a,b)=>(a.ts||0)-(b.ts||0));
    for(const q of queued){
      try{await fbDb.collection("hw").doc(currentUser.uid).set(q.payload,{merge:true});await idbDel("queue",q.id)}catch{break}
    }
    if(typeof communityOptedIn==="function"&&communityOptedIn()){
      try{await communityPublishProfile()}catch(_){}
    }
  }catch(e){
    console.error(e);
    const qid=(typeof crypto!=="undefined"&&crypto.randomUUID)?crypto.randomUUID():("q_"+Date.now()+"_"+Math.random().toString(36).slice(2,8));await idbPut("queue",qid,{id:qid,ts:Date.now(),payload});
    if(typeof navigator!=="undefined"&&navigator.onLine)toast("Cloud sync queued — will retry automatically.")
  }
}
async function cloudPullOnce(uid){
  if(offlineMode||!fbDb||!uid)return;
  try{
    const doc=await fbDb.collection("hw").doc(uid).get();
    if(doc.exists){
      const d=doc.data();
      if(d&&d.state){S=merge(S,d.state);normalizeProgramStart(S);save();}
    }
  }catch(e){console.error(e)}
}

async function enterApp(user){
  try{
    offlineMode=false;
    currentUser=user;
    showAuthLoading();
    const bioLock=localStorage.getItem("hw-webauthn-cred");
    if(bioLock&&window.PublicKeyCredential){
      const ok=await webAuthnVerify();
      if(!ok){showAuthLogin();toast("Biometric verification failed.");return}
    }
    await cloudPullOnce(user.uid);
    document.getElementById("authScreen").style.display="none";
    applyVisualTheme(false);
    if(!S.profile.onboarded){showOnboarding();return}
    document.getElementById("mainNav").style.display="";
    document.getElementById("app").style.display="";
    startSync();
    render();
    maybeOpenPendingPartnerJoin();
  }catch(err){
    const e=document.getElementById("authErr");
    if(e){e.textContent=`enterApp failed: ${err&&err.message?err.message:"unknown"}`;e.classList.add("show")}
    throw err;
  }
}
async function doSignOut(){
  offlineMode=false;
  if(fbAuth)await fbAuth.signOut();
  currentUser=null;
  document.getElementById("authScreen").style.display="flex";
  document.getElementById("mainNav").style.display="none";
  document.getElementById("app").style.display="none";
  showAuthLogin();
}
function showAuthSetup(){
  showAuthLogin();
  showAuthErr("Auth config missing. Add window.__HYBRID_FIREBASE_CONFIG__ in index.html.");
}
function applyAuthTabUI(){
  document.querySelectorAll(".auth-tab").forEach(x=>x.classList.toggle("active",x.dataset.m===authMode));
  const go=document.getElementById("auth-go");
  if(go)go.textContent=authMode==="in"?"Sign In":"Create Account";
  const fg=document.getElementById("auth-forgot");
  if(fg)fg.style.display=authMode==="in"?"inline-flex":"none";
}
function showAuthLogin(){
  const setup=document.getElementById("auth-setup");
  if(setup)setup.style.display="none";
  document.getElementById("auth-login").style.display="block";
  document.getElementById("auth-loading").style.display="none";
  applyAuthTabUI();
}
function showAuthLoading(){
  const setup=document.getElementById("auth-setup");
  if(setup)setup.style.display="none";
  document.getElementById("auth-login").style.display="none";
  document.getElementById("auth-loading").style.display="block";
}
function showAuthErr(m){const el=document.getElementById("authErr");el.textContent=m;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),6000)}
function bindAuthUI(){
  document.querySelectorAll(".auth-tab").forEach(t=>t.onclick=()=>{authMode=t.dataset.m;applyAuthTabUI()});
  document.getElementById("auth-forgot").onclick=async()=>{
    const em=document.getElementById("auth-email").value.trim();
    if(!em){showAuthErr("Enter your email, then tap Forgot password.");return}
    if(!fbAuth){showAuthErr("Auth unavailable. Check Firebase config.");return}
    try{await fbAuth.sendPasswordResetEmail(em);toast("Check your email for a reset link.")}catch(e){showAuthErr(e.message||"Could not send reset email.")}
  };
  document.getElementById("auth-go").onclick=async()=>{const em=document.getElementById("auth-email").value.trim(),pw=document.getElementById("auth-pass").value;
    if(!em||!pw){showAuthErr("Enter email and password.");return}
    if(pw.length<6){showAuthErr("Password must be 6+ characters.");return}
    if(!fbAuth){showAuthErr("Missing Firebase config. Add window.__HYBRID_FIREBASE_CONFIG__ in index.html.");showAuthLogin();return}
    try{showAuthLoading();let u;if(authMode==="in"){const c=await fbAuth.signInWithEmailAndPassword(em,pw);u=c.user}else{const c=await fbAuth.createUserWithEmailAndPassword(em,pw);u=c.user;try{await u.sendEmailVerification()}catch(err){console.warn(err)}}await enterApp(u)}catch(e){
      showAuthLogin();showAuthErr(e.code==="auth/user-not-found"?"No account. Switch to Create Account.":e.code==="auth/wrong-password"||e.code==="auth/invalid-credential"?"Wrong email or password.":e.code==="auth/email-already-in-use"?"Email in use. Switch to Sign In.":e.message)}};
    document.getElementById("auth-pass").onkeydown=e=>{if(e.key==="Enter")document.getElementById("auth-go").click()};
}


let S=load();(()=>{const nid=()=>(typeof crypto!=="undefined"&&crypto.randomUUID?crypto.randomUUID():"log_"+Date.now()+"_"+Math.random().toString(36).slice(2,10));let ch=false;for(const l of S.logs){if(!l.id){l.id=nid();ch=true}}if(ch)save()})();
function isWomensPlanSelected(){
  const pid=S.planId!=null?S.planId:0;
  return(((pid>>1)&1)===1);
}
function womenBlueprintMode(){
  const fa=S.goals.focusAreas||[];
  const womenGoals=["Hourglass Shape","Glute Shelf","Posture & Back Tone","Pilates Plus Tone","Home-Friendly Workouts","Pregnancy Safe","Postpartum Recovery"];
  const eligible=S.profile.sex==="female"||isWomensPlanSelected()||fa.some(a=>womenGoals.includes(a))||(((S.profile.prefs||{}).womenMode||"auto")!=="auto");
  if(!eligible)return "none";
  const p=S.profile.prefs||{};
  if(p.womenMode&&p.womenMode!=="auto")return p.womenMode;
  if(fa.includes("Pregnancy Safe"))return "pregnancy";
  if(fa.includes("Postpartum Recovery"))return "postpartum";
  if(fa.includes("Glute Shelf"))return "glute_shelf";
  if(fa.includes("Hourglass Shape"))return "hourglass";
  if(fa.includes("Posture & Back Tone"))return "posture";
  if(fa.includes("Pilates Plus Tone"))return "pilates";
  if(fa.includes("Home-Friendly Workouts"))return "home";
  return "balanced";
}
function womenBaselineTier(){
  const p=S.profile||{};
  const wt=Math.max(1,p.weight||0);
  const strength=((p.squat1RM||0)+(p.dead1RM||0)+(p.bench1RM||0))/wt;
  if((S.profile.prefs||{}).lifeStage==="pregnancy"||(S.profile.prefs||{}).lifeStage==="postpartum")return "rebuild";
  if(strength>=4.2)return "advanced";
  if(strength>=2.8)return "intermediate";
  return "beginner";
}
let tab=TAB_YOU;let trainSub="workout";let youSub="settings";let logDate=iso();let logHistoryFilter="";let logBulkSelectOn=false;let expandedWeek=null;let pdfLib=null,pdfCache=new Map();let toastTimer=null;let powerFocusOn=false;let ghostModeOn=false;
const DASH_RANGES=[["1w","1W"],["1m","1M"],["3m","3M"],["6m","6M"],["all","All-Time"]];
let authMode="up";let currentUser=null;let offlineMode=false;let obStep=0;let lastLogSummary=null;let obChosenPlan=null;
let pendingPartnerJoin=null;// deep-link join code captured at boot, fired once signed in
function maybeOpenPendingPartnerJoin(){if(pendingPartnerJoin&&fbDb&&currentUser){const c=pendingPartnerJoin;pendingPartnerJoin=null;setTimeout(()=>{try{openPartnerSession(c)}catch(e){}},350);}}
function tabFromHash(){
  const h=(location.hash||"").replace(/^#/,"").toLowerCase();
  if(h===TAB_SOCIAL){youSub="community";return TAB_YOU}
  if(h===TAB_TRAIN||h===TAB_PLAN||h===TAB_PROGRESS||h===TAB_YOU)return h;
  return null;
}
function syncTabToHash(){
  const t=tabFromHash();
  if(t&&t!==tab)tab=t;
}

// ═══════════════════════════════════════════════════════════
//  UTILITIES
// ═══════════════════════════════════════════════════════════
function clamp(n,lo,hi){return Math.max(lo,Math.min(hi,n))}
function r5(n){return Math.round(n/5)*5}
function epley(w,r){return r<=0||w<=0?0:w*(1+r/30)}
function mmss(s){if(!isFinite(s)||s<=0)return"--:--";const m=Math.floor(s/60),ss=Math.round(s%60);return m+":"+String(ss).padStart(2,"0")}
function parseMM(v){const p=(v||"").split(":").map(Number);return p.length===2&&p.every(isFinite)?p[0]*60+p[1]:0}
/** Strip to digits; keep partial (≤3) as raw; from 4+ digits treat last two as seconds (0–59). */
function maskMmssDigitsWhileTyping(raw){
  const d=String(raw||"").replace(/\D/g,"").slice(0,6);
  if(!d)return"";
  if(d.length<=3)return d;
  let sec=parseInt(d.slice(-2),10);
  if(!isFinite(sec))sec=0;
  sec=Math.min(59,Math.max(0,sec));
  const minRaw=d.slice(0,-2).replace(/^0+(?=\d)/,"")||"0";
  return `${minRaw}:${String(sec).padStart(2,"0")}`;
}
/** Normalize on blur: colon → parseMM; plain digits → minutes, M+SS (3 digits), or MM+SS+. */
function normalizeMmssFieldBlur(raw){
  const v=String(raw||"").trim();
  if(!v)return"";
  if(/:/.test(v)){
    const t=parseMM(v);
    return t>0?mmss(t):"";
  }
  const d=v.replace(/\D/g,"");
  if(!d)return"";
  if(d.length<=2){
    const n=parseInt(d,10);
    return isFinite(n)&&n>0?mmss(n*60):"";
  }
  if(d.length===3){
    const m=parseInt(d[0],10)||0,s=parseInt(d.slice(1),10)||0;
    if(s>=0&&s<=59&&m>=0)return mmss(m*60+s);
  }
  let sec=parseInt(d.slice(-2),10)||0;
  sec=Math.min(59,Math.max(0,sec));
  const min=parseInt(d.slice(0,-2),10)||0;
  const t=min*60+sec;
  return t>0?mmss(t):"";
}
function bindMmssPaceInput(el){
  if(!el||el.dataset.mmssBound==="1")return;
  el.dataset.mmssBound="1";
  el.addEventListener("input",()=>{
    const next=maskMmssDigitsWhileTyping(el.value);
    if(next!==el.value)el.value=next;
    const pos=next.length;
    if(el.setSelectionRange)el.setSelectionRange(pos,pos);
  });
  el.addEventListener("blur",()=>{
    const next=normalizeMmssFieldBlur(el.value);
    if(next!==el.value)el.value=next;
  });
}
function hapticPulse(ms){try{if(typeof navigator!=="undefined"&&navigator.vibrate){const p=Array.isArray(ms)?ms:(ms!=null?[ms]:[12]);navigator.vibrate(p)}}catch{}}
function hapticKey(){hapticPulse([50])}
let _actx=null;
/** Tiny sound vocabulary (gated by the Audio cues preference). Pure WebAudio
    tones — no assets, instant, respectful. */
function playCue(kind){
  try{
    if(!(S.profile.prefs||{}).audioCues)return;
    if(!_actx)_actx=new (window.AudioContext||window.webkitAudioContext)();
    const ctx=_actx;if(ctx.state==="suspended")ctx.resume();
    const seq=kind==="pr"?[[880,0,.09],[1108,.1,.09],[1318,.2,.22]]
      :kind==="finish"?[[659,0,.12],[784,.13,.12],[988,.26,.3]]
      :kind==="rest"?[[988,0,.08],[988,.14,.08]]
      :[[740,0,.05]];
    for(const [f,at,dur] of seq){
      const o=ctx.createOscillator(),g=ctx.createGain();
      o.type="sine";o.frequency.value=f;
      g.gain.setValueAtTime(0.0001,ctx.currentTime+at);
      g.gain.exponentialRampToValueAtTime(0.18,ctx.currentTime+at+.015);
      g.gain.exponentialRampToValueAtTime(0.0001,ctx.currentTime+at+dur);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime+at);o.stop(ctx.currentTime+at+dur+.05);
    }
  }catch(e){}
}
function triggerHaptic(type){
  const patterns={tick:[10],light:[18],medium:[40],heavy:[60,30,60],success:[30,50,80],error:[80,40,80,40,120],pr:[50,30,80,30,120]};
  hapticPulse(patterns[type]||patterns.tick);
}
let _weatherCache={data:null,ts:0};
async function fetchLocalWeather(){
  if(_weatherCache.data&&Date.now()-_weatherCache.ts<1800000)return _weatherCache.data;
  if(!navigator.geolocation)return null;
  try{
    const pos=await new Promise((res,rej)=>navigator.geolocation.getCurrentPosition(res,rej,{timeout:8000,maximumAge:600000}));
    const {latitude:lat,longitude:lon}=pos.coords;
    const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&temperature_unit=fahrenheit&windspeed_unit=mph`);
    if(!r.ok)return null;
    const j=await r.json();
    if(j&&j.current_weather){_weatherCache={data:j.current_weather,ts:Date.now()};return j.current_weather}
    return null;
  }catch{return null}
}
function isOutdoorCardioToday(){
  const plan=rollingPlanForDate(activeTrainIso());
  if(!plan||!plan.exercises)return false;
  return plan.exercises.some(ex=>{
    const n=(ex.name||"").toLowerCase();
    return n.includes("run")||n.includes("tempo")||n.includes("sprint")||n.includes("jog")||n.includes("800")||n.includes("5k")||n.includes("outdoor")||n.includes("cooper")||n.includes("trial")||n.includes("mile")||n.includes("fartlek")||n.includes("interval");
  });
}
function weatherSummaryHtml(w){
  if(!w)return"";
  const icon=w.temperature>80?"🌡️":w.temperature<40?"🥶":w.windspeed>15?"💨":"☀️";
  return`<div class="weather-card" style="display:flex;align-items:center;gap:10px;padding:12px;background:var(--surface);border-radius:var(--radius-sm);border:1px solid var(--border-lit);margin-bottom:12px">
    <span style="font-size:28px">${icon}</span>
    <div><div style="font-size:14px;font-weight:600;color:var(--text)">${Math.round(w.temperature)}°F · Wind ${Math.round(w.windspeed)} mph</div>
    <div style="font-size:11px;color:var(--text3)">${w.temperature>90?"Heat advisory — hydrate extra, consider indoor":""}${w.temperature<32?"Freezing — layer up or consider indoor":""}${w.windspeed>20?"Strong wind — plan route accordingly":""}</div></div></div>`;
}
function estimateVO2Max(paceSecPerMi,distanceMi,ageYrs,weightLb){
  if(!paceSecPerMi||paceSecPerMi<=0||!distanceMi||distanceMi<=0)return 0;
  const speedMpm=1609.34/(paceSecPerMi);
  const durationMin=distanceMi*paceSecPerMi/60;
  const pctVO2=0.8+0.1894393*Math.exp(-0.012778*durationMin)+0.2989558*Math.exp(-0.1932605*durationMin);
  const vo2=(-4.60+0.182258*speedMpm+0.000104*speedMpm*speedMpm)/pctVO2;
  if(!isFinite(vo2)||vo2<10||vo2>90)return 0;
  const ageFactor=ageYrs>0?Math.max(0.7,1-(ageYrs-25)*0.005):1;
  return Math.round(vo2*ageFactor*10)/10;
}
function estimateCalBurn(type,durationMin,weightLb,intensity){
  const kg=weightLb/LB_PER_KG;
  if(kg<=0||durationMin<=0)return 0;
  const mets={run:intensity==="hard"?11:intensity==="easy"?7:9,lift:intensity==="hard"?6:intensity==="easy"?3:4.5,walk:3.5,hike:6,ride:8,other:4};
  const met=mets[type]||mets.other;
  return Math.round(met*kg*(durationMin/60)*1.05);
}
function navyBodyFat(sex,waistIn,neckIn,heightIn,hipIn){
  if(!waistIn||!neckIn||!heightIn||waistIn<=0||neckIn<=0||heightIn<=0)return 0;
  if(sex==="female"){
    if(!hipIn||hipIn<=0)return 0;
    const bf=163.205*Math.log10(waistIn+hipIn-neckIn)-97.684*Math.log10(heightIn)-78.387;
    return(isFinite(bf)&&bf>2&&bf<60)?Math.round(bf*10)/10:0;
  }
  const bf=86.010*Math.log10(waistIn-neckIn)-70.041*Math.log10(heightIn)+36.76;
  return(isFinite(bf)&&bf>2&&bf<60)?Math.round(bf*10)/10:0;
}
function getShoeById(id){return(S.shoes||[]).find(s=>s.id===id)||null}
function shoeSelectHtml(selectedId){
  const shoes=(S.shoes||[]).filter(s=>!s.retired);
  if(!shoes.length)return"";
  return`<div class="shoe-select-wrap"><label style="font-size:10px;color:var(--text3)">Shoe</label><select class="input-sm shoe-select" data-selected="${selectedId||""}">${shoes.map(s=>`<option value="${s.id}" ${s.id===selectedId?"selected":""}>${s.name}${s.miles>=300?" ⚠️":""} (${Math.round(s.miles)} mi)</option>`).join("")}<option value="">No shoe</option></select></div>`;
}
function addMilesToShoe(shoeId,miles){
  if(!shoeId||!miles)return;
  const shoe=(S.shoes||[]).find(s=>s.id===shoeId);
  if(!shoe)return;
  shoe.miles=(shoe.miles||0)+miles;
}
function announceNextExercise(){
  if(!(S.profile.prefs||{}).audioCues)return;
  if(typeof window==="undefined"||!window.speechSynthesis)return;
  try{
    const plan=todayPlanFiltered();if(!plan.exs.length)return;
    const dayIso=activeTrainIso();
    let nextIdx=-1;
    for(let i=0;i<plan.exs.length;i++){
      const e=exById(plan.exs[i].eid),nm=e?e.name:plan.exs[i].eid;
      if(!S.logs.some(l=>l.date===dayIso&&l.exercise===nm)){nextIdx=i;break}
    }
    if(nextIdx<0)return;
    const ex=plan.exs[nextIdx];
    const e=exById(ex.eid);
    const name=e?e.name:ex.eid;
    const run=isRunExerciseName(name);
    const target=run?("pace "+paceSecPerMiDisplay(Number(ex.target)||0)+" per mile"):((loadInputDisplayFromLb(Number(ex.target)||0))+" "+massUnitLabel());
    const msg=`Next up: ${name}. ${ex.sets} sets of ${ex.reps} at ${target}.`;
    const utt=new SpeechSynthesisUtterance(msg);
    utt.rate=1.0;utt.pitch=1.0;utt.volume=0.8;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utt);
  }catch{}
}
let _voiceRecognition=null;let _voiceListening=false;
function speechRecognitionAvailable(){return typeof window!=="undefined"&&(window.SpeechRecognition||window.webkitSpeechRecognition)}
function parseVoiceLogCommand(text){
  const t=text.toLowerCase().replace(/[.,!?]/g,"");
  const result={exercise:null,set:null,weight:null,reps:null,rpe:null};
  const setMatch=t.match(/set\s+(\d+)/);if(setMatch)result.set=Number(setMatch[1]);
  const weightPatterns=[/(\d+(?:\.\d+)?)\s*(?:pounds?|lbs?|lb)/,/(\d+(?:\.\d+)?)\s*(?:kilos?|kilograms?|kg)/,/(?:at|@)\s*(\d+(?:\.\d+)?)\s*(?:for|$)/];
  for(const p of weightPatterns){const m=t.match(p);if(m){result.weight=Number(m[1]);break}}
  const repPatterns=[/(?:for|x|times|×)\s*(\d+)\s*(?:reps?|repetitions?)?/,/(\d+)\s*(?:reps?|repetitions?)/];
  for(const p of repPatterns){const m=t.match(p);if(m){result.reps=Number(m[1]);break}}
  const rpeMatch=t.match(/rpe\s*(\d+(?:\.\d+)?)/);if(rpeMatch)result.rpe=Number(rpeMatch[1]);
  const plan=todayPlanFiltered();
  if(plan&&plan.exs){
    for(const ex of plan.exs){
      const e=exById(ex.eid);
      const name=(e?e.name:ex.eid).toLowerCase();
      const words=name.split(/\s+/);
      if(words.some(w=>w.length>3&&t.includes(w))){result.exercise=e?e.name:ex.eid;break}
    }
    if(!result.exercise){
      for(const ex of plan.exs){
        const e=exById(ex.eid);
        const eid=(ex.eid||"").toLowerCase();
        if(t.includes(eid)){result.exercise=e?e.name:ex.eid;break}
      }
    }
  }
  return result;
}
function applyVoiceParsedToInputs(parsed){
  const plan=todayPlanFiltered();
  if(!plan||!plan.exs||!plan.exs.length)return false;
  let idx=-1;
  if(parsed.exercise){
    idx=plan.exs.findIndex(ex=>{const e=exById(ex.eid);return(e?e.name:ex.eid)===parsed.exercise});
  }
  if(idx<0){
    const dayIso=activeTrainIso();
    for(let i=0;i<plan.exs.length;i++){
      const e=exById(plan.exs[i].eid),nm=e?e.name:plan.exs[i].eid;
      if(!S.logs.some(l=>l.date===dayIso&&l.exercise===nm)){idx=i;break}
    }
  }
  if(idx<0)idx=0;
  const repsEl=document.getElementById("tq-r"+idx);
  const weightEl=document.getElementById("tq-w"+idx);
  if(parsed.reps&&repsEl)repsEl.value=parsed.reps;
  if(parsed.weight&&weightEl)weightEl.value=parsed.weight;
  if(parsed.rpe){
    const rpeEl=document.getElementById("tq-rpe"+idx);
    if(rpeEl)rpeEl.value=parsed.rpe;
  }
  const exCard=document.getElementById("exc-"+idx);
  if(exCard)exCard.scrollIntoView({behavior:"smooth",block:"center"});
  const exBody=document.getElementById("exb-"+idx);
  if(exBody&&exBody.style.display==="none"){
    const toggle=exCard?.querySelector(".ex-toggle");
    if(toggle)toggle.click();
  }
  return true;
}
function startVoiceLog(){
  if(!speechRecognitionAvailable()){toast("Voice recognition not available in this browser.");return}
  if(_voiceListening){stopVoiceLog();return}
  const SpeechRec=window.SpeechRecognition||window.webkitSpeechRecognition;
  _voiceRecognition=new SpeechRec();
  _voiceRecognition.continuous=false;
  _voiceRecognition.interimResults=true;
  _voiceRecognition.lang="en-US";
  _voiceRecognition.maxAlternatives=1;
  _voiceListening=true;
  const micBtn=document.getElementById("fabVoiceLog");
  if(micBtn)micBtn.classList.add("listening");
  const preview=document.getElementById("voice-preview");
  if(preview){preview.textContent="Listening…";preview.hidden=false}
  triggerHaptic("light");
  _voiceRecognition.onresult=(ev)=>{
    let transcript="";
    for(let i=ev.resultIndex;i<ev.results.length;i++){transcript+=ev.results[i][0].transcript}
    if(preview)preview.textContent=transcript||"Listening…";
    if(ev.results[ev.results.length-1].isFinal){
      const parsed=parseVoiceLogCommand(transcript);
      const parts=[];
      if(parsed.exercise)parts.push(parsed.exercise);
      if(parsed.weight)parts.push(parsed.weight+(useMetric()?"kg":"lb"));
      if(parsed.reps)parts.push(parsed.reps+" reps");
      if(parsed.rpe)parts.push("RPE "+parsed.rpe);
      if(parts.length){
        applyVoiceParsedToInputs(parsed);
        toast("🎤 "+parts.join(" · "));
      }else{
        toast("Couldn't parse — try: \"225 pounds for 8 reps RPE 8\"");
      }
      stopVoiceLog();
    }
  };
  _voiceRecognition.onerror=(ev)=>{
    if(ev.error==="no-speech")toast("No speech detected — try again.");
    else if(ev.error!=="aborted")toast("Voice error: "+ev.error);
    stopVoiceLog();
  };
  _voiceRecognition.onend=()=>stopVoiceLog();
  _voiceRecognition.start();
}
function stopVoiceLog(){
  _voiceListening=false;
  if(_voiceRecognition){try{_voiceRecognition.abort()}catch{}_voiceRecognition=null}
  const micBtn=document.getElementById("fabVoiceLog");
  if(micBtn)micBtn.classList.remove("listening");
  const preview=document.getElementById("voice-preview");
  if(preview)preview.hidden=true;
}
const LB_PER_KG=2.2046226218;
function useMetric(){return(S.profile.prefs||{}).units==="metric"}
function massUnitLabel(){return useMetric()?"kg":"lb"}
function loadStepDelta(){return useMetric()?2.5:5}
/** Display number for weight/load inputs (canonical storage: lb). */
function loadInputDisplayFromLb(lb){
  const n=Number(lb);
  if(!isFinite(n)||n<=0)return n<=0?0:"";
  if(!useMetric())return Math.round(n*10)/10;
  return Math.round((n/LB_PER_KG)*10)/10;
}
/** Convert user load input to stored pounds. */
function loadInputToLb(val){
  const n=Number(val);
  if(!isFinite(n)||n<0)return 0;
  if(!useMetric())return n;
  return n*LB_PER_KG;
}
/** Body weight / 1RM fields: stored lb, inputs follow units preference. */
function massFieldToLb(val){
  const n=Number(val);
  if(!isFinite(n)||n<0)return 0;
  if(!useMetric())return n;
  return n*LB_PER_KG;
}
function massLbToField(lb){
  const n=Number(lb)||0;
  if(!useMetric())return n;
  return Math.round((n/LB_PER_KG)*10)/10;
}
/** Format a stored lb value for read-only text (logs, summaries). */
function formatLoadLbText(lb){
  const n=Number(lb);
  if(!isFinite(n)||n<=0)return String(lb);
  if(!useMetric())return`${Math.round(n*10)/10} lb`;
  return`${Math.round((n/LB_PER_KG)*10)/10} kg`;
}
function updateGlobalFabVisibility(){
  // Overhaul phase 7: the floating quick-log (+) and voice (mic) FABs are
  // retired — logging lives inside the session player. Keep them hidden.
  const fab=document.getElementById("fabQuickLog");
  const mic=document.getElementById("fabVoiceLog");
  if(fab){fab.hidden=true;fab.setAttribute("aria-hidden","true")}
  if(mic){mic.hidden=true;mic.setAttribute("aria-hidden","true")}
}
function bindGlobalFab(){
  const fab=document.getElementById("fabQuickLog");if(!fab||fab.dataset.bound==="1")return;
  fab.dataset.bound="1";
  fab.onclick=()=>{
    triggerHaptic("light");
    const hr=new Date().getHours();
    const hasSessionToday=S.logs&&S.logs.some(l=>l.date===iso());
    if(hr<11&&!hasSessionToday){
      tab=TAB_PROGRESS;location.hash=TAB_PROGRESS;sessionStorage.setItem("hw-scroll","#dash-extra-health");render();
    }else if(hasSessionToday){
      tab=TAB_PROGRESS;location.hash=TAB_PROGRESS;sessionStorage.setItem("hw-scroll","#dash-extra-health");render();
    }else{
      tab=TAB_PROGRESS;location.hash=TAB_PROGRESS;sessionStorage.setItem("hw-scroll","#dash-extra-act");render();
    }
  };
  const mic=document.getElementById("fabVoiceLog");
  if(mic&&mic.dataset.bound!=="1"){mic.dataset.bound="1";mic.onclick=()=>startVoiceLog()}
}
function bindAppSwipeNav(){
  const app=document.getElementById("app");if(!app||app.dataset.swipeBound==="1")return;
  app.dataset.swipeBound="1";
  const TABS=[TAB_TRAIN,TAB_PLAN,TAB_PROGRESS,TAB_YOU];
  let sx=null,sy=null;
  const blockSel="input,select,textarea,canvas,.table-wrap,.focus-session-viewport,.ex-log-grid,.quick-log-row,[data-no-swipe]";
  // Don't capture a tab-swipe that begins inside something the user is scrolling
  // horizontally (wide tables, carousels) or interacting with.
  const inHScroll=(node)=>{let el=node;for(let i=0;i<6&&el&&el!==app;i++){if(el.scrollWidth-el.clientWidth>4){const ov=getComputedStyle(el).overflowX;if(ov==="auto"||ov==="scroll")return true;}el=el.parentElement;}return false;};
  app.addEventListener("touchstart",e=>{
    if((S.profile.prefs||{}).tabSwipe===false){sx=null;return;}
    const t=e.touches&&e.touches[0];if(!t)return;
    if(e.target.closest&&e.target.closest(blockSel))return;
    if(inHScroll(e.target))return;
    sx=t.clientX;sy=t.clientY;
  },{passive:true});
  app.addEventListener("touchend",e=>{
    if(sx===null)return;
    const t=e.changedTouches&&e.changedTouches[0];if(!t){sx=null;return}
    const dx=t.clientX-sx,dy=t.clientY-sy;
    sx=null;sy=null;
    if(Math.abs(dx)<60||Math.abs(dy)>Math.abs(dx)*0.6)return;
    const ci=TABS.indexOf(tab);if(ci<0)return;
    if(dx<0&&ci<TABS.length-1){triggerHaptic("tick");location.hash=TABS[ci+1]}
    else if(dx>0&&ci>0){triggerHaptic("tick");location.hash=TABS[ci-1]}
  },{passive:true});
}
function enhanceNumericInputs(scope){(scope||document).querySelectorAll('input[type="number"]').forEach(el=>{el.setAttribute("inputmode","decimal");if(!el.getAttribute("step"))el.setAttribute("step","any")})}
function fmtPace(secPerMile){return mmss(secPerMile)+"/mi"}
function est5k(r4){return r4>0?r4*Math.pow(5000/(4*1609.34),1.06):0}
function applyAppearanceMeta(m){
  m=m||document.getElementById("meta-theme");
  if(!m)return;
  const light=(S.profile.prefs||{}).appearance==="light";
  m.setAttribute("content",light?"#e8eaef":"#000000");
}
const ACCENT_THEMES=["ember","ocean","forest","violet"];
/** Accent is a pure color preference — never derived from who the user is.
    Pre-overhaul profiles map once to the palette closest to what they saw. */
function accentPref(){
  const prefs=S.profile.prefs||{};
  if(ACCENT_THEMES.includes(prefs.accentTheme))return prefs.accentTheme;
  if(S.profile.onboarded)return S.profile.sex==="female"?"violet":"forest";
  return "ember";
}
function applyVisualTheme(forceNeutral=false){
  const b=document.body;
  if(!b)return;
  b.classList.remove("theme-neutral","theme-feminine","theme-masculine","women-vivid","appearance-light","theme-oled","blackout","theme-ember","theme-ocean","theme-forest","theme-violet");
  b.classList.add("theme-"+((forceNeutral||!S.profile.onboarded)?"ember":accentPref()));
  if(!forceNeutral&&S.profile.onboarded&&(S.profile.prefs||{}).appearance==="light")b.classList.add("appearance-light");
  if(!forceNeutral&&S.profile.onboarded&&(S.profile.prefs||{}).oledMode)b.classList.add("theme-oled");
  // Blackout Pro: true-black performance look in dark mode (light mode opts out).
  if(!b.classList.contains("appearance-light"))b.classList.add("blackout");
  applyAppearanceMeta();
}
/** Coached = plain language, lighter layouts. Pro = full data density.
    User-switchable in Settings; replaces the retired womenSimpleUi fork
    (profiles that had the old simple layout stay in coached mode). */
function uiModePref(){
  const prefs=S.profile.prefs||{};
  if(prefs.uiMode==="coached"||prefs.uiMode==="pro")return prefs.uiMode;
  return(S.profile.sex==="female"&&prefs.womenSimpleUi!==false)?"coached":"pro";
}
function coachedModeOn(){return uiModePref()==="coached"}
function useWomenSoftUi(){return coachedModeOn()}
function planCompactOn(){
  return useWomenSoftUi()?sessionStorage.getItem("hw-plan-compact")!=="0":sessionStorage.getItem("hw-plan-compact")==="1";
}
function phaseName(w){try{return goalPhaseLabel(currentPlanGoal(),w);}catch(e){return w<=4?"Hypertrophy":w<=8?"Strength":w<=12?"Peak":"Test";}}
function phaseClass(w){return w<=4?"phase-hyp":w<=8?"phase-str":w<=12?"phase-peak":"phase-test"}
function phaseColor(w){return w<=4?"var(--ice)":w<=8?"var(--gold)":w<=12?"var(--fire)":"var(--mint)"}
function phaseAbbrev(w){return w<=4?"Hyp":w<=8?"Str":w<=12?"Peak":"Test"}
/** Reorder prescribed exercises for a calendar day (Plan + Train) from saved drag order. */
function applyExerciseOrderForDate(dateIso,exs){
  if(!dateIso||!exs||!exs.length)return exs||[];
  const ord=(S.exerciseOrderByDate&&S.exerciseOrderByDate[dateIso])||null;
  if(!ord||!ord.length)return exs;
  const pos=new Map();
  ord.forEach((eid,i)=>{if(eid&&!pos.has(eid))pos.set(eid,i)});
  const copy=exs.slice();
  copy.sort((a,b)=>{
    const pa=pos.has(a.eid)?pos.get(a.eid):999;
    const pb=pos.has(b.eid)?pos.get(b.eid):999;
    if(pa!==pb)return pa-pb;
    return exs.indexOf(a)-exs.indexOf(b);
  });
  return copy;
}
/** Prescribed load for Plan / log tables — avoids "BW BW" when unit is BW. */
function formatPrescribedLoad(ex){
  if(!ex)return"BW";
  const u=String(ex.unit||"").trim();
  const t=ex.target;
  const uLow=u.toLowerCase();
  if(uLow==="bw"||t==="BW"||t===""||t==null||(typeof t==="string"&&String(t).toLowerCase()==="bw"))return"BW";
  if(typeof t==="number"&&isFinite(t)&&t>0){
    if(useMetric()&&(!u||uLow==="lb"||uLow==="lbs"))return`${Math.round((t/LB_PER_KG)*10)/10} kg`;
    return u?`${t} ${u}`:`${t} lb`;
  }
  // No numeric load: keep the descriptor the planner chose ("band", "BW/band")
  // instead of flattening every unloaded move to a bare "BW".
  if(u&&!/^(lb|lbs|kg|kgs)$/i.test(u))return u;
  return"BW";
}
/* The planner overloads `ex.unit` with three different jobs:
     load unit   — "lb", "lb/hand", "band", "BW", "BW/band", "lb/band"
     rep unit    — "sec", "sec/side", "min"  (then `reps` is a DURATION and
                   `target` is still a load in lb)
     run pace    — "9:07/mi", "sec (7:47/mi)" (then `target` is sec/mi)
   Rendering all three as a load is why a 45-second plank read "3×45 @ BW",
   a weighted carry read "3×35 @ 12 sec/side", and a 30-minute fartlek read
   "1×30 @ 547 9:07/mi". Split the roles apart before formatting. */
const _DUR_UNIT_SUFFIX={"sec":"s","secs":"s","second":"s","seconds":"s","sec/side":"s/side","secs/side":"s/side","min":" min","mins":" min","minute":" min","minutes":" min"};
function unitRole(u){
  const s=String(u||"").trim().toLowerCase();
  if(!s)return"load";
  if(s.includes("/mi"))return"pace";
  if(_DUR_UNIT_SUFFIX[s])return"duration";
  return"load";
}
/** What `ex.reps` actually counts, for labelling the player's stepper. */
function repUnitOf(ex){
  if(unitRole(ex&&ex.unit)!=="duration")return"reps";
  const u=String(ex.unit).trim().toLowerCase();
  if(u.includes("side"))return"sec/side";
  return u.startsWith("min")?"min":"sec";
}
/** Pull a bare pace out of a unit string ("sec (7:47/mi)" → "7:47/mi"). */
function paceFromUnit(u){
  const m=String(u||"").match(/(\d+:\d{2}\s*\/\s*mi)/);
  return m?m[1].replace(/\s+/g,""):String(u||"").trim();
}
function formatPrescribedRx(ex){
  if(!ex)return"";
  const sets=Math.max(1,Number(ex.sets)||1);
  const reps=Number(ex.reps)||0;
  const role=unitRole(ex.unit);
  let rx;
  if(role==="pace"){
    const pace=paceFromUnit(ex.unit);
    // Continuous run: reps are minutes. Intervals: sets × each rep's duration.
    rx=isRunTempoStyle(ex)?`${reps} min @ ${pace}`
      :`${sets}×${Number(ex.target)>0?mmss(Number(ex.target)):"rep"} @ ${pace}`;
  }else if(role==="duration"){
    const suffix=_DUR_UNIT_SUFFIX[String(ex.unit).trim().toLowerCase()]||"s";
    const load=Number(ex.target)>0?` @ ${formatLoadLbText(Number(ex.target))}`:"";
    rx=(sets>1?`${sets}×${reps}${suffix}`:`${reps}${suffix}`)+load;
  }else{
    rx=`${sets}×${reps} @ ${formatPrescribedLoad(ex)}`;
  }
  if(ex.tempo)rx+=` <span class="rx-tag rx-tag-tempo">${ex.tempo}</span>`;
  if(ex.setType)rx+=` <span class="rx-tag rx-tag-type">${ex.setType}</span>`;
  if(ex.isWarmup)rx=`<span class="rx-tag rx-tag-warmup">Warm-up</span> `+rx;
  return rx;
}
function estimateDayMinutes(plan){
  const n=(plan&&plan.exs)?plan.exs.length:0;
  if(n<=0)return 0;
  const cap=Number(S.schedule.sessionMin)||45;
  return Math.min(95,Math.max(20,Math.round(Math.min(cap,20+n*8))));
}
function planFocusHeadline(focusStr){
  const s=String(focusStr||"Session").split("·")[0].trim();
  return s.length>56?s.slice(0,53)+"…":s;
}
function escPlanChip(s){return String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;")}
// Build the scoring context from the onboarding profile/goals/schedule.
function planCtx(){
  const fa=S.goals.focusAreas||[];
  const pr=S.profile.prefs||{};
  const det=goalFromFocus(fa,pr.primaryGoal);
  const SCULPT_AREAS=["Hourglass Shape","Glute Shelf","Posture & Back Tone","Pilates Plus Tone"];
  return {
    goal:det.goal,
    sex:S.profile.sex,
    trainingDays:S.schedule.days||[1,2,3,4,5],
    sessionMin:S.schedule.sessionMin||45,
    experienceMonths:Number(pr.experienceMonths)||0,
    sculptGoals:fa.some(a=>SCULPT_AREAS.includes(a))?true:(fa.length?false:undefined)
  };
}
// Top-N recommended plans with one-line rationale (for onboarding choice UI).
function recommendedPlans(n){
  const ctx=planCtx();
  return rankPlans(PLANS,ctx).slice(0,n||3).map(r=>({id:r.plan.id,plan:r.plan,why:r.why,score:r.score}));
}
// The active plan's goal (drives goal-aware periodization).
function currentPlanGoal(){
  const plan=PLANS[S.planId!=null?S.planId:0];
  return (plan&&plan.goal)||"hybrid";
}
// Rolling working 1RM: blend frozen profile max with recent logged best so the
// program gets smarter the more you log (clamped against single-session flukes).
function wmax1RM(type){
  try{
    const map={bench:["bench1RM","bench"],squat:["squat1RM","squat"],dead:["dead1RM","deadlift"]};
    const cfg=map[type];if(!cfg)return Number(S.profile[type+"1RM"])||0;
    const e=exById(cfg[1]);
    const rb=recentBestE1RM(S.logs||[],e?e.name:cfg[1]);
    return workingMax(Number(S.profile[cfg[0]])||0,rb);
  }catch(err){return Number(S.profile[(type==="dead"?"dead":type)+"1RM"])||0;}
}
// The user's equipment as understood by the substitution engine: prefer the
// detailed inventory, fall back to the legacy gym/home string.
let _dayEquipOverride=null; // transient per-day equipment (set while generating a rescheduled day)
function userEquip(){if(_dayEquipOverride)return _dayEquipOverride;const pr=S.profile.prefs||{};return (Array.isArray(pr.equipmentInv)&&pr.equipmentInv.length)?pr.equipmentInv:(pr.equipment||"gym");}
// If a main barbell lift in today's session has stalled across recent logged
// sessions, return a gentle deload suggestion (else "").
function detectMainLiftPlateau(exs){
  try{
    for(const ex of (exs||[])){
      const t=inferType((exById(ex.eid)||{}).name||ex.eid);
      if(t!=="bench"&&t!=="squat"&&t!=="dead")continue;
      const e=exById(ex.eid);if(!e)continue;
      const res=detectPlateau(e1rmSeries(S.logs||[],e.name));
      if(res.plateaued)return `${e.name} has stalled ~${res.sessions} sessions — consider a lighter "deload" week or swapping the variation.`;
    }
  }catch(err){}
  return "";
}
// Swap one prescribed exercise for an equipment-appropriate alternative,
// scaling the load sensibly so a barbell target isn't applied to a DB move.
function subExForEquip(ex){
  try{
    const equip=userEquip();
    const need=exerciseNeeds(ex.eid);
    const set=equipSetOf(equip);
    if(need==="bodyweight"||set.has(need))return ex;
    const newEid=substituteEid(ex.eid,equip);
    if(newEid===ex.eid)return ex;
    const ne=exById(newEid),name=ne?ne.name:newEid;
    if(exerciseNeeds(newEid)==="bodyweight"){
      const keepUnit=(newEid==="plank"||newEid==="face_pull");
      return {...ex,eid:newEid,target:keepUnit?ex.target:0,unit:keepUnit?ex.unit:"BW",reason:`No ${need} — swapped to ${name}`};
    }
    const uni=["bss","lunge","suitcase"].includes(newEid);
    const scale={incline_db:0.4,rdl:0.45,hip_thrust:0.5,bss:0.2,suitcase:0.2,cross_press:0.12,champagne:0.1}[newEid]||0.4;
    return {...ex,eid:newEid,target:r5((Number(ex.target)||0)*scale),unit:uni?"lb/hand":"lb",reason:`No ${need} — swapped to ${name}`};
  }catch(err){return ex;}
}
// Replace any hard-coded numeric warmup ramp with one scaled to the day's main
// lift. Only touches days that actually have a weighted lift, so running/
// bodyweight warmups (which may legitimately contain digits) are left intact.
function injectComputedWarmup(out){
  try{
    const weighted=(out.exs||[]).filter(e=>/lb/.test(e.unit||"")&&Number(e.target)>0);
    if(!weighted.length)return; // run/bodyweight day — leave warmup untouched
    const intro=String(out.warmup||"").split(/→\s*(?:bar|\d)/)[0].replace(/→\s*$/,"").trim();
    const ramp=warmupText(Number(weighted[0].target)||0,{unit:"lb"});
    out.warmup=ramp?(intro?intro+" → ":"")+ramp:(intro||out.warmup);
  }catch(err){}
}
// After equipment swaps, two slots can collapse to the same movement. Vary any
// repeat onto a distinct bodyweight fallback so a session never lists a dup.
function dedupeExs(exs){
  try{
    const seen=new Set();const pushPool=["dip","pushup","pike_pushup","decline_pushup","diamond_pushup"],legPool=["air_squat","glute_bridge","lunge","bss","step_up"];
    return (exs||[]).map(ex=>{
      if(!seen.has(ex.eid)){seen.add(ex.eid);return ex;}
      const e=exById(ex.eid),tags=(e&&e.tags)||[];
      const pool=(tags.includes("legs")||tags.includes("lower"))?legPool:pushPool;
      const alt=pool.find(a=>!seen.has(a)&&exerciseNeeds(a)==="bodyweight");
      if(!alt){seen.add(ex.eid);return ex;}
      seen.add(alt);const ae=exById(alt);
      return {...ex,eid:alt,target:0,unit:"BW",reason:`Varied to ${ae?ae.name:alt} (avoids repeat)`};
    });
  }catch(err){return exs;}
}
// Keep an explicit choice; otherwise score the whole catalog instead of always
// returning plan 0. THIS is what makes onboarding personalized.
function selectPlan(){
  if(S.planId!=null)return S.planId;
  try{return bestPlanId(PLANS,planCtx());}catch(e){return 0;}
}
function wkFactor(w){try{return wkFactorFor(currentPlanGoal(),w);}catch(e){return[.62,.65,.68,.60,.72,.76,.79,.65,.80,.84,.88,.92,.85][clamp(w,1,13)-1];}}
function phaseReps(w){try{return phaseRepsFor(currentPlanGoal(),w);}catch(e){return w<=4?[10,8,8,6]:w<=8?[6,5,4,3]:w<=12?[4,3,2,2]:[3,2,1,1];}}
function phaseSets(w){try{return phaseSetsFor(currentPlanGoal(),w);}catch(e){return w<=4?4:w<=8?5:w<=12?5:3;}}
function parseIsoNoon(isoStr){const p=(isoStr||"").split("-").map(Number);return new Date(p[0],(p[1]||1)-1,p[2]||1,12,0,0,0)}
function addCalendarDaysIso(isoStr,delta){const d=parseIsoNoon(isoStr);d.setDate(d.getDate()+delta);return isoFromDate(d)}
function sortedScheduleDays(){const raw=S.schedule.days||[1,2,3,4,5];return[...new Set(raw)].sort((a,b)=>a-b)}
function planSlotsN(){const plan=PLANS[S.planId!=null?S.planId:0];return Math.max(1,plan&&plan.slots?plan.slots.length:1)}
function firstTrainingIsoOnOrAfter(startIso){
  const sorted=sortedScheduleDays();if(!sorted.length)return null;
  let t=parseIsoNoon(startIso);
  for(let i=0;i<400;i++){
    if(sorted.includes(t.getDay()))return isoFromDate(t);
    t.setDate(t.getDate()+1);
  }
  return null;
}
function nextTrainingIso(isoStr){
  const sorted=sortedScheduleDays();if(!sorted.length)return null;
  let t=parseIsoNoon(isoStr);t.setDate(t.getDate()+1);
  for(let i=0;i<400;i++){
    if(sorted.includes(t.getDay()))return isoFromDate(t);
    t.setDate(t.getDate()+1);
  }
  return null;
}
function globalSessionIndexForDate(dateIso){
  const anchor=firstTrainingIsoOnOrAfter(S.program.start);
  if(!anchor||!dateIso||dateIso<anchor)return null;
  const sorted=sortedScheduleDays();
  if(!sorted.includes(parseIsoNoon(dateIso).getDay()))return null;
  let idx=0,cur=anchor;
  while(cur<dateIso){
    cur=nextTrainingIso(cur);
    if(!cur)return null;
    idx++;
  }
  return cur===dateIso?idx:null;
}
function blockWeekFromGlobalIdx(g){const N=planSlotsN();return clamp(Math.floor(g/N)+1,1,13)}
function referenceIsoForProgramWeek(){
  const today=iso(),sorted=sortedScheduleDays(),dow=new Date().getDay();
  if(sorted.includes(dow))return today;
  const n=nextTrainingIso(today);
  return n||today;
}
// Program week is anchored to a fixed point (pinned to the current session-based
// week the first time we see a user) and then advances by CALENDAR weeks. This
// makes the week stable: rescheduling which days you train never changes it.
function ensureWeekAnchor(){
  if(!S.program.weekAnchor||!S.program.weekAnchor.iso){
    let w=S.program.week||1;
    try{const g=globalSessionIndexForDate(referenceIsoForProgramWeek());if(g!==null)w=blockWeekFromGlobalIdx(g);}catch(e){}
    S.program.weekAnchor={iso:iso(),week:clamp(w,1,13)};
  }
  return S.program.weekAnchor;
}
function programWeekForDate(dateIso){
  const wa=ensureWeekAnchor();
  return weekFromAnchor(wa.iso,wa.week,dateIso,13);
}
// Ground-truth current week from the START DATE (never the anchor) — calendar
// weeks since the first training day, which is robust to how many days/week you
// train and correctly reflects a pause (pause shifts start forward). Used to
// detect and repair a corrupted anchor. Returns null if uncomputable.
function scheduleDerivedWeek(){
  try{
    const first=firstTrainingIsoOnOrAfter(S.program.start);
    if(!first)return null;
    const d=daysBetweenIso(first,iso());
    if(d<0)return 1;
    return Math.max(1,Math.min(13,Math.floor(d/7)+1));
  }catch(e){return null;}
}
function autoWeek(){
  // Pure: never persist or mutate program timing from inside render (that path
  // caused a feedback loop that walked the week anchor into the future).
  // Clear a pause whose window has elapsed (in-memory; saved on next real save).
  const p=S.program&&S.program.pause;
  if(p&&p.until&&iso()>=p.until)delete S.program.pause;
  // Self-correct a corrupted week anchor: if it has drifted far from the
  // schedule-derived truth (and no pause is legitimately holding the program),
  // re-pin it so a bad anchor can never strand you on the wrong / a repeating
  // training week.
  try{
    if(!isProgramPaused()&&S.program&&S.program.weekAnchor){
      const schedW=scheduleDerivedWeek();
      if(schedW!=null){
        const anchorW=programWeekForDate(iso());
        const anchorFuture=parseIsoNoon(S.program.weekAnchor.iso).getTime()>parseIsoNoon(iso()).getTime();
        if(anchorFuture||Math.abs(anchorW-schedW)>=3){
          S.program.weekAnchor={iso:iso(),week:schedW};
        }
      }
    }
  }catch(e){}
  S.program.week=programWeekForDate(iso());
}
function trainingDatesForIndexRange(startG,endG){
  const anchor=firstTrainingIsoOnOrAfter(S.program.start);
  if(!anchor||startG>endG)return[];
  const out=[];
  let g=0,cur=anchor;
  while(cur&&g<startG){cur=nextTrainingIso(cur);g++}
  while(cur&&g<=endG){out.push(cur);cur=nextTrainingIso(cur);g++}
  return out;
}
function trainingDatesInBlockWeek(blockWeek){
  const N=planSlotsN();
  autoWeek();
  if(blockWeek===S.program.week){
    const ref=referenceIsoForProgramWeek();
    const g=globalSessionIndexForDate(ref);
    if(g!==null){
      const startG=Math.floor(g/N)*N;
      return trainingDatesForIndexRange(startG,startG+N-1);
    }
  }
  const startG=(blockWeek-1)*N;
  const endG=blockWeek*N-1;
  return trainingDatesForIndexRange(startG,endG);
}
/** Calendar days from first to last session in this training week — marks train vs rest by schedule. */
function calendarSpanRhythmDays(blockWeek){
  const tDates=trainingDatesInBlockWeek(blockWeek);
  if(!tDates.length)return[];
  const sortedSch=sortedScheduleDays();
  const min=tDates[0],max=tDates[tDates.length-1];
  const out=[];
  let cur=min;
  while(cur&&cur<=max){
    const dow=parseIsoNoon(cur).getDay();
    out.push({iso:cur,dow,train:sortedSch.includes(dow)});
    cur=addCalendarDaysIso(cur,1);
  }
  return out;
}
function rhythmStripHtmlForWeek(blockWeek){
  const days=calendarSpanRhythmDays(blockWeek);
  if(!days.length)return"";
  const cells=days.map(d=>{
    const short=shortDowLetter(d.dow);
    const cls=d.train?"plan-rhythm-train":"plan-rhythm-rest";
    const title=`${d.iso} · ${DAYS[d.dow]} · ${d.train?"Scheduled train day":"Rest / off template"}`;
    return`<span class="plan-rhythm-cell ${cls}" title="${title.replace(/"/g,"&quot;")}" aria-label="${title.replace(/"/g,"&quot;")}">${short}</span>`;
  }).join("");
  return`<div class="plan-week-rhythm" role="group" aria-label="Train and rest days spanning this training week"><span class="plan-rhythm-label">Week rhythm</span><div class="plan-rhythm-cells">${cells}</div><span class="plan-rhythm-legend" aria-hidden="true"><span class="plan-rhythm-train">●</span> train <span class="plan-rhythm-rest">●</span> rest</span></div>`;
}
function rollingPlanForDate(dateIso){
  // Flexible-planner override: this date was hand-placed (slot moved, day toggled
  // off, or equipment changed) for one week. Honored before the default rolling map.
  const ov=(S.scheduleOverrides||{})[dateIso];
  if(ov){
    try{
      if(ov.slot===null||ov.slot==="rest")return{focus:"Rest day · you moved this",exs:[],finisher:"Light walk or mobility — optional.",slot:null,blockWeek:null,globalIdx:null,sessionInWeek:null,sessionsPerWeek:planSlotsN(),_rescheduled:true};
      const bw=programWeekForDate(dateIso);
      const prevEq=_dayEquipOverride;if(ov.equip)_dayEquipOverride=ov.equip;
      let p;try{p=mkDay(ov.slot,bw);}finally{_dayEquipOverride=prevEq;}
      p.slot=ov.slot;p.blockWeek=bw;p.globalIdx=null;p.sessionInWeek=null;p.sessionsPerWeek=planSlotsN();p._rescheduled=true;if(ov.equip)p._equipOverride=ov.equip;
      p.exs=applyExerciseOrderForDate(dateIso,p.exs||[]);
      return p;
    }catch(err){
      // A malformed override must never blank the screen — fall through to the
      // default rolling placement for this date instead of throwing.
      console.warn("rollingPlanForDate override failed for",dateIso,err&&err.message);
    }
  }
  const dow=parseIsoNoon(dateIso).getDay();
  // Standing weekly template (opt-in): if the user saved a custom weekly pattern,
  // the default arrangement follows it (dow → slot) with calendar-based block week.
  const tpl=S.schedule&&S.schedule.template;
  if(tpl&&Object.keys(tpl).length){
    const tslot=tpl[dow];
    if(tslot===null||tslot===undefined||tslot==="rest")return{focus:"Active Recovery",exs:[],finisher:"Light walk + foam rolling.",slot:null,blockWeek:null,globalIdx:null,sessionInWeek:null,sessionsPerWeek:planSlotsN()};
    const anchor=firstTrainingIsoOnOrAfter(S.program.start)||S.program.start;
    if(dateIso<anchor)return{focus:"Program starts soon",exs:[],finisher:"Check your start date in Settings.",slot:null,blockWeek:1,globalIdx:null,sessionInWeek:null,sessionsPerWeek:planSlotsN()};
    const bw=programWeekForDate(dateIso);
    const tp=mkDay(tslot,bw);tp.slot=tslot;tp.blockWeek=bw;tp.globalIdx=null;tp.sessionInWeek=null;tp.sessionsPerWeek=Object.values(tpl).filter(Boolean).length||planSlotsN();tp._templated=true;
    tp.exs=applyExerciseOrderForDate(dateIso,tp.exs||[]);
    return tp;
  }
  const sorted=sortedScheduleDays();
  if(!sorted.includes(dow))return{focus:"Active Recovery",exs:[],finisher:"Light walk + foam rolling.",slot:null,blockWeek:null,globalIdx:null,sessionInWeek:null,sessionsPerWeek:planSlotsN()};
  const g=globalSessionIndexForDate(dateIso);
  if(g===null)return{focus:"Program starts soon",exs:[],finisher:"Check your start date in Settings.",slot:null,blockWeek:1,globalIdx:null,sessionInWeek:null,sessionsPerWeek:planSlotsN()};
  const plan=PLANS[S.planId!=null?S.planId:0];
  const N=planSlotsN();
  const blockWeek=blockWeekFromGlobalIdx(g);
  const slotIdx=g%N;
  const slot=(plan.slots&&plan.slots[slotIdx])||"FB";
  const p=mkDay(slot,blockWeek);
  p.slot=slot;
  p.blockWeek=blockWeek;
  p.globalIdx=g;
  p.sessionInWeek=slotIdx+1;
  p.sessionsPerWeek=N;
  p.exs=applyExerciseOrderForDate(dateIso,p.exs||[]);
  return p;
}
function getWkForDate(d){
  const N=planSlotsN();
  for(let i=0;i<21;i++){
    const isoStr=addCalendarDaysIso(d,-i);
    const g=globalSessionIndexForDate(isoStr);
    if(g!==null)return blockWeekFromGlobalIdx(g);
  }
  return 1;
}
function logsOnScheduleDaysThisWeek(){
  const wk=S.program.week;
  const dates=trainingDatesInBlockWeek(wk);
  let logged=0;
  for(const ds of dates)if(S.logs.some(l=>l.date===ds))logged++;
  return{logged,target:dates.length};
}
function ensureScheduleAdjust(){
  if(!S.scheduleAdjust)S.scheduleAdjust={catchUpQueue:[],missChoices:{},missSnoozed:{},extraTrainingIso:null,catchUpClearedDate:null};
  if(!Array.isArray(S.scheduleAdjust.catchUpQueue))S.scheduleAdjust.catchUpQueue=[];
  if(!S.scheduleAdjust.missChoices||typeof S.scheduleAdjust.missChoices!=="object")S.scheduleAdjust.missChoices={};
  if(!S.scheduleAdjust.missSnoozed||typeof S.scheduleAdjust.missSnoozed!=="object")S.scheduleAdjust.missSnoozed={};
  return S.scheduleAdjust;
}
function resolveCatchUpQueueAfterLog(logDate){
  const adj=ensureScheduleAdjust();
  const q=adj.catchUpQueue[0];
  if(!q)return;
  if(q.missedIso===logDate){
    adj.catchUpQueue=adj.catchUpQueue.filter(x=>x.missedIso!==logDate);
    delete adj.missChoices[q.missedIso];
    if(!adj.catchUpQueue.length){adj.extraTrainingIso=null;adj.catchUpClearedDate=null}
    return;
  }
  if(q.dueIso===logDate||adj.extraTrainingIso===logDate){
    if(adj.catchUpClearedDate===logDate)return;
    adj.catchUpClearedDate=logDate;
    adj.catchUpQueue.shift();
    if(adj.extraTrainingIso===logDate)adj.extraTrainingIso=null;
    if(!adj.catchUpQueue.length){adj.extraTrainingIso=null;adj.catchUpClearedDate=null}
  }
}
// ── Program pause (vacation): shift the whole schedule forward so nothing is
//    "missed" while you're away; resume early reclaims the unused days. ──
function shiftIso(dateIso,days){const d=parseIsoNoon(dateIso);d.setDate(d.getDate()+days);return isoFromDate(d);}
function daysBetweenIso(aIso,bIso){return Math.round((parseIsoNoon(bIso).getTime()-parseIsoNoon(aIso).getTime())/86400000);}
function isProgramPaused(){const p=S.program&&S.program.pause;return!!(p&&p.until&&iso()<p.until);}
async function pauseProgram(days){
  const n=Math.max(1,Math.min(60,Number(days)||0));if(!n)return;
  // Hold BOTH the session schedule (start) AND the program week (weekAnchor) for
  // the break — the week is anchor-driven (weekFromAnchor), and the workout
  // CONTENT for each date is picked by that week, so both must move together or
  // you resume a week ahead.
  const wa=ensureWeekAnchor();
  const prevStart=(S.program&&S.program.start)||iso();
  const prevAnchorIso=wa.iso;
  S.program.start=shiftIso(prevStart,n);
  wa.iso=shiftIso(prevAnchorIso,n);
  S.program.pause={from:iso(),until:shiftIso(iso(),n),days:n,prevStart,prevAnchorIso};
  await persist();render();
  toast(`Program paused for ${n} day${n!==1?"s":""} — back on ${parseIsoNoon(S.program.pause.until).toLocaleDateString(undefined,{month:"short",day:"numeric"})}. Enjoy the break.`);
}
async function resumeProgramNow(){
  const p=S.program&&S.program.pause;if(!p)return;
  const elapsed=Math.max(0,Math.min(p.days,daysBetweenIso(p.from,iso())));
  const unused=p.days-elapsed;
  if(unused>0){
    // Coming back early — reclaim the unused break days on both the schedule and
    // the week anchor so you don't lose the days you didn't take.
    S.program.start=shiftIso(S.program.start,-unused);
    if(p.prevAnchorIso){const wa=ensureWeekAnchor();wa.iso=shiftIso(wa.iso,-unused);}
  }
  delete S.program.pause;
  await persist();render();
  toast("Welcome back — program resumed.");
}
function programPausedBannerHtml(){
  if(!isProgramPaused())return"";
  const p=S.program.pause;
  const backLabel=parseIsoNoon(p.until).toLocaleDateString(undefined,{weekday:"long",month:"short",day:"numeric"});
  return`<div class="card section pause-banner"><div class="pause-banner-body"><div class="pause-banner-title">🌴 Program paused</div><div class="pause-banner-text">You're on a break until <b style="color:var(--text)">${backLabel}</b>. Nothing counts as missed, and your block picks up right where you left off.</div></div><button type="button" class="btn btn-cta btn-sm" id="program-resume-now">Resume now</button></div>`;
}
function bindProgramPauseControls(){
  const r=document.getElementById("program-resume-now");
  if(r)r.onclick=()=>resumeProgramNow();
}
function oldestUnresolvedMiss(){
  if(isProgramPaused())return null;
  const todayIso=iso();
  const anchor=firstTrainingIsoOnOrAfter(S.program.start);
  if(!anchor||todayIso<=anchor)return null;
  const adj=ensureScheduleAdjust();
  let cur=anchor;
  while(cur&&cur<todayIso){
    if(sortedScheduleDays().includes(parseIsoNoon(cur).getDay())){
      const hasLog=S.logs.some(l=>l.date===cur);
      const ch=adj.missChoices[cur];
      const sn=adj.missSnoozed[cur];
      if(!hasLog&&!ch&&!sn){
        const dow=parseIsoNoon(cur).getDay();
        return{date:cur,dayName:DAYS[dow],dow};
      }
    }
    cur=nextTrainingIso(cur);
  }
  return null;
}
function dateStripHtml(){
  const today=iso();const viewing=trainSessionDate||today;
  const cells=[];
  for(let i=0;i<7;i++){
    const dt=new Date();dt.setDate(dt.getDate()+i);const dIso=isoFromDate(dt);
    const trains=(()=>{try{const p=rollingPlanForDate(dIso);return!!(p&&p.exs&&p.exs.length)}catch(e){return false}})();
    const done=(S.logs||[]).some(l=>l.date===dIso);
    cells.push(`<button type="button" class="dstrip-day${trains?" train":""}${dIso===today?" today":""}${dIso===viewing?" viewing":""}${done?" done":""}" data-d="${dIso}" aria-label="${DAYS[dt.getDay()]} ${dt.getDate()}${trains?" — training day":""}"><span class="dstrip-dow">${DAYS[dt.getDay()].slice(0,3)}</span><span class="dstrip-num">${dt.getDate()}</span><span class="dstrip-dot"></span></button>`);
  }
  return`<div class="dstrip" role="group" aria-label="This week">${cells.join("")}</div>`;
}
function bindDateStrip(){
  document.querySelectorAll(".dstrip-day").forEach(b=>b.onclick=()=>{
    const d=b.dataset.d;
    trainSessionDate=(d===iso())?null:d;
    render();
  });
}
function nextTrainingDotsHtml(maxDots){
  const n=maxDots||6;
  const today=iso();
  let d=sortedScheduleDays().includes(new Date().getDay())?today:(nextTrainingIso(today)||today);
  const parts=[];
  for(let i=0;i<n&&d;i++){
    const isToday=d===today;
    const dow=parseIsoNoon(d).getDay();
    const label=`${d} · ${DAYS[dow]} · ${parseIsoNoon(d).toLocaleDateString(undefined,{month:"short",day:"numeric"})}`;
    const letter=shortDowLetter(dow);
    parts.push(`<span class="train-tl-dot ${isToday?"train-tl-today":""}" title="${label}" aria-label="${label}">${letter}</span>`);
    d=nextTrainingIso(d);
  }
  return parts.length?`<div class="train-tl" role="presentation"><span style="font-size:10px;color:var(--text3);margin-right:8px">Next sessions</span>${parts.join("")}</div>`:"";
}
function trimStaleSkipped(st){
  st=st||S;
  const o=st.skippedEidsByDate||{};
  const cutoff=Date.now()-45*864e5;
  const n={};
  for(const k of Object.keys(o)){if(new Date(k+"T12:00:00").getTime()>=cutoff)n[k]=o[k]}
  st.skippedEidsByDate=n;
  const sf=st.sessionFeelByDate||{};
  const ns={};
  for(const k of Object.keys(sf)){if(new Date(k+"T12:00:00").getTime()>=cutoff)ns[k]=sf[k]}
  st.sessionFeelByDate=ns;
  const sa=st.scheduleAdjust;
  if(sa&&Array.isArray(sa.catchUpQueue)){
    sa.catchUpQueue=sa.catchUpQueue.filter(x=>{const m=x&&x.missedIso;if(!m)return false;return new Date(m+"T12:00:00").getTime()>=cutoff-60*864e5});
  }
  const sw=st.exerciseSwapsByDate||{};
  const nsw={};
  for(const k of Object.keys(sw)){if(new Date(k+"T12:00:00").getTime()>=cutoff)nsw[k]=sw[k]}
  st.exerciseSwapsByDate=nsw;
  const wu=st.warmupDoneByDate||{};
  const nwu={};
  for(const k of Object.keys(wu)){if(new Date(k+"T12:00:00").getTime()>=cutoff)nwu[k]=wu[k]}
  st.warmupDoneByDate=nwu;
  const eo=st.exerciseOrderByDate||{};
  const neo={};
  for(const k of Object.keys(eo)){if(new Date(k+"T12:00:00").getTime()>=cutoff)neo[k]=eo[k]}
  st.exerciseOrderByDate=neo;
  if(Array.isArray(st.extraActivities)){
    const t0=Date.now()-180*864e5;
    st.extraActivities=st.extraActivities.filter(a=>{if(!a||!a.date)return false;const t=new Date(String(a.date)+"T12:00:00").getTime();return!Number.isNaN(t)&&t>=t0});
  }
}
function weekIntentLine(w){
  const phase=phaseName(w).toLowerCase();
  const plan=PLANS[S.planId!=null?S.planId:0];
  const slots=new Set(plan&&plan.slots?plan.slots:[]);
  const lower=slots.has("HL")||slots.has("GL")||slots.has("HYG");
  const upper=slots.has("HP")||slots.has("HPL")||slots.has("HYP")||slots.has("HB");
  const run=slots.has("SR")||slots.has("TR");
  const parts=[];
  if(lower&&upper)parts.push("balanced upper + lower strength");
  else if(lower)parts.push("lower-body & glute bias");
  else if(upper)parts.push("upper-body strength bias");
  if(run)parts.push("one quality run stimulus");
  const fa=(S.goals.focusAreas||[]).filter(Boolean);
  const faBit=fa.length?` · ${fa.slice(0,2).join(" & ")}`:"";
  return`This training week (${phase}): ${parts.join(" + ")||"full-body progress"}${faBit}.`;
}
function weeklyExpectedChanges(){
  const plan=PLANS[S.planId!=null?S.planId:0];
  const slots=Array.isArray(plan&&plan.slots)?plan.slots:[];
  const score={glutes:0,core:0,back:0,posture:0};
  const W={
    glutes:{HL:3,GL:4,HYG:4,HB:2,FBC:1,CT:1,FB:2},
    core:{CT:4,FBC:3,SR:2,TR:2,HB:2,FB:2,GL:2,HYG:2},
    back:{HPL:4,HYL:4,HP:2,FB:2,HB:1,PW:2},
    posture:{HPL:4,HYL:3,GL:2,HP:2,FB:2,TR:1,SR:1}
  };
  for(const sl of slots){
    score.glutes+=W.glutes[sl]||0;
    score.core+=W.core[sl]||0;
    score.back+=W.back[sl]||0;
    score.posture+=W.posture[sl]||0;
  }
  const mx=Math.max(1,...Object.values(score));
  return{
    glutes:Math.round(score.glutes/mx*100),
    core:Math.round(score.core/mx*100),
    back:Math.round(score.back/mx*100),
    posture:Math.round(score.posture/mx*100)
  };
}
function milestoneCheckpointCopy(w){
  if(w===4||w===8)return{title:"Deload checkpoint",body:"Week "+w+" eases volume on purpose so you absorb the last block and come back stronger. This is planned progression — not lost time."};
  if(w===13)return{title:"Test week",body:"Treat heavy work as crisp technique practice. Log honestly; scores inform the next block without judging you."};
  return null;
}
function firstMissedScheduledSession(){return oldestUnresolvedMiss()}
function feelLiftDelta(feel){if(feel==="easy")return .007;if(feel==="hard")return -.011;return 0}
function applyFeelToLogAdapt(log){
  const type=inferType(log.exercise);
  const d=feelLiftDelta(log.liftFeel||"ok");
  if(!d)return;
  if(type==="bench")S.adapt.bench=clamp(S.adapt.bench+d,.85,1.28);
  else if(type==="squat")S.adapt.squat=clamp(S.adapt.squat+d,.85,1.28);
  else if(type==="dead")S.adapt.dead=clamp(S.adapt.dead+d,.85,1.28);
  else if(type==="run")S.adapt.run=clamp(S.adapt.run+d*.85,.82,1.22);
}
function applySessionFeelNudge(feel){
  if(feel==="easy"){S.adapt.bench=clamp(S.adapt.bench+.004,.85,1.28);S.adapt.squat=clamp(S.adapt.squat+.004,.85,1.28);S.adapt.dead=clamp(S.adapt.dead+.004,.85,1.28);S.adapt.run=clamp(S.adapt.run+.003,.82,1.22)}
  else if(feel==="hard"){S.adapt.bench=clamp(S.adapt.bench-.006,.85,1.28);S.adapt.squat=clamp(S.adapt.squat-.006,.85,1.28);S.adapt.dead=clamp(S.adapt.dead-.006,.85,1.28);S.adapt.run=clamp(S.adapt.run-.005,.82,1.22)}
}
function revertSessionFeelNudge(feel){
  if(feel==="easy"){S.adapt.bench=clamp(S.adapt.bench-.004,.85,1.28);S.adapt.squat=clamp(S.adapt.squat-.004,.85,1.28);S.adapt.dead=clamp(S.adapt.dead-.004,.85,1.28);S.adapt.run=clamp(S.adapt.run-.003,.82,1.22)}
  else if(feel==="hard"){S.adapt.bench=clamp(S.adapt.bench+.006,.85,1.28);S.adapt.squat=clamp(S.adapt.squat+.006,.85,1.28);S.adapt.dead=clamp(S.adapt.dead+.006,.85,1.28);S.adapt.run=clamp(S.adapt.run+.005,.82,1.22)}
}
function todayPlanFiltered(){
  autoWeek();
  const todayIso=activeTrainIso();
  const adj=ensureScheduleAdjust();
  const q=adj.catchUpQueue[0];
  let base;
  if(q&&q.dueIso===todayIso){
    base=mkDay(q.slot,q.blockWeek);
    base.slot=q.slot;
    base.blockWeek=q.blockWeek;
    base.globalIdx=q.globalIdx;
    const N=planSlotsN();
    base.sessionInWeek=(q.globalIdx%N)+1;
    base.sessionsPerWeek=N;
    base._catchUpDue=true;
    base.exs=applyExerciseOrderForDate(todayIso,base.exs||[]);
  }else if(adj.extraTrainingIso===todayIso&&q){
    base=mkDay(q.slot,q.blockWeek);
    base.slot=q.slot;
    base.blockWeek=q.blockWeek;
    base.globalIdx=q.globalIdx;
    const N=planSlotsN();
    base.sessionInWeek=(q.globalIdx%N)+1;
    base.sessionsPerWeek=N;
    base._catchUpExtra=true;
    base.exs=applyExerciseOrderForDate(todayIso,base.exs||[]);
  }else{
    base=rollingPlanForDate(todayIso);
  }
  const skip=new Set((S.skippedEidsByDate&&S.skippedEidsByDate[todayIso])||[]);
  const swapMap=(S.exerciseSwapsByDate&&S.exerciseSwapsByDate[todayIso])||{};
  let exs=(base.exs||[]).map(ex=>{
    const originalEid=ex.originalEid||ex.eid;
    const alt=swapMap[originalEid];
    if(!alt||alt===ex.eid)return{...ex,originalEid};
    const ne=exById(alt);
    let target=ex.target;
    if(S.lastLiftByEid&&S.lastLiftByEid[alt]!=null)target=S.lastLiftByEid[alt];
    const tag=ne?`Similar: ${ne.name}`:"Swapped";
    return{...ex,eid:alt,originalEid,target,reason:ex.reason?`${ex.reason} · ${tag}`:tag};
  });
  exs=exs.filter(ex=>!skip.has(ex.eid));
  const readiness=(S.sessionReadinessByDate||{})[todayIso]||"normal";
  const readinessMul=readiness==="fatigued"?0.95:readiness==="strong"?1.03:1;
  if(readinessMul!==1){
    exs=exs.map(ex=>{
      if(!ex.target||ex.target<=0)return ex;
      return{...ex,target:r5(ex.target*readinessMul),reason:(ex.reason||"")+(readiness==="fatigued"?" · eased (fatigue)":readiness==="strong"?" · boosted":"")};
    });
  }
  const bw=base.blockWeek!=null?base.blockWeek:S.program.week;
  const taperMul=taperSetMultiplier(bw);
  if(taperMul<1){
    exs=exs.map(ex=>{
      const newSets=Math.max(1,Math.round((Number(ex.sets)||1)*taperMul));
      return{...ex,sets:newSets,reason:(ex.reason||"")+" · taper (−40% volume)"};
    });
  }
  const altitudeOn=!!((S.profile.prefs||{}).altitudeTraining);
  if(altitudeOn){
    const altPaceMul=1.05;
    exs=exs.map(ex=>{
      const e=exById(ex.eid);
      const name=e?e.name:ex.eid;
      if(!isRunExerciseName(name)||!ex.target||ex.target<=0)return ex;
      return{...ex,target:Math.round(ex.target*altPaceMul),reason:(ex.reason||"")+" · altitude adj +5%"};
    });
  }
  const qm=Number((S.profile.prefs||{}).quickSessionMin)||0;
  const missedActive=!!(adj.catchUpQueue&&adj.catchUpQueue.length);
  const autoQuick=(getStreak()===0&&missedActive)?15:0;
  const effectiveQuick=Math.max(qm,autoQuick);
  const quickNote=effectiveQuick>0&&base.exs.length>2;
  if(effectiveQuick>0&&exs.length>2)exs=exs.slice(0,2);
  const joint=(S.partnerJointByDate||{})[todayIso];
  let jointCount=0;
  if(joint&&joint.length){
    const jEids=new Set(joint.map(j=>j.eid));
    const jointItems=joint.map(j=>{const acc=exs.find(e=>e.eid===j.eid);return{...(acc||{}),...j};});
    exs=jointItems.concat(exs.filter(e=>!jEids.has(e.eid)));
    jointCount=jointItems.length;
  }
  const abFin=(S.abFinisherByDate||{})[todayIso];
  if(abFin&&abFin.items&&abFin.items.length)exs=exs.concat(abFin.items);
  const deloadHint=detectMainLiftPlateau(exs);
  return{...base,exs,quickNote,readiness,isTaper:taperMul<1,deloadHint,jointCount};
}
function sessionIndexForEid(eid){
  const plan=todayPlanFiltered();
  const exs=plan.exs||[];
  return exs.findIndex(ex=>ex.eid===eid);
}
function celebrateFinish(){
  const now=Date.now();
  if(now-(window.__hwConfettiT||0)<2200)return;
  window.__hwConfettiT=now;
  const root=document.getElementById("confetti-layer");
  if(!root)return;
  root.innerHTML="";
  root.classList.add("show");
  root.setAttribute("aria-hidden","false");
  const n=70;
  for(let i=0;i<n;i++){
    const p=document.createElement("span");
    p.className="confetti-piece";
    p.style.left=Math.random()*100+"vw";
    p.style.animationDelay=Math.random()*0.28+"s";
    p.style.background=`hsl(${Math.random()*360},82%,58%)`;
    root.appendChild(p);
  }
  setTimeout(()=>{root.classList.remove("show");root.innerHTML="";root.setAttribute("aria-hidden","true")},4200);
}
function scrollToHashAfterRender(hash){if(!hash)return;requestAnimationFrame(()=>{const el=document.querySelector(hash);if(el)el.scrollIntoView({behavior:"smooth",block:"start"})})}
const GLOBAL_SEARCH_SETTINGS_ROWS=[
  {label:"Training profile & 1RM",sub:"Body weight, light mode, units, equipment",blob:"profile strength bench squat deadlift weight appearance light dark units metric imperial kg lb equipment session style quick",scroll:"#settings-profile"},
  {label:"Account & plan",sub:"Sign out, program start, switch plan",blob:"account email firebase sign plan program start onboard",scroll:"#settings-account"},
  {label:"Bar load helper",sub:"Plate pairs per side",blob:"plate barbell calculator load olympic gym",scroll:"#settings-plates"},
  {label:"Activity & health",sub:"Steps, calories, exercise minutes",blob:"health wearables steps calories activity clipboard apple google fit",scroll:"#settings-health"},
  {label:"Data & backup",sub:"Export, import, clear logs",blob:"data backup export import json csv clear logs",scroll:"#settings-data"},
  {label:"Adaptation multipliers",sub:"Reset bench, squat, deadlift, run tuning",blob:"adaptation reset multiplier advanced deload",scroll:"#settings-profile"}
];
function escSearch(s){return String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;")}
function closeGlobalSearch(){
  const ov=document.getElementById("global-search-overlay");if(!ov)return;
  ov.hidden=true;ov.setAttribute("aria-hidden","true");document.body.classList.remove("global-search-open");
  document.removeEventListener("keydown",globalSearchKeydown,true);
}
function globalSearchKeydown(ev){if(ev.key==="Escape"){ev.preventDefault();closeGlobalSearch()}}
function openGlobalSearch(){
  closeGlobalSearch();
  const ov=document.getElementById("global-search-overlay");if(!ov)return;
  ov.hidden=false;ov.setAttribute("aria-hidden","false");document.body.classList.add("global-search-open");
  document.addEventListener("keydown",globalSearchKeydown,true);
  const inp=document.getElementById("global-search-input");
  if(inp){inp.value="";inp.focus();fillGlobalSearchResults("")}
}
function navigateFromGlobalSearch(opts){
  closeGlobalSearch();
  if(opts.tab===TAB_TRAIN){
    tab=TAB_TRAIN;location.hash=TAB_TRAIN;
    trainSub=opts.trainSub||"workout";
    if(opts.eid!=null){
      const ix=sessionIndexForEid(opts.eid);
      if(ix>=0){
        logHistoryFilter="";
        sessionStorage.setItem("hw-scroll",`#exc-${ix}`);
      }else{
        trainSub="log";
        const ex=exById(opts.eid);
        logHistoryFilter=(ex&&ex.name)||String(opts.eid);
        sessionStorage.setItem("hw-refocus-log-q","1");
        sessionStorage.setItem("hw-scroll","#log-history-fold");
      }
    }
    if(opts.logDate){
      trainSub="log";
      logDate=opts.logDate;
      if(opts.logFilter!=null)logHistoryFilter=opts.logFilter;
      sessionStorage.setItem("hw-scroll","#log-history-fold");
      sessionStorage.setItem("hw-refocus-log-q","1");
    }
  }else if(opts.tab===TAB_YOU){
    tab=TAB_YOU;location.hash=TAB_YOU;
    youSub=opts.youSub||"settings";
    if(opts.scroll)sessionStorage.setItem("hw-scroll",opts.scroll);
  }
  render();
}
function fillGlobalSearchResults(raw){
  const host=document.getElementById("global-search-results");if(!host)return;
  const q=String(raw||"").toLowerCase().trim();
  const sections=[];

  if(!q&&S.logs&&S.logs.length){
    const freq=new Map();
    for(const l of S.logs){const n=l.exercise||"";if(!n)continue;freq.set(n,(freq.get(n)||0)+1)}
    const topFreq=[...freq.entries()].sort((a,b)=>b[1]-a[1]).slice(0,8);
    if(topFreq.length){
      const rows=topFreq.map(([name,ct])=>{
        const e=EX.find(x=>x.name===name);
        return`<button type="button" class="global-search-hit" data-kind="ex" data-eid="${escSearch(e?e.id:name)}"><span class="global-search-hit-title">${escSearch(name)}</span><span class="global-search-hit-sub">${ct} logs · open in Train</span></button>`;
      }).join("");
      sections.push(`<div class="global-search-section"><div class="global-search-sec-title">Frequent exercises</div>${rows}</div>`);
    }
    const recentLogs=[];const seen=new Set();
    for(const l of [...S.logs].reverse()){
      if(recentLogs.length>=6)break;
      const k=`${l.date}|${l.exercise}`;if(seen.has(k))continue;seen.add(k);recentLogs.push(l);
    }
    if(recentLogs.length){
      const rows=recentLogs.map(l=>`<button type="button" class="global-search-hit" data-kind="log" data-date="${escSearch(l.date)}" data-ex="${escSearch(l.exercise||"")}"><span class="global-search-hit-title">${escSearch(l.exercise||"Log")}</span><span class="global-search-hit-sub">${escSearch(l.date)} · ${escSearch(formatLogPerfSummary(l))}</span></button>`).join("");
      sections.push(`<div class="global-search-section"><div class="global-search-sec-title">Recent logs</div>${rows}</div>`);
    }
  }

  if(q||!sections.length){
    const exHits=[];
    for(const e of EX){
      const blob=[e.name,e.id,(e.tags||[]).join(" "),(e.kw||[]).join(" ")].join(" ").toLowerCase();
      if(!q||blob.includes(q))exHits.push(e);
      if(exHits.length>=24)break;
    }
    if(exHits.length){
      const rows=exHits.map(e=>`<button type="button" class="global-search-hit" data-kind="ex" data-eid="${escSearch(e.id)}"><span class="global-search-hit-title">${escSearch(e.name)}</span><span class="global-search-hit-sub">Exercise · open in Train</span></button>`).join("");
      sections.push(`<div class="global-search-section"><div class="global-search-sec-title">Exercises</div>${rows}</div>`);
    }
    const logHits=[];let ln=0;
    if(q&&S.logs&&S.logs.length){
      const seen=new Set();
      for(const l of [...S.logs].reverse()){
        if(ln>=18)break;
        const blob=`${l.exercise||""} ${l.date||""} ${l.note||""}`.toLowerCase();
        if(!blob.includes(q))continue;
        const k=`${l.date}|${l.exercise}`;
        if(seen.has(k))continue;
        seen.add(k);
        logHits.push(l);ln++;
      }
    }
    if(logHits.length){
      const rows=logHits.map(l=>`<button type="button" class="global-search-hit" data-kind="log" data-date="${escSearch(l.date)}" data-ex="${escSearch(l.exercise||"")}"><span class="global-search-hit-title">${escSearch(l.exercise||"Log")}</span><span class="global-search-hit-sub">${escSearch(l.date)} · ${escSearch(formatLogPerfSummary(l))}</span></button>`).join("");
      sections.push(`<div class="global-search-section"><div class="global-search-sec-title">Workout logs</div>${rows}</div>`);
    }
    const setHits=GLOBAL_SEARCH_SETTINGS_ROWS.filter(r=>!q||(`${r.label} ${r.sub} ${r.blob}`).toLowerCase().includes(q));
    if(setHits.length){
      const rows=setHits.map(r=>`<button type="button" class="global-search-hit" data-kind="set" data-scroll="${escSearch(r.scroll)}"><span class="global-search-hit-title">${escSearch(r.label)}</span><span class="global-search-hit-sub">${escSearch(r.sub)}</span></button>`).join("");
      sections.push(`<div class="global-search-section"><div class="global-search-sec-title">Settings</div>${rows}</div>`);
    }
  }

  if(!sections.length){
    host.innerHTML=q?`<p class="global-search-empty">No matches. Try another word or check spelling.</p>`:`<p class="global-search-empty">Search exercises, your logs, and settings. Type to filter.</p>`;
    return;
  }
  host.innerHTML=sections.join("");
  host.querySelectorAll(".global-search-hit[data-kind=\"ex\"]").forEach(btn=>{
    btn.onclick=()=>navigateFromGlobalSearch({tab:TAB_TRAIN,eid:btn.dataset.eid});
  });
  host.querySelectorAll(".global-search-hit[data-kind=\"log\"]").forEach(btn=>{
    btn.onclick=()=>navigateFromGlobalSearch({tab:TAB_TRAIN,logDate:btn.dataset.date,logFilter:btn.dataset.ex||""});
  });
  host.querySelectorAll(".global-search-hit[data-kind=\"set\"]").forEach(btn=>{
    btn.onclick=()=>navigateFromGlobalSearch({tab:TAB_YOU,youSub:"settings",scroll:btn.dataset.scroll});
  });
}
function bindGlobalSearch(){
  const ov=document.getElementById("global-search-overlay");if(!ov||ov.dataset.bound==="1")return;
  ov.dataset.bound="1";
  document.getElementById("global-search-backdrop")?.addEventListener("click",closeGlobalSearch);
  document.getElementById("global-search-close")?.addEventListener("click",closeGlobalSearch);
  const inp=document.getElementById("global-search-input");
  if(inp){
    let t=null;
    inp.addEventListener("input",()=>{clearTimeout(t);t=setTimeout(()=>fillGlobalSearchResults(inp.value),90)});
  }
}

function sessionBreadcrumb(w,plan){
  const phase=phaseName(w);
  const head=(plan.focus||"Today's session").split("·")[0].trim().slice(0,52);
  const pos=plan.sessionInWeek&&plan.sessionsPerWeek?` · Session ${plan.sessionInWeek} of ${plan.sessionsPerWeek}`:"";
  return`Week ${w} · ${phase}${pos} · ${head}${plan.finisher?" + finisher":""}`;
}
function blockPositionLine(plan){
  if(!plan||!plan.sessionInWeek||!plan.sessionsPerWeek)return"";
  return`Block position: ${plan.sessionInWeek} of ${plan.sessionsPerWeek} this training week`;
}
function parseRestSec(restStr){
  const raw=String(restStr||"").trim();
  const s=raw.toLowerCase();
  const plain=s.replace(/\s/g,"");
  if(/^\d+$/.test(plain)){const v=+plain;if(v>0&&v<=1200)return v}
  let m=s.match(/(\d+)\s*-\s*(\d+)\s*min/);if(m)return Math.round((+m[1]+ +m[2])/2*60);
  m=s.match(/(\d+(?:\.\d+)?)\s*min/);if(m)return Math.max(30,Math.round(+m[1]*60));
  m=s.match(/(\d+)\s*s(?:ec)?(?:onds?)?/);if(m)return Math.max(15,+m[1]);
  if(/\d/.test(s)&&s.includes("min")){const n=s.match(/(\d+)/);if(n)return Math.max(30,+n[1]*60)}
  if(s.includes("walk")||s.includes("—"))return 75;
  return 90;
}
function formatRestHuman(sec){
  const n=Math.max(0,Math.round(Number(sec)||0));
  const mm=Math.floor(n/60),ss=n%60;
  if(mm<=0)return`${ss||0} sec`;
  if(ss===0)return`${mm} min`;
  return`${mm}:${String(ss).padStart(2,"0")} min`;
}
function warmupStepsFromPlan(warmupStr){
  const s=String(warmupStr||"").trim();
  if(!s)return[];
  return s.split(/\s*→\s*|(?:\r?\n)+|•\s+/).map(x=>x.trim()).filter(Boolean);
}
function lastLogSummaryForEid(eid){
  const e=exById(eid);const name=e?e.name:eid;
  const row=[...S.logs].reverse().find(l=>l.exercise===name);
  if(!row)return"";
  return`Last: ${formatLogPerfSummary(row)}`;
}
function exerciseVideoThumbUrl(videoUrl){
  const u=String(videoUrl||"");
  const m=u.match(/embed\/([\w-]+)/)||u.match(/youtu\.be\/([\w-]+)/)||u.match(/[?&]v=([\w-]+)/)||u.match(/shorts\/([\w-]+)/);
  return m?`https://img.youtube.com/vi/${m[1]}/mqdefault.jpg`:"";
}
function shortDowLetter(dow){const L=["Su","M","T","W","Th","F","Sa"];return L[dow]||"—"}
function formatRestMs(ms){if(ms<=0)return"0:00";const t=Math.ceil(ms/1000),mm=Math.floor(t/60),ss=t%60;return mm+":"+String(ss).padStart(2,"0")}
let restTimerId=null,restEndMs=0;
let workoutWakeLock=null;
function stopRestTimer(){if(restTimerId){clearInterval(restTimerId);restTimerId=null}const bar=document.getElementById("restBar");if(bar)bar.style.display="none"}
function startRestTimer(sec,nameHint,subLabel){
  const bar=document.getElementById("restBar"),lab=document.getElementById("restBarLabel"),tim=document.getElementById("restBarTime");
  if(!bar||!tim)return;
  lab.textContent=(nameHint?"Rest — "+nameHint:"Rest between sets")+(subLabel?" · "+subLabel:"");
  bar.style.display="block";
  restEndMs=Date.now()+Math.max(10,sec)*1000;
  const tick=()=>{const left=restEndMs-Date.now();tim.textContent=formatRestMs(left);if(left<=0){stopRestTimer();triggerHaptic("heavy");announceNextExercise();toast("Rest finished")}};
  tick();if(restTimerId)clearInterval(restTimerId);restTimerId=setInterval(tick,400);
}
// ── Home-gym loading: custom bar + finite plate inventory (kg or lb), snap
//    each prescribed weight to the nearest total you can actually build. ──
function defaultHomeGym(){
  return{enabled:true,barLb:45,plateUnit:"lb",plates:[{w:45,pairs:2},{w:25,pairs:1},{w:10,pairs:1},{w:5,pairs:1},{w:2.5,pairs:1}],capLb:0};
}
function homeGymCfg(){const hg=(S.profile.prefs||{}).homeGym;return hg&&hg.plates?hg:null;}
function plateWtToLb(w,unit){return unit==="kg"?w*LB_PER_KG:w;}
// Nearest buildable total to targetLb → {total, perSideLb, plates:[{w,n}], unit, bar}.
// cfg defaults to the saved config; the setup gate passes an uncommitted one to preview.
function homeGymSolve(targetLb,cfg){
  const hg=cfg||homeGymCfg();if(!hg||!hg.plates)return null;
  const bar=Number(hg.barLb)||45;const unit=hg.plateUnit==="kg"?"kg":"lb";
  const plates=(hg.plates||[]).map(p=>({w:Number(p.w)||0,lb:plateWtToLb(Number(p.w)||0,unit),pairs:Math.max(0,Math.floor(Number(p.pairs)||0))})).filter(p=>p.lb>0&&p.pairs>0).sort((a,b)=>b.lb-a.lb);
  // reachable per-side sums (bounded knapsack) → smallest plate-count combo.
  // Keys are per-side lb sums (rounded to 0.01), NOT ×100 integers — the
  // accumulation reads the key back as a running total, so it must stay in lb.
  const reach=new Map();reach.set(0,[]);
  for(const p of plates){
    for(const [sum,combo] of [...reach.entries()]){
      for(let n=1;n<=p.pairs;n++){
        const key=Math.round((sum+n*p.lb)*100)/100;
        if(!reach.has(key))reach.set(key,[...combo,{w:p.w,n}]);
      }
    }
  }
  const cap=Number(hg.capLb)||0;
  let best=null;
  for(const [perSide,combo] of reach.entries()){
    const total=bar+2*perSide;
    if(cap&&total>cap+1e-6)continue;
    if(!best||Math.abs(total-targetLb)<Math.abs(best.total-targetLb)-1e-6||(Math.abs(Math.abs(total-targetLb)-Math.abs(best.total-targetLb))<1e-6&&total<best.total))best={total,perSide,combo};
  }
  return best?{total:Math.round(best.total*10)/10,perSideLb:best.perSide,plates:best.combo,unit,bar}:null;
}
// Sorted list of all buildable totals (lb) — the "ladder" the player steps along.
function homeGymLadder(cfg){
  const hg=cfg||homeGymCfg();if(!hg||!hg.plates)return[];
  const bar=Number(hg.barLb)||45;const unit=hg.plateUnit==="kg"?"kg":"lb";
  const plates=(hg.plates||[]).map(p=>({lb:plateWtToLb(Number(p.w)||0,unit),pairs:Math.max(0,Math.floor(Number(p.pairs)||0))})).filter(p=>p.lb>0&&p.pairs>0);
  let sums=new Set([0]);
  for(const p of plates){const cur=[...sums];for(const s of cur){for(let n=1;n<=p.pairs;n++)sums.add(Math.round((s+n*p.lb)*100)/100);}}
  const cap=Number(hg.capLb)||0;
  const totals=[...sums].map(s=>Math.round((bar+2*s)*10)/10).filter(t=>!cap||t<=cap+1e-6).sort((a,b)=>a-b);
  const out=[];for(const t of totals){if(!out.length||t-out[out.length-1]>0.05)out.push(t);}return out;
}
function homeGymPlateText(targetLb,cfg){
  const s=homeGymSolve(targetLb,cfg);if(!s)return"";
  if(!s.plates.length)return`Empty bar (${Math.round(s.bar*10)/10} lb)`;
  const per=s.plates.map(p=>`${p.n>1?p.n+"×":""}${p.w}${s.unit}`).join(" + ");
  const totalDisp=useMetric()?`${Math.round(s.total/LB_PER_KG*10)/10} kg`:`${Math.round(s.total*10)/10} lb`;
  return`${per} per side · ${totalDisp}`;
}
// Same visual language as inlinePlateMathHtml, but for the user's own bar/plates.
function homeGymPlateInlineHtml(targetLb){
  const s=homeGymSolve(targetLb);if(!s)return"";
  const barDisp=`${Math.round(s.bar*10)/10} lb bar`;
  const body=s.plates.length?`Per side: <b style="color:var(--text)">${s.plates.map(p=>`${p.n>1?p.n+"×":""}${p.w}${s.unit}`).join(" + ")}</b> <span style="color:var(--text3)">(${barDisp})</span>`:`<b style="color:var(--text)">Empty bar</b> <span style="color:var(--text3)">(${barDisp})</span>`;
  return`<div class="ex-plate-inline" style="font-size:11px;color:var(--text2);margin-top:4px;display:flex;align-items:center;gap:5px;line-height:1.3"><span aria-hidden="true">🏠</span><span>${body}</span></div>`;
}
function snapToLadder(lb,ladder){
  if(!ladder||!ladder.length)return lb;
  let best=ladder[0],bd=Infinity;
  for(const v of ladder){const d=Math.abs(v-lb);if(d<bd-1e-9||(Math.abs(d-bd)<1e-9&&v<best)){bd=d;best=v;}}
  return best;
}
// Today is a home-gym session only if the user marked it so AND a bar/plate config exists.
function isHomeSessionToday(){
  const iso=activeTrainIso();const m=S.homeSessionByDate||{};
  return m[iso]===true && !!homeGymCfg();
}
function calcPlatesPerSide(totalLb,barLb){
  if(totalLb<=0)return{ok:true,plates:[],perSide:0,note:""};
  const perSide=(totalLb-barLb)/2;
  if(perSide<=0)return{ok:true,plates:[],perSide:0,note:""};
  const sizes=[45,35,25,10,5,2.5];
  let left=Math.round(perSide*100)/100;
  const plates=[];
  for(const p of sizes){const n=Math.floor((left+1e-6)/p);if(n>0){plates.push({lb:p,n});left=Math.round((left-n*p)*100)/100}}
  if(left>0.2)return{ok:false,plates,perSide,left};
  return{ok:true,plates,perSide};
}
function formatPlateResult(r,barLb){
  if(r.perSide<=0)return`No plates needed (bar ${barLb} lb matches or exceeds target).`;
  if(!r.ok)return`Closest fit — ${r.perSide} lb/side loads to ${barLb+2*r.perSide} lb total. Remainder ~${r.left} lb/side needs micro plates or a different target.`;
  const parts=r.plates.map(x=>x.n+"×"+x.lb).join(" + ");
  return`${r.perSide} lb per side: ${parts||"(none)"} — check total: ${barLb+2*r.perSide} lb`;
}
function calcPlatesPerSideKg(totalKg,barKg){
  if(totalKg<=0)return{ok:true,plates:[],perSide:0,note:""};
  const perSide=(totalKg-barKg)/2;
  if(perSide<=0)return{ok:true,plates:[],perSide:0,note:""};
  const sizes=[25,20,15,10,5,2.5,1.25];
  let left=Math.round(perSide*100)/100;
  const plates=[];
  for(const p of sizes){const n=Math.floor((left+1e-6)/p);if(n>0){plates.push({kg:p,n});left=Math.round((left-n*p)*100)/100}}
  if(left>0.15)return{ok:false,plates,perSide,left};
  return{ok:true,plates,perSide};
}
function formatPlateResultKg(r,barKg){
  if(r.perSide<=0)return`No plates needed (bar ${barKg} kg matches or exceeds target).`;
  if(!r.ok)return`Closest fit — ${r.perSide} kg/side loads to ${barKg+2*r.perSide} kg total. Remainder ~${r.left} kg/side — add change plates or adjust target.`;
  const parts=r.plates.map(x=>x.n+"×"+x.kg).join(" + ");
  return`${r.perSide} kg per side: ${parts||"(none)"} — check total: ${barKg+2*r.perSide} kg`;
}
// Compact "per side" plate breakdown shown directly on a barbell lift card —
// no mental math at the rack. Reuses the calculator's plate logic.
function inlinePlateMathHtml(ex){
  try{
    if(!ex||exerciseNeeds(ex.eid)!=="barbell")return"";
    if(String(ex.unit||"")!=="lb")return"";
    const tgtLb=Number(ex.target)||0;
    if(tgtLb<=0)return"";
    let parts,bar,unit;
    if(useMetric()){
      bar=20;unit="kg";
      const totalKg=Math.round((tgtLb/LB_PER_KG)/2.5)*2.5;
      const r=calcPlatesPerSideKg(totalKg,bar);
      if(r.perSide<=0)return"";
      parts=r.plates.map(x=>(x.n>1?x.n+"×":"")+x.kg).join(" + ")+(r.ok?"":" ≈");
    }else{
      bar=45;unit="lb";
      const r=calcPlatesPerSide(tgtLb,bar);
      if(r.perSide<=0)return"";
      parts=r.plates.map(x=>(x.n>1?x.n+"×":"")+x.lb).join(" + ")+(r.ok?"":" ≈");
    }
    if(!parts.trim())return"";
    return`<div class="ex-plate-inline" style="font-size:11px;color:var(--text2);margin-top:4px;display:flex;align-items:center;gap:5px;line-height:1.3"><span aria-hidden="true">🏋️</span><span>Per side: <b style="color:var(--text)">${parts}</b> <span style="color:var(--text3)">(${bar} ${unit} bar)</span></span></div>`;
  }catch(e){return"";}
}
function trainPlateHelperBlockHtml(){
  const m=useMetric();
  const hint=m?"Pairs per side for standard kg plates (25, 20, 15, 10, 5, 2.5, 1.25 kg).":"Pairs per side for standard plates (45, 35, 25, 10, 5, 2.5 lb).";
  const totLab=m?"Target total (kg)":"Target total (lb)";
  const ph=m?"e.g. 102.5":"e.g. 225";
  const barInner=m?`<option value="20" selected>20 kg</option><option value="15">15 kg</option><option value="10">10 kg technique</option><option value="0">No bar</option>`:`<option value="45" selected>45 lb</option><option value="35">35 lb</option><option value="20">20 lb technique</option><option value="0">No bar</option>`;
  const blab=m?"Bar (kg)":"Bar weight";
  return`<p style="font-size:12px;color:var(--text2);margin-bottom:10px">${hint}</p>
      <div class="grid3">
        <div><label>${totLab}</label><input type="number" id="tw-pl-total" step="0.5" placeholder="${ph}" min="0"></div>
        <div><label>${blab}</label><select id="tw-pl-bar">${barInner}</select></div>
        <div style="align-self:end"><button type="button" class="btn btn-secondary-solid btn-block" id="tw-pl-calc">Calculate</button></div>
      </div>`;
}
function setLoadOverlayHtml(){
  const m=useMetric();
  const totLab=m?"Total load (kg)":"Total load (lb)";
  const ph=m?"e.g. 100":"e.g. 225";
  const barInner=m?`<option value="20" selected>20 kg</option><option value="15">15 kg</option><option value="10">10 kg technique</option><option value="0">No bar</option>`:`<option value="45" selected>45 lb</option><option value="35">35 lb</option><option value="20">20 lb technique</option><option value="0">No bar</option>`;
  const blab=m?"Bar (kg)":"Bar weight";
  return`<div class="set-load-overlay" id="set-load-overlay" aria-hidden="true"><div class="set-load-sheet" role="dialog" aria-modal="true" aria-labelledby="set-load-title"><div id="set-load-title" style="font-size:15px;font-weight:600;margin-bottom:4px">Bar load helper</div><p style="font-size:11px;color:var(--text3);margin-bottom:12px;line-height:1.45">Check per-side plates without leaving your set.</p><div class="grid2" style="gap:8px"><div><label>${totLab}</label><input type="number" id="set-load-total" min="0" step="0.5" placeholder="${ph}"></div><div><label>${blab}</label><select id="set-load-bar">${barInner}</select></div></div><div id="set-load-out" style="font-size:12px;color:var(--text2);margin-top:10px;line-height:1.45"></div><div class="row" style="gap:8px;margin-top:12px"><button type="button" class="btn btn-secondary-solid btn-sm" id="set-load-calc">Calculate</button><button type="button" class="btn btn-cta btn-sm" id="set-load-use">Use load</button><button type="button" class="btn btn-ghost btn-sm" id="set-load-close">Close</button></div></div></div>`;
}
function runPlateCalc(totalInput,barInput){
  const total=Number(totalInput)||0,bar=Number(barInput)||0;
  if(total<=0)return{err:"Enter a target weight."};
  if(useMetric()){const r=calcPlatesPerSideKg(total,bar);return{text:formatPlateResultKg(r,bar)}}
  const r=calcPlatesPerSide(total,bar);return{text:formatPlateResult(r,bar)};
}
function normalizeTabs(){if(tab==="dash"||tab==="ref"){tab=TAB_PROGRESS}else if(tab==="today"){tab=TAB_TRAIN;trainSub="workout"}else if(tab==="log"){tab=TAB_TRAIN;trainSub="log"}else if(tab==="program")tab=TAB_PLAN;else if(tab==="settings"){tab=TAB_YOU;youSub="settings"}else if(tab===TAB_SOCIAL){tab=TAB_YOU;youSub="community"}if(tab===TAB_YOU&&(youSub==="home"||youSub==="ref"))youSub="settings"}
function isExLoggedToday(eid){const e=exById(eid),name=e?e.name:eid;const d=activeTrainIso();return S.logs.some(l=>l.date===d&&l.exercise===name)}
/* ── Exercise classification ──────────────────────────────────────────────
   The catalog is the source of truth. A logged name is matched against EX
   first, so a move is never typed by substring luck: "Cable Crunch" is core
   work even though "crunch" contains "run", and only moves the catalog tags
   as "running" are paced. The regexes below are a fallback that only ever
   sees names EX doesn't know (custom or legacy logs), and they use word
   boundaries so the same class of bug can't reappear there either. */
let _exNameIdx=null;
function exByNameIndex(){
  if(_exNameIdx)return _exNameIdx;
  _exNameIdx=new Map();
  try{for(const e of (EX||[]))_exNameIdx.set(String(e.name||"").toLowerCase().trim(),e)}catch(err){}
  return _exNameIdx;
}
const _RE_DEAD=/\b(deadlift|deadlifts|rdl)\b/;
const _RE_SQUAT=/\b(squat|squats|bulgarian)\b/;
const _RE_BENCH=/\b(bench|incline|close-?grip|dip|dips)\b/;
const _RE_RUN=/\b(run|runs|running|jog|jogging|sprint|sprints|tempo|fartlek|interval|intervals|cooper|time\s*trial|5k|10k|mile|miles|\d{3,4}m)\b/;
/** Big-three bucket for trend/1RM grouping, or "" when it isn't one. */
function liftBucketFromName(n){
  if(_RE_DEAD.test(n))return"dead";
  if(_RE_SQUAT.test(n)&&!/\bair\b/.test(n))return"squat";
  if(_RE_BENCH.test(n))return"bench";
  return"";
}
function inferType(n){
  n=(n||"").toLowerCase().trim();
  if(!n)return"acc";
  const known=exByNameIndex().get(n);
  if(known)return(known.tags||[]).includes("running")?"run":(liftBucketFromName(n)||"acc");
  return liftBucketFromName(n)||(_RE_RUN.test(n)?"run":"acc");
}
/** True for programmed run/cardio moves that use pace (sec/mi) in tW/aW, not bar load. */
function isRunExerciseName(name){return inferType(name)==="run"}
/** Tempo-style prescription: reps hold duration in minutes. Otherwise (e.g. 800s) reps are intervals. */
function isRunTempoStyle(ex){return ex&&Number(ex.reps)>3}
/** Parse pace field: mm:ss or plain seconds → sec/mi. */
function paceSecPerMiFromInput(raw){
  const v=String(raw||"").trim();
  if(!v)return 0;
  if(/:/.test(v)){const s=parseMM(v);return s>0?s:0}
  const n=Number(v);
  return isFinite(n)&&n>30&&n<3600?n:0;
}
function paceSecPerMiDisplay(sec){
  const n=Math.round(Number(sec)||0);
  if(n<=0)return"";
  return mmss(n);
}
function formatRunPaceLabel(secPerMi){
  const n=Number(secPerMi)||0;
  if(n<=0)return"—";
  return`${mmss(Math.round(n))}/mi`;
}
/** One-line performance text for logs (lifts vs runs). */
function formatLogPerfSummary(log){
  if(!log)return"";
  if(isRunExerciseName(log.exercise)){
    const sets=Number(log.aS)||1;
    const dur=Number(log.aR)||0;
    const pace=Number(log.aW)||0;
    const nm=String(log.exercise||"").toLowerCase();
    const tempoLike=nm.includes("tempo")||dur>=4;
    const pacePart=pace>0?` @ ${formatRunPaceLabel(pace)}`:"";
    if(tempoLike)return`${sets}×${dur} min${pacePart}`;
    return`${sets}×${dur}${pacePart}`;
  }
  return`${log.aS}×${log.aR} @ ${formatLoadLbText(log.aW)}`;
}
function getStreak(){
  const dates=new Set(S.logs.map(l=>l.date));
  let s=0,graceUsed=false;
  const d=new Date();
  for(let i=0;i<60;i++){
    const dd=new Date(d);dd.setDate(dd.getDate()-i);
    if(dates.has(isoFromDate(dd))){s++}
    else if(i===0){continue}
    else if(!graceUsed){graceUsed=true;s++}
    else{break}
  }
  return s;
}
function getStreakDetails(){
  const dates=new Set(S.logs.map(l=>l.date));
  let s=0,graceUsed=false;const graceDates=new Set();
  const d=new Date();
  for(let i=0;i<60;i++){
    const dd=new Date(d);dd.setDate(dd.getDate()-i);
    const k=isoFromDate(dd);
    if(dates.has(k)){s++}
    else if(i===0){continue}
    else if(!graceUsed){graceUsed=true;s++;graceDates.add(k)}
    else{break}
  }
  return{count:s,graceDates};
}
function weekHasLogs(w){const dates=trainingDatesInBlockWeek(w);return dates.some(ds=>S.logs.some(l=>l.date===ds))}
function trendArrow(type){const r=S.logs.filter(l=>inferType(l.exercise)===type).slice(-6);if(r.length<2)return{i:"→",c:"trend-flat",t:"Gathering data"};const f=r.slice(0,3).reduce((s,l)=>s+(l.score||1),0)/Math.min(3,r.length);const l=r.slice(-3).reduce((s,x)=>s+(x.score||1),0)/Math.min(3,r.length);if(l>f*1.03)return{i:"↑",c:"trend-up",t:"Improving"};if(l<f*.97)return{i:"↓",c:"trend-down",t:"Consider deload"};return{i:"→",c:"trend-flat",t:"Steady"}}
function toast(m,opt){
  opt=opt||{};
  const el=document.getElementById("toast");if(!el)return;
  if(toastTimer)clearTimeout(toastTimer);
  el.classList.remove("show");
  const dur=opt.duration||(opt.undo?6800:3400);
  requestAnimationFrame(()=>{
    if(opt.undo){
      el.innerHTML=`<span class="toast-msg">${m}</span><button type="button" class="toast-undo">Undo</button>`;
      el.querySelector(".toast-undo").onclick=()=>{opt.undo();el.classList.remove("show");toast("Undone")};
    }else el.innerHTML=`<span class="toast-msg">${m}</span>`;
    el.classList.add("show");toastTimer=setTimeout(()=>el.classList.remove("show"),dur);
  });
}
function showCustomModal(title,text,{inputPlaceholder,inputDefault,confirmLabel,cancelLabel,onConfirm}={}){
  return new Promise(resolve=>{
    const wrap=document.createElement("div");
    wrap.className="hw-modal-overlay";
    wrap.setAttribute("role","dialog");
    wrap.setAttribute("aria-modal","true");
    const hasInput=!!inputPlaceholder;
    wrap.innerHTML=`<div class="hw-modal"><h3 class="hw-modal-title">${title||""}</h3><p class="hw-modal-text">${text||""}</p>${hasInput?`<input type="text" class="hw-modal-input" placeholder="${inputPlaceholder}" value="${inputDefault||""}" autocomplete="off">`:""}
<div class="hw-modal-actions"><button type="button" class="btn btn-cta btn-sm hw-modal-confirm">${confirmLabel||"Confirm"}</button><button type="button" class="btn btn-ghost btn-sm hw-modal-cancel">${cancelLabel||"Cancel"}</button></div></div>`;
    document.body.appendChild(wrap);
    const inp=wrap.querySelector(".hw-modal-input");
    const close=val=>{wrap.remove();resolve(val)};
    wrap.querySelector(".hw-modal-cancel").onclick=()=>close(null);
    wrap.querySelector(".hw-modal-confirm").onclick=()=>{
      const val=hasInput?(inp?inp.value:""):true;
      if(onConfirm)onConfirm(val);
      close(val);
    };
    wrap.addEventListener("click",e=>{if(e.target===wrap)close(null)});
    if(inp){inp.focus();inp.addEventListener("keydown",e=>{if(e.key==="Enter"){wrap.querySelector(".hw-modal-confirm").click()}else if(e.key==="Escape")close(null)})}
    wrap.addEventListener("keydown",e=>{if(e.key==="Escape")close(null)});
  });
}
function gaugeHTML(pct,val,sub,color){const c=282.74,off=c*(1-clamp(pct,0,1));return`<div class="gauge"><svg width="100" height="100" viewBox="0 0 100 100"><circle class="gauge-bg" cx="50" cy="50" r="45"/><circle class="gauge-fill" cx="50" cy="50" r="45" stroke="${color}" stroke-dasharray="${c}" stroke-dashoffset="${off}"/></svg><div class="gauge-center"><div class="gauge-val">${val}</div><div class="gauge-sub">${sub}</div></div></div>`}
function heatmapBandLabel(pct){const p=Number(pct)||0;if(p>=66)return"High";if(p>=34)return"Med";return"Low"}
function dashLogDayHeader(isoD){
  const t=iso();const y=addCalendarDaysIso(t,-1);
  if(isoD===t)return"Today";
  if(isoD===y)return"Yesterday";
  const dt=parseIsoNoon(isoD);return dt.toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"});
}
function fiveKGoalProgressDisplay(goalSec,fkSec){
  const g=Number(goalSec)||0,b=Number(fkSec)||0;
  if(g<=0)return{pct:0,sub:"est 5K",line:"Set a 5K goal in onboarding.",bestLabel:"—"};
  if(!isFinite(b)||b<=0)return{pct:0,sub:"est 5K",line:`Goal ${mmss(g)} · log a 4-mile pace in Training &amp; profile to estimate your current 5K.`,bestLabel:"—"};
  const faster=b<=g;
  const pct=faster?1:clamp(g/b,0,1);
  return{pct,sub:"est 5K",line:`Current best ~ <b style="color:var(--text)">${mmss(Math.round(b))}</b> · Goal <b style="color:var(--text)">${mmss(g)}</b>${faster?" · at or ahead of goal":""}`,bestLabel:mmss(Math.round(b))};
}
function estCalories(type,mins,weightLb){const kg=weightLb*0.4536;const met=type==="run"?9.5:type==="acc"?5:6.5;return Math.round(met*kg*(mins/60))}
function weightTrend(){const wl=S.weightLog.slice(-14);if(wl.length<2)return null;const first=wl[0].wt,last=wl[wl.length-1].wt;return{change:last-first,perWeek:(last-first)/(wl.length/7||1),last}}
function exMedia(eid){
  const base=EX_MEDIA[eid]||{video:"",grow:["fullBody"],burn:["fullBody"]};
  if(S.profile.sex==="female"){
    const alt=EX_MEDIA_FEMALE[eid];
    if(alt&&alt.video)return{...base,...alt,video:alt.video};
  }
  return base;
}
function exerciseQuickDemoEligible(){
  return S.profile.sex==="female"||womenBlueprintMode()!=="none";
}
function exerciseQuickDemoUrl(eid){
  if(!exerciseQuickDemoEligible()||!eid)return"";
  return EX_QUICK_DEMO_VIDEO[eid]||"";
}
function exMuscles(eid){
  const m=EX_MUSCLE_IDS[eid]||{primary:[],secondary:[],tertiary:[],burn:[]};
  return{
    primary:[...new Set(m.primary||[])],
    secondary:[...new Set(m.secondary||[])],
    tertiary:[...new Set(m.tertiary||[])],
    burn:[...new Set(m.burn||[])]
  };
}
function exercisesTargetingMuscle(muscleId,planExs){
  const mid=(muscleId||"").toLowerCase();
  const results=[];
  (planExs||[]).forEach(ex=>{
    const m=exMuscles(ex.eid);
    const allIds=[...(m.primary||[]),...(m.secondary||[]),...(m.tertiary||[]),...(m.burn||[])];
    const tokens=allIds.flatMap(z=>muscleTokensForZone(z));
    const directMatch=allIds.some(z=>mid.includes(z.toLowerCase().replace(/\s/g,"_")));
    const tokenMatch=tokens.some(t=>mid.includes(t.toLowerCase()));
    if(directMatch||tokenMatch){
      const role=m.primary.some(z=>{const t=muscleTokensForZone(z);return t.some(tok=>mid.includes(tok.toLowerCase()))})?"Primary":
                 m.secondary.some(z=>{const t=muscleTokensForZone(z);return t.some(tok=>mid.includes(tok.toLowerCase()))})?"Secondary":"Assisting";
      results.push({name:ex.name||((exById(ex.eid)||{}).name)||"Exercise",role});
    }
  });
  return results;
}
function muscleOverlapKeys(eid){
  const m=exMuscles(eid);
  return new Set([...(m.primary||[]),...(m.secondary||[])]);
}
function similarExerciseAlternatives(templateEid){
  const base=exById(templateEid);if(!base)return[];
  const myTags=new Set(base.tags||[]);
  const pSet=muscleOverlapKeys(templateEid);
  const home=(S.profile.prefs||{}).equipment==="home";
  const gymOnly=new Set(["bench","squat","deadlift","row","cgbench"]);
  function score(x){
    if(x.id===templateEid)return-1;
    if(home&&gymOnly.has(x.id))return-1;
    const xt=new Set(x.tags||[]);
    let t=0;for(const k of xt)if(myTags.has(k))t++;
    let mu=0;for(const k of muscleOverlapKeys(x.id))if(pSet.has(k))mu++;
    if(t<1&&mu<1)return-1;
    return t*4+mu*2;
  }
  return EX.map(x=>({x,s:score(x)})).filter(o=>o.s>=0).sort((a,b)=>b.s-a.s).map(o=>o.x).slice(0,12);
}
function ytId(u){
  if(!u)return"";
  const m=u.match(/(?:youtube\.com\/embed\/|youtube\.com\/watch\?v=|youtube\.com\/shorts\/|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
  return m?m[1]:"";
}
function embedVideoUrl(u){
  const id=ytId(u);
  if(id)return`https://www.youtube-nocookie.com/embed/${id}?playsinline=1&rel=0&modestbranding=1&autoplay=1`;
  return u;
}
function openVideoUrl(u){
  const id=ytId(u);
  return id?`https://www.youtube.com/watch?v=${id}`:u;
}
function isDirectVideoUrl(u){
  return/\.(mp4|webm|mov|gif)(\?|$)/i.test(u||"");
}
function liteVideoHtml(videoUrl,title,idx){
  if(isDirectVideoUrl(videoUrl)){
    return`<div class="lite-video lite-video-native" data-idx="${idx}"><video src="${videoUrl}" muted loop playsinline preload="metadata" poster="" title="${title}"></video><button type="button" class="lite-video-play" aria-label="Play ${title}"><svg width="48" height="48" viewBox="0 0 68 48"><path d="M66.5 7.7s-.7-4.7-2.8-6.8C60.7-2.1 57.5-2.1 56 .3 46.5 1 34 1.5 34 1.5S21.5 1 12 .3C10.5-2.1 7.3-2.1 4.3.9 2.2 3 1.5 7.7 1.5 7.7S.8 13.2.8 18.8v5.3c0 5.6.7 11.1.7 11.1s.7 4.7 2.8 6.8c3 3 6.9 2.9 8.7 3.2C19.2 45.6 34 45.8 34 45.8s13.5 0 23-.7c1.5 2.4 4.7 2.4 7.7-.6 2.1-2.1 2.8-6.8 2.8-6.8s.7-5.5.7-11.1v-5.3c0-5.6-.7-11.1-.7-11.6z" fill="rgba(0,0,0,.75)"/><path d="M27 33V13l18 10z" fill="#fff"/></svg></button></div>`;
  }
  const id=ytId(videoUrl);
  if(!id)return`<p style="font-size:11px;color:var(--text3)">Video coming soon.</p>`;
  const thumb=`https://img.youtube.com/vi/${id}/mqdefault.jpg`;
  return`<div class="lite-video" data-idx="${idx}" data-vid="${id}"><img class="lite-video-poster" src="${thumb}" alt="${title}" loading="lazy" width="320" height="180"><button type="button" class="lite-video-play" aria-label="Play ${title}"><svg width="48" height="48" viewBox="0 0 68 48"><path d="M66.5 7.7s-.7-4.7-2.8-6.8C60.7-2.1 57.5-2.1 56 .3 46.5 1 34 1.5 34 1.5S21.5 1 12 .3C10.5-2.1 7.3-2.1 4.3.9 2.2 3 1.5 7.7 1.5 7.7S.8 13.2.8 18.8v5.3c0 5.6.7 11.1.7 11.1s.7 4.7 2.8 6.8c3 3 6.9 2.9 8.7 3.2C19.2 45.6 34 45.8 34 45.8s13.5 0 23-.7c1.5 2.4 4.7 2.4 7.7-.6 2.1-2.1 2.8-6.8 2.8-6.8s.7-5.5.7-11.1v-5.3c0-5.6-.7-11.1-.7-11.6z" fill="rgba(0,0,0,.75)"/><path d="M27 33V13l18 10z" fill="#fff"/></svg></button></div>`;
}
/* Runtime anatomy uses layered SVGs; assets_muscles_front_back.svg is reference art only (not loaded here). */
const ANATOMY_ASSET_FRONT="./assets_muscle_layer_front.svg";
const ANATOMY_ASSET_BACK="./assets_muscle_layer_back.svg";
let anatomySvgCache={front:"",back:""};
function anatomyContainer(payload){return`<div class="anatomy-target" data-map="${encodeURIComponent(JSON.stringify(payload))}"></div>`}
function muscleTokensForZone(z){
  const M={
    chest:["pectoralis","serratus"],
    triceps:["triceps"],
    biceps:["biceps","brachialis"],
    frontShoulders:["anterior_deltoid","deltoid"],
    rearShoulders:["posterior_deltoid","lateral_deltoid","deltoid"],
    sideShoulders:["lateral_deltoid","deltoid"],
    back:["latissimus","trapezius","rhomboid","infraspinatus","teres","erector_spinae"],
    core:["rectus_abdominis","oblique","transverse_abdominis"],
    glutes:["gluteus"],
    quads:["rectus_femoris","vastus","sartoris"],
    hamstrings:["biceps_femoris","semitendinosus","semimembranosus"],
    calves:["gastrocnemius","soleus","tibialis","fibularis"],
    forearms:["brachioradialis","extensor","flexor","pronator","anconeus"],
    hips:["adductor","iliotibial","pectineus","gracilis"],
    upperBody:["pectoralis","deltoid","trapezius","latissimus","biceps","triceps","rhomboid","serratus","forearm","brachio"],
    lowerBody:["gluteus","quadr","rectus_femoris","vastus","hamstring","gastrocnemius","soleus","tibialis","adductor","sartorius","iliotibial"],
    fullBody:["pectoralis","deltoid","trapezius","latissimus","biceps","triceps","rectus_abdominis","oblique","gluteus","rectus_femoris","vastus","hamstring","gastrocnemius","soleus","adductor"]
  };
  return M[z]||[];
}
function hasToken(id,tokens){const s=(id||"").toLowerCase();return tokens.some(t=>s.includes(t.toLowerCase()))}
async function loadAnatomySvg(which){
  if(anatomySvgCache[which])return anatomySvgCache[which];
  const url=which==="front"?ANATOMY_ASSET_FRONT:ANATOMY_ASSET_BACK;
  const txt=await fetch(url,{cache:"no-store"}).then(r=>r.text());
  anatomySvgCache[which]=txt;
  return txt;
}
function prettyMuscleName(id){
  return (id||"").replace(/_/g," ").replace(/\b(l|r)\b/gi,"").replace(/\s+/g," ").trim().replace(/\b\w/g,m=>m.toUpperCase());
}
function tintAnatomySvg(svgText,intensity){
  const primary=intensity.primary||[],secondary=intensity.secondary||[],tertiary=intensity.tertiary||[],burn=intensity.burn||[];
  const isIdList=(arr)=>arr.some(x=>(x||"").includes("_")||["fullBody","upperBody","lowerBody","core"].includes(x));
  const pTokens=isIdList(primary)?[]:[...new Set(primary.flatMap(muscleTokensForZone))];
  const sTokens=isIdList(secondary)?[]:[...new Set(secondary.flatMap(muscleTokensForZone))];
  const tTokens=isIdList(tertiary)?[]:[...new Set(tertiary.flatMap(muscleTokensForZone))];
  const bTokens=isIdList(burn)?[]:[...new Set(burn.flatMap(muscleTokensForZone))];
  const pIds=new Set(isIdList(primary)?primary:[]);
  const sIds=new Set(isIdList(secondary)?secondary:[]);
  const tIds=new Set(isIdList(tertiary)?tertiary:[]);
  const bIds=new Set(isIdList(burn)?burn:[]);
  const doc=new DOMParser().parseFromString(svgText,"image/svg+xml");
  [...doc.querySelectorAll("[id]")].forEach(el=>{
    const id=el.id||"";
    const p=pIds.has(id)||hasToken(id,pTokens);
    const s=sIds.has(id)||hasToken(id,sTokens);
    const t=tIds.has(id)||hasToken(id,tTokens);
    const b=bIds.has(id)||hasToken(id,bTokens);
    let lvl=p?1:s?0.72:t?0.45:0;
    const hit=p||s||t;
    if(hit&&b){el.setAttribute("fill","#ffd740");el.setAttribute("fill-opacity",String(Math.max(0.45,lvl)))}
    else if(hit){el.setAttribute("fill","#00e676");el.setAttribute("fill-opacity",String(Math.max(0.35,lvl)))}
    else if(b){el.setAttribute("fill","#ff6b35");el.setAttribute("fill-opacity","0.65")}
    else {
      const base=el.getAttribute("fill");
      if(base&&base!=="none"){el.setAttribute("fill","#4a4e64");el.setAttribute("fill-opacity","0.2")}
    }
    if(hit||b){
      el.style.cursor="pointer";
      el.setAttribute("data-muscle-name",prettyMuscleName(id));
      el.setAttribute("data-muscle-id",id);
      el.setAttribute("data-intensity",p?"Primary":s?"Secondary":t?"Tertiary":"Burn");
    }
  });
  return new XMLSerializer().serializeToString(doc.documentElement);
}
let _anatomyObserver=null;
function setupAnatomyLazyObserver(){
  if(_anatomyObserver||typeof IntersectionObserver==="undefined")return;
  _anatomyObserver=new IntersectionObserver((entries)=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        const node=entry.target;
        _anatomyObserver.unobserve(node);
        hydrateAnatomyNode(node);
      }
    });
  },{rootMargin:"200px"});
}
async function hydrateAnatomyNode(node){
  const [frontSrc,backSrc]=await Promise.all([loadAnatomySvg("front"),loadAnatomySvg("back")]);
  const parsed=JSON.parse(decodeURIComponent(node.dataset.map||"%7B%7D"));
  const front=tintAnatomySvg(frontSrc,parsed);
  const back=tintAnatomySvg(backSrc,parsed);
  node.innerHTML=`<div class="row" style="justify-content:space-between;margin-bottom:6px"><div class="row" style="gap:6px"><button class="btn btn-sm btn-ghost anat-view active" data-view="both">Both</button><button class="btn btn-sm btn-ghost anat-view" data-view="front">Front</button><button class="btn btn-sm btn-ghost anat-view" data-view="back">Back</button></div><div style="font-size:11px;color:var(--text2)" class="anat-readout">Tap a highlighted muscle to inspect</div></div><div class="anatomy-grid" style="position:relative"><div class="anatomy-panel anat-front">${front}<div class="anatomy-lbl">FRONT</div></div><div class="anatomy-panel anat-back">${back}<div class="anatomy-lbl">BACK</div></div><div class="anat-tooltip" id="anat-tooltip" hidden></div></div>`;
  const setView=v=>{
    const f=node.querySelector(".anat-front"),b=node.querySelector(".anat-back");
    if(v==="front"){f.style.display="block";b.style.display="none";}
    else if(v==="back"){f.style.display="none";b.style.display="block";}
    else {f.style.display="block";b.style.display="block";}
    node.querySelectorAll(".anat-view").forEach(btn=>btn.classList.toggle("active",btn.dataset.view===v));
  };
  node.querySelectorAll(".anat-view").forEach(btn=>btn.onclick=()=>setView(btn.dataset.view));
  const read=node.querySelector(".anat-readout");
  const tooltip=node.querySelector(".anat-tooltip");
  const plan=todayPlanFiltered();
  node.querySelectorAll("[data-muscle-name]").forEach(el=>{
    const showInfo=()=>{
      const name=el.getAttribute("data-muscle-name");
      const intensity=el.getAttribute("data-intensity");
      const mid=el.getAttribute("data-muscle-id")||"";
      read.textContent=`${name} — ${intensity}`;
      const exs=exercisesTargetingMuscle(mid,plan.exs||[]);
      if(tooltip&&exs.length){
        const exList=exs.slice(0,4).map(e=>`<div class="anat-tip-ex"><span class="anat-tip-role">${e.role}</span> ${e.name}</div>`).join("");
        tooltip.innerHTML=`<div class="anat-tip-title">${name}</div>${exList}`;
        tooltip.hidden=false;
        const rect=el.getBoundingClientRect();
        const gridRect=node.querySelector(".anatomy-grid").getBoundingClientRect();
        tooltip.style.left=Math.min(Math.max(0,rect.left-gridRect.left+rect.width/2-70),gridRect.width-160)+"px";
        tooltip.style.top=Math.max(0,rect.top-gridRect.top-tooltip.offsetHeight-6)+"px";
      } else if(tooltip){
        tooltip.hidden=true;
      }
    };
    el.addEventListener("mouseenter",showInfo);
    el.addEventListener("click",(ev)=>{ev.stopPropagation();showInfo()});
    el.addEventListener("touchstart",()=>{showInfo()},{passive:true});
  });
  node.querySelector(".anatomy-grid").addEventListener("click",(ev)=>{
    if(!ev.target.closest("[data-muscle-name]")&&tooltip)tooltip.hidden=true;
  });
}
async function hydrateAnatomyTargets(scope=document){
  const nodes=[...scope.querySelectorAll(".anatomy-target")];
  if(!nodes.length)return;
  setupAnatomyLazyObserver();
  if(_anatomyObserver){
    nodes.forEach(n=>{
      if(!n.innerHTML.trim()||n.querySelector(".skeleton-load")){
        n.innerHTML=`<div class="skeleton-load" style="height:210px;border-radius:var(--radius-sm)"></div>`;
        _anatomyObserver.observe(n);
      } else {
        _anatomyObserver.observe(n);
      }
    });
    return;
  }
  for(const node of nodes) await hydrateAnatomyNode(node);
}
function mergeZones(plan){
  const out={primary:[],secondary:[],tertiary:[],burn:[]};
  (plan.exs||[]).forEach(ex=>{
    const m=exMuscles(ex.eid);
    out.primary.push(...m.primary);
    out.secondary.push(...m.secondary);
    out.tertiary.push(...m.tertiary);
    out.burn.push(...m.burn);
  });
  return out;
}
function getSafetyMode(){
  if(S.profile.sex!=="female")return "none";
  const life=((S.profile.prefs||{}).lifeStage||"general");
  const wm=((S.profile.prefs||{}).womenMode||"auto");
  const fa=S.goals.focusAreas||[];
  if(life==="pregnancy"||wm==="pregnancy"||fa.includes("Pregnancy Safe"))return "pregnancy";
  if(life==="postpartum"||wm==="postpartum"||fa.includes("Postpartum Recovery"))return "postpartum";
  return "none";
}
function postpartumMicroRoutine(dayIdx){
  const map={
    1:["90/90 breathing x 2 min","Wall posture slides 2x12","Dead bug breathing 2x8/side"],
    2:["Pelvic tilt breathing x 2 min","Bird dog 2x8/side","Band pull-aparts 2x15"],
    3:["Glute bridge hold 3x20s","Side plank (knees) 2x20s/side","Thoracic open-book 8/side"],
    4:["Cat-cow x 60s","Tall-kneel anti-rotation press 2x10/side","Scap push-up 2x10"],
    5:["Hip flexor stretch 2x40s/side","Face pulls 2x15","Diaphragm breathing x 2 min"],
    6:["Easy walk 15-20 min","Gentle mobility flow 8-10 min","Pelvic floor relaxation breathing 2 min"]
  };
  return map[dayIdx]||["Gentle walk + breathing reset"];
}
function bodyMapSVG(grow=[],burn=[]){
  const has=z=>grow.includes(z)||burn.includes(z);
  const color=z=>grow.includes(z)&&burn.includes(z)?"#ffd740":grow.includes(z)?"#00e676":burn.includes(z)?"#ff6b35":"#2a2a38";
  const p=(d,z)=>`<path d="${d}" fill="${color(z)}" opacity="${has(z)?0.95:0.2}" stroke="#202233" stroke-width="0.8"/>`;
  return `<svg viewBox="0 0 520 260" width="100%" height="210" role="img" aria-label="Anatomy heatmap">
    <rect x="0" y="0" width="520" height="260" rx="12" fill="#111320"/>
    <g transform="translate(70,18)">
      <path d="M70 20c0-12 10-20 22-20s22 8 22 20-10 22-22 22-22-10-22-22Zm-8 28c8-4 16-6 30-6s22 2 30 6l10 22 8 56-9 58-16 34H69L53 184l-9-58 8-56 10-22Z" fill="#25283a"/>
      ${p("M76 52c7-6 13-8 16-8s9 2 16 8l-3 22H79l-3-22Z","chest")}
      ${p("M80 76h24l5 26H75l5-26Z","core")}
      ${p("M74 103h36l-5 26H79l-5-26Z","core")}
      ${p("M58 56c5-5 9-7 14-7l4 21H57l1-14Z","frontShoulders")}
      ${p("M114 49c5 0 9 2 14 7l1 14h-19l4-21Z","frontShoulders")}
      ${p("M50 73h18l-3 28H49l1-28Z","biceps")}
      ${p("M116 73h18l1 28h-16l-3-28Z","biceps")}
      ${p("M49 101h16l-4 26H47l2-26Z","triceps")}
      ${p("M119 101h16l2 26h-14l-4-26Z","triceps")}
      ${p("M47 127h14l-6 22H45l2-22Z","forearms")}
      ${p("M123 127h14l2 22h-10l-6-22Z","forearms")}
      ${p("M78 130h32l6 20H72l6-20Z","hips")}
      ${p("M74 150h18l4 36H71l3-36Z","quads")}
      ${p("M96 150h18l3 36H92l4-36Z","quads")}
      ${p("M72 186h17l-2 30H69l3-30Z","calves")}
      ${p("M99 186h17l3 30h-18l-2-30Z","calves")}
      ${p("M45 50h94l0 168H45z","fullBody")}
      ${p("M45 50h94l0 96H45z","upperBody")}
      ${p("M69 130h50v88H69z","lowerBody")}
    </g>
    <g transform="translate(300,18)">
      <path d="M70 20c0-12 10-20 22-20s22 8 22 20-10 22-22 22-22-10-22-22Zm-8 28c8-4 16-6 30-6s22 2 30 6l10 22 8 56-9 58-16 34H69L53 184l-9-58 8-56 10-22Z" fill="#25283a"/>
      ${p("M78 50h30l8 18H70l8-18Z","rearShoulders")}
      ${p("M76 68h34l6 32H70l6-32Z","back")}
      ${p("M73 100h40l-3 28H76l-3-28Z","back")}
      ${p("M50 73h18l-3 28H49l1-28Z","triceps")}
      ${p("M116 73h18l1 28h-16l-3-28Z","triceps")}
      ${p("M47 127h14l-6 22H45l2-22Z","forearms")}
      ${p("M123 127h14l2 22h-10l-6-22Z","forearms")}
      ${p("M75 129h36l5 24H70l5-24Z","glutes")}
      ${p("M74 153h18l4 33H71l3-33Z","hamstrings")}
      ${p("M96 153h18l3 33H92l4-33Z","hamstrings")}
      ${p("M72 186h17l-2 30H69l3-30Z","calves")}
      ${p("M99 186h17l3 30h-18l-2-30Z","calves")}
      ${p("M45 50h94l0 168H45z","fullBody")}
      ${p("M45 50h94l0 96H45z","upperBody")}
      ${p("M69 130h50v88H69z","lowerBody")}
    </g>
    <text x="160" y="248" fill="#7f8193" font-size="11" text-anchor="middle">FRONT</text>
    <text x="390" y="248" fill="#7f8193" font-size="11" text-anchor="middle">BACK</text>
  </svg>`;
}

// ═══════════════════════════════════════════════════════════
//  64 PRESET PLANS  (goal×4  freq×2  dur×2  sex×2  exp×2)
// ═══════════════════════════════════════════════════════════
// Slot codes: HP=Heavy Push, HPL=Heavy Pull, HL=Heavy Lower, GL=Glute/Hip,
// SR=Speed Run, TR=Tempo Run, FB=Full Body, FBC=Full Body Circuit,
// HYP=Hyp Push, HYL=Hyp Pull, HYG=Hyp Legs, CT=Conditioning,
// PW=Power, HB=Hybrid

// Engine loaded from ./js/engine.js

// Adaptation loaded from ./js/engine.js

// State/Auth loaded from ./js/state.js

// ═══════════════════════════════════════════════════════════
//  ONBOARDING WIZARD
// ═══════════════════════════════════════════════════════════
function showOnboarding(){applyVisualTheme(true);document.getElementById("obScreen").classList.add("show");obStep=0;renderOB()}
function hideOnboarding(){document.getElementById("obScreen").classList.remove("show");document.getElementById("mainNav").style.display="";document.getElementById("app").style.display="";applyVisualTheme(false);startSync();render()}

const OB_BRAND_NEW="Brand New to Training";
const OB_GOAL_GROUPS=[
  ["Get stronger",[["Bench Press","Push power"],["Squat","Leg strength"],["Deadlift","Total-body pull"],["Powerlifting Total","All three lifts"]]],
  ["Run faster",[["5K Running","Speed & endurance"],["Run a Race (5K/10K/Half)","Train for a race"]]],
  ["Look & feel",[["Lose Weight","Burn fat, keep muscle"],["Build Muscle","Add size"],["Hourglass Shape","Waist & curves"],["Glute Shelf","Glute focus"],["Posture & Back Tone","Stand taller"],["Pilates Plus Tone","Low-impact tone"]]],
  ["Fit your life",[["General Fitness","Balanced all-around"],["Improve Conditioning","Work capacity"],["Home-Friendly Workouts","Minimal equipment"],["Pregnancy Safe","Gentle & safe"],["Postpartum Recovery","Rebuild gently"]]]
];
function obWantsNumbers(){
  const fa=S.goals.focusAreas||[];
  return["Bench Press","Squat","Deadlift","Powerlifting Total","5K Running","Run a Race (5K/10K/Half)"].some(g=>fa.includes(g));
}
function obStepList(){
  const steps=["goals","experience","schedule"];
  if(((S.profile.prefs||{}).uiMode||"")==="pro"&&obWantsNumbers())steps.push("numbers");
  steps.push("plan");
  return steps;
}
/** Everything the old wizard demanded up front (weight, maxes, times) now
    falls back to sane estimates that self-correct as the user logs. */
function obEnsureEstimates(){
  if(!S.profile.weight)S.profile.weight=180;
  if(!S.profile.startWt)S.profile.startWt=S.profile.weight;
  const fa=S.goals.focusAreas||[];const isPL=fa.includes("Powerlifting Total");
  if(!S.profile.bench1RM)S.profile.bench1RM=Math.round(S.profile.weight*.65);
  if(!S.profile.squat1RM)S.profile.squat1RM=Math.round(S.profile.weight*.85);
  if(!S.profile.dead1RM)S.profile.dead1RM=Math.round(S.profile.weight*1.2);
  if(!S.profile.run4mi)S.profile.run4mi=2400;
  if((fa.includes("Bench Press")||isPL)&&!S.goals.bench)S.goals.bench=S.profile.bench1RM+20;
  if((fa.includes("Squat")||isPL)&&!S.goals.squat)S.goals.squat=S.profile.squat1RM+30;
  if((fa.includes("Deadlift")||isPL)&&!S.goals.deadlift)S.goals.deadlift=S.profile.dead1RM+30;
  if((fa.includes("5K Running")||fa.includes("Run a Race (5K/10K/Half)"))&&!S.goals.fiveK)S.goals.fiveK=1200;
}
function renderOB(){
  const steps=obStepList();
  if(obStep>=steps.length)obStep=steps.length-1;
  const step=steps[obStep];
  const card=document.getElementById("obCard");
  const dots=steps.map((_,i)=>`<div class="ob-dot ${i<obStep?"done":""} ${i===obStep?"active":""}"></div>`).join("");
  const head=(title,sub)=>`<div class="ob-progress">${dots}</div><div class="ob-title">${title}</div><div class="ob-sub">${sub}</div>`;
  const navRow=(nextLabel="Continue")=>`<div class="row" style="margin-top:18px">${obStep>0?`<button class="btn btn-ghost" id="ob-back">Back</button>`:""}<button class="btn btn-fire" id="ob-next" style="flex:1">${nextLabel}</button></div>`;
  const bindNav=(onNext)=>{const b=document.getElementById("ob-back");if(b)b.onclick=()=>{obStep=Math.max(0,obStep-1);renderOB()};const n=document.getElementById("ob-next");if(n)n.onclick=onNext;};

  if(step==="goals"){
    const sel=S.goals.focusAreas||[];
    card.innerHTML=`${head("What are you training for?","Tap everything that matters. You can change this anytime — the program follows you.")}
      <div class="ob-choice ${sel.includes(OB_BRAND_NEW)?"selected":""}" id="ob-brand-new">
        <div class="ob-choice-title">I'm brand new — coach me from zero</div>
        <div class="ob-choice-sub">No experience needed. We start light, explain every movement, and build up as you log.</div>
      </div>
      ${OB_GOAL_GROUPS.map(([g,items])=>`<div class="ob-group">${g}</div><div class="ob-goal-grid">${items.map(([a,hint])=>`<div class="ob-goal ${sel.includes(a)?"selected":""}" data-g="${a}">${a}<span class="ob-goal-hint">${hint}</span></div>`).join("")}</div>`).join("")}
      ${navRow()}`;
    const bn=document.getElementById("ob-brand-new");bn.onclick=()=>bn.classList.toggle("selected");
    document.querySelectorAll(".ob-goal").forEach(el=>el.onclick=()=>el.classList.toggle("selected"));
    bindNav(()=>{
      const picked=[...document.querySelectorAll(".ob-goal.selected")].map(e=>e.dataset.g);
      if(document.getElementById("ob-brand-new").classList.contains("selected"))picked.unshift(OB_BRAND_NEW);
      S.goals.focusAreas=picked.length?picked:["General Fitness"];
      obStep++;renderOB();
    });
  } else if(step==="experience"){
    const em=Number((S.profile.prefs||{}).experienceMonths)||0;
    const brandNew=(S.goals.focusAreas||[]).includes(OB_BRAND_NEW);
    const curMode=(S.profile.prefs||{}).uiMode||((brandNew||em<6)?"coached":"pro");
    card.innerHTML=`${head("How experienced are you?","Sets your starting intensity — and how much detail the app shows.")}
      ${[[0,"New to training","Under 6 months of consistent training — or coming back from a long break."],[12,"Trained before","6–18 months — you know the main lifts."],[36,"Advanced","18+ months of structured training — you track your numbers."]].map(([v,t,s])=>`<div class="ob-choice ob-exp ${(v===0&&em<6)||(v===12&&em>=6&&em<18)||(v===36&&em>=18)?"selected":""}" data-v="${v}"><div class="ob-choice-title">${t}</div><div class="ob-choice-sub">${s}</div></div>`).join("")}
      <div class="ob-group">Your app style — switch anytime in Settings</div>
      <div class="ob-mode-grid">
        <div class="ob-choice ob-mode ${curMode==="coached"?"selected":""}" data-m="coached"><div class="ob-choice-title">Coached</div><div class="ob-choice-sub">Simple screens, plain language, one clear next step.</div></div>
        <div class="ob-choice ob-mode ${curMode==="pro"?"selected":""}" data-m="pro"><div class="ob-choice-title">Pro</div><div class="ob-choice-sub">Every number — percentages, e1RM trends, full data.</div></div>
      </div>
      <div style="margin-top:14px"><label>Bodyweight (optional)</label><input id="ob-wt" type="number" inputmode="decimal" value="${S.profile.weight||""}" placeholder="Estimates your starting weights until you log"></div>
      ${navRow()}`;
    let modeTouched=false;
    const expEls=[...document.querySelectorAll(".ob-exp")];
    const modeEls=[...document.querySelectorAll(".ob-mode")];
    const selectMode=m=>modeEls.forEach(x=>x.classList.toggle("selected",x.dataset.m===m));
    expEls.forEach(el=>el.onclick=()=>{expEls.forEach(x=>x.classList.remove("selected"));el.classList.add("selected");if(!modeTouched)selectMode(el.dataset.v==="0"?"coached":"pro");});
    modeEls.forEach(el=>el.onclick=()=>{modeTouched=true;selectMode(el.dataset.m);});
    bindNav(()=>{
      const exp=Number((expEls.find(x=>x.classList.contains("selected"))||{dataset:{v:"0"}}).dataset.v)||0;
      const mode=(modeEls.find(x=>x.classList.contains("selected"))||{dataset:{m:"coached"}}).dataset.m;
      const wt=Number(document.getElementById("ob-wt").value)||0;
      if(wt>0){S.profile.weight=wt;if(!S.profile.startWt)S.profile.startWt=wt;}
      S.profile.prefs={...(S.profile.prefs||{}),experienceMonths:exp,uiMode:mode};
      obStep++;renderOB();
    });
  } else if(step==="schedule"){
    const selDays=S.schedule.days||[1,2,3,4,5];
    const curSex=S.profile.onboarded?(S.profile.sex||"unspecified"):"unspecified";
    card.innerHTML=`${head("When can you train?","Real life wins — the program bends around your week, not the other way round.")}
      <label>Training days (tap to toggle)</label>
      <div class="row" style="gap:8px;margin-bottom:14px">${[1,2,3,4,5,6].map(d=>`<div class="day-toggle ${selDays.includes(d)?"on":""}" data-d="${d}">${DAYS[d].slice(0,3)}</div>`).join("")}</div>
      <div class="grid2">
        <div><label>Minutes per session</label><select id="ob-mins">${[30,45,60,75,90].map(m=>`<option value="${m}" ${S.schedule.sessionMin===m?"selected":""}>${m} min${m===30?" (quick)":""}</option>`).join("")}</select></div>
        <div><label>Session style</label><select id="ob-style"><option value="balanced" ${(S.profile.prefs||{}).style!=="burner"?"selected":""}>Balanced strength + cardio</option><option value="burner" ${(S.profile.prefs||{}).style==="burner"?"selected":""}>10–20 min burners</option></select></div>
      </div>
      <div style="margin-top:12px"><label>Equipment you have (optional — we auto-swap what you lack)</label>
        <div class="row" id="ob-eq-inv" style="gap:8px;flex-wrap:wrap;margin-top:6px">${[["barbell","Barbell"],["dumbbell","Dumbbells"],["kettlebell","Kettlebell"],["machine","Machines"],["bands","Bands"],["pullup_bar","Pull-up bar"],["bench","Bench"]].map(([k,l])=>{const inv=(S.profile.prefs||{}).equipmentInv;const on=Array.isArray(inv)?inv.includes(k):((S.profile.prefs||{}).equipment!=="home");return`<span class="eq-toggle" data-eq="${k}" data-on="${on?1:0}" style="padding:6px 11px;border-radius:8px;border:1px solid ${on?"var(--ice)":"var(--border)"};font-size:12px;cursor:pointer;${on?"background:var(--ice);color:#06202b":"color:var(--text2)"}">${l}</span>`}).join("")}</div></div>
      <div class="ob-group">Optional details</div>
      <div class="grid2">
        <div><label>Profile type</label><select id="ob-sex"><option value="unspecified" ${curSex==="unspecified"?"selected":""}>Prefer not to say</option><option value="female" ${curSex==="female"?"selected":""}>Woman</option><option value="male" ${curSex==="male"?"selected":""}>Man</option></select></div>
        <div><label>Life stage</label><select id="ob-life"><option value="general" ${((S.profile.prefs||{}).lifeStage||"general")==="general"?"selected":""}>General</option><option value="pregnancy" ${(S.profile.prefs||{}).lifeStage==="pregnancy"?"selected":""}>Pregnancy safe</option><option value="postpartum" ${(S.profile.prefs||{}).lifeStage==="postpartum"?"selected":""}>Postpartum (gentle core)</option></select></div>
      </div>
      <p class="ob-skip-note">That's it — no measurements, no max-testing. Anything else we need, we'll ask when it actually matters.</p>
      ${navRow()}`;
    document.querySelectorAll(".day-toggle").forEach(t=>t.onclick=()=>t.classList.toggle("on"));
    document.querySelectorAll(".eq-toggle").forEach(t=>t.onclick=()=>{const on=t.dataset.on==="1";t.dataset.on=on?"0":"1";t.style.background=on?"":"var(--ice)";t.style.color=on?"var(--text2)":"#06202b";t.style.borderColor=on?"var(--border)":"var(--ice)";});
    bindNav(()=>{
      const days=[...document.querySelectorAll(".day-toggle.on")].map(e=>+e.dataset.d);
      S.schedule.days=days.length?days:[1,3,5];
      S.schedule.sessionMin=Number(document.getElementById("ob-mins").value)||45;
      const inv=[...document.querySelectorAll(".eq-toggle")].filter(t=>t.dataset.on==="1").map(t=>t.dataset.eq);
      const eqStr=(inv.includes("barbell")||inv.includes("machine"))?"gym":"home";
      S.profile.sex=document.getElementById("ob-sex").value;
      S.profile.prefs={...(S.profile.prefs||{}),equipment:eqStr,equipmentInv:inv,style:document.getElementById("ob-style").value,lifeStage:document.getElementById("ob-life").value};
      obChosenPlan=null;obStep++;renderOB();
    });
  } else if(step==="numbers"){
    const fa=S.goals.focusAreas||[];
    const isPL=fa.includes("Powerlifting Total");
    const wantsBench=fa.includes("Bench Press")||isPL;
    const wantsSquat=fa.includes("Squat")||isPL;
    const wantsDead=fa.includes("Deadlift")||isPL;
    const wantsRun=fa.includes("5K Running")||fa.includes("Run a Race (5K/10K/Half)");
    card.innerHTML=`${head("Know your numbers?","All optional. Leave anything blank and we estimate from bodyweight, then self-correct as you log.")}
      ${wantsBench?`<div class="grid2" style="margin-bottom:10px"><div><label>Bench 1RM (lb)</label><input id="ob-b" type="number" value="${S.profile.bench1RM||""}" placeholder="e.g. 215"></div><div><label>Bench goal</label><input id="ob-bg" type="number" value="${S.goals.bench||""}" placeholder="e.g. 225"></div></div>`:""}
      ${wantsSquat?`<div class="grid2" style="margin-bottom:10px"><div><label>Squat 1RM (lb)</label><input id="ob-sq" type="number" value="${S.profile.squat1RM||""}" placeholder="e.g. 265"></div><div><label>Squat goal</label><input id="ob-sqg" type="number" value="${S.goals.squat||""}" placeholder="e.g. 315"></div></div>`:""}
      ${wantsDead?`<div class="grid2" style="margin-bottom:10px"><div><label>Deadlift 1RM (lb)</label><input id="ob-dl" type="number" value="${S.profile.dead1RM||""}" placeholder="e.g. 386"></div><div><label>Deadlift goal</label><input id="ob-dlg" type="number" value="${S.goals.deadlift||""}" placeholder="e.g. 405"></div></div>`:""}
      ${wantsRun?`<div class="grid2" style="margin-bottom:10px"><div><label>4-mile time (mm:ss)</label><input id="ob-run" value="${S.profile.run4mi?mmss(S.profile.run4mi):""}" placeholder="e.g. 35:57"></div><div><label>5K goal (mm:ss)</label><input id="ob-5kg" value="${S.goals.fiveK?mmss(S.goals.fiveK):""}" placeholder="e.g. 20:00"></div></div>`:""}
      ${navRow()}`;
    bindNav(()=>{
      const g=v=>Number((document.getElementById(v)||{}).value)||0;const gm=v=>parseMM((document.getElementById(v)||{}).value);
      if(wantsBench){if(g("ob-b"))S.profile.bench1RM=g("ob-b");if(g("ob-bg"))S.goals.bench=g("ob-bg");}
      if(wantsSquat){if(g("ob-sq"))S.profile.squat1RM=g("ob-sq");if(g("ob-sqg"))S.goals.squat=g("ob-sqg");}
      if(wantsDead){if(g("ob-dl"))S.profile.dead1RM=g("ob-dl");if(g("ob-dlg"))S.goals.deadlift=g("ob-dlg");}
      if(wantsRun){if(gm("ob-run"))S.profile.run4mi=gm("ob-run");if(gm("ob-5kg"))S.goals.fiveK=gm("ob-5kg");}
      obStep++;renderOB();
    });
  } else {
    obEnsureEstimates();
    const fa=S.goals.focusAreas||[];
    const recs=recommendedPlans(3);
    if(obChosenPlan==null||!recs.some(r=>r.id===obChosenPlan))obChosenPlan=recs.length?recs[0].id:0;
    const pid=obChosenPlan;const plan=PLANS[pid];const goal=plan.goal;
    const tDays=[...new Set(S.schedule.days||[1,2,3,4,5])].sort((a,b)=>a-b);
    const dayPreview=plan.slots.map((sl,i)=>{const d=tDays[i];return d!=null?`<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--border)"><span style="font-weight:600;font-size:12px">${DAYS[d]} (slot ${i+1})</span><span style="font-size:12px;color:var(--text2)">${mkDay(sl,1).focus.replace(" (DELOAD)","")}</span></div>`:""}).join("");
    const phaseLine=`${goalPhaseLabel(goal,1)} (wk 1-4) → ${goalPhaseLabel(goal,5)} (5-8) → ${goalPhaseLabel(goal,9)} (9-12) → ${goalPhaseLabel(goal,13)} (13${peakIsMaxTest(goal)?", max test":""}) · Deload wk 4 & 8`;
    const curPrimary=(S.profile.prefs||{}).primaryGoal||"";
    const recCards=recs.map(r=>`<div class="ob-rec" data-pid="${r.id}" style="border:1px solid ${r.id===pid?"var(--mint)":"var(--border)"};border-radius:12px;padding:11px 13px;margin-bottom:8px;cursor:pointer;${r.id===pid?"background:rgba(80,220,160,.07)":""}">
      <div style="display:flex;align-items:center;gap:8px"><span style="width:16px;height:16px;border-radius:50%;border:2px solid ${r.id===pid?"var(--mint)":"var(--border-lit)"};flex:none;${r.id===pid?"background:var(--mint)":""}"></span><span style="font-weight:600;font-size:13px;color:var(--text)">${r.plan.name}</span></div>
      <div style="font-size:11px;color:var(--text3);margin:5px 0 0 24px">Why this fits: ${r.why}</div></div>`).join("");
    card.innerHTML=`${head("Your program, matched","Scored against your goals, schedule, equipment, and experience. Pick the one that feels right.")}
      ${fa.length>1?`<div style="margin-bottom:12px"><label>Your #1 priority (when goals compete)</label><select id="ob-primary"><option value="">Auto — balance all goals</option>${fa.map(a=>`<option value="${a}" ${curPrimary===a?"selected":""}>${a}</option>`).join("")}</select></div>`:""}
      ${recCards}
      <div class="card" style="border-color:var(--border-lit);margin:6px 0 14px"><div style="font-size:11px;color:var(--text3);margin-bottom:8px">Week-1 preview · ${plan.slots.length} session${plan.slots.length!==1?"s":""}/week</div>
        ${dayPreview}
        <div style="margin-top:8px;font-size:10px;color:var(--text3)">${phaseLine}</div>
      </div>
      <div style="margin-bottom:12px"><label>What should we call you? (optional)</label><input id="ob-name" value="${S.profile.name||""}" placeholder="Your name" autocomplete="given-name"></div>
      <p style="font-size:12px;color:var(--text2);margin-bottom:12px">Weights auto-calculate and get smarter every time you log. Change plans anytime in Settings.</p>
      <div class="row" style="margin-top:8px"><button class="btn btn-ghost" id="ob-back">Back</button><button class="btn btn-mint" id="ob-generate" style="flex:1">Start my program</button></div>`;
    const prim=document.getElementById("ob-primary");
    if(prim)prim.onchange=()=>{S.profile.prefs={...(S.profile.prefs||{}),primaryGoal:prim.value||""};obChosenPlan=null;renderOB();};
    document.querySelectorAll(".ob-rec").forEach(el=>el.onclick=()=>{obChosenPlan=Number(el.dataset.pid);renderOB();});
    document.getElementById("ob-back").onclick=()=>{obStep=Math.max(0,obStep-1);renderOB()};
    document.getElementById("ob-generate").onclick=async()=>{
      const nm=(document.getElementById("ob-name").value||"").trim();
      if(nm)S.profile.name=nm;else if(!S.profile.name)S.profile.name="Athlete";
      S.planId=pid;
      S.profile.onboarded=true;
      await persist();
      hideOnboarding();
      toast(`You're set${nm?", "+nm:""}. "${plan.name}" starts now — first session is on your Today tab.`);
    };
  }
}

// ═══════════════════════════════════════════════════════════
//  RENDER — NAV
// ═══════════════════════════════════════════════════════════
function renderNavBanners(){
  const host=document.getElementById("navBanners");if(!host||!currentUser){if(host)host.innerHTML="";return}
  const parts=[];
  if(typeof navigator!=="undefined"&&!navigator.onLine)parts.push(`<div class="nav-banner nav-offline" role="status">You're offline — Firestore keeps changes on this device and syncs when you're back.</div>`);
  if(currentUser.emailVerified===false)parts.push(`<div class="nav-banner nav-verify" role="status">Verify your email for account recovery. <button type="button" class="btn btn-sm btn-ghost" id="nav-resend-verify">Resend</button> <button type="button" class="btn btn-sm btn-ghost" id="nav-refresh-verify">I've verified</button></div>`);
  host.innerHTML=parts.join("");
  const rs=document.getElementById("nav-resend-verify");
  if(rs)rs.onclick=async()=>{try{await currentUser.sendEmailVerification();toast("Verification email sent.")}catch(e){toast(e.message||"Could not resend.")}};
  const rv=document.getElementById("nav-refresh-verify");
  if(rv)rv.onclick=async()=>{try{await currentUser.reload();if(currentUser.emailVerified)toast("Email verified.");render()}catch(e){toast(e.message||"Could not refresh.")}};
}
const IC={
  cal:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
  users:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  target:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></svg>',
  chart:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3v18h18"/><path d="M7 14l4-4 3 3 5-6"/></svg>',
  pause:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="10" y1="5" x2="10" y2="19"/><line x1="14" y1="5" x2="14" y2="19"/></svg>',
  flask:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 2v7L4.5 19a2 2 0 0 0 1.8 3h11.4a2 2 0 0 0 1.8-3L14 9V2"/><path d="M8 2h8"/></svg>',
  gear:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h0a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h0a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v0a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
  run:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="17" cy="4" r="2"/><path d="M15 7l-4 3 2 4 4-2"/><path d="M11 10l-5 1 1 5-4 4"/><path d="M13 14l1 7"/></svg>',
  spark:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.8L20 10l-5.6 1.9L12 18l-2.4-6.1L4 10l6.1-1.2z"/></svg>'
};
const NAV_ICONS={
  train:`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 6.5a2 2 0 0 0-3 0L2 8l4.5 4.5M17.5 6.5a2 2 0 0 1 3 0L22 8l-4.5 4.5"/><path d="M2 12h20"/><path d="M6 12v4a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-4"/></svg>`,
  plan:`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/></svg>`,
  progress:`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M7 14l4-4 3 3 5-6"/></svg>`,
  you:`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 0 0-16 0"/></svg>`
};
function navTabs(){
  return[[TAB_TRAIN,"Today","Your session & log",NAV_ICONS.train],[TAB_PLAN,"Plan","Weekly schedule & block",NAV_ICONS.plan],[TAB_PROGRESS,"Progress","Trends, PRs & streaks",NAV_ICONS.progress],[TAB_YOU,"You","Profile, settings & community",NAV_ICONS.you]];
}
// One-glance training status on the Today tab: a reminder dot if today is a
// training day you haven't logged yet, a check once you've trained today.
function trainStatusBadge(cls){
  try{
    const today=iso(),trains=globalSessionIndexForDate(today)!==null,loggedToday=(S.logs||[]).some(l=>l.date===today);
    if(trains&&loggedToday)return`<span class="${cls} done" aria-hidden="true" style="position:absolute;top:4px;right:6px;font-size:10px;line-height:1;color:var(--mint)">✓</span>`;
    if(trains)return`<span class="${cls}" aria-hidden="true" title="Training day — not logged yet" style="position:absolute;top:5px;right:7px;width:8px;height:8px;border-radius:50%;background:var(--fire);box-shadow:0 0 0 2px var(--bg,#0e0f14)"></span>`;
  }catch(e){}
  return"";
}
/** Local training reminder (fires when the app opens; true push needs a
    server and is tracked in the launch report). */
function maybeTrainingReminder(){
  try{
    if(!(S.profile.prefs||{}).reminders)return;
    if(typeof Notification==="undefined"||Notification.permission!=="granted")return;
    if(isProgramPaused())return;
    const today=iso();
    if(sessionStorage.getItem("hw-reminded-"+today))return;
    if(globalSessionIndexForDate(today)===null)return;
    if((S.logs||[]).some(l=>l.date===today))return;
    const plan=todayPlanFiltered();if(!plan.exs.length)return;
    sessionStorage.setItem("hw-reminded-"+today,"1");
    const title="Time to train 💪";
    const body=`${(plan.focus||"Your session").replace(" (DELOAD)","")} · ${plan.exs.length} exercises is waiting.`;
    if(navigator.serviceWorker&&navigator.serviceWorker.ready){navigator.serviceWorker.ready.then(r=>r.showNotification(title,{body,icon:"./icons/icon-192.png"})).catch(()=>{try{new Notification(title,{body})}catch(e){}});}
    else{try{new Notification(title,{body})}catch(e){}}
  }catch(e){}
}
function closeTransientOverlays(){
  // Body-appended modal hosts (planner, calibration, run-test, summary) must
  // not survive tab navigation.
  document.querySelectorAll(".sp-host").forEach(h=>{try{h.remove()}catch(e){}});
}
function renderTabBar(){
  let bar=document.getElementById("tabBar");
  if(!bar){bar=document.createElement("nav");bar.id="tabBar";bar.className="tabbar";bar.setAttribute("aria-label","Primary");document.body.appendChild(bar)}
  const nav=document.getElementById("mainNav");
  bar.hidden=!nav||nav.style.display==="none";
  bar.innerHTML=navTabs().map(([id,lb,hint,ic])=>`<button class="tabbar-btn ${tab===id?"active":""}" data-t="${id}" type="button" aria-label="${lb}: ${hint}" ${tab===id?'aria-current="page"':""}><span class="tabbar-ic" aria-hidden="true">${ic}</span>${lb}${id===TAB_TRAIN?trainStatusBadge("tabbar-badge"):""}</button>`).join("");
  bar.querySelectorAll(".tabbar-btn").forEach(b=>b.onclick=()=>{triggerHaptic("light");closeTransientOverlays();const t=b.dataset.t;if(location.hash==="#"+t){tab=t;render();}else location.hash=t;});
}
function renderNav(){
  renderNavBanners();
  const el=document.getElementById("navInner");const w=S.program.week;
  el.innerHTML=`<div class="logo">Hybrid<span class="logo-tag">Training</span></div><button type="button" class="nav-search-btn" id="nav-global-search" aria-label="Open search" title="Search"><svg class="nav-search-svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg></button>`+navTabs().map(([id,lb,hint,ic])=>`<button class="nav-btn ${tab===id?"active":""}" data-t="${id}" type="button" aria-label="${lb}: ${hint}" ${tab===id?'aria-current="page"':""} style="position:relative"><span class="nav-ic" aria-hidden="true">${ic}</span><span class="nav-lb">${lb}</span>${id===TAB_TRAIN?trainStatusBadge("nav-train-status"):""}</button>`).join("")+
    `<div class="nav-pill" id="navPill">Week ${w}/13 · ${phaseName(w)}</div>`+
    `<span class="nav-sync-indicator ${typeof navigator!=="undefined"&&navigator.onLine?"online":"offline"}" id="navSyncInd" title="${typeof navigator!=="undefined"&&navigator.onLine?"Synced":"Offline"}">${typeof navigator!=="undefined"&&navigator.onLine?"●":"○"}</span>`;
  el.querySelectorAll(".nav-btn[data-t]").forEach(b=>b.onclick=()=>{const t=b.dataset.t;if(location.hash==="#"+t){tab=t;render();}else location.hash=t;});
  const gs=document.getElementById("nav-global-search");if(gs)gs.onclick=()=>openGlobalSearch();
  renderTabBar();
}

// ═══════════════════════════════════════════════════════════
//  RENDER — DASHBOARD
// ═══════════════════════════════════════════════════════════
function calcStrengthScore(){
  const p=S.profile||{};
  const lift=(Number(p.bench1RM)||0)+(Number(p.squat1RM)||0)+(Number(p.dead1RM)||0);
  const run=Math.max(0,2400-(Number(p.run4mi)||0));
  const consistency=Math.min(400,getStreak()*20+(S.logs||[]).slice(-30).length*2);
  return Math.round(Math.max(0,lift+run+consistency));
}
function warriorBadges(){
  const b=[];const st=getStreak();
  if(st>=3)b.push("🔥 Streak 3+");
  if(st>=7)b.push("🔥 Streak 7+");
  if(st>=14)b.push("💎 Streak 14+");
  if((S.logs||[]).length>=50)b.push("📝 50 Logs");
  if((S.logs||[]).length>=150)b.push("📝 150 Logs");
  if((S.logs||[]).length>=500)b.push("📝 500 Logs");
  if((Number(S.profile.bench1RM)||0)>=185)b.push("🏋️ Bench 185");
  if((Number(S.profile.squat1RM)||0)>=225)b.push("🏋️ Squat 225");
  if((Number(S.profile.dead1RM)||0)>=275)b.push("🏋️ Dead 275");
  if((Number(S.profile.bench1RM)||0)+(Number(S.profile.squat1RM)||0)+(Number(S.profile.dead1RM)||0)>=700)b.push("⚡ 700 Club");
  if((Number(S.profile.bench1RM)||0)+(Number(S.profile.squat1RM)||0)+(Number(S.profile.dead1RM)||0)>=1000)b.push("👑 1000 Club");
  const w=S.program.week||1;
  if(w>=13&&(S.logs||[]).length>=30)b.push("🏆 Block Complete");
  const xp=calcTotalXP();
  const lvl=calcWarriorLevel(xp);
  if(lvl>=5)b.push("⭐ Lvl 5+");
  if(lvl>=10)b.push("⭐ Lvl 10+");
  if(lvl>=20)b.push("💀 Lvl 20+");
  return b.slice(0,8);
}
function calcTotalXP(){
  let xp=0;
  for(const l of S.logs||[]){
    if(isRunExerciseName(l.exercise)){
      const pace=Number(l.aW)||0;
      const dur=Number(l.aR)||0;
      if(pace>0&&dur>0){
        const miles=isRunTempoStyle({reps:dur})?dur*(60/pace)/1.609344:dur*0.5;
        xp+=Math.round(Math.max(0,miles)*100);
      }
    }else{
      const vol=(Number(l.aS)||1)*(Number(l.aR)||0)*(Number(l.aW)||0);
      xp+=Math.round(Math.max(0,vol>0?vol:0));
    }
  }
  return xp;
}
function calcWarriorLevel(xp){
  if(xp<=0)return 1;
  return Math.min(99,Math.floor(Math.sqrt(xp/500))+1);
}
function xpForLevel(lvl){return(lvl-1)*(lvl-1)*500}
function allTimeBests(){
  const bests={};
  for(const l of S.logs||[]){
    if(isRunExerciseName(l.exercise))continue;
    const w=Number(l.aW)||0,r=Number(l.aR)||0;
    if(w<=0||r<=0)continue;
    const est=epley(w,r);
    const cur=bests[l.exercise];
    if(!cur||est>cur.est){bests[l.exercise]={est,weight:w,reps:r,date:l.date}}
  }
  return bests;
}
function generateProgressPdf(){
  const now=new Date();
  const monthName=now.toLocaleDateString(undefined,{month:"long",year:"numeric"});
  const y=now.getFullYear(),m=now.getMonth();
  const monthStart=`${y}-${String(m+1).padStart(2,"0")}-01`;
  const nextM=m===11?`${y+1}-01-01`:`${y}-${String(m+2).padStart(2,"0")}-01`;
  const monthLogs=(S.logs||[]).filter(l=>l.date>=monthStart&&l.date<nextM);
  const sessionDays=new Set(monthLogs.map(l=>l.date)).size;
  let totalVol=0,totalSets=0,totalRun=0;
  const byExercise={};
  for(const l of monthLogs){
    const s=Number(l.aS)||1,r=Number(l.aR)||0,w=Number(l.aW)||0;
    totalSets+=s;
    if(isRunExerciseName(l.exercise)){
      const miles=isRunTempoStyle({reps:r})?r*(60/w)/1.609344:r*0.5;
      totalRun+=miles;
    }else{
      totalVol+=s*r*w;
    }
    if(!byExercise[l.exercise])byExercise[l.exercise]={sets:0,bestW:0,bestR:0,bestEst:0};
    byExercise[l.exercise].sets+=s;
    const est=isRunExerciseName(l.exercise)?0:epley(w,r);
    if(est>byExercise[l.exercise].bestEst){byExercise[l.exercise].bestEst=est;byExercise[l.exercise].bestW=w;byExercise[l.exercise].bestR=r}
  }
  const bests=allTimeBests();
  const xp=calcTotalXP();
  const lvl=calcWarriorLevel(xp);
  const streak=getStreak();
  const p=S.profile;
  const exRows=Object.entries(byExercise).sort((a,b)=>b[1].sets-a[1].sets).slice(0,12).map(([name,d])=>{
    const run=isRunExerciseName(name);
    const best=run?"":`${d.bestW} lb × ${d.bestR} (est 1RM: ${Math.round(d.bestEst)} lb)`;
    return`<tr><td>${name}</td><td>${d.sets}</td><td>${best||"—"}</td></tr>`;
  }).join("");
  const prRows=[["Bench",p.bench1RM],["Squat",p.squat1RM],["Deadlift",p.dead1RM]].filter(([,v])=>v>0).map(([n,v])=>`<tr><td>${n}</td><td>${v} lb</td></tr>`).join("");
  const wl=(S.weightLog||[]).filter(w=>w.date>=monthStart&&w.date<nextM);
  const wtStart=wl.length?wl[0].wt:p.weight;
  const wtEnd=wl.length?wl[wl.length-1].wt:p.weight;
  const wtDelta=wtEnd-wtStart;
  const html=`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Hybrid Training — ${monthName} Report</title><style>
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:-apple-system,BlinkMacSystemFont,"Helvetica Neue",sans-serif;color:#1a1c24;background:#fff;padding:32px;max-width:720px;margin:0 auto;font-size:13px;line-height:1.6}
h1{font-size:22px;font-weight:800;margin-bottom:4px;color:#1a1c24}
.subtitle{font-size:12px;color:#5c6070;margin-bottom:24px}
.section{margin-bottom:24px}
.section-title{font-size:14px;font-weight:700;color:#1a1c24;border-bottom:2px solid #4e8cff;padding-bottom:4px;margin-bottom:12px}
.stats-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:20px}
.stat-card{background:#f4f5f9;border-radius:10px;padding:14px;text-align:center}
.stat-val{font-size:20px;font-weight:800;color:#1a1c24}
.stat-label{font-size:10px;color:#5c6070;text-transform:uppercase;letter-spacing:.04em;margin-top:2px}
table{width:100%;border-collapse:collapse;font-size:12px}
th{text-align:left;font-weight:700;font-size:10px;color:#5c6070;text-transform:uppercase;letter-spacing:.04em;padding:6px 8px;border-bottom:2px solid #e0e2ea}
td{padding:6px 8px;border-bottom:1px solid #ecedf2}
.footer{margin-top:32px;text-align:center;font-size:10px;color:#8b8b9a;border-top:1px solid #e0e2ea;padding-top:12px}
.badge{display:inline-block;background:#f0f8ff;color:#4e8cff;border-radius:6px;padding:2px 8px;font-size:10px;font-weight:700;margin:2px}
@media print{body{padding:16px}button{display:none!important}}
</style></head><body>
<h1>Monthly Progress Report</h1>
<div class="subtitle">${monthName} · Week ${S.program.week}/13 · Level ${lvl} · ${xp.toLocaleString()} XP</div>
<div class="stats-grid">
  <div class="stat-card"><div class="stat-val">${sessionDays}</div><div class="stat-label">Training days</div></div>
  <div class="stat-card"><div class="stat-val">${totalSets}</div><div class="stat-label">Total sets</div></div>
  <div class="stat-card"><div class="stat-val">${totalVol>0?(totalVol>=1000?Math.round(totalVol/1000)+"k":Math.round(totalVol)):"0"}</div><div class="stat-label">Volume (lb)</div></div>
  <div class="stat-card"><div class="stat-val">${totalRun>0?totalRun.toFixed(1):"0"}</div><div class="stat-label">Miles run</div></div>
  <div class="stat-card"><div class="stat-val">${streak}</div><div class="stat-label">Current streak</div></div>
  <div class="stat-card"><div class="stat-val">${wtDelta>0?"+":""}${wtDelta.toFixed(1)} lb</div><div class="stat-label">Weight change</div></div>
</div>
${prRows?`<div class="section"><div class="section-title">Current 1RM Profile</div><table><thead><tr><th>Lift</th><th>Estimated 1RM</th></tr></thead><tbody>${prRows}</tbody></table></div>`:""}
${exRows?`<div class="section"><div class="section-title">Exercise Breakdown</div><table><thead><tr><th>Exercise</th><th>Sets</th><th>Best performance</th></tr></thead><tbody>${exRows}</tbody></table></div>`:""}
${wl.length?`<div class="section"><div class="section-title">Body Weight Trend</div><p style="font-size:12px;color:#3d4150">Started: ${wtStart} lb → Current: ${wtEnd} lb (${wtDelta>0?"+":""}${wtDelta.toFixed(1)} lb)</p></div>`:""}
<div class="section"><div class="section-title">Badges</div><div>${warriorBadges().map(x=>`<span class="badge">${x}</span>`).join("")||"<span style='font-size:12px;color:#5c6070'>No badges yet — keep training!</span>"}</div></div>
<div class="footer">Generated by Hybrid Training · ${new Date().toLocaleDateString()} · hybridtraining.app</div>
<div style="text-align:center;margin-top:16px"><button onclick="window.print()" style="padding:10px 24px;border:none;border-radius:8px;background:#4e8cff;color:#fff;font-size:13px;font-weight:700;cursor:pointer">Print / Save as PDF</button></div>
</body></html>`;
  const win=window.open("","_blank","width=800,height=900");
  if(win){win.document.write(html);win.document.close()}
  else{toast("Pop-up blocked — allow pop-ups for this site.")}
}
function nextScheduledDayTeaser(){
  for(let k=1;k<14;k++){
    const ds=addCalendarDaysIso(iso(),k);
    const pl=rollingPlanForDate(ds);
    if(!pl.exs.length)continue;
    const dow=parseIsoNoon(ds).getDay();
    const when=k===1?"Tomorrow":DAYS[dow];
    const focus=(pl.focus||"Training").split("·")[0].trim().slice(0,40);
    return`Next: ${when} — ${focus}`;
  }
  return"";
}
function calcLifetimeVolume(){
  let vol=0;
  for(const l of S.logs||[]){
    if(!l||!l.exercise)continue;
    if(isRunExerciseName(l.exercise))continue;
    const sets=Number(l.aS)||1;
    const reps=Number(l.aR)||0;
    const weight=Number(l.aW)||0;
    if(weight<=0||reps<=0)continue;
    const nm=String(l.exercise).toLowerCase();
    if(/plank|hold|carry|sec|stretch|mobility|breath|nap|sleep|walk|stand|mountain.?climb/.test(nm))continue;
    vol+=sets*reps*weight;
  }
  return Math.round(vol);
}
const VOLUME_MILESTONES=[
  {threshold:100000,label:"100K",title:"100,000 Pounds Lifted!",body:"You've moved fifty tons of iron. That's more than most people lift in a lifetime. The grind is real — and so are the results.",medal:"🥉"},
  {threshold:500000,label:"500K",title:"Half a Million Pounds!",body:"500,000 lb of total volume. You are not just training — you are engineering your body. Elite-level commitment.",medal:"🥈"},
  {threshold:1000000,label:"1M",title:"ONE MILLION POUNDS LIFTED!",body:"1,000,000 lb. You've joined a club that most athletes never reach. This is a legacy achievement — carved in iron, rep by rep.",medal:"🥇"}
];
async function checkVolumeMilestones(){
  const vol=calcLifetimeVolume();
  const shown=new Set((S.profile.prefs||{}).volumeMilestonesShown||[]);
  for(const m of VOLUME_MILESTONES){
    if(vol>=m.threshold&&!shown.has(m.label)){
      shown.add(m.label);
      S.profile.prefs={...(S.profile.prefs||{}),volumeMilestonesShown:[...shown]};
      await persist();
      celebrateFinish();
      setTimeout(()=>showCustomModal(`${m.medal} ${m.title}`,m.body,{confirmLabel:"Let's go!",cancelLabel:"Close"}),600);
      return;
    }
  }
}
function ghostDataForExercise(eid,dateIso){
  const e=exById(eid);
  const name=e?e.name:eid;
  const d=parseIsoNoon(dateIso);
  d.setDate(d.getDate()-28);
  const ghostIso=isoFromDate(d);
  const ghost=(S.logs||[]).filter(l=>l.date===ghostIso&&l.exercise===name);
  if(!ghost.length)return null;
  return ghost;
}
function ghostLineHtml(eid,dateIso){
  if(!ghostModeOn)return"";
  const logs=ghostDataForExercise(eid,dateIso);
  if(!logs||!logs.length)return`<div class="ghost-line"><span class="ghost-label">👻 4 wks ago:</span> <span class="ghost-val">No data</span></div>`;
  const parts=logs.map(l=>{
    if(isRunExerciseName(l.exercise))return`${l.aR} @ ${formatRunPaceLabel(l.aW)}`;
    return`${l.aR}×${formatLoadLbText(l.aW)}`;
  });
  return`<div class="ghost-line"><span class="ghost-label">👻 4 wks ago:</span> <span class="ghost-val">${parts.join(" · ")}</span></div>`;
}
function completedBlockBadges(){
  const badges=[];
  const completed=(S.profile.prefs||{}).completedBlocks||[];
  for(const b of completed){
    badges.push({label:`🏅 ${b.planName||"Block"} Complete`,date:b.date,svg:`<svg width="32" height="32" viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="none" stroke="var(--gold)" stroke-width="2"/><circle cx="16" cy="16" r="10" fill="var(--gold)" opacity=".15"/><text x="16" y="20" text-anchor="middle" font-size="14" fill="var(--gold)">🏅</text></svg>`});
  }
  return badges;
}
function awardBlockCompletionBadge(){
  const w=S.program.week;
  if(w<13)return false;
  const wk13Logs=(S.logs||[]).filter(l=>l.week===13);
  if(wk13Logs.length<3)return false;
  const completed=(S.profile.prefs||{}).completedBlocks||[];
  const plan=PLANS[S.planId!=null?S.planId:0];
  const planName=plan?plan.name:"13-Week Block";
  const already=completed.some(b=>b.start===S.program.start&&b.planId===S.planId);
  if(already)return false;
  completed.push({planId:S.planId,planName,start:S.program.start,date:iso()});
  S.profile.prefs={...(S.profile.prefs||{}),completedBlocks:completed};
  return true;
}
const DAILY_QUOTES=[
  "The only bad workout is the one that didn't happen.",
  "Discipline is choosing between what you want now and what you want most.",
  "Your body can stand almost anything. It's your mind that you have to convince.",
  "The iron never lies to you. Two hundred pounds is always two hundred pounds.",
  "Strength does not come from winning. Your struggles develop your strengths.",
  "The pain you feel today will be the strength you feel tomorrow.",
  "Success isn't always about greatness. It's about consistency.",
  "Don't wish it were easier. Wish you were better.",
  "The difference between a successful person and others is not lack of strength, but rather lack of will.",
  "Sweat is fat crying.",
  "Fall in love with the process and the results will come.",
  "Champions are made when nobody is watching.",
  "The body achieves what the mind believes.",
  "Every rep counts. Every set matters. Every session builds the person you want to become.",
  "You don't have to be extreme, just consistent.",
  "Train like you've never won. Perform like you've never lost.",
  "Iron sharpens iron. The bar doesn't care about your excuses.",
  "Your future self is watching you right now through memories. Make them proud.",
  "The last three or four reps is what makes the muscle grow.",
  "Hard work beats talent when talent doesn't work hard.",
  "The resistance that you fight physically in the gym strengthens you everywhere else."
];
function dailyQuote(){
  const dayNum=Math.floor(Date.now()/(864e5));
  return DAILY_QUOTES[dayNum%DAILY_QUOTES.length];
}
/* ═══════════════════════════════════════════════════════════════════
   COMMUNITY / SOCIAL
   - Opt-in community profile (anonymous handle, public stats)
   - Live Firestore leaderboards (bench, squat, deadlift, volume, miles, level)
   - Motivation wall: 280-char posts with hearts
   - All cloud writes require explicit opt-in via S.profile.prefs.community
   ═══════════════════════════════════════════════════════════════════ */
let _socialCache={profiles:null,posts:null,fetchedAt:0,leaderTab:"hybrid"};
let _socialUnsubProfiles=null,_socialUnsubPosts=null;
function communityOptedIn(){return!!(((S.profile||{}).prefs||{}).community&&((S.profile||{}).prefs||{}).communityHandle)}
function communityHandle(){return(((S.profile||{}).prefs||{}).communityHandle||"").trim()}
function safeHandle(s){return String(s||"").trim().replace(/[^a-zA-Z0-9 _.-]/g,"").slice(0,24)}
function bestEpleyForExercise(aliases){
  const set=new Set(aliases.map(a=>a.toLowerCase()));
  let best=0;
  for(const l of S.logs||[]){
    if(!l||!l.exercise||!set.has(String(l.exercise).toLowerCase()))continue;
    const w=Number(l.aW)||0,r=Number(l.aR)||0;
    if(w<=0||r<=0)continue;
    const e=epley(w,r);
    if(e>best)best=e;
  }
  return Math.round(best);
}
function monthVolume(){
  const now=new Date();
  const y=now.getFullYear(),m=now.getMonth();
  const monthStart=`${y}-${String(m+1).padStart(2,"0")}-01`;
  const nextM=m===11?`${y+1}-01-01`:`${y}-${String(m+2).padStart(2,"0")}-01`;
  let v=0;
  for(const l of S.logs||[]){
    if(!l||!l.exercise||l.date<monthStart||l.date>=nextM)continue;
    if(isRunExerciseName(l.exercise))continue;
    const sets=Number(l.aS)||1,reps=Number(l.aR)||0,wt=Number(l.aW)||0;
    if(wt<=0||reps<=0)continue;
    v+=sets*reps*wt;
  }
  return Math.round(v);
}
function monthRunMiles(){
  const now=new Date();
  const y=now.getFullYear(),m=now.getMonth();
  const monthStart=`${y}-${String(m+1).padStart(2,"0")}-01`;
  const nextM=m===11?`${y+1}-01-01`:`${y}-${String(m+2).padStart(2,"0")}-01`;
  let miles=0;
  for(const l of S.logs||[]){
    if(!l||!l.exercise||l.date<monthStart||l.date>=nextM)continue;
    if(!isRunExerciseName(l.exercise))continue;
    const pace=Number(l.aW)||0,dur=Number(l.aR)||0;
    if(pace<=0||dur<=0)continue;
    miles+=isRunTempoStyle({reps:dur})?dur*(60/pace)/1.609344:dur*0.5;
  }
  return Math.round(miles*10)/10;
}
function buildCommunityProfileSnapshot(){
  const handle=communityHandle();
  const xp=calcTotalXP();
  const level=calcWarriorLevel(xp);
  const streak=typeof getStreak==="function"?getStreak():0;
  const bench=bestEpleyForExercise(["Barbell Bench Press","Bench Press","Bench"]);
  const squat=bestEpleyForExercise(["Back Squat","Squat"]);
  const dead=bestEpleyForExercise(["Conventional Deadlift","Deadlift","Sumo Deadlift","Trap Bar Deadlift"]);
  const monVol=monthVolume();
  const monMi=monthRunMiles();
  const sex=((S.profile||{}).sex)||"unspecified";
  const totalHybrid=bench+squat+dead;
  return{
    handle:safeHandle(handle)||"Athlete",
    sex:sex==="female"||sex==="male"?sex:"other",
    level:Math.max(1,Math.min(99,level)),
    xp:Math.max(0,xp),
    streak:Math.max(0,streak),
    bench1RM:bench,
    squat1RM:squat,
    deadlift1RM:dead,
    hybridTotal:totalHybrid,
    monthVolume:monVol,
    monthMiles:monMi,
    updatedAt:Date.now()
  };
}
async function communityPublishProfile(){
  if(!fbDb||!currentUser||!communityOptedIn())return false;
  try{
    const snap=buildCommunityProfileSnapshot();
    snap.uid=currentUser.uid;
    await fbDb.collection("community").doc(currentUser.uid).set(snap,{merge:true});
    return true;
  }catch(e){console.warn("communityPublishProfile",e&&e.message);return false}
}
async function communityRemoveProfile(){
  if(!fbDb||!currentUser)return;
  try{await fbDb.collection("community").doc(currentUser.uid).delete()}catch(e){console.warn("communityRemoveProfile",e&&e.message)}
}
async function communityPostMessage(text){
  if(!fbDb||!currentUser||!communityOptedIn())return false;
  const msg=String(text||"").trim().slice(0,280);
  if(!msg)return false;
  try{
    const id=(typeof crypto!=="undefined"&&crypto.randomUUID)?crypto.randomUUID():("p_"+Date.now()+"_"+Math.random().toString(36).slice(2,8));
    await fbDb.collection("community_posts").doc(id).set({
      id,uid:currentUser.uid,handle:safeHandle(communityHandle())||"Athlete",
      text:msg,hearts:0,heartedBy:[],createdAt:Date.now()
    });
    return true;
  }catch(e){console.warn("communityPostMessage",e&&e.message);toast("Couldn't post — check connection.");return false}
}
async function communityHeartPost(postId){
  if(!fbDb||!currentUser||!communityOptedIn())return;
  try{
    const ref=fbDb.collection("community_posts").doc(postId);
    await fbDb.runTransaction(async t=>{
      const doc=await t.get(ref);
      if(!doc.exists)return;
      const d=doc.data()||{};
      const heartedBy=Array.isArray(d.heartedBy)?d.heartedBy:[];
      const uid=currentUser.uid;
      const idx=heartedBy.indexOf(uid);
      if(idx>=0){heartedBy.splice(idx,1);t.update(ref,{heartedBy,hearts:Math.max(0,heartedBy.length)})}
      else{heartedBy.push(uid);t.update(ref,{heartedBy,hearts:heartedBy.length})}
    });
  }catch(e){console.warn("communityHeartPost",e&&e.message)}
}
async function communityDeletePost(postId){
  if(!fbDb||!currentUser)return;
  try{
    const ref=fbDb.collection("community_posts").doc(postId);
    const doc=await ref.get();
    if(!doc.exists)return;
    if((doc.data()||{}).uid!==currentUser.uid){toast("You can only delete your own posts.");return}
    await ref.delete();
  }catch(e){console.warn("communityDeletePost",e&&e.message)}
}
function stopSocialSubs(){
  if(_socialUnsubProfiles){try{_socialUnsubProfiles()}catch{}_socialUnsubProfiles=null}
  if(_socialUnsubPosts){try{_socialUnsubPosts()}catch{}_socialUnsubPosts=null}
}
function startSocialSubs(){
  if(_socialUnsubProfiles||_socialUnsubPosts)return; // already subscribed (avoid re-render loop)
  if(!fbDb||offlineMode)return;
  try{
    _socialUnsubProfiles=fbDb.collection("community").limit(200).onSnapshot(snap=>{
      const list=[];snap.forEach(d=>{const v=d.data()||{};if(v&&v.handle)list.push(v)});
      _socialCache.profiles=list;_socialCache.fetchedAt=Date.now();
      if(socialViewActive())mountSocialTab();
    },err=>{console.warn("community sub",err&&err.message)});
  }catch(e){console.warn("startSocialSubs profiles",e&&e.message)}
  try{
    _socialUnsubPosts=fbDb.collection("community_posts").orderBy("createdAt","desc").limit(50).onSnapshot(snap=>{
      const list=[];snap.forEach(d=>list.push(d.data()||{}));
      _socialCache.posts=list;
      if(socialViewActive())mountSocialTab();
    },err=>{console.warn("community_posts sub",err&&err.message)});
  }catch(e){console.warn("startSocialSubs posts",e&&e.message)}
}
function sortedLeaderboard(metric){
  const profiles=(_socialCache.profiles||[]).slice();
  profiles.sort((a,b)=>(Number(b[metric])||0)-(Number(a[metric])||0));
  return profiles.slice(0,20);
}
function leaderboardRowsHtml(metric,unitLb){
  const list=sortedLeaderboard(metric);
  if(!list.length)return`<div class="social-empty">No community data yet — be the first to share your stats!</div>`;
  const myUid=currentUser?currentUser.uid:"";
  return list.map((p,i)=>{
    const v=Number(p[metric])||0;
    const display=unitLb?`${Math.round(v)} ${massUnitLabel()}`:metric==="monthMiles"?`${v} mi`:metric==="level"?`Lv ${v}`:metric==="streak"?`${v}d`:`${v}`;
    const me=p.uid===myUid;
    const medal=i===0?"🥇":i===1?"🥈":i===2?"🥉":`${i+1}`;
    return`<div class="lb-row ${me?"lb-me":""}"><span class="lb-rank">${medal}</span><span class="lb-handle">${(p.handle||"Athlete").replace(/</g,"&lt;")}${me?' <span class="lb-me-tag">you</span>':""}</span><span class="lb-meta">Lv ${p.level||1}${p.sex==="female"?" · ♀":p.sex==="male"?" · ♂":""}</span><span class="lb-val">${display}</span></div>`;
  }).join("");
}
function leaderboardCardHtml(){
  const tabs=[
    ["hybrid","Hybrid Total","hybridTotal",true],
    ["bench","Bench 1RM","bench1RM",true],
    ["squat","Squat 1RM","squat1RM",true],
    ["deadlift","Deadlift 1RM","deadlift1RM",true],
    ["volume","Month Volume","monthVolume",true],
    ["miles","Month Miles","monthMiles",false],
    ["level","Warrior Level","level",false],
    ["streak","Current Streak","streak",false]
  ];
  const cur=tabs.find(t=>t[0]===_socialCache.leaderTab)||tabs[0];
  return`<div class="card section social-leaderboard-card">
    <div class="card-h"><h2>🏆 Live Leaderboards</h2></div>
    <div class="lb-tabs">${tabs.map(([id,lb])=>`<button type="button" class="lb-tab ${_socialCache.leaderTab===id?"on":""}" data-lb="${id}">${lb}</button>`).join("")}</div>
    <div class="lb-rows" id="lb-rows" data-metric="${cur[2]}" data-unit="${cur[3]?"1":"0"}">${leaderboardRowsHtml(cur[2],cur[3])}</div>
  </div>`;
}
function feedPostsHtml(){
  const posts=_socialCache.posts||[];
  if(!posts.length)return`<div class="social-empty">No motivation messages yet — drop the first one!</div>`;
  const myUid=currentUser?currentUser.uid:"";
  return posts.map(p=>{
    const heartedBy=Array.isArray(p.heartedBy)?p.heartedBy:[];
    const liked=myUid&&heartedBy.indexOf(myUid)>=0;
    const ago=postAgo(Number(p.createdAt)||Date.now());
    const own=p.uid===myUid;
    return`<div class="feed-post" data-pid="${p.id}">
      <div class="feed-post-head"><span class="feed-handle">${(p.handle||"Athlete").replace(/</g,"&lt;")}</span><span class="feed-ago">${ago}</span>${own?`<button type="button" class="feed-del" data-pid="${p.id}" title="Delete">×</button>`:""}</div>
      <div class="feed-body">${(p.text||"").replace(/</g,"&lt;").replace(/\n/g,"<br>")}</div>
      <div class="feed-foot"><button type="button" class="feed-heart ${liked?"liked":""}" data-pid="${p.id}" aria-label="React">${liked?"❤️":"🤍"} ${heartedBy.length||0}</button></div>
    </div>`;
  }).join("");
}
function postAgo(ts){
  const s=Math.max(0,Math.floor((Date.now()-ts)/1000));
  if(s<60)return`${s}s ago`;
  if(s<3600)return`${Math.floor(s/60)}m ago`;
  if(s<86400)return`${Math.floor(s/3600)}h ago`;
  return`${Math.floor(s/86400)}d ago`;
}
function refreshSocialLeaderboards(){
  const rows=document.getElementById("lb-rows");
  if(!rows)return;
  const metric=rows.dataset.metric||"hybridTotal";
  const unit=rows.dataset.unit==="1";
  rows.innerHTML=leaderboardRowsHtml(metric,unit);
}
function refreshSocialFeed(){
  const feed=document.getElementById("social-feed");
  if(!feed)return;
  feed.innerHTML=feedPostsHtml();
  bindFeedRowHandlers();
}
function bindFeedRowHandlers(){
  document.querySelectorAll(".feed-heart").forEach(b=>{
    b.onclick=async()=>{
      if(!communityOptedIn()){toast("Join the community below to react.");return}
      triggerHaptic("light");
      await communityHeartPost(b.dataset.pid);
    };
  });
  document.querySelectorAll(".feed-del").forEach(b=>{
    b.onclick=async()=>{
      const ok=await showCustomModal("Delete post?","This will permanently remove your message from the community.",{confirmLabel:"Delete",cancelLabel:"Keep"});
      if(!ok)return;
      await communityDeletePost(b.dataset.pid);
    };
  });
}
function renderSocial(){
  if(!currentUser&&!offlineMode){
    return`<div class="social-shell"><div class="social-header"><h1 class="social-title">Community</h1><p class="social-subtitle">Sign in to connect with other hybrid athletes.</p></div></div>`;
  }
  if(offlineMode){
    return`<div class="social-shell"><div class="social-header"><h1 class="social-title">Community</h1><p class="social-subtitle">Community features need an internet connection.</p></div><div class="card section" style="text-align:center;padding:24px"><div style="font-size:28px;margin-bottom:8px">📡</div><p style="font-size:13px;color:var(--text2)">You're working offline. Sign in with cloud sync to access the global community.</p></div></div>`;
  }
  const optedIn=communityOptedIn();
  const handle=communityHandle();
  const myProfile=optedIn?(_socialCache.profiles||[]).find(p=>p.uid===(currentUser&&currentUser.uid)):null;
  const myStats=buildCommunityProfileSnapshot();
  const totalAthletes=(_socialCache.profiles||[]).length;
  return`<div class="social-shell">
    <div class="social-header"><h1 class="social-title">Community</h1><p class="social-subtitle">Global hybrid athletes training together. ${totalAthletes>0?`<b>${totalAthletes}</b> athletes connected.`:"Be the first to join."}</p></div>

    ${optedIn?`
      <div class="card section community-me-card">
        <div class="community-me-head">
          <div><div class="community-me-handle">${handle.replace(/</g,"&lt;")}</div><div class="community-me-tag">Lv ${myStats.level} · ${myStats.streak}d streak</div></div>
          <button type="button" class="btn btn-sm btn-ghost" id="community-edit">Edit handle</button>
        </div>
        <div class="community-me-stats">
          <div><div class="cm-val">${myStats.bench1RM||"—"}</div><div class="cm-lab">Bench 1RM</div></div>
          <div><div class="cm-val">${myStats.squat1RM||"—"}</div><div class="cm-lab">Squat 1RM</div></div>
          <div><div class="cm-val">${myStats.deadlift1RM||"—"}</div><div class="cm-lab">Deadlift 1RM</div></div>
          <div><div class="cm-val">${myStats.monthMiles||0}</div><div class="cm-lab">Mo Miles</div></div>
        </div>
        <div class="community-me-actions">
          <button type="button" class="btn btn-sm btn-secondary-solid" id="community-refresh">↻ Push my stats</button>
          <button type="button" class="btn btn-sm btn-ghost" id="community-leave">Leave community</button>
        </div>
      </div>
    `:`
      <div class="card section community-join-card">
        <div class="community-join-icon">🤝</div>
        <h3 class="community-join-title">Join the Hybrid Community</h3>
        <p class="community-join-desc">Pick a handle and share your training stats anonymously. Compare on leaderboards, motivate other athletes, and earn community recognition.</p>
        <div class="community-join-form">
          <input type="text" id="community-handle-input" class="input-sm" placeholder="Your handle (e.g. SteelMike)" maxlength="24" autocomplete="off">
          <button type="button" class="btn btn-cta btn-block" id="community-join">Join community</button>
        </div>
        <div class="community-privacy-note">Your handle and stats become visible to other users. Your email, real name, body weight, and notes stay private.</div>
      </div>
    `}

    ${leaderboardCardHtml()}

    <div class="card section social-feed-card">
      <div class="card-h"><h2>💬 Motivation Wall</h2></div>
      ${optedIn?`
        <div class="feed-composer">
          <textarea id="feed-input" maxlength="280" rows="2" placeholder="Drop motivation, share a PR, or hype the squad…"></textarea>
          <div class="feed-composer-row"><span class="feed-charcount" id="feed-count">0/280</span><button type="button" class="btn btn-sm btn-cta" id="feed-post">Post</button></div>
        </div>
      `:`<div class="feed-locked">Join the community above to post & react.</div>`}
      <div class="feed-list" id="social-feed">${feedPostsHtml()}</div>
    </div>

    <div class="card section social-challenge-card community-info-card">
      <div class="social-challenge-badge">🏅</div>
      <div class="social-challenge-info"><div class="social-challenge-name">How leaderboards work</div><div class="social-challenge-desc">Your best 1RM estimates and monthly running miles are updated automatically when you log workouts. Hit "Push my stats" to force-refresh. Hearts on motivation posts count as community recognition.</div></div>
    </div>
  </div>`;
}
// Build the Social tab's view-model from app state + Firestore cache, with
// action callbacks bridging to the existing data layer.
function buildSocialProps(){
  const mode=(!currentUser&&!offlineMode)?"signed-out":offlineMode?"offline":"active";
  const optedIn=communityOptedIn();
  const myUid=currentUser?currentUser.uid:"";
  const map={hybrid:["hybridTotal",true],bench:["bench1RM",true],squat:["squat1RM",true],deadlift:["deadlift1RM",true],volume:["monthVolume",true],miles:["monthMiles",false],level:["level",false],streak:["streak",false]};
  const lt=_socialCache.leaderTab||"hybrid";const mu=map[lt]||["hybridTotal",true],metric=mu[0],unitLb=mu[1];
  const leaderRows=sortedLeaderboard(metric).map((p,i)=>{const v=Number(p[metric])||0;return{uid:p.uid||"",handle:p.handle||"Athlete",level:p.level||1,sex:p.sex||"",me:p.uid===myUid,rank:i+1,display:unitLb?`${Math.round(v)} ${massUnitLabel()}`:metric==="monthMiles"?`${v} mi`:metric==="level"?`Lv ${v}`:metric==="streak"?`${v}d`:`${v}`}});
  const posts=(_socialCache.posts||[]).map(p=>{const hb=Array.isArray(p.heartedBy)?p.heartedBy:[];return{id:p.id,uid:p.uid||"",handle:p.handle||"Athlete",text:p.text||"",ago:postAgo(Number(p.createdAt)||Date.now()),liked:!!(myUid&&hb.indexOf(myUid)>=0),own:p.uid===myUid,hearts:hb.length}});
  return{mode,totalAthletes:(_socialCache.profiles||[]).length,optedIn,handle:communityHandle(),myStats:buildCommunityProfileSnapshot(),leaderTab:lt,leaderRows,posts,actions:{join:socialJoin,editHandle:socialEditHandle,pushStats:socialPushStats,leave:socialLeave,setLeaderTab:(id)=>{_socialCache.leaderTab=id;mountSocialTab();},post:socialPost,heart:socialHeart,del:socialDelete}};
}
function mountSocialTab(){const c=document.getElementById("p-social");if(c)mountSocial(c,buildSocialProps());}
async function socialJoin(raw){const handle=safeHandle(raw);if(!handle||handle.length<3){toast("Pick a handle with 3-24 letters.");return}S.profile.prefs={...(S.profile.prefs||{}),community:true,communityHandle:handle};await persist();const ok=await communityPublishProfile();if(ok){triggerHaptic("heavy");toast(`Welcome to the community, ${handle}!`)}render();}
async function socialEditHandle(){const next=await showCustomModal("Edit handle","Pick a new public handle (3-24 chars).",{inputPlaceholder:"New handle",confirmLabel:"Save"});if(!next)return;const handle=safeHandle(next);if(handle.length<3){toast("Handle must be at least 3 characters.");return}S.profile.prefs={...(S.profile.prefs||{}),communityHandle:handle};await persist();await communityPublishProfile();render();}
async function socialPushStats(){const ok=await communityPublishProfile();if(ok)toast("Stats pushed to the community.");else toast("Couldn't push — check connection.");}
async function socialLeave(){const ok=await showCustomModal("Leave community?","Your community profile and posts will be removed. You can rejoin anytime.",{confirmLabel:"Leave",cancelLabel:"Stay"});if(!ok)return;await communityRemoveProfile();S.profile.prefs={...(S.profile.prefs||{}),community:false};await persist();toast("You've left the community.");render();}
async function socialPost(raw){const text=String(raw||"").trim();if(!text){toast("Write something first.");return}if(!communityOptedIn()){toast("Join the community to post.");return}const ok=await communityPostMessage(text);if(ok)triggerHaptic("light");}
async function socialHeart(id){if(!communityOptedIn()){toast("Join the community below to react.");return}triggerHaptic("light");await communityHeartPost(id);}
async function socialDelete(id){const ok=await showCustomModal("Delete post?","This will permanently remove your message from the community.",{confirmLabel:"Delete",cancelLabel:"Keep"});if(!ok)return;await communityDeletePost(id);}
// Social tab is now a Preact component (overhaul UI rebuild). The legacy
// string-template handlers below are superseded and unreachable.
function bindSocial(){
  startSocialSubs();
  mountSocialTab();
  return;
  if((_socialCache.profiles===null||_socialCache.posts===null)&&!offlineMode){}
  const join=document.getElementById("community-join");
  if(join)join.onclick=async()=>{
    const input=document.getElementById("community-handle-input");
    const handle=safeHandle(input&&input.value);
    if(!handle||handle.length<3){toast("Pick a handle with 3-24 letters.");return}
    S.profile.prefs={...(S.profile.prefs||{}),community:true,communityHandle:handle};
    await persist();
    const ok=await communityPublishProfile();
    if(ok){triggerHaptic("heavy");toast(`Welcome to the community, ${handle}!`)}
    render();
  };
  const edit=document.getElementById("community-edit");
  if(edit)edit.onclick=async()=>{
    const next=await showCustomModal("Edit handle","Pick a new public handle (3-24 chars).",{inputPlaceholder:"New handle",confirmLabel:"Save"});
    if(!next)return;
    const handle=safeHandle(next);
    if(handle.length<3){toast("Handle must be at least 3 characters.");return}
    S.profile.prefs={...(S.profile.prefs||{}),communityHandle:handle};
    await persist();
    await communityPublishProfile();
    render();
  };
  const refresh=document.getElementById("community-refresh");
  if(refresh)refresh.onclick=async()=>{
    const ok=await communityPublishProfile();
    if(ok)toast("Stats pushed to the community.");else toast("Couldn't push — check connection.");
  };
  const leave=document.getElementById("community-leave");
  if(leave)leave.onclick=async()=>{
    const ok=await showCustomModal("Leave community?","Your community profile and posts will be removed. You can rejoin anytime.",{confirmLabel:"Leave",cancelLabel:"Stay"});
    if(!ok)return;
    await communityRemoveProfile();
    S.profile.prefs={...(S.profile.prefs||{}),community:false};
    await persist();
    toast("You've left the community.");
    render();
  };
  document.querySelectorAll(".lb-tab").forEach(b=>{
    b.onclick=()=>{
      _socialCache.leaderTab=b.dataset.lb;
      const map={hybrid:["hybridTotal",true],bench:["bench1RM",true],squat:["squat1RM",true],deadlift:["deadlift1RM",true],volume:["monthVolume",true],miles:["monthMiles",false],level:["level",false],streak:["streak",false]};
      const [metric,unit]=map[b.dataset.lb]||["hybridTotal",true];
      const rows=document.getElementById("lb-rows");
      if(rows){rows.dataset.metric=metric;rows.dataset.unit=unit?"1":"0";refreshSocialLeaderboards()}
      document.querySelectorAll(".lb-tab").forEach(x=>x.classList.toggle("on",x===b));
    };
  });
  const fi=document.getElementById("feed-input"),fc=document.getElementById("feed-count");
  if(fi&&fc){fi.oninput=()=>{fc.textContent=`${fi.value.length}/280`}}
  const fp=document.getElementById("feed-post");
  if(fp)fp.onclick=async()=>{
    const text=(fi&&fi.value||"").trim();
    if(!text){toast("Write something first.");return}
    fp.disabled=true;
    const ok=await communityPostMessage(text);
    fp.disabled=false;
    if(ok){fi.value="";fc.textContent="0/280";triggerHaptic("light")}
  };
  bindFeedRowHandlers();
}
const TRAINING_TIPS=[
  "Progressive overload doesn't always mean more weight — more reps, shorter rest, or better form all count.",
  "Sleep is the most anabolic thing you can do. Aim for 7-9 hours to maximize recovery.",
  "Don't skip deload weeks. Fatigue masks fitness — the gains show when you recover.",
  "Hybrid athletes need to periodize running and lifting. Heavy squat weeks = easy run weeks.",
  "RPE 7-8 leaves 2-3 reps in the tank. This is where most productive training happens.",
  "Track your lifts. What gets measured gets managed — and improved.",
  "Your warm-up sets are free volume. Don't rush them; use them to groove technique.",
  "A 5K PR and a squat PR in the same block is possible — but only with smart programming.",
  "Protein timing matters less than total daily intake. Hit your number, then optimize timing.",
  "Consistency beats intensity. Three solid sessions outperform one hero workout.",
  "Running economy improves with strength training. Stronger legs = more efficient strides.",
  "If you can't recover from it, you can't adapt to it. Manage total stress, not just gym stress.",
  "The best program is the one you'll actually do. Adherence > optimization.",
  "Grip strength correlates with longevity. Don't neglect deadlifts and carries."
];
function tipOfTheDay(){
  const dayNum=Math.floor(Date.now()/(864e5));
  return TRAINING_TIPS[dayNum%TRAINING_TIPS.length];
}
function womenProgramSummary(){
  if(womenBlueprintMode()==="none")return null;
  const mode=womenBlueprintMode();
  const tier=womenBaselineTier();
  const life=(S.profile.prefs||{}).lifeStage||"general";
  const eq=(S.profile.prefs||{}).equipment||"gym";
  const style=(S.profile.prefs||{}).style||"balanced";
  const fa=S.goals.focusAreas||[];
  const label={
    hourglass:"Hourglass Sculpt",
    glute_shelf:"Glute Shelf Program",
    posture:"Back + Posture Tone",
    pilates:"Pilates Plus Tone",
    home:"Home Sculpt",
    pregnancy:"Pregnancy Safe",
    postpartum:"Postpartum Recovery",
    balanced:"Balanced Sculpt"
  }[mode]||"Balanced Sculpt";
  const tracks=[
    "Glute shelf/side-booty block (thrusts, hydrants, clamshells, kicks)",
    "Hourglass back/arms block (rows, cross press, posture work)",
    "Lower-belly deep-core block (toe taps, suitcase, leg raise, plank)",
    "10-20 min saveable finisher circuits"
  ];
  if(life==="pregnancy"||life==="postpartum"){tracks[0]="Life-stage-safe core + pelvic floor restoration";tracks[3]="Low-impact recovery circuit (DR/pelvic safe)";}
  return{label,tier,life,eq,style,fa,tracks};
}
function slotMeta(slot){
  const meta={
    HP:{muscles:"Chest, triceps, upper-back",why:"Pressing strength and upper-body muscle.",expect:"Bench/press performance improves."},
    HPL:{muscles:"Lats, mid-back, rear delts",why:"Pulling strength and posture support.",expect:"Back strength and control improve."},
    HL:{muscles:"Quads, glutes, hamstrings",why:"Heavy lower loading drives strength.",expect:"Lower-body force increases."},
    GL:{muscles:"Glutes, hamstrings, core",why:"Shape and hip stability focus.",expect:"Glute development and stability improve."},
    SR:{muscles:"Cardio system + core",why:"Speed intervals for race pace.",expect:"Faster splits and aerobic power."},
    TR:{muscles:"Cardio system + posterior chain",why:"Aerobic endurance at steady pace.",expect:"Better sustained pace."},
    LR:{muscles:"Cardio system + legs",why:"Long-run time on feet builds the aerobic engine.",expect:"Endurance and fatigue resistance improve."},
    MB:{muscles:"Recovery + mind",why:"Easy mind-body run and mobility for active recovery.",expect:"Fresher legs and lower stress."},
    FB:{muscles:"Full-body",why:"Efficient broad stimulus.",expect:"Steady all-around progress."},
    CT:{muscles:"Full-body conditioning",why:"Higher density and calorie burn.",expect:"Work capacity improves."}
  };
  return meta[slot]||null;
}
function trainingDayHint(){
  for(let k=0;k<14;k++){
    const ds=addCalendarDaysIso(iso(),k);
    const pl=rollingPlanForDate(ds);
    const dow=parseIsoNoon(ds).getDay();
    const when=k===0?"Today":k===1?"Tomorrow":DAYS[dow];
    if(!pl.exs.length)continue;
    const focus=(pl.focus||"Training").split("·")[0].trim().slice(0,48);
    return`${when}: ${focus} · ${pl.exs.length} exercise${pl.exs.length!==1?"s":""}`;
  }
  return"Add training days under Settings → Training & profile.";
}
// Per-week e1RM trend (lb/week) for a lift, from logged sessions.
function liftRatePerWeek(exName){
  const byDate={};
  for(const l of (S.logs||[])){if(l.exercise!==exName)continue;const e=epley(Number(l.aW)||0,Number(l.aR)||0);if(e>(byDate[l.date]||0))byDate[l.date]=e;}
  const dates=Object.keys(byDate).sort();
  if(dates.length<2)return null;
  const t0=parseIsoNoon(dates[0]).getTime(),t1=parseIsoNoon(dates[dates.length-1]).getTime();
  const weeks=(t1-t0)/(7*864e5);
  if(weeks<1)return null;
  return (byDate[dates[dates.length-1]]-byDate[dates[0]])/weeks;
}
// Single source of truth for a lift's displayed estimated 1RM = best logged
// e1RM (the same number Trophy Room and the chart use). 0 if never logged.
function bestLoggedE1RM(exName){
  try{const s=e1rmSeries(S.logs||[],exName);return s.length?Math.round(Math.max.apply(null,s)):0;}catch(x){return 0;}
}
// Recent direction using the SAME recent-vs-older avg-e1RM method as the AI
// insights, so the projection's wording agrees with the insight card.
function recentLiftDirection(exName){
  try{
    const exLogs=(S.logs||[]).filter(l=>l.exercise===exName);
    if(exLogs.length<8)return null;
    const recent=exLogs.slice(-6),older=exLogs.slice(-12,-6);
    if(older.length<3)return null;
    const avg=arr=>{let s=0,c=0;for(const l of arr){const e=epley(Number(l.aW)||0,Number(l.aR)||0);if(e>0){s+=e;c++}}return c?s/c:0;};
    const r=avg(recent),o=avg(older);
    if(!r||!o)return null;
    if(r<o*0.95)return"down";if(r>o*1.03)return"up";return"flat";
  }catch(x){return null;}
}
// "Goal projections" card: project ETA from logged trend toward each set goal.
// "Current" uses best LOGGED e1RM so it matches Trophy Room / the chart /
// AI insights (was using the stored profile max, which disagreed with them).
function goalEtaCardHtml(){
  const rows=[];
  const fmtEta=weeks=>{const d=new Date();d.setDate(d.getDate()+Math.round(weeks*7));return d.toLocaleDateString(undefined,{month:"short",day:"numeric"});};
  const lift=(label,exName,profileMax,goal)=>{
    const best=bestLoggedE1RM(exName);
    const cur=best>0?best:(Number(profileMax)||0);
    const tgt=Number(goal)||0;
    if(!cur||!tgt||tgt<=cur)return;
    const rate=liftRatePerWeek(exName);
    if(rate==null){
      const dir=recentLiftDirection(exName);
      const eta=dir==="down"?"trending down — deload?":dir==="up"?"rising — keep logging":"log more to project";
      rows.push({label,detail:`${cur}→${tgt} lb`,eta});return;
    }
    if(rate<=0){rows.push({label,detail:`${cur}→${tgt} lb · ${rate.toFixed(1)}/wk`,eta:rate<0?"trending down — deload?":"flat"});return;}
    const proj=projectWeeksToGoal(cur,tgt,rate);
    rows.push({label,detail:`${cur}→${tgt} lb · +${rate.toFixed(1)}/wk`,eta:proj?(proj.weeks<=0?"reached 🎉":`~${proj.weeks} wk · ${fmtEta(proj.weeks)}`):"—"});
  };
  lift("Bench",(exById("bench")||{}).name,S.profile.bench1RM,S.goals.bench);
  lift("Squat",(exById("squat")||{}).name,S.profile.squat1RM,S.goals.squat);
  lift("Deadlift",(exById("deadlift")||{}).name,S.profile.dead1RM,S.goals.deadlift);
  const wt=weightTrend();
  if(S.profile.goalWt&&S.profile.weight&&Math.abs(S.profile.weight-S.profile.goalWt)>=1&&wt&&Math.abs(wt.perWeek)>0.05){
    const proj=projectWeeksToGoal(S.profile.weight,S.profile.goalWt,wt.perWeek);
    const losing=S.profile.goalWt<S.profile.weight;
    const eta=proj?(proj.weeks<=0?"reached 🎉":`~${proj.weeks} wk · ${fmtEta(proj.weeks)}`):`off-target — ${wt.perWeek>0?"gaining":"losing"}, goal is to ${losing?"lose":"gain"}`;
    rows.push({label:"Bodyweight",detail:`${Math.round(S.profile.weight)}→${S.profile.goalWt} lb · ${wt.perWeek>0?"+":""}${wt.perWeek.toFixed(1)}/wk`,eta});
  }
  if(!rows.length)return"";
  return`<div class="card section" style="padding:14px"><div style="font-size:13px;font-weight:600;margin-bottom:8px">Goal projections</div>${rows.map(r=>`<div style="display:flex;justify-content:space-between;gap:10px;padding:5px 0;border-bottom:1px solid var(--border)"><div><div style="font-size:12px;font-weight:600;color:var(--text)">${r.label}</div><div style="font-size:10px;color:var(--text3)">${escPlanChip(r.detail)}</div></div><div style="font-size:12px;color:var(--text2);text-align:right;align-self:center">${escPlanChip(r.eta)}</div></div>`).join("")}<div style="font-size:10px;color:var(--text3);margin-top:8px">"Current" = your best logged e1RM (same number as Trophy Room). Projected from your logged trend.</div></div>`;
}
// Recent-runs analytics — surfaces the framework's logged distance/pace/HR.
function recentRunsHtml(){
  const runs=(S.logs||[]).filter(l=>inferType(l.exercise)==="run");
  if(!runs.length)return"";
  const recent=runs.slice(-8).reverse();
  const wkAgo=addCalendarDaysIso(iso(),-7);
  const wk=runs.filter(l=>l.date>=wkAgo);
  const wkMiles=wk.reduce((s,l)=>s+(Number(l.aDist)||0),0);
  const hrs=wk.map(l=>Number(l.aHR)||0).filter(Boolean);
  const avgHr=hrs.length?Math.round(hrs.reduce((a,b)=>a+b,0)/hrs.length):0;
  const summary=`7-day: <b style="color:var(--text)">${wkMiles>0?wkMiles.toFixed(1)+" mi":"—"}</b>${avgHr?` · avg HR <b style="color:var(--text)">${avgHr} bpm</b>`:""}`;
  const rows=recent.map(l=>{
    const d=Number(l.aDist)||0,p=Number(l.aW)||0,hr=Number(l.aHR)||0;
    return`<tr><td>${prDateLabel(l.date)}</td><td style="color:var(--text)">${l.exercise}</td><td>${d>0?d.toFixed(2):"—"}</td><td>${p>0?mmss(p):"—"}</td><td>${hr>0?hr:"—"}</td></tr>`;
  }).join("");
  return`<div class="section"><div class="card" style="padding:14px"><div class="card-h"><h2>Recent runs</h2></div>
    <div style="font-size:11px;color:var(--text3);margin-bottom:8px;line-height:1.45">${summary} · distance, pace (min/mi) &amp; heart rate from your logged runs.</div>
    <div class="table-wrap"><table class="log-report-table"><thead><tr><th>Date</th><th>Run</th><th>Dist (mi)</th><th>Pace</th><th>HR</th></tr></thead><tbody>${rows}</tbody></table></div></div></div>`;
}
function renderDash(){
  autoWeek();
  const d=new Date(),w=S.program.week,plan=rollingPlanForDate(iso());
  const dateLine=d.toLocaleDateString(undefined,{weekday:"long",month:"short",day:"numeric"});
  const p=S.profile,g=S.goals;const fk=est5k(p.run4mi)/Math.max(S.adapt.run,.5);const fatLost=p.startWt-p.weight;
  const bP=g.bench?clamp(p.bench1RM/g.bench,0,1):0;const fP=g.fatLoss?clamp(fatLost/g.fatLoss,0,1):0;
  const streak=getStreak();const bT=trendArrow("bench"),sT=trendArrow("squat"),dT=trendArrow("dead"),rT=trendArrow("run");
  const wt=weightTrend();
  const recentRaw=S.logs.slice(-24);
  const recentByDate={};for(const l of recentRaw){if(!recentByDate[l.date])recentByDate[l.date]=[];recentByDate[l.date].push(l)}
  const recentDates=Object.keys(recentByDate).sort().reverse().slice(0,6);
  const fiveKUi=g.fiveK?fiveKGoalProgressDisplay(g.fiveK,fk):null;
  const hm=weeklyExpectedChanges();
  const whr=(p.waist>0&&p.hips>0)?(p.waist/p.hips):0;
  const swr=(p.waist>0&&p.shoulders>0)?(p.shoulders/p.waist):0;
  const wl=S.weightLog.slice(-14);const maxW=Math.max(...wl.map(x=>x.wt),p.startWt||0,1);const minW=Math.min(...wl.map(x=>x.wt),p.goalWt||0);
  const wtBars=wl.map(x=>{const pct=maxW>minW?((x.wt-minW)/(maxW-minW)):0.5;return`<div class="wt-col" style="height:${Math.max(4,pct*100)}%;background:${x.wt<=p.goalWt?"var(--mint)":"var(--ice)"}" title="${x.date}: ${x.wt}lb"></div>`}).join("");
  const bc=sessionBreadcrumb(w,plan);
  const bpos=blockPositionLine(plan);
  const firstEx=plan.exs[0];const e0=firstEx?exById(firstEx.eid):null;
  const heroTitle=plan.exs.length?`${DAYS[d.getDay()]} session`:`${DAYS[d.getDay()]} — easy day`;
  const heroMeta=`~${S.schedule.sessionMin||45} min · ${plan.exs.length?plan.exs.length+" exercises":"recovery"}`;
  const heroTarget=firstEx&&e0?formatPrescribedRx(firstEx):"Walk or light mobility — optional";
  const heroExName=e0?e0.name:"No main lift today";
  const next3=plan.exs.slice(0,3).map(ex=>{const e=exById(ex.eid);return{name:e?e.name:ex.eid,rx:formatPrescribedRx(ex)}});
  const xpTotal=calcTotalXP();
  const wLevel=calcWarriorLevel(xpTotal);
  const xpCur=xpTotal-xpForLevel(wLevel);
  const xpNext=xpForLevel(wLevel+1)-xpForLevel(wLevel);
  const xpPct=xpNext>0?Math.min(100,Math.round(xpCur/xpNext*100)):100;
  const mg=logsOnScheduleDaysThisWeek();
  const ringLen=113;const pctRing=mg.target?Math.min(1,mg.logged/mg.target):0;const off=ringLen*(1-pctRing);
  const openDet=sessionStorage.getItem("hw-dash-details")==="1";
  const weekLogEmpty=mg.target>0&&mg.logged===0;
  const nextLine=trainingDayHint();
  const progPct=Math.round(w/13*100);
  const intentLine=weekIntentLine(w);
  const ms=firstMissedScheduledSession();
  const mile=milestoneCheckpointCopy(w);
  const trustUntil=Number(sessionStorage.getItem("hw-trust-until"))||0;
  const showTrust=!((S.profile.prefs||{}).trustDataHide)&&Date.now()>trustUntil;
  const dashPin=useWomenSoftUi();
  const escDash=s=>String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;");
  const extras=(S.extraActivities||[]).slice().sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,14);
  const extraRows=extras.map(a=>{const parts=[a.date];if(a.minutes)parts.push(`${a.minutes} min`);if(a.distanceMi)parts.push(`${a.distanceMi} mi`);if(a.note)parts.push(escDash(a.note));return`<div style="font-size:12px;color:var(--text2);padding:8px 0;border-bottom:1px solid var(--border)"><b style="color:var(--text)">${escDash(a.kind||"Activity")}</b> · ${parts.join(" · ")}</div>`;}).join("");

  const dashPlateau=(()=>{try{for(const t of [["bench","Bench"],["squat","Squat"],["deadlift","Deadlift"]]){const e=exById(t[0]);if(!e)continue;if(detectPlateau(e1rmSeries(S.logs||[],e.name)).plateaued)return t[1];}return"";}catch(x){return"";}})();
  return`
  ${dashPlateau?`<div class="card section" style="border-color:var(--gold);background:rgba(212,175,55,.06);padding:12px 14px;margin-bottom:8px"><div style="font-size:12px;font-weight:700;color:var(--gold)">⚠️ ${dashPlateau} has stalled</div><div style="font-size:12px;color:var(--text2);margin-top:3px;line-height:1.45">No e1RM progress in several sessions — consider a deload week or swapping the variation. Options are on the Train tab.</div></div>`:""}
  ${lastLogSummary?`<div class="session-banner" id="dash-sum"><b style="color:var(--text)">Logged.</b> ${lastLogSummary.name} · Current streak: <b>${lastLogSummary.streak}</b> day${lastLogSummary.streak!==1?"s":""}.${lastLogSummary.vol?` Volume (est.): <b>${lastLogSummary.vol}</b>.`:""} ${lastLogSummary.next} <button type="button" class="details-toggle" id="sum-dismiss" style="margin-left:6px">Dismiss</button></div>`:""}
  ${showTrust?`<div class="trust-banner" id="trust-ban"><span>Signed-in data syncs to your Firebase project. Export a JSON backup anytime in Settings — your data belongs to you.</span><div style="display:flex;flex-direction:column;gap:6px;align-items:flex-end"><button type="button" class="btn btn-sm btn-secondary-solid" id="trust-later">Remind in a week</button><button type="button" class="btn btn-sm btn-ghost" id="trust-hide">Don't show again</button></div></div>`:""}
  ${mile?`<div class="card section milestone-card"><div style="font-size:14px;font-weight:600">${mile.title}</div><p style="font-size:12px;color:var(--text2);margin-top:6px;line-height:1.5">${mile.body}</p></div>`:""}
  ${ms?`<div class="card section missed-card"><div style="font-size:14px;font-weight:600">Still room for ${ms.dayName}</div><p style="font-size:12px;color:var(--text2);margin-top:6px;line-height:1.45">No log for <b style="color:var(--text)">${ms.date}</b> — that happens. When you're ready, backfill it or carry the session forward without guilt.</p><div class="row" style="flex-wrap:wrap;gap:8px;margin-top:10px"><button type="button" class="btn btn-cta btn-sm" id="dash-miss-log" data-d="${ms.date}">Log ${ms.dayName}</button><button type="button" class="btn btn-secondary-solid btn-sm" id="dash-miss-plan">Open calendar</button></div></div>`:""}
  <div class="${dashPin?"pin-feed":"dash-overview-grid"}">
  <div class="dash-hero-banner hero-card dash-span-full">
    <div class="dash-hero-banner-main">
      <div class="dash-hero-kicker">${dateLine} · Week ${w} of 13 · <span class="xp-level-badge">Lvl ${wLevel}</span></div>
      <div class="hero-title dash-hero-title-compact">${heroTitle}</div>
      <div class="breadcrumb dash-hero-bc">${bc}</div>
      ${bpos?`<div class="dash-hero-bpos">${bpos}</div>`:""}
      <div class="hero-meta">${heroMeta}</div>
      ${next3.length?`<div class="hero-next3"><div class="hero-next3-title">Up next</div>${next3.map((ex,idx)=>`<div class="hero-next3-item"><span class="hero-next3-num">${idx+1}</span><span class="hero-next3-name">${ex.name}</span><span class="hero-next3-rx">${ex.rx}</span></div>`).join("")}</div>`:`<div class="hero-meta" style="margin-top:4px">Rest day — stay moving at low intensity</div>`}
    </div>
    <div class="dash-hero-banner-cta">
      <div class="xp-bar-wrap"><div class="xp-bar-label">${xpTotal.toLocaleString()} XP · Level ${wLevel}</div><div class="xp-bar"><div class="xp-bar-fill" style="width:${xpPct}%"></div></div></div>
      <button type="button" class="btn btn-cta btn-block dash-hero-start" id="dash-start-workout">Start</button>
      <button type="button" class="btn btn-secondary-solid btn-sm btn-block" id="dash-whats-today">Details</button>
    </div>
  </div>
  <div class="card section daily-quote-card" style="padding:12px 14px;border-left:3px solid var(--fire)">
    <div style="font-size:10px;font-weight:700;color:var(--fire);text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px">Daily motivation</div>
    <div style="font-size:13px;color:var(--text);line-height:1.5;font-style:italic">"${dailyQuote()}"</div>
    <div style="height:1px;background:var(--border);margin:10px 0"></div>
    <div style="font-size:10px;font-weight:700;color:var(--gold);text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px">💡 Training tip</div>
    <div style="font-size:12px;color:var(--text2);line-height:1.5;font-style:italic">${tipOfTheDay()}</div>
  </div>
  ${!plan.exs.length?activeRecoveryCardHtml():""}
  <div class="card dash-context section" style="padding:14px">
    <div style="font-size:13px;font-weight:600;color:var(--text)">${dateLine}</div>
    <div style="font-size:12px;color:var(--ice);margin-top:8px;line-height:1.45">${intentLine}</div>
    <div style="font-size:12px;color:var(--text2);margin-top:6px;line-height:1.45">${nextLine}</div>
    <div style="font-size:11px;color:var(--text3);margin-top:10px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><span>Program block (training weeks)</span><span>Week ${w} of 13</span></div>
    <div class="prog-bar" aria-hidden="true"><i style="width:${progPct}%"></i></div>
    <div class="quick-actions" role="group" aria-label="Quick actions">
      <button type="button" class="btn btn-secondary-solid btn-sm qa-pill" id="dash-q-log">Quick log</button>
      <button type="button" class="btn btn-ghost btn-sm qa-pill" id="dash-q-plan">13-week plan</button>
      <button type="button" class="btn btn-ghost btn-sm qa-pill" id="dash-q-plates">Plate helper</button>
      <button type="button" class="btn btn-ghost btn-sm qa-pill" id="dash-q-health">Health</button>
      <button type="button" class="btn btn-ghost btn-sm qa-pill" id="dash-q-ease">Ease load</button>
    </div>
  </div>
  <div id="pr-board-mount"></div>
  <div id="sp-board-mount"></div>
  <div id="hm-board-mount"></div>
  <div id="ach-board-mount"></div>
  <div id="bm-board-mount"></div>
  <details class="card section" style="padding:14px">
    <summary style="font-size:13px;font-weight:600;cursor:pointer">Your metrics <span style="font-size:11px;color:var(--text3);font-weight:400">· ${p.weight>0?formatLoadLbText(p.weight):"—"}${p.goalWt>0?" → "+formatLoadLbText(p.goalWt):""} · tap to expand</span></summary>
    <div class="grid3" style="gap:10px;margin-top:12px">
      <div><div style="font-size:10px;color:var(--text3)">Weight</div><div style="font-size:17px;font-weight:600">${p.weight>0?formatLoadLbText(p.weight):"—"}</div></div>
      <div><div style="font-size:10px;color:var(--text3)">Goal</div><div style="font-size:17px;font-weight:600">${p.goalWt>0?formatLoadLbText(p.goalWt):"—"}</div></div>
      <div><div style="font-size:10px;color:var(--text3)">Body fat</div><div style="font-size:17px;font-weight:600">${p.bodyFat>0?p.bodyFat.toFixed(1)+"%":"—"}</div></div>
      <div><div style="font-size:10px;color:var(--text3)">Waist</div><div style="font-size:17px;font-weight:600">${p.waist>0?p.waist+" in":"—"}</div></div>
      <div><div style="font-size:10px;color:var(--text3)">Hips</div><div style="font-size:17px;font-weight:600">${p.hips>0?p.hips+" in":"—"}</div></div>
      <div><div style="font-size:10px;color:var(--text3)">Shoulders</div><div style="font-size:17px;font-weight:600">${p.shoulders>0?p.shoulders+" in":"—"}</div></div>
    </div>
    <button type="button" class="btn btn-secondary-solid btn-sm" id="dash-update-metrics" style="margin-top:10px">Update metrics</button>
    <p style="font-size:11px;color:var(--text3);margin-top:10px;line-height:1.45">Update anytime in Settings → Training &amp; profile.</p>
  </details>
  ${(()=>{
    const dh=(S.dailyHealth&&S.dailyHealth[iso()])||{};
    const supps=["Creatine","Vitamin D","Fish Oil","Magnesium","Protein Shake"];
    const suppChecks=supps.map(s=>{const k=s.toLowerCase().replace(/\s/g,"_");const on=(dh.supplements||{})[k];return`<label class="supp-chip ${on?"on":""}"><input type="checkbox" class="supp-cb" data-sup="${k}" ${on?"checked":""}><span>${s}</span></label>`}).join("");
    const vo2=estimateVO2Max(Number(p.run4mi)||0,4,Number(p.age)||24,Number(p.weight)||0);
    const todayLogs=(S.logs||[]).filter(l=>l.date===iso());
    let estBurn=0;
    for(const l of todayLogs){
      const dur=isRunExerciseName(l.exercise)?((Number(l.aR)||0)*(Number(l.aW)||0)/60):((Number(l.aS)||1)*(Number(l.aR)||0)*3/60);
      const type=isRunExerciseName(l.exercise)?"run":"lift";
      estBurn+=estimateCalBurn(type,Math.max(1,dur),Number(p.weight)||150,l.liftFeel||"ok");
    }
    return`
  <div class="card section dash-daily-health" id="dash-daily-health" style="padding:14px">
    <div style="font-size:13px;font-weight:600;margin-bottom:10px">Daily health log</div>
    ${estBurn>0?`<div style="font-size:11px;color:var(--mint);margin-bottom:10px;padding:6px 10px;background:color-mix(in srgb,var(--mint) 8%,transparent);border:1px solid color-mix(in srgb,var(--mint) 20%,transparent);border-radius:var(--radius-sm)">Est. today's training burn: <b>${estBurn} cal</b></div>`:""}
    <div class="grid2" style="gap:10px;margin-bottom:10px">
      <div><label>Sleep (hrs)</label><input type="number" id="dh-sleep" min="0" max="24" step="0.5" value="${dh.sleep||""}" placeholder="7.5"></div>
      <div><label>Water (oz)</label><input type="number" id="dh-water" min="0" step="1" value="${dh.water||""}" placeholder="64"></div>
      <div><label>Calories</label><input type="number" id="dh-cals" min="0" step="1" value="${dh.cals||""}" placeholder="2200"></div>
      <div><label>Protein (g)</label><input type="number" id="dh-protein" min="0" step="1" value="${dh.protein||""}" placeholder="160"></div>
    </div>
    <div style="font-size:11px;font-weight:600;color:var(--text3);margin-bottom:6px">Supplements taken today</div>
    <div class="supp-row">${suppChecks}</div>
    <button type="button" class="btn btn-secondary-solid btn-block" id="dh-save" style="margin-top:10px">Save daily health</button>
  </div>
  ${vo2>0?`<details class="card section" style="padding:14px"><summary style="font-size:13px;font-weight:600;cursor:pointer">Est. VO2 Max <span style="font-size:11px;color:var(--text3);font-weight:400">· ${vo2} mL/kg/min</span></summary><div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px"><div><div style="font-size:10px;color:var(--text3)">Est. VO2 Max</div><div style="font-size:28px;font-weight:700;color:var(--mint)">${vo2}</div><div style="font-size:10px;color:var(--text3)">mL/kg/min</div></div><div style="text-align:right"><div style="font-size:10px;color:var(--text3)">Fitness level</div><div style="font-size:14px;font-weight:600;color:var(--text)">${vo2>=55?"Elite":vo2>=45?"Excellent":vo2>=35?"Good":vo2>=25?"Fair":"Below avg"}</div></div></div></details>`:""}
  ${(S.shoes||[]).length?`<details class="card section" style="padding:14px" id="dash-shoes"><summary style="font-size:13px;font-weight:600;cursor:pointer">Shoe mileage <span style="font-size:11px;color:var(--text3);font-weight:400">· ${(S.shoes||[]).filter(s=>!s.retired).length} active</span></summary><div style="margin-top:10px">${(S.shoes||[]).filter(s=>!s.retired).map(s=>{const pct=Math.min(1,s.miles/300);const warn=s.miles>=300;return`<div class="shoe-row ${warn?"shoe-warn":""}"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span style="font-size:12px;font-weight:600;color:var(--text)">${s.name}</span><span style="font-size:11px;color:${warn?"var(--red)":"var(--text2)"}"><b>${Math.round(s.miles)}</b> / 300 mi${warn?" ⚠️ Replace":""}  </span></div><div class="shoe-bar"><div style="width:${pct*100}%;background:${warn?"var(--red)":"var(--mint)"}"></div></div></div>`}).join("")}<button type="button" class="btn btn-sm btn-ghost" id="dash-manage-shoes" style="margin-top:8px">Manage shoes</button></div></details>`:""}`})()}
  
  <div class="micro-goal card" style="padding:14px;display:flex;align-items:center;gap:14px">
    <div class="micro-ring"><svg width="52" height="52" viewBox="0 0 52 52"><circle class="rbg" cx="26" cy="26" r="18"/><circle class="rfill" cx="26" cy="26" r="18" stroke-dasharray="${ringLen}" stroke-dashoffset="${off}"/></svg><span>${mg.logged}/${mg.target}</span></div>
    <div><div style="font-size:14px;font-weight:600">This training week</div><div style="font-size:12px;color:var(--text2);margin-top:2px">Aim for ${mg.target} session${mg.target!==1?"s":""} in this rolling week (not Mon–Sun). Logging keeps prescriptions realistic.</div></div>
  </div>
  <div class="card section" style="padding:14px">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
      <div style="display:flex;align-items:center;gap:8px"><span style="font-size:13px;font-weight:600">Hybrid Warrior Score</span>
      <button type="button" class="dash-info-btn" id="dash-warrior-info" aria-label="How Hybrid Warrior Score is calculated" title="How is this calculated?">i</button></div>
      <span class="badge badge-ice">${calcStrengthScore()}</span></div>
    <div style="font-size:11px;color:var(--text3);margin-top:6px">Blend of strength PRs, running pace, and consistency.</div>
    <div class="dash-inline-help" id="dash-warrior-explain" hidden>
      <b>Exact math:</b> <code>(bench1RM + squat1RM + dead1RM) + max(0, 2400 - run4mi_seconds) + min(400, streak*20 + logs_last30*2)</code>.<br>
      Current terms: lifts = <b>${(Number(p.bench1RM)||0)+(Number(p.squat1RM)||0)+(Number(p.dead1RM)||0)}</b>, run bonus = <b>${Math.max(0,2400-(Number(p.run4mi)||0))}</b>, consistency = <b>${Math.min(400,getStreak()*20+(S.logs||[]).slice(-30).length*2)}</b>.
    </div>
    <div class="row" style="margin-top:8px;gap:6px;flex-wrap:wrap">${warriorBadges().length?warriorBadges().map(x=>`<span class="badge badge-mint">${x}</span>`).join(""):`<span style="font-size:11px;color:var(--text3)">Log sessions to unlock badges.</span>`}</div>
  </div>
  ${goalEtaCardHtml()}
  ${(()=>{const rc=calcRecoveryScore();return`<div class="card section recovery-card" style="padding:14px">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px">
      <div><div style="font-size:13px;font-weight:600">Recovery Score</div><div style="font-size:11px;color:var(--text3);margin-top:2px">Based on RPE, missed reps, volume trend, and rest days over 7 days</div></div>
      <div style="text-align:center"><div class="recovery-score-ring"><svg width="60" height="60" viewBox="0 0 60 60"><circle cx="30" cy="30" r="25" fill="none" stroke="var(--border)" stroke-width="5"/><circle cx="30" cy="30" r="25" fill="none" stroke="${rc.color}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${Math.round(rc.score*1.57)} 157" transform="rotate(-90 30 30)" style="transition:stroke-dasharray .5s ease"/></svg><span class="recovery-score-num" style="color:${rc.color}">${rc.score}</span></div>
        <div style="font-size:10px;font-weight:600;color:${rc.color};margin-top:2px">${rc.label}</div></div>
    </div>
    <details class="info-accordion" style="margin-top:8px"><summary class="info-accordion-sum">How is this calculated?</summary><p style="font-size:11px;color:var(--text3);margin:6px 0 0;line-height:1.45">Starts at 100%. Penalizes high RPE sessions (-35% weight), missed reps (-25%), volume spikes vs prior week (-40% per 15% jump), and fatigued session feels (-8 each). Rewards rest days (+3 each). Range: 0–100%.</p></details>
  </div>`})()}
  ${(()=>{const ins=generateTrainingInsights();if(!ins.length)return"";return`<div class="card section ai-insights-card" style="padding:14px">
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px"><span style="font-size:15px">🧠</span><span style="font-size:13px;font-weight:600">AI Insights</span><span style="font-size:10px;color:var(--text3)">${ins.length} pattern${ins.length!==1?"s":""} detected</span></div>
    <div class="ai-insights-list">${ins.map(i=>`<div class="ai-insight-row"><span class="ai-insight-icon">${i.icon}</span><div class="ai-insight-msg">${i.msg}</div></div>`).join("")}</div>
    <details class="info-accordion" style="margin-top:8px"><summary class="info-accordion-sum">How do insights work?</summary><p style="font-size:11px;color:var(--text3);margin:6px 0 0;line-height:1.45">We scan your recent training logs for recurring patterns — missed reps on specific sets, declining 1RM estimates, or exercises that consistently feel hard. Suggestions are heuristic, not prescriptive.</p></details>
  </div>`})()}
  <div class="card section" id="dash-extra-act">
    <div class="card-h"><h2>Walks, hikes &amp; extras</h2></div>
    <details class="info-accordion"><summary class="info-accordion-sum">What counts as an extra activity?</summary><p style="font-size:12px;color:var(--text2);margin:8px 0 0;line-height:1.45">Log walks, hikes, or other cardio that is not in your program so it appears on your Overview timeline. Optional — does not replace strength logs.</p></details>
    <div class="grid2">
      <div><label>Date</label><input type="date" id="ex-act-date" value="${iso()}"></div>
      <div><label>Type</label><select id="ex-act-kind"><option value="walk">Walk</option><option value="hike">Hike</option><option value="ride">Bike ride</option><option value="other">Other</option></select></div>
      <div><label>Minutes</label><input type="number" id="ex-act-min" min="0" placeholder="e.g. 45"></div>
      <div><label>Distance (mi)</label><input type="number" id="ex-act-mi" min="0" step="0.1" placeholder="optional"></div>
    </div>
    <div style="margin-top:8px"><label>Note</label><input id="ex-act-note" placeholder="Trail, effort, device…" style="width:100%"></div>
    <button type="button" class="btn btn-secondary-solid btn-block" id="ex-act-save" style="margin-top:10px">Save activity</button>
    ${extras.length?`<div style="margin-top:14px;font-size:11px;font-weight:600;color:var(--text3);margin-bottom:4px">Recent</div><div>${extraRows}</div>`:""}
  </div>
  ${weekLogEmpty?`<div class="card section" style="border-left:3px solid var(--border-lit)"><div style="font-size:14px;font-weight:600;margin-bottom:4px">No entries yet this week</div><p style="font-size:12px;color:var(--text2);margin-bottom:10px">A short log after training adjusts loads for the rest of the block.</p><button type="button" class="btn btn-fire" id="dash-go-log">Log today's session</button></div>`:""}
  </div>

  <div class="section">
    <button type="button" class="details-toggle" id="dash-details-toggle">${openDet?"Hide":"Show"} more stats — goal gauges, body-fat calc, pain map &amp; charts</button>
    <div class="details-panel ${openDet?"open":""}" id="dash-details-body">
  <div class="grid-auto">
    ${(g.bench||g.squat||g.deadlift)?`<div class="card" style="grid-column:1/-1"><div style="font-size:12px;color:var(--text2);line-height:1.5">📈 Strength goal progress (bench / squat / deadlift) now lives in the <b style="color:var(--text)">Goal projections</b> card above, with weeks-to-goal ETAs.</div></div>`:""}
    ${g.fiveK&&fiveKUi?`<div class="card"><div class="card-h"><h2>Sub-${mmss(g.fiveK)} 5K</h2></div><div style="font-size:11px;color:var(--text3);margin:-6px 0 8px;line-height:1.45">${fiveKUi.line}</div>
      <div class="row">${gaugeHTML(fiveKUi.pct,fiveKUi.bestLabel==="—"?"—":fiveKUi.bestLabel,fiveKUi.sub,"var(--ice)")}<div><div style="font-size:12px;color:var(--text2)">Ring = progress toward goal pace (from your 4-mile estimate).</div><div style="font-size:11px" class="${rT.c}">${rT.i} ${rT.t}</div></div></div></div>`:""}
  </div>
  <div class="section"><div class="card"><div class="card-h"><h2>Body measurements</h2></div>
    <div class="grid3">
      <div><div style="font-size:10px;color:var(--text3);text-transform:uppercase">Waist/Hip</div><div style="font-size:22px;font-weight:600">${whr?whr.toFixed(2):"--"}</div></div>
      <div><div style="font-size:10px;color:var(--text3);text-transform:uppercase">Shoulder/Waist</div><div style="font-size:22px;font-weight:600">${swr?swr.toFixed(2):"--"}</div></div>
      <div><div style="font-size:10px;color:var(--text3);text-transform:uppercase">Body fat %</div><div style="font-size:22px;font-weight:600">${p.bodyFat?`${p.bodyFat.toFixed(1)}%`:"--"}</div></div>
    </div>
  </div></div>
  <div class="section"><div class="card" style="padding:14px"><div class="card-h"><h2>Navy Body Fat Calculator</h2></div>
    <p style="font-size:11px;color:var(--text3);margin-bottom:10px;line-height:1.45">Uses the U.S. Navy circumference method. Measure at the narrowest point for neck, at navel for waist.</p>
    <div class="grid3" style="gap:10px">
      <div><label>Neck (in)</label><input type="number" id="bf-neck" step="0.1" value="${p.neckCirc||""}" placeholder="15.5" min="0"></div>
      <div><label>Waist (in)</label><input type="number" id="bf-waist-calc" step="0.1" value="${p.waist||""}" placeholder="32" min="0"></div>
      ${p.sex==="female"?`<div><label>Hip (in)</label><input type="number" id="bf-hip" step="0.1" value="${p.hips||""}" placeholder="38" min="0"></div>`:`<div></div>`}
    </div>
    <button type="button" class="btn btn-secondary-solid btn-block" id="bf-calc" style="margin-top:10px">Calculate body fat %</button>
    <div id="bf-result" style="font-size:14px;font-weight:600;margin-top:10px;color:var(--mint)"></div>
  </div></div>
  <div class="section"><div class="card" style="padding:14px"><div class="card-h"><h2>Pain &amp; Soreness Map</h2></div>
    <details class="info-accordion"><summary class="info-accordion-sum">How does the pain map work?</summary><p style="font-size:11px;color:var(--text3);margin:8px 0 0;line-height:1.45">Tap a body region to cycle soreness (1-3). Helps identify overuse patterns across training weeks.</p></details>
    <div class="pain-map-grid">${(()=>{
      const zones=["Neck","L Shoulder","R Shoulder","Chest","Upper Back","L Elbow","R Elbow","Core","Lower Back","L Hip","R Hip","L Knee","R Knee","L Ankle","R Ankle","L Wrist","R Wrist"];
      const today=(S.painLog&&S.painLog[iso()])||{};
      return zones.map(z=>{const k=z.toLowerCase().replace(/\s/g,"_");const v=today[k]||0;const cls=v>=3?"pain-high":v===2?"pain-med":v===1?"pain-low":"";return`<button type="button" class="pain-zone ${cls}" data-zone="${k}" data-level="${v}" title="${z}: ${v?v+'/3':'none'}">${z}${v?` <b>${v}</b>`:""}</button>`}).join("")})()}</div>
    <div style="font-size:10px;color:var(--text3);margin-top:8px;display:flex;gap:12px;flex-wrap:wrap"><span><span class="dot" style="background:var(--gold);opacity:.7"></span> Mild</span><span><span class="dot" style="background:var(--fire);opacity:.8"></span> Moderate</span><span><span class="dot" style="background:var(--red);opacity:1"></span> Severe</span></div>
  </div></div>
  <div class="section"><div class="card"><div class="card-h"><h2>Pace ↔ Squat Correlation</h2></div>
    <div class="dash-strength-legend"><span><i style="background:var(--fire)"></i>Squat 1RM</span><span><i style="background:var(--ice)"></i>Run pace (s/mi)</span></div>
    <div class="dash-chart-wrap"><canvas id="dash-pace-squat-chart" class="dash-canvas" height="220" aria-label="Pace vs Squat chart"></canvas><div class="dash-chart-caption">Is run volume impacting leg strength? Plot run pace against squat 1RM over time.</div></div>
  </div></div>
  <div class="section"><div class="card"><div class="card-h"><h2>Running Economy</h2></div>
    <div style="font-size:11px;color:var(--text3);margin-bottom:8px;line-height:1.45">Strength-to-Pace ratio: Squat 1RM ÷ average pace (min/mi). Higher = more efficient hybrid athlete.</div>
    <div class="dash-strength-legend"><span><i style="background:var(--gold)"></i>Squat 1RM ÷ Pace (lb/min)</span></div>
    <div class="dash-chart-wrap"><canvas id="dash-str-pace-chart" class="dash-canvas" height="220" aria-label="Strength-to-Pace ratio chart"></canvas><div class="dash-chart-caption">Track how your lifting strength and running efficiency move together over time.</div></div>
  </div></div>
  ${recentRunsHtml()}
  <div class="section"><div class="card" style="padding:14px"><div class="card-h"><h2>Strength Benchmarks</h2></div>
    <div style="font-size:11px;color:var(--text3);margin-bottom:10px;line-height:1.45">Your estimated 1RM vs. standard percentiles for your body weight (${formatLoadLbText(Number(S.profile.weight)||0)}, ${S.profile.sex||"male"}).</div>
    ${strengthBenchmarkHtml()}
    <details class="info-accordion" style="margin-top:10px"><summary class="info-accordion-sum">How are percentiles calculated?</summary><p style="font-size:11px;color:var(--text3);margin:6px 0 0;line-height:1.45">Based on widely-used strength standards (body-weight multipliers) from competitive powerlifting data. Tiers: Beginner → Novice → Intermediate → Advanced → Elite. Your position is interpolated between thresholds.</p></details>
  </div></div>
  <div class="section"><div class="card"><div class="card-h"><h2>Expected emphasis (heatmap)</h2><button type="button" class="dash-info-btn" id="dash-heatmap-info" aria-label="How expected emphasis is calculated" title="How this is calculated?">i</button></div><div class="dash-inline-help" id="dash-heatmap-help" hidden>These percentages are a <b>relative weekly emphasis score</b> from your plan template slot weights (not fatigue and not exact tonnage). 100% is the highest-scoring area for this plan week; other areas are scaled against it.</div>
    <div class="grid2">
      <div><div style="font-size:11px;color:var(--text2);margin-bottom:4px;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><span>Glutes</span><span class="heatmap-pill">${heatmapBandLabel(hm.glutes)} · ${hm.glutes}%</span></div><div style="height:10px;background:var(--border);border-radius:99px;overflow:hidden"><div style="height:100%;width:${hm.glutes}%;background:var(--mint)"></div></div></div>
      <div><div style="font-size:11px;color:var(--text2);margin-bottom:4px;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><span>Core</span><span class="heatmap-pill">${heatmapBandLabel(hm.core)} · ${hm.core}%</span></div><div style="height:10px;background:var(--border);border-radius:99px;overflow:hidden"><div style="height:100%;width:${hm.core}%;background:var(--mint)"></div></div></div>
      <div><div style="font-size:11px;color:var(--text2);margin-bottom:4px;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><span>Back</span><span class="heatmap-pill">${heatmapBandLabel(hm.back)} · ${hm.back}%</span></div><div style="height:10px;background:var(--border);border-radius:99px;overflow:hidden"><div style="height:100%;width:${hm.back}%;background:var(--mint)"></div></div></div>
      <div><div style="font-size:11px;color:var(--text2);margin-bottom:4px;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><span>Posture</span><span class="heatmap-pill">${heatmapBandLabel(hm.posture)} · ${hm.posture}%</span></div><div style="height:10px;background:var(--border);border-radius:99px;overflow:hidden"><div style="height:100%;width:${hm.posture}%;background:var(--mint)"></div></div></div>
    </div>
  </div></div>
  <div class="section"><div class="grid2 dash-streak-weight-row">
    <div class="card"><div class="card-h"><h2>Streak</h2></div>
      <div style="font-size:32px;font-weight:600;color:${streak>=5?"var(--mint)":streak>=2?"var(--gold)":"var(--text3)"}">${streak}</div>
      <div class="streak-bar">${(()=>{const sd=getStreakDetails();return[0,1,2,3,4,5,6].map(i=>{const dd=new Date();dd.setDate(dd.getDate()-6+i);const k=isoFromDate(dd);const done=S.logs.some(l=>l.date===k);const grace=sd.graceDates.has(k);return`<div class="streak-dot ${done?"done":grace?"grace":""} ${k===iso()?"today":""}">${DAYS[dd.getDay()].slice(0,2)}</div>`}).join("")})()}</div>
    </div>
    <div class="dash-fat-weight-cluster card">
      ${g.fatLoss?`<div class="dash-fatloss-strip">
        <div class="card-h" style="margin-bottom:8px"><h2>Lose ${g.fatLoss} lb</h2></div>
        <div style="font-size:11px;color:var(--text3);margin:-4px 0 8px">Goal progress ${Math.round(fP*100)}% · ${p.weight}lb → ${p.goalWt}lb</div>
        <div class="row" style="align-items:center;gap:12px;flex-wrap:wrap">${gaugeHTML(fP,fatLost.toFixed(0)+"","lbs lost","var(--mint)")}${wt?`<div style="font-size:11px;color:${wt.perWeek<0?"var(--mint)":"var(--gold)"}">Trend: ${wt.perWeek.toFixed(1)} lb/wk</div>`:""}</div>
      </div>`:""}
      <div class="dash-weight-strip ${g.fatLoss?"dash-weight-strip-connected":""}"><div class="card-h"><h2>Weight &amp; pace</h2></div>
      <div class="grid2">
        <div><label>Today's weight (${massUnitLabel()})</label><input id="d-wt" type="number" step="any" value="${massLbToField(p.weight)}"></div>
        <div><label>4-mile (mm:ss)</label><input id="d-run" value="${p.run4mi?mmss(p.run4mi):""}"></div>
      </div>
      <button class="btn btn-cta btn-block" id="d-save" style="margin-top:8px">Save weight & run pace</button>
      <div class="dash-chart-wrap"><canvas id="dash-weight-chart" class="dash-canvas" height="220" aria-label="Body weight trend chart"></canvas><div class="dash-chart-caption">Body weight over selected range.</div></div>
      ${photoUploadRowHtml()}
      </div>
    </div>
  </div></div>
  <div class="section"><div class="card"><div class="card-h"><h2>Strength trend</h2></div>
    <div class="dash-range-row">${DASH_RANGES.map(([id,lb])=>`<button type="button" class="btn btn-sm ${getDashRangeKey()===id?"btn-secondary-solid":"btn-ghost"} dash-range-btn" data-r="${id}">${lb}</button>`).join("")}</div>
    <div class="dash-strength-legend"><span><i style="background:var(--ice)"></i>Bench</span><span><i style="background:var(--fire)"></i>Squat</span><span><i style="background:var(--mint)"></i>Deadlift</span><span style="opacity:.55"><i style="background:var(--text3);border:1px dashed var(--text3)"></i>4-wk projection</span></div>
    <div class="dash-chart-wrap"><canvas id="dash-strength-chart" class="dash-canvas" height="220" aria-label="Strength trend chart"></canvas><div class="dash-chart-caption">Tap or hover a point for exact date, lift, and estimated 1RM.</div></div>
  </div></div>
  <div class="section"><div class="card"><div class="card-h"><h2>Total volume by week</h2></div>    <div class="dash-chart-wrap"><canvas id="dash-volume-chart" class="dash-canvas" height="220" aria-label="Total weekly volume chart"></canvas><div class="dash-chart-caption">${useMetric()?"Weekly barbell volume (kg-equivalent); running work is excluded.":"Total pounds lifted per week (set × reps × load); runs excluded."} Progressive overload visibility.</div></div></div></div>
  ${recentDates.length?`<div class="section"><div class="card"><div class="card-h"><h2>Recent logs</h2></div>
    ${recentDates.map(ds=>`<div class="dash-log-day-group"><div class="dash-log-day-head">${dashLogDayHeader(ds)}</div>${recentByDate[ds].map(l=>{const sc=l.score||0;const cls=sc>=1.02?"score-good":sc>=.9?"score-ok":"score-low";return`<div class="log-entry dash-log-entry-compact"><div class="log-entry-head"><span class="log-date">${l.exercise}</span><span class="log-score ${cls}">${sc.toFixed(2)}</span></div><div class="log-detail">${formatLogPerfSummary(l)}</div></div>`}).join("")}</div>`).join("")}</div></div>`:""}
    </div>
  </div>`;
}
function bindDash(){
  mountPersonalRecordsTab();
  mountStrengthProgressTab();
  mountTrainingHeatmapTab();
  mountAchievementsTab();
  mountBodyMetricsTab();
  const clearTrainDate=()=>{trainSessionDate=null;trainFocusIdx=null};
  const st=document.getElementById("dash-start-workout");if(st)st.onclick=()=>{clearTrainDate();tab=TAB_TRAIN;trainSub="workout";render()};
  const wt=document.getElementById("dash-whats-today");if(wt)wt.onclick=()=>{clearTrainDate();tab=TAB_TRAIN;trainSub="workout";render()};
  const gl=document.getElementById("dash-go-log");if(gl)gl.onclick=()=>{tab=TAB_TRAIN;trainSub="log";logDate=iso();render()};
  const ql=document.getElementById("dash-q-log");if(ql)ql.onclick=()=>{tab=TAB_TRAIN;trainSub="log";logDate=iso();render()};
  const qp=document.getElementById("dash-q-plan");if(qp)qp.onclick=()=>{tab=TAB_PLAN;location.hash=TAB_PLAN;render()};
  const qr=document.getElementById("dash-q-plates");if(qr)qr.onclick=()=>{tab=TAB_TRAIN;trainSub="workout";sessionStorage.setItem("hw-open-plates","1");render()};
  const qh=document.getElementById("dash-q-health");if(qh)qh.onclick=()=>{tab=TAB_YOU;youSub="settings";sessionStorage.setItem("hw-scroll","#settings-health");render()};
  const dhs=document.getElementById("dash-open-health-settings");if(dhs)dhs.onclick=()=>{tab=TAB_YOU;youSub="settings";sessionStorage.setItem("hw-scroll","#settings-health");render()};
  const qe=document.getElementById("dash-q-ease");if(qe)qe.onclick=()=>{clearTrainDate();tab=TAB_TRAIN;trainSub="workout";location.hash=TAB_TRAIN;sessionStorage.setItem("hw-scroll","#train-ease-panel");sessionStorage.setItem("ease-open","1");render()};
  const um=document.getElementById("dash-update-metrics");if(um)um.onclick=()=>{tab=TAB_YOU;youSub="settings";sessionStorage.setItem("hw-scroll","#settings-profile");render()};
  const tLat=document.getElementById("trust-later"),tHi=document.getElementById("trust-hide");
  if(tLat)tLat.onclick=()=>{sessionStorage.setItem("hw-trust-until",String(Date.now()+7*864e5));render()};
  if(tHi)tHi.onclick=async()=>{S.profile.prefs={...(S.profile.prefs||{}),trustDataHide:true};await persist();render()};
  const ml=document.getElementById("dash-miss-log"),mp=document.getElementById("dash-miss-plan");
  if(ml)ml.onclick=()=>{logDate=ml.dataset.d;tab=TAB_TRAIN;trainSub="log";render()};
  if(mp)mp.onclick=()=>{tab=TAB_PLAN;render()};
  const dt=document.getElementById("dash-details-toggle");if(dt)dt.onclick=()=>{const o=sessionStorage.getItem("hw-dash-details")==="1";sessionStorage.setItem("hw-dash-details",o?"0":"1");render()};
  const sd=document.getElementById("sum-dismiss");if(sd)sd.onclick=()=>{lastLogSummary=null;render()};
  const el=document.getElementById("d-save");
  if(el)el.onclick=async()=>{
    const wn=massFieldToLb(Number(document.getElementById("d-wt").value));
    if(wn>0){S.profile.weight=wn;S.weightLog.push({date:iso(),wt:wn});S.weightLog=S.weightLog.slice(-90)}
    const r=parseMM(document.getElementById("d-run").value);if(r>0)S.profile.run4mi=r;
    await persist();render();toast("Saved");
  };
  const photoInput=document.getElementById("photo-file-input");
  if(photoInput)photoInput.onchange=async(e)=>{
    const file=e.target.files&&e.target.files[0];
    if(!file)return;
    if(file.size>5*1024*1024){toast("Photo must be under 5 MB.");return}
    try{
      await saveBodyPhoto(iso(),file);
      const preview=document.getElementById("photo-preview");
      if(preview){const url=URL.createObjectURL(file);preview.innerHTML=`<img src="${url}" class="photo-thumb" alt="Today's photo"><span class="photo-thumb-date">${iso()}</span>`;setTimeout(()=>URL.revokeObjectURL(url),60000)}
      toast("Photo saved (encrypted on-device)");
    }catch{toast("Could not save photo — storage may be full.")}
  };
  const galBtn=document.getElementById("photo-gallery-btn");
  if(galBtn)galBtn.onclick=async()=>{
    const gal=document.getElementById("photo-gallery");
    if(!gal)return;
    if(!gal.hidden){gal.hidden=true;galBtn.textContent="View gallery";return}
    galBtn.textContent="Hide gallery";gal.hidden=false;
    gal.innerHTML=`<div style="font-size:11px;color:var(--text3)">Loading photos…</div>`;
    try{
      const dates=await getAllBodyPhotoDates();
      if(!dates.length){gal.innerHTML=`<div style="font-size:11px;color:var(--text3)">No photos saved yet.</div>`;return}
      const items=[];
      for(const d of dates.slice(-12).reverse()){
        try{const blob=await getBodyPhoto(d);if(blob){const url=URL.createObjectURL(blob);items.push(`<div class="photo-gallery-item"><img src="${url}" alt="Photo ${d}" class="photo-gallery-img"><span class="photo-gallery-date">${d}</span></div>`)}}catch{}
      }
      gal.innerHTML=items.length?`<div class="photo-gallery-grid">${items.join("")}</div>`:`<div style="font-size:11px;color:var(--text3)">Could not decrypt photos.</div>`;
    }catch{gal.innerHTML=`<div style="font-size:11px;color:var(--text3)">Error loading gallery.</div>`}
  };
  const wInfo=document.getElementById("dash-warrior-info"),wExp=document.getElementById("dash-warrior-explain");
  if(wInfo&&wExp)wInfo.onclick=()=>{wExp.hidden=!wExp.hidden};
  const hInfo=document.getElementById("dash-heatmap-info"),hExp=document.getElementById("dash-heatmap-help");
  if(hInfo&&hExp)hInfo.onclick=()=>{hExp.hidden=!hExp.hidden};
  document.querySelectorAll(".dash-range-btn").forEach(b=>b.onclick=()=>{setDashRangeKey(b.dataset.r);render()});
  const eas=document.getElementById("ex-act-save");
  if(eas)eas.onclick=async()=>{
    const date=(document.getElementById("ex-act-date")?.value||"").trim();
    const kind=document.getElementById("ex-act-kind")?.value||"other";
    const minutes=Number(document.getElementById("ex-act-min")?.value)||0;
    const distanceMi=Number(document.getElementById("ex-act-mi")?.value)||0;
    const note=(document.getElementById("ex-act-note")?.value||"").trim().slice(0,200);
    if(!/^\d{4}-\d{2}-\d{2}$/.test(date)){toast("Pick a valid date.");return}
    if(minutes<=0&&distanceMi<=0&&!note){toast("Add minutes, distance, or a short note.");return}
    if(!Array.isArray(S.extraActivities))S.extraActivities=[];
    const id=(typeof crypto!=="undefined"&&crypto.randomUUID)?crypto.randomUUID():("ea_"+Date.now()+"_"+Math.random().toString(36).slice(2,9));
    S.extraActivities.push({id,date,kind,minutes:minutes||undefined,distanceMi:distanceMi||undefined,note:note||undefined});
    S.extraActivities=S.extraActivities.slice(-200);
    await persist();render();toast("Activity saved");
  };
  const dhSave=document.getElementById("dh-save");
  if(dhSave)dhSave.onclick=async()=>{
    if(!S.dailyHealth)S.dailyHealth={};
    const day=iso();
    const prev=S.dailyHealth[day]?{...S.dailyHealth[day]}:null;
    const cur=S.dailyHealth[day]||{};
    cur.sleep=Number(document.getElementById("dh-sleep")?.value)||0;
    cur.water=Number(document.getElementById("dh-water")?.value)||0;
    cur.cals=Number(document.getElementById("dh-cals")?.value)||0;
    cur.protein=Number(document.getElementById("dh-protein")?.value)||0;
    if(!cur.supplements)cur.supplements={};
    document.querySelectorAll(".supp-cb").forEach(cb=>{cur.supplements[cb.dataset.sup]=cb.checked});
    S.dailyHealth[day]=cur;
    const keys=Object.keys(S.dailyHealth).sort();
    if(keys.length>120)keys.slice(0,keys.length-120).forEach(k=>delete S.dailyHealth[k]);
    await persist();render();toast("Daily health saved",{undo:()=>{if(prev)S.dailyHealth[day]=prev;else delete S.dailyHealth[day];persist();render()}});
  };
  document.querySelectorAll(".supp-cb").forEach(cb=>{cb.onchange=async()=>{
    if(!S.dailyHealth)S.dailyHealth={};
    const day=iso();
    const cur=S.dailyHealth[day]||{};
    if(!cur.supplements)cur.supplements={};
    cur.supplements[cb.dataset.sup]=cb.checked;
    S.dailyHealth[day]=cur;
    await persist();
    const chip=cb.parentElement;
    if(chip)chip.classList.toggle("on",cb.checked);
    triggerHaptic("tick");
  }});
  document.querySelectorAll(".pain-zone").forEach(btn=>{btn.onclick=async()=>{
    if(!S.painLog)S.painLog={};
    const day=iso();
    if(!S.painLog[day])S.painLog[day]={};
    const zone=btn.dataset.zone;
    let level=(Number(btn.dataset.level)||0)+1;
    if(level>3)level=0;
    if(level)S.painLog[day][zone]=level;else delete S.painLog[day][zone];
    btn.dataset.level=String(level);
    btn.className="pain-zone "+(level>=3?"pain-high":level===2?"pain-med":level===1?"pain-low":"");
    btn.innerHTML=btn.title.split(":")[0]+": "+(level?level+"/3":"none");
    btn.innerHTML=zone.replace(/_/g," ").replace(/\b\w/g,c=>c.toUpperCase())+(level?` <b>${level}</b>`:"");
    btn.title=zone.replace(/_/g," ").replace(/\b\w/g,c=>c.toUpperCase())+": "+(level?level+"/3":"none");
    const keys=Object.keys(S.painLog).sort();
    if(keys.length>90)keys.slice(0,keys.length-90).forEach(k=>delete S.painLog[k]);
    await persist();triggerHaptic("tick");
  }});
  const bfCalc=document.getElementById("bf-calc");
  if(bfCalc)bfCalc.onclick=()=>{
    const neck=Number(document.getElementById("bf-neck")?.value)||0;
    const waist=Number(document.getElementById("bf-waist-calc")?.value)||0;
    const hip=Number(document.getElementById("bf-hip")?.value)||0;
    const height=Number(S.profile.height)||70;
    const sex=S.profile.sex||"male";
    const bf=navyBodyFat(sex,waist,neck,height,hip);
    const out=document.getElementById("bf-result");
    if(out){
      if(bf>0){
        out.textContent=`Estimated body fat: ${bf}%`;
        out.style.color="var(--mint)";
        S.profile.bodyFat=bf;
        if(neck>0)S.profile.neckCirc=neck;
        persist();
      }else{
        out.textContent="Enter valid measurements above.";
        out.style.color="var(--red)";
      }
    }
  };
  const dms=document.getElementById("dash-manage-shoes");
  if(dms)dms.onclick=()=>{tab=TAB_YOU;youSub="settings";sessionStorage.setItem("hw-scroll","#settings-shoes");render()};
  drawDashCharts();
}
function getDashRangeKey(){const k=(sessionStorage.getItem("hw-dash-range")||"1m").toLowerCase();return DASH_RANGES.some(([id])=>id===k)?k:"1m"}
function setDashRangeKey(k){if(!DASH_RANGES.some(([id])=>id===k))return;sessionStorage.setItem("hw-dash-range",k)}
function dashRangeMs(k){if(k==="1w")return 7*864e5;if(k==="1m")return 30*864e5;if(k==="3m")return 90*864e5;if(k==="6m")return 180*864e5;return Infinity}
function inDashRange(isoDate,k){
  if(k==="all")return true;
  const t=new Date(String(isoDate)+"T12:00:00").getTime();
  if(Number.isNaN(t))return false;
  return t>=Date.now()-dashRangeMs(k);
}
function isoWeekStart(isoDate){
  const d=parseIsoNoon(isoDate);
  const dow=(d.getDay()+6)%7;
  d.setDate(d.getDate()-dow);
  return isoFromDate(d);
}
function formatDashDateShort(isoDate){return parseIsoNoon(isoDate).toLocaleDateString(undefined,{month:"short",day:"numeric"})}
function formatDashDateLong(isoDate){return parseIsoNoon(isoDate).toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric",year:"numeric"})}
function linearRegression(points){
  const n=points.length;
  if(n<2)return null;
  let sx=0,sy=0,sxy=0,sxx=0;
  const d0=parseIsoNoon(points[0].date).getTime();
  for(const p of points){
    const x=(parseIsoNoon(p.date).getTime()-d0)/864e5;
    sx+=x;sy+=p.value;sxy+=x*p.value;sxx+=x*x;
  }
  const denom=n*sxx-sx*sx;
  if(Math.abs(denom)<1e-10)return null;
  const slope=(n*sxy-sx*sy)/denom;
  const intercept=(sy-slope*sx)/n;
  return{slope,intercept,d0};
}
function projectedSeries(actual,label,color,weeksBack,weeksForward){
  if(actual.length<3)return null;
  const cutoff=new Date();cutoff.setDate(cutoff.getDate()-weeksBack*7);
  const cutIso=isoFromDate(cutoff);
  const recent=actual.filter(p=>p.date>=cutIso);
  if(recent.length<2)return null;
  const reg=linearRegression(recent);
  if(!reg||reg.slope<=0)return null;
  const lastDate=parseIsoNoon(actual[actual.length-1].date);
  const lastVal=actual[actual.length-1].value;
  const projPts=[{date:actual[actual.length-1].date,value:lastVal,label:label+" (projected)"}];
  for(let w=1;w<=weeksForward;w++){
    const d=new Date(lastDate);d.setDate(d.getDate()+w*7);
    const daysSinceD0=(d.getTime()-reg.d0)/864e5;
    const projected=reg.intercept+reg.slope*daysSinceD0;
    if(projected>0)projPts.push({date:isoFromDate(d),value:Math.round(projected*10)/10,label:label+" (projected)"});
  }
  return{key:label+"-proj",label:label+" (projected)",color,points:projPts,dashed:true};
}
function strengthTrendSeries(rangeKey){
  const defs=[
    [["Barbell Bench Press","Bench Press","Bench"],"Bench","var(--ice)"],
    [["Back Squat","Squat"],"Squat","var(--fire)"],
    [["Conventional Deadlift","Deadlift","Sumo Deadlift","Trap Bar Deadlift"],"Deadlift","var(--mint)"]
  ];
  const result=[];
  for(const [aliases,label,color] of defs){
    const aliasSet=new Set(aliases.map(a=>a.toLowerCase()));
    const byDay=new Map();
    for(const l of S.logs||[]){
      if(!l||!l.exercise)continue;
      if(!aliasSet.has(String(l.exercise).toLowerCase()))continue;
      if(!inDashRange(l.date,rangeKey))continue;
      const est=epley(Number(l.aW)||0,Number(l.aR)||0);
      if(!isFinite(est)||est<=0)continue;
      const k=l.date;
      byDay.set(k,Math.max(byDay.get(k)||0,est));
    }
    const points=[...byDay.entries()].sort((a,b)=>a[0].localeCompare(b[0])).map(([date,value])=>({date,value,label,exercise:aliases[0]}));
    result.push({key:aliases[0],label,color,points});
    const proj=projectedSeries(points,label,color,4,4);
    if(proj)result.push(proj);
  }
  return result;
}
function totalVolumeWeeklySeries(rangeKey){
  const byWeek=new Map();
  for(const l of S.logs||[]){
    if(!inDashRange(l.date,rangeKey))continue;
    if(isRunExerciseName(l.exercise))continue;
    const vol=(Number(l.aS)||0)*(Number(l.aR)||0)*(Number(l.aW)||0);
    if(!isFinite(vol)||vol<=0)continue;
    const wk=isoWeekStart(l.date);
    byWeek.set(wk,(byWeek.get(wk)||0)+vol);
  }
  const points=[...byWeek.entries()].sort((a,b)=>a[0].localeCompare(b[0])).map(([date,value])=>({date,value,label:"Weekly volume"}));
  return[{key:"weekly-volume",label:"Total Volume",color:"var(--gold)",points}];
}
function dailyVolumeMap(weeksBack){
  const map=new Map();
  const cutoff=new Date();cutoff.setDate(cutoff.getDate()-weeksBack*7);
  const cutIso=isoFromDate(cutoff);
  for(const l of S.logs||[]){
    if(l.date<cutIso)continue;
    if(isRunExerciseName(l.exercise))continue;
    const vol=(Number(l.aS)||0)*(Number(l.aR)||0)*(Number(l.aW)||0);
    if(!isFinite(vol)||vol<=0)continue;
    map.set(l.date,(map.get(l.date)||0)+vol);
  }
  return map;
}
function volumeHeatmapHtml(weeksBack){
  const volMap=dailyVolumeMap(weeksBack);
  const vals=[...volMap.values()];
  const maxVol=vals.length?Math.max(...vals):1;
  const today=new Date();
  const totalWeeks=weeksBack;
  const startDate=new Date(today);startDate.setDate(startDate.getDate()-totalWeeks*7+1);
  while(startDate.getDay()!==0)startDate.setDate(startDate.getDate()-1);
  const monthLabels=[];
  const cells=[];
  let lastMonth=-1;
  const d=new Date(startDate);
  let weekIdx=0;
  while(d<=today){
    const dayOfWeek=d.getDay();
    const k=isoFromDate(d);
    const v=volMap.get(k)||0;
    const pct=maxVol>0?v/maxVol:0;
    const lvl=v===0?0:pct<0.25?1:pct<0.5?2:pct<0.75?3:4;
    const m=d.getMonth();
    if(dayOfWeek===0&&m!==lastMonth){
      monthLabels.push({week:weekIdx,label:d.toLocaleDateString(undefined,{month:"short"})});
      lastMonth=m;
    }
    const metric=useMetric();
    const dispVol=metric?Math.round(v/LB_PER_KG):Math.round(v);
    const unit=metric?"kg":"lb";
    cells.push(`<div class="heatmap-cell heatmap-lvl-${lvl}" data-d="${k}" data-vol="${dispVol}" style="grid-row:${dayOfWeek+1};grid-column:${weekIdx+1}" title="${k}: ${dispVol.toLocaleString()} ${unit}"></div>`);
    if(dayOfWeek===6)weekIdx++;
    d.setDate(d.getDate()+1);
  }
  const totalCols=weekIdx+1;
  const mlHtml=monthLabels.map(m=>`<span style="grid-column:${m.week+1};font-size:9px;color:var(--text3)">${m.label}</span>`).join("");
  const dayLbls=["S","M","T","W","T","F","S"].map((l,i)=>`<span style="grid-row:${i+1};font-size:9px;color:var(--text3);text-align:right;padding-right:4px">${i%2===1?l:""}</span>`).join("");
  return`<div class="heatmap-wrap"><div class="heatmap-months" style="display:grid;grid-template-columns:20px repeat(${totalCols},minmax(0,14px));margin-bottom:2px"><span></span>${mlHtml}</div><div class="heatmap-grid" style="display:grid;grid-template-columns:20px repeat(${totalCols},minmax(0,14px));grid-template-rows:repeat(7,1fr);gap:2px">${dayLbls}${cells.join("")}</div><div class="heatmap-legend"><span style="font-size:9px;color:var(--text3)">Less</span>${[0,1,2,3,4].map(l=>`<div class="heatmap-cell heatmap-lvl-${l}" style="width:10px;height:10px"></div>`).join("")}<span style="font-size:9px;color:var(--text3)">More</span></div></div>`;
}
function calcRecoveryScore(){
  const now=new Date();
  const logs7=[];
  for(let i=0;i<7;i++){
    const d=new Date(now);d.setDate(d.getDate()-i);
    const k=isoFromDate(d);
    const dayLogs=(S.logs||[]).filter(l=>l.date===k);
    logs7.push(...dayLogs);
  }
  if(!logs7.length)return{score:100,label:"Fresh",color:"var(--mint)"};
  let totalSets=0,hardSets=0,easySets=0,missedReps=0,totalVol=0;
  for(const l of logs7){
    totalSets++;
    const feel=l.liftFeel||"ok";
    if(feel==="hard")hardSets++;
    else if(feel==="easy")easySets++;
    if(l.outcome==="fail")missedReps++;
    const vol=(Number(l.aS)||0)*(Number(l.aR)||0)*(Number(l.aW)||0);
    if(isFinite(vol))totalVol+=vol;
  }
  const logs14=[];
  for(let i=7;i<14;i++){
    const d=new Date(now);d.setDate(d.getDate()-i);
    const k=isoFromDate(d);
    logs14.push(...(S.logs||[]).filter(l=>l.date===k));
  }
  let prevVol=0;
  for(const l of logs14){
    const v=(Number(l.aS)||0)*(Number(l.aR)||0)*(Number(l.aW)||0);
    if(isFinite(v))prevVol+=v;
  }
  let score=100;
  const hardPct=totalSets>0?hardSets/totalSets:0;
  score-=hardPct*35;
  const missPct=totalSets>0?missedReps/totalSets:0;
  score-=missPct*25;
  if(prevVol>0){
    const volJump=totalVol/prevVol;
    if(volJump>1.15)score-=(volJump-1.15)*40;
  }
  const sessionFeel7=[];
  for(let i=0;i<7;i++){
    const d=new Date(now);d.setDate(d.getDate()-i);
    const k=isoFromDate(d);
    const f=(S.sessionFeelByDate||{})[k];
    if(f)sessionFeel7.push(f);
  }
  const fatiguedDays=sessionFeel7.filter(f=>f==="fatigued").length;
  score-=fatiguedDays*8;
  const restDays=7-new Set(logs7.map(l=>l.date)).size;
  score+=restDays*3;
  score=Math.round(clamp(score,0,100));
  const label=score>=80?"Well recovered":score>=60?"Moderate":score>=40?"Accumulating fatigue":"High fatigue";
  const color=score>=80?"var(--mint)":score>=60?"var(--gold)":score>=40?"var(--fire)":"var(--red)";
  return{score,label,color};
}
function paceVsSquatSeries(rangeKey){
  const squatByDay=new Map(),paceByDay=new Map();
  for(const l of S.logs||[]){
    if(!inDashRange(l.date,rangeKey))continue;
    if(l.exercise==="Back Squat"){
      const est=epley(Number(l.aW)||0,Number(l.aR)||0);
      if(isFinite(est)&&est>0)squatByDay.set(l.date,Math.max(squatByDay.get(l.date)||0,est));
    }
    if(isRunExerciseName(l.exercise)){
      const pace=Number(l.aW)||0;
      if(pace>0&&pace<3600){
        const cur=paceByDay.get(l.date);
        if(!cur||pace<cur)paceByDay.set(l.date,pace);
      }
    }
  }
  const squatPts=[...squatByDay.entries()].sort((a,b)=>a[0].localeCompare(b[0])).map(([date,value])=>({date,value,label:"Squat 1RM"}));
  const pacePts=[...paceByDay.entries()].sort((a,b)=>a[0].localeCompare(b[0])).map(([date,value])=>({date,value:Math.round(value),label:"Run pace (sec/mi)"}));
  return[
    {key:"squat-1rm",label:"Squat 1RM",color:"var(--fire)",points:squatPts},
    {key:"run-pace",label:"Run pace",color:"var(--ice)",points:pacePts}
  ];
}
function generateTrainingInsights(){
  const insights=[];
  const logs=S.logs||[];
  if(logs.length<10)return insights;
  const exerciseSetMap=new Map();
  for(const l of logs){
    if(isRunExerciseName(l.exercise))continue;
    const setsForDay=logs.filter(x=>x.date===l.date&&x.exercise===l.exercise);
    const idx=setsForDay.indexOf(l)+1;
    const missed=(Number(l.tR)||0)>0&&(Number(l.aR)||0)<(Number(l.tR)||0);
    const hard=l.liftFeel==="hard"||l.outcome==="fail";
    if(missed||hard){
      const key=l.exercise+"::"+idx;
      if(!exerciseSetMap.has(key))exerciseSetMap.set(key,{exercise:l.exercise,set:idx,count:0,dates:[]});
      const entry=exerciseSetMap.get(key);
      entry.count++;
      entry.dates.push(l.date);
    }
  }
  for(const [,v] of exerciseSetMap){
    if(v.count>=3&&v.set>=3){
      insights.push({type:"set-failure",exercise:v.exercise,set:v.set,count:v.count,
        msg:`You tend to miss reps on Set ${v.set} of ${v.exercise}. Try resting 30 seconds longer before this set.`,icon:"⚡"});
    }
  }
  const exerciseByName=new Map();
  for(const l of logs){
    if(isRunExerciseName(l.exercise))continue;
    if(!exerciseByName.has(l.exercise))exerciseByName.set(l.exercise,[]);
    exerciseByName.get(l.exercise).push(l);
  }
  for(const [name,exLogs] of exerciseByName){
    if(exLogs.length<8)continue;
    const recent=exLogs.slice(-6);
    const older=exLogs.slice(-12,-6);
    if(older.length<3)continue;
    const avg1rm=(arr)=>{let s=0,c=0;for(const l of arr){const e=epley(Number(l.aW)||0,Number(l.aR)||0);if(e>0){s+=e;c++}}return c?s/c:0};
    const recentAvg=avg1rm(recent),olderAvg=avg1rm(older);
    if(olderAvg>0&&recentAvg>0&&recentAvg<olderAvg*0.95){
      insights.push({type:"plateau",exercise:name,
        msg:`${name} estimated 1RM has dropped ~${Math.round((1-recentAvg/olderAvg)*100)}% over recent sessions. Consider a form check or brief deload.`,icon:"📉"});
    }
    const hardCount=recent.filter(l=>l.liftFeel==="hard").length;
    if(hardCount>=4){
      insights.push({type:"overreaching",exercise:name,
        msg:`${name} has felt hard in ${hardCount} of your last 6 sessions. Volume may be outpacing recovery.`,icon:"🔥"});
    }
  }
  return insights.slice(0,5);
}
function strengthToPaceSeries(rangeKey){
  const ratioByDay=new Map();
  const squatByDay=new Map(),paceByDay=new Map();
  for(const l of S.logs||[]){
    if(!inDashRange(l.date,rangeKey))continue;
    if(l.exercise==="Back Squat"){
      const est=epley(Number(l.aW)||0,Number(l.aR)||0);
      if(isFinite(est)&&est>0)squatByDay.set(l.date,Math.max(squatByDay.get(l.date)||0,est));
    }
    if(isRunExerciseName(l.exercise)){
      const pace=Number(l.aW)||0;
      if(pace>0&&pace<3600){
        const cur=paceByDay.get(l.date);
        if(!cur||pace<cur)paceByDay.set(l.date,pace);
      }
    }
  }
  const allDates=new Set([...squatByDay.keys(),...paceByDay.keys()]);
  let lastSquat=0,lastPace=0;
  const sorted=[...allDates].sort();
  for(const d of sorted){
    if(squatByDay.has(d))lastSquat=squatByDay.get(d);
    if(paceByDay.has(d))lastPace=paceByDay.get(d);
    if(lastSquat>0&&lastPace>0){
      const paceMin=lastPace/60;
      ratioByDay.set(d,Math.round((lastSquat/paceMin)*10)/10);
    }
  }
  const pts=[...ratioByDay.entries()].sort((a,b)=>a[0].localeCompare(b[0])).map(([date,value])=>({date,value,label:"Strength-to-Pace"}));
  return[{key:"str-pace-ratio",label:"Squat 1RM ÷ Pace (lb/min)",color:"var(--gold)",points:pts}];
}
function isDeloadWeek(w){return w===4||w===8}
function isTaperWeek(w){return w===8||w===12}
function taperSetMultiplier(w){return isTaperWeek(w)?0.6:1}
const ACTIVE_RECOVERY_SUGGESTIONS=[
  {title:"Zone 1 Walk",desc:"20–30 min easy walk at conversational pace. Keep heart rate below 120 bpm.",icon:"🚶"},
  {title:"Mobility Flow",desc:"15 min full-body mobility: hip circles, cat-cow, shoulder CARs, thoracic spine rotations.",icon:"🧘"},
  {title:"Foam Rolling",desc:"10–15 min self-myofascial release. Focus on quads, IT band, lats, and upper back.",icon:"🧴"},
  {title:"Light Stretching",desc:"15 min static stretching: hamstrings, hip flexors, pecs, and calves. Hold each 30 seconds.",icon:"🤸"},
  {title:"Easy Swim or Bike",desc:"20 min very light cycling or swimming. Zero intensity — just blood flow for recovery.",icon:"🚴"}
];
function activeRecoverySuggestion(){
  const dayNum=Math.floor(Date.now()/(864e5));
  return ACTIVE_RECOVERY_SUGGESTIONS[dayNum%ACTIVE_RECOVERY_SUGGESTIONS.length];
}
const MIND_CONTENT=[
  {icon:"stretch",title:"5-minute mobility flow",meta:"Mobility \u00b7 5 min",body:"Cat-cow \u00d78, world's greatest stretch \u00d75/side, deep squat hold 60s, thoracic rotations \u00d78/side. Move slow, breathe into each position."},
  {icon:"breath",title:"Box breathing reset",meta:"Breath \u00b7 4 min",body:"Inhale 4s, hold 4s, exhale 4s, hold 4s. Repeat for 4 minutes. Lowers heart rate and primes recovery \u2014 great before sleep."},
  {icon:"moon",title:"Wind-down for deep sleep",meta:"Sleep \u00b7 read",body:"Dim screens 60 min before bed, keep the room cool (18\u00b0C), and hold a consistent sleep window. Sleep is where the adaptation from your training actually happens."}
];
const MIND_ICONS={stretch:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="4" r="2"/><path d="M12 6v6l-4 6M12 12l4 6M8 10h8"/></svg>',breath:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/></svg>',moon:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>'};
function mindDomainHtml(){
  const rows=MIND_CONTENT.map((c)=>`<details class="card section mind-card"><summary class="mind-sum"><span class="mind-ico">${MIND_ICONS[c.icon]}</span><span class="mind-sum-main"><span class="mind-sum-title">${c.title}</span><span class="mind-sum-meta">${c.meta}</span></span><span class="mind-chev">\u203a</span></summary><p class="mind-body">${c.body}</p></details>`).join("");
  return`<div class="dom-row" style="margin-top:18px"><span class="dom-chip dom-mind" aria-hidden="true">${MIND_ICONS.moon}</span><span class="dom-kicker">Mind &amp; recovery</span></div>${activeRecoveryCardHtml()}${rows}`;
}
function activeRecoveryCardHtml(){
  const s=activeRecoverySuggestion();
  return`<div class="card section active-recovery-card"><div class="active-recovery-header"><span class="active-recovery-icon">${s.icon}</span><div><div class="active-recovery-title">Suggested Active Recovery</div><div class="active-recovery-subtitle">Today is a rest day — stay moving without stress</div></div></div><div class="active-recovery-body"><div class="active-recovery-name">${s.title}</div><div class="active-recovery-desc">${s.desc}</div></div><details class="info-accordion" style="margin-top:8px"><summary class="info-accordion-sum">Why active recovery?</summary><p style="font-size:11px;color:var(--text3);margin:6px 0 0;line-height:1.45">Light movement on rest days promotes blood flow and nutrient delivery to muscles without creating additional training stress. It speeds recovery and reduces stiffness.</p></details></div>`;
}
function deloadBannerHtml(w){
  if(!isDeloadWeek(w))return"";
  const phase=w===4?"Hypertrophy":"Strength";
  return`<div class="card section deload-banner"><div class="deload-banner-icon">🛡️</div><div class="deload-banner-body"><div class="deload-banner-title">Deload Week ${w}</div><div class="deload-banner-text">Goal: Systemic CNS recovery. Volume and intensity are reduced this week on purpose. Keep RPE below 7 — let your body absorb the ${phase} block gains.</div><details class="info-accordion" style="margin-top:6px"><summary class="info-accordion-sum">Why deload?</summary><p style="font-size:11px;color:var(--text3);margin:6px 0 0;line-height:1.45">After ${w===4?4:4} weeks of progressive loading, accumulated fatigue masks your true fitness. Backing off lets tendons, joints, and the nervous system recover. You'll come back stronger in the next phase.</p></details></div></div>`;
}
function strengthPercentileData(){
  const bw=Number(S.profile.weight)||0;
  const sex=S.profile.sex||"male";
  if(bw<=0)return null;
  const maleTable={
    bench:{beginner:.5,novice:.75,intermediate:1.0,advanced:1.25,elite:1.5},
    squat:{beginner:.75,novice:1.0,intermediate:1.25,advanced:1.75,elite:2.25},
    deadlift:{beginner:1.0,novice:1.25,intermediate:1.5,advanced:2.0,elite:2.75}
  };
  const femaleTable={
    bench:{beginner:.25,novice:.4,intermediate:.65,advanced:.85,elite:1.1},
    squat:{beginner:.5,novice:.75,intermediate:1.0,advanced:1.35,elite:1.75},
    deadlift:{beginner:.65,novice:.85,intermediate:1.15,advanced:1.5,elite:2.0}
  };
  const table=sex==="female"?femaleTable:maleTable;
  const lifts=[
    {key:"bench",label:"Bench Press",current:Number(S.profile.bench1RM)||0},
    {key:"squat",label:"Squat",current:Number(S.profile.squat1RM)||0},
    {key:"deadlift",label:"Deadlift",current:Number(S.profile.dead1RM)||0}
  ];
  return lifts.map(lift=>{
    const tiers=table[lift.key];
    const ratio=lift.current/bw;
    let level="Untrained",pct=0;
    if(ratio>=tiers.elite){level="Elite";pct=100}
    else if(ratio>=tiers.advanced){level="Advanced";pct=75+25*((ratio-tiers.advanced)/(tiers.elite-tiers.advanced))}
    else if(ratio>=tiers.intermediate){level="Intermediate";pct=50+25*((ratio-tiers.intermediate)/(tiers.advanced-tiers.intermediate))}
    else if(ratio>=tiers.novice){level="Novice";pct=25+25*((ratio-tiers.novice)/(tiers.intermediate-tiers.novice))}
    else if(ratio>=tiers.beginner){level="Beginner";pct=25*((ratio-tiers.beginner)/(tiers.novice-tiers.beginner))}
    else{pct=Math.max(0,ratio/tiers.beginner*25*0.5)}
    pct=Math.min(100,Math.max(0,Math.round(pct)));
    const color=pct>=75?"var(--mint)":pct>=50?"var(--gold)":pct>=25?"var(--ice)":"var(--text3)";
    return{...lift,ratio:Math.round(ratio*100)/100,level,pct,color,bw,
      tiers:Object.entries(tiers).map(([k,v])=>({name:k.charAt(0).toUpperCase()+k.slice(1),ratio:v,weight:Math.round(v*bw)}))};
  });
}
function strengthBenchmarkHtml(){
  const data=strengthPercentileData();
  if(!data)return`<p style="font-size:12px;color:var(--text2)">Enter your body weight in Settings to see strength benchmarks.</p>`;
  const su=massUnitLabel();
  return`<div class="benchmark-grid">${data.map(lift=>{
    if(lift.current<=0)return`<div class="benchmark-item"><div class="benchmark-lift-name">${lift.label}</div><div style="font-size:11px;color:var(--text3)">No 1RM logged yet</div></div>`;
    return`<div class="benchmark-item"><div class="benchmark-lift-name">${lift.label}</div>
      <div class="benchmark-gauge-track"><div class="benchmark-gauge-fill" style="width:${lift.pct}%;background:${lift.color}"></div>
        <div class="benchmark-gauge-ticks">${lift.tiers.map(t=>`<div class="benchmark-tick" style="left:${t.name==="Beginner"?0:t.name==="Novice"?25:t.name==="Intermediate"?50:t.name==="Advanced"?75:100}%" title="${t.name}: ${useMetric()?Math.round(t.weight/LB_PER_KG):t.weight} ${su}"></div>`).join("")}</div>
        <div class="benchmark-gauge-marker" style="left:${lift.pct}%"></div>
      </div>
      <div class="benchmark-labels"><span class="benchmark-level" style="color:${lift.color}">${lift.level}</span><span class="benchmark-ratio">${useMetric()?Math.round(lift.current/LB_PER_KG):lift.current} ${su} · ${lift.ratio}× BW</span></div>
      <div class="benchmark-tier-row">${lift.tiers.map(t=>`<span class="benchmark-tier-label" title="${useMetric()?Math.round(t.weight/LB_PER_KG):t.weight} ${su}">${t.name.slice(0,3)}</span>`).join("")}</div>
    </div>`}).join("")}</div>`;
}
function bodyWeightSeries(rangeKey){
  const byDay=new Map();
  for(const r of S.weightLog||[]){
    if(!r||!r.date||!inDashRange(r.date,rangeKey))continue;
    const wt=Number(r.wt)||0;
    if(!isFinite(wt)||wt<=0)continue;
    byDay.set(r.date,wt);
  }
  const points=[...byDay.entries()].sort((a,b)=>a[0].localeCompare(b[0])).map(([date,value])=>({date,value,label:"Body weight"}));
  return[{key:"body-weight",label:"Weight",color:"var(--ice)",points}];
}
function ensureChartTip(host,tipId){
  if(!host)return null;
  let tip=host.querySelector(`#${tipId}`);
  if(!tip){
    tip=document.createElement("div");
    tip.id=tipId;
    tip.className="dash-chart-tip";
    tip.hidden=true;
    host.appendChild(tip);
  }
  return tip;
}
function resolveCanvasColor(spec){
  if(spec==null||spec==="")return"#6b6b78";
  const s=String(spec).trim();
  const m=s.match(/^var\(\s*(--[\w-]+)\s*\)$/);
  if(m){
    const v=getComputedStyle(document.documentElement).getPropertyValue(m[1]).trim();
    return v||"#6b6b78";
  }
  return s;
}
function drawLineChart(canvas,series,{emptyText,ySuffix="",xNote="",tipPrefix=""}={}){
  if(!canvas)return;
  const host=canvas.closest(".dash-chart-wrap")||canvas.parentElement;
  if(host&&getComputedStyle(host).position==="static")host.style.position="relative";
  const tip=ensureChartTip(host,`tip-${canvas.id}`);
  const dpr=Math.max(1,Math.min(2,window.devicePixelRatio||1));
  const cssW=canvas.clientWidth||700,cssH=canvas.clientHeight||220;
  canvas.width=Math.floor(cssW*dpr);
  canvas.height=Math.floor(cssH*dpr);
  const ctx=canvas.getContext("2d");
  if(!ctx)return;
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,cssW,cssH);
  const pad={l:54,r:14,t:16,b:36};
  const plotW=cssW-pad.l-pad.r,plotH=cssH-pad.t-pad.b;
  const allPoints=series.flatMap(s=>s.points.map(p=>({...p,color:s.color,series:s.label})));
  const days=[...new Set(allPoints.map(p=>p.date))].sort();
  if(!days.length){
    ctx.fillStyle=resolveCanvasColor("var(--text3)");
    ctx.font="12px DM Sans, system-ui, sans-serif";
    ctx.fillText(emptyText||"No data yet.",16,30);
    canvas.onmousemove=canvas.onmouseleave=canvas.onclick=canvas.ontouchstart=null;
    if(tip)tip.hidden=true;
    return;
  }
  const vals=allPoints.map(p=>p.value);
  let lo=Math.min(...vals),hi=Math.max(...vals);
  if(lo===hi){lo=Math.max(0,lo-1);hi=hi+1}
  const span=Math.max(1,hi-lo);
  const xAt=i=>pad.l+((days.length===1?0.5:(i/(days.length-1)))*plotW);
  const yAt=v=>pad.t+plotH-((v-lo)/span)*plotH;
  ctx.strokeStyle=resolveCanvasColor("var(--border)");
  ctx.globalAlpha=0.5;
  ctx.lineWidth=1;
  for(let t=0;t<=3;t++){
    const yy=pad.t+(plotH*(t/3));
    ctx.beginPath();ctx.moveTo(pad.l,yy);ctx.lineTo(cssW-pad.r,yy);ctx.stroke();
  }
  ctx.globalAlpha=0.85;
  ctx.beginPath();ctx.moveTo(pad.l,pad.t);ctx.lineTo(pad.l,cssH-pad.b);ctx.lineTo(cssW-pad.r,cssH-pad.b);ctx.stroke();
  ctx.globalAlpha=1;
  ctx.fillStyle=resolveCanvasColor("var(--text3)");
  ctx.font="11px DM Sans, system-ui, sans-serif";
  ctx.textAlign="right";
  for(let t=0;t<=3;t++){
    const val=hi-((hi-lo)*(t/3));
    const yy=pad.t+(plotH*(t/3));
    ctx.fillText(`${Math.round(val)}${ySuffix}`,pad.l-8,yy+4);
  }
  ctx.textAlign="center";
  if(days.length===1)ctx.fillText(formatDashDateShort(days[0]),xAt(0),cssH-10);
  else{
    ctx.fillText(formatDashDateShort(days[0]),xAt(0),cssH-10);
    ctx.fillText(formatDashDateShort(days[Math.floor(days.length/2)]),xAt(Math.floor(days.length/2)),cssH-10);
    ctx.fillText(formatDashDateShort(days[days.length-1]),xAt(days.length-1),cssH-10);
  }
  if(xNote){
    ctx.textAlign="right";
    ctx.fillText(xNote,cssW-pad.r,cssH-4);
  }
  const rendered=[];
  for(const s of series){
    if(!s.points.length)continue;
    ctx.strokeStyle=resolveCanvasColor(s.color);
    ctx.lineWidth=s.dashed?1.8:2.75;
    ctx.lineJoin="round";
    ctx.lineCap="round";
    if(s.dashed){ctx.setLineDash([6,4]);ctx.globalAlpha=0.55}
    ctx.beginPath();
    s.points.forEach((p,idx)=>{
      const xi=xAt(days.indexOf(p.date)),yi=yAt(p.value);
      if(idx===0)ctx.moveTo(xi,yi);else ctx.lineTo(xi,yi);
      rendered.push({...p,series:s.label,color:s.color,x:xi,y:yi,projected:!!s.dashed});
    });
    ctx.stroke();
    if(s.dashed){ctx.setLineDash([]);ctx.globalAlpha=1}
  }
  rendered.forEach(p=>{
    if(p.projected){
      ctx.beginPath();
      ctx.strokeStyle=resolveCanvasColor(p.color);
      ctx.lineWidth=1.5;
      ctx.globalAlpha=0.6;
      ctx.setLineDash([]);
      ctx.arc(p.x,p.y,3.5,0,Math.PI*2);
      ctx.stroke();
      ctx.globalAlpha=1;
    } else {
      ctx.beginPath();
      ctx.fillStyle=resolveCanvasColor(p.color);
      ctx.arc(p.x,p.y,4.2,0,Math.PI*2);
      ctx.fill();
      ctx.beginPath();
      ctx.strokeStyle=resolveCanvasColor("var(--card)");
      ctx.lineWidth=1.35;
      ctx.arc(p.x,p.y,4.2,0,Math.PI*2);
      ctx.stroke();
    }
  });
  let crosshairEl=host.querySelector(".chart-crosshair");
  if(!crosshairEl){crosshairEl=document.createElement("div");crosshairEl.className="chart-crosshair";host.appendChild(crosshairEl)}
  crosshairEl.hidden=true;
  const baseImgData=ctx.getImageData(0,0,canvas.width,canvas.height);
  const drawCrosshair=(pt)=>{
    ctx.putImageData(baseImgData,0,0);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.save();
    ctx.strokeStyle=resolveCanvasColor("var(--ice)");
    ctx.globalAlpha=0.45;
    ctx.lineWidth=1;
    ctx.setLineDash([4,3]);
    ctx.beginPath();ctx.moveTo(pt.x,pad.t);ctx.lineTo(pt.x,cssH-pad.b);ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha=1;
    ctx.beginPath();
    ctx.fillStyle=resolveCanvasColor(pt.color);
    ctx.arc(pt.x,pt.y,6,0,Math.PI*2);ctx.fill();
    ctx.beginPath();
    ctx.strokeStyle=resolveCanvasColor("var(--card)");
    ctx.lineWidth=2;
    ctx.arc(pt.x,pt.y,6,0,Math.PI*2);ctx.stroke();
    ctx.restore();
  };
  const showTip=(pt,evt)=>{
    if(!tip||!host)return;
    tip.hidden=false;
    tip.className="dash-chart-tip chart-tip-blur";
    tip.innerHTML=`<b>${pt.series}</b><br>${formatDashDateLong(pt.date)}<br>${tipPrefix?tipPrefix+" ":""}${Math.round(pt.value)}${ySuffix}`;
    const box=host.getBoundingClientRect();
    const x=((evt.clientX||box.left+pt.x)-box.left)+10;
    const y=((evt.clientY||box.top+pt.y)-box.top)-8;
    tip.style.left=`${Math.max(8,Math.min(x,box.width-160))}px`;
    tip.style.top=`${Math.max(8,y)}px`;
    drawCrosshair(pt);
  };
  const hideTip=()=>{
    if(tip)tip.hidden=true;
    ctx.putImageData(baseImgData,0,0);
    ctx.setTransform(dpr,0,0,dpr,0,0);
  };
  const nearestX=evt=>{
    const r=canvas.getBoundingClientRect();
    const x=evt.clientX-r.left;
    let best=null,bestD=Infinity;
    for(const p of rendered){
      const d=Math.abs(p.x-x);
      if(d<bestD){best=p;bestD=d}
    }
    return bestD<plotW*0.15?best:null;
  };
  canvas.onmousemove=e=>{const pt=nearestX(e);if(pt)showTip(pt,e);else hideTip()};
  canvas.onclick=e=>{const pt=nearestX(e);if(pt)showTip(pt,e);};
  canvas.onmouseleave=hideTip;
  canvas.ontouchmove=e=>{const t=e.touches&&e.touches[0];if(!t)return;e.preventDefault();const pt=nearestX(t);if(pt)showTip(pt,t);else hideTip()};
  canvas.ontouchstart=e=>{const t=e.touches&&e.touches[0];if(!t)return;const pt=nearestX(t);if(pt)showTip(pt,t);};
  canvas.ontouchend=()=>hideTip();
}
function chartSeriesLbToDisplay(series){
  if(!useMetric())return series;
  return series.map(s=>({...s,points:s.points.map(p=>({...p,value:(Number(p.value)||0)/LB_PER_KG}))}));
}
function drawDashCharts(){
  const rk=getDashRangeKey();
  const su=massUnitLabel();
  drawLineChart(document.getElementById("dash-strength-chart"),chartSeriesLbToDisplay(strengthTrendSeries(rk)),{emptyText:"No strength logs for this range yet.",ySuffix:` ${su}`,xNote:rk==="all"?"All-time":"Selected range",tipPrefix:"Est 1RM"});
  drawLineChart(document.getElementById("dash-volume-chart"),chartSeriesLbToDisplay(totalVolumeWeeklySeries(rk)),{emptyText:"No weekly volume in this range yet.",ySuffix:` ${su}`,xNote:"Weekly totals",tipPrefix:"Volume"});
  drawLineChart(document.getElementById("dash-weight-chart"),chartSeriesLbToDisplay(bodyWeightSeries(rk)),{emptyText:"No body-weight logs for this range yet.",ySuffix:` ${su}`,xNote:"Body weight trend",tipPrefix:"Weight"});
  const pvs=paceVsSquatSeries(rk);
  const pvsSqt=pvs[0].points.length?[{...pvs[0],points:pvs[0].points.map(p=>({...p,value:useMetric()?p.value/LB_PER_KG:p.value}))}]:pvs.slice(0,1);
  drawLineChart(document.getElementById("dash-pace-squat-chart"),pvsSqt.concat(pvs.slice(1)),{emptyText:"Log squats and runs to see correlations.",ySuffix:"",xNote:"Pace ↔ Squat 1RM",tipPrefix:""});
  const stp=strengthToPaceSeries(rk);
  const stpConv=useMetric()?[{...stp[0],points:stp[0].points.map(p=>({...p,value:Math.round(p.value/LB_PER_KG*10)/10}))}]:stp;
  drawLineChart(document.getElementById("dash-str-pace-chart"),stpConv,{emptyText:"Log squats and runs to see your hybrid efficiency.",ySuffix:useMetric()?" kg/min":" lb/min",xNote:"Strength-to-Pace trend",tipPrefix:"Ratio"});
}

// ═══════════════════════════════════════════════════════════
//  RENDER — TRAIN / YOU WRAPPERS
// ═══════════════════════════════════════════════════════════
function renderTrain(){
  return`<div class="subtab-row"><button type="button" class="subtab ${trainSub==="workout"?"on":""} train-sub" data-s="workout">Session</button><button type="button" class="subtab ${trainSub==="log"?"on":""} train-sub" data-s="log">Log</button></div><div id="train-inner">${trainSub==="workout"?renderToday():renderLog()}</div>`;
}
function renderYou(){
  if(youSub!=="settings"&&youSub!=="community")youSub="settings";
  const inner=youSub==="community"?(currentUser?`<div class="pane show" id="p-social"></div>`:`<div class="card section empty-state"><div class="empty-ico" aria-hidden="true">🤝</div><div class="empty-title">Community lives here</div><p class="empty-body">Challenges, leaderboards, and training with friends — synced to your account. Sign in and this space comes alive.</p></div>`):renderSettings();
  return`<div class="page-head"><div class="page-kicker">You</div></div><div class="subtab-row you-subtabs" role="tablist" aria-label="You sections"><button type="button" class="subtab ${youSub==="settings"?"on":""} you-sub" role="tab" aria-selected="${youSub==="settings"}" data-s="settings">Settings</button><button type="button" class="subtab ${youSub==="community"?"on":""} you-sub" role="tab" aria-selected="${youSub==="community"}" data-s="community">Community</button></div><div id="you-inner">${inner}</div>`;
}
function bindTrain(){
  document.querySelectorAll(".train-sub").forEach(b=>b.onclick=()=>{if(b.dataset.s==="log")trainFocusIdx=null;trainSub=b.dataset.s;render()});
  if(trainSub==="workout")bindToday();else{releaseWorkoutWakeLock();bindLog();}
}
function bindYou(){
  releaseWorkoutWakeLock();
  document.querySelectorAll(".you-sub").forEach(b=>b.onclick=()=>{youSub=b.dataset.s;render()});
  if(youSub==="community"){if(currentUser)bindSocial();}
  else{enhanceNumericInputs(document.getElementById("you-inner")||document);bindSettings()}
}

// ═══════════════════════════════════════════════════════════
//  RENDER — TODAY
// ═══════════════════════════════════════════════════════════
function buildExerciseCardProps(ex,i){
  const e=exById(ex.eid);
  const howBlock=e&&e.howTo&&e.howTo.length?`<div class="ex-howto"><div style="font-size:10px;font-weight:600;color:var(--text3);margin-bottom:6px;text-transform:uppercase;letter-spacing:0.05em">How to</div><ol>${e.howTo.map(s=>`<li>${s}</li>`).join("")}</ol></div>`:"";
  const m=exMedia(ex.eid);
  const mm=exMuscles(ex.eid);
  const open=openVideoUrl(m.video);
  const done=isExLoggedToday(ex.eid);
  const lwLb=(S.lastLiftByEid&&S.lastLiftByEid[ex.eid]!=null)?Number(S.lastLiftByEid[ex.eid]):(Number(ex.target)||0);
  const wStep=loadStepDelta();
  const exNm=e?e.name:ex.eid;
  const cue=(e&&e.howTo&&e.howTo[0])?String(e.howTo[0]).slice(0,140):"";
  const thumbUrl=exerciseVideoThumbUrl(m.video);
  const thumbHtml=thumbUrl?`<img class="ex-thumb" src="${thumbUrl}" alt="" width="72" height="54" loading="lazy">`:"";
  const cueRow=cue?`<div class="ex-cue-row">${thumbHtml}<p class="ex-cue">${cue}</p></div>`:(thumbHtml?`<div class="ex-cue-row">${thumbHtml}</div>`:"");
  const restSec=e&&e.rest?parseRestSec(e.rest):90;
  const restHuman=e&&e.rest?formatRestHuman(restSec):formatRestHuman(90);
  const restTitle=e&&e.rest?String(e.rest).replace(/"/g,"'"):"~90s";
  const lastLine=lastLogSummaryForEid(ex.eid);
  const lastLineHtml=lastLine?`<div class="ex-last-log">${lastLine}</div>`:"";
  const mainVideoHtml=m.video?`${liteVideoHtml(m.video,exNm+" tutorial",i)}<div class="fallback"><a href="${open}" target="_blank" rel="noopener noreferrer" style="font-size:11px">Open in YouTube</a></div>`:`<p style="font-size:11px;color:var(--text3)">Video coming soon.</p>`;
  const qUrl=exerciseQuickDemoUrl(ex.eid);
  const qOpen=qUrl?openVideoUrl(qUrl):"";
  const quickVideoHtml=qUrl?`<div class="ex-quick-video-wrap"><button type="button" class="btn btn-sm btn-ghost ex-quick-video-toggle" data-i="${i}" aria-expanded="false">Show quick video</button><div class="ex-quick-video-panel" id="exq-${i}" hidden><p style="font-size:10px;color:var(--text3);margin-bottom:6px">Short demo (~2 min)</p>${liteVideoHtml(qUrl,"Quick demo: "+exNm,100+i)}<div class="fallback"><a href="${qOpen}" target="_blank" rel="noopener noreferrer" style="font-size:11px">Open in YouTube</a></div></div></div>`:"";
  const dayIso=activeTrainIso();
  const completedSets=(S.logs||[]).filter(l=>l.date===dayIso&&l.exercise===exNm).length;
  const activeSet=Math.min(ex.sets,completedSets+1);
  const runEx=isRunExerciseName(exNm);
  const runTempo=runEx&&isRunTempoStyle(ex);
  const exUnit=String(ex.unit||"").toLowerCase();
  const isTimedHold=!runEx&&(exUnit.includes("sec")||exUnit.includes("min"));
  const repLab=runTempo?"Minutes":runEx?"Intervals":isTimedHold?(exUnit.includes("min")?"Minutes":"Seconds"):"Reps";
  const paceQuick=paceSecPerMiDisplay(Number(lwLb)||Number(ex.target)||0);
  const paceGrid=paceSecPerMiDisplay(Number(ex.target)||0);
  const feelLead=runEx?"This run felt:":"This lift felt:";
  const runRpeSelect=runEx?`<div class="run-rpe-row"><label class="run-rpe-label">Run RPE (1–10)</label><select class="input-sm run-rpe-select" id="tq-rpe${i}"><option value="">—</option>${[1,2,3,4,5,6,7,8,9,10].map(v=>`<option value="${v}">${v}${v<=3?" Easy":v<=5?" Moderate":v<=7?" Hard":v<=8?" Very Hard":v===9?" Max Effort":" All Out"}</option>`).join("")}</select></div>`:"";
  const savedNote=(S.exerciseNotes&&S.exerciseNotes[ex.eid])||"";
  const noteHtml=`<div class="ex-note-wrap"><label class="ex-note-label">My notes for ${exNm}</label><textarea class="ex-note-input" data-eid="${ex.eid}" placeholder="Cues, grip width, stance notes…" rows="2" maxlength="500">${savedNote.replace(/</g,"&lt;")}</textarea>${savedNote?`<span class="ex-note-saved">Saved</span>`:""}</div>`;
  const shoeHtml=runEx?shoeSelectHtml(""):"";
  const quickPaceCol=`<div><label>Pace (mm:ss/mi)</label><input type="text" class="input-sm input-mmss" id="tq-w${i}" value="${paceQuick}" placeholder="8:42" inputmode="numeric" autocomplete="off" spellcheck="false" aria-label="Pace per mile"></div>`;
  const quickLiftCol=`<div><label>Load (${massUnitLabel()})</label><div class="stepper"><button type="button" class="step-btn" data-target="tq-w${i}" data-delta="${-wStep}">−</button><input type="number" class="input-sm" id="tq-w${i}" value="${loadInputDisplayFromLb(lwLb)}" min="0" step="any"><button type="button" class="step-btn" data-target="tq-w${i}" data-delta="${wStep}">+</button><button type="button" class="icon-btn q-load-helper" data-i="${i}" title="Open bar load helper" aria-label="Open bar load helper for load">🏋️</button></div></div>`;
  const gridPaceCol=`<div><label>Pace (mm:ss/mi)</label><input type="text" class="input-sm input-mmss" id="t-w${i}" value="${paceGrid}" placeholder="8:42" inputmode="numeric" autocomplete="off" spellcheck="false" aria-label="Pace per mile"></div>`;
  const gridLiftCol=`<div><label>Load (${massUnitLabel()})</label><div class="stepper"><button type="button" class="step-btn" data-target="t-w${i}" data-delta="${-wStep}">−</button><input type="number" class="input-sm" id="t-w${i}" value="${loadInputDisplayFromLb(Number(ex.target)||0)}" min="0" step="any"><button type="button" class="step-btn" data-target="t-w${i}" data-delta="${wStep}">+</button><button type="button" class="icon-btn q-load-helper" data-i="${i}" title="Open bar load helper" aria-label="Plate calculator">🏋️</button></div></div>`;
  const ghostHtml=ghostLineHtml(ex.eid,activeTrainIso());
  const benchmark=(ex.isBenchmark||/_test$/.test(ex.eid))?(ex.eid==="mile_test"?"mile":ex.eid==="fivek_test"?"fivek":"cooper"):undefined;
  return{i,eid:ex.eid,originalEid:ex.originalEid||ex.eid,num:i+1,done,exNm,rxText:formatPrescribedRx(ex),reason:ex.reason||"",repLab,restHuman,restTitle,unit:massUnitLabel(),feelLead,runEx,benchmark,sets:ex.sets,reps:ex.reps,activeSet,wStep,quickWVal:runEx?paceQuick:String(loadInputDisplayFromLb(lwLb)),gridWVal:runEx?paceGrid:String(loadInputDisplayFromLb(Number(ex.target)||0)),savedNote,hasShoe:runEx&&!!shoeHtml,plateMathHtml:inlinePlateMathHtml(ex),ghostHtml,cueRowHtml:cueRow,mainVideoHtml,quickVideoHtml,howBlockHtml:howBlock,anatomyHtml:anatomyContainer(mm),runRpeSelectHtml:runRpeSelect,shoeHtml,lastLine,actions:cardActions};
}
let _trainCardProps=new Map();
function cardHost(ex,i){const pr=buildExerciseCardProps(ex,i);_trainCardProps.set(i,pr);return`<div class="exercise-card-host" data-card-i="${i}"></div>`;}
function mountTrainCards(){document.querySelectorAll(".exercise-card-host").forEach(h=>{const i=+h.dataset.cardI;const pr=_trainCardProps.get(i);if(!pr){h.remove();return}mountExerciseCard(h,pr);const card=h.firstElementChild;if(card)h.replaceWith(card);else h.remove();});}
// ↑ Unwrap the host: the rendered .ex-card replaces the placeholder so its DOM
// position is identical to the old string output — preserving descendant and
// :last-child CSS (e.g. .superset-group .ex-card:last-child) and flex/grid gaps.
// Safe because the card is stateless and never re-renders after mount.
function renderToday(){
  _trainCardProps.clear();
  const dayIso=activeTrainIso();
  const plan=todayPlanFiltered();
  const d=parseIsoNoon(dayIso),w=plan.blockWeek!=null?plan.blockWeek:S.program.week;
  const meta=slotMeta(plan.slot||"");
  const safety=getSafetyMode();
  const micro=(S.profile.sex==="female"&&safety==="postpartum")?postpartumMicroRoutine(d.getDay()):null;
  const zones=mergeZones(plan);
  const bc=sessionBreadcrumb(w,plan);
  const bpos=blockPositionLine(plan);
  const qm=Number((S.profile.prefs||{}).quickSessionMin)||0;
  const skipped=((S.skippedEidsByDate||{})[dayIso]||[]);
  const skippedLbl=skipped.map(id=>(exById(id)||{}).name||id).join(", ");
  const sf=S.sessionFeelByDate&&S.sessionFeelByDate[dayIso];
  const finalized=!!((S.sessionAdaptedByDate||{})[dayIso]);
  const miss=oldestUnresolvedMiss();
  const adj=ensureScheduleAdjust();
  const todayIso=iso();
  const isTrainDay=globalSessionIndexForDate(todayIso)!==null;
  const q0=adj.catchUpQueue[0];
  const showOffDayCatch=!isTrainDay&&!!q0&&(!q0.dueIso||q0.dueIso>todayIso)&&adj.extraTrainingIso!==todayIso;
  const catchLabel=q0?((()=>{const cp=mkDay(q0.slot,q0.blockWeek);return(cp.focus||"Session").split("·")[0].trim().slice(0,42)})()):"";
  const catchBanner=plan._catchUpDue||plan._catchUpExtra;
  trainFocusIdx=null;
  if(isProgramPaused()){
    const backLabel=parseIsoNoon(S.program.pause.until).toLocaleDateString(undefined,{weekday:"long",month:"short",day:"numeric"});
    return`<div id="p-today">
      ${programPausedBannerHtml()}
      <div class="card today-hero section" style="text-align:center;padding:32px 20px">
        <div style="font-size:40px;margin-bottom:10px">🌴</div>
        <div class="today-hero-title" style="font-size:24px">On a break</div>
        <p style="font-size:13px;color:var(--text2);line-height:1.55;margin:10px auto 0;max-width:340px">Your program is paused until <b style="color:var(--text)">${backLabel}</b>. Rest up — nothing counts as missed. Feel like moving anyway? Resume and your block picks right back up.</p>
      </div>
    </div>`;
  }
  const doneCount=plan.exs.filter(ex=>{const e=exById(ex.eid);const nm=e?e.name:ex.eid;return(S.logs||[]).some(l=>l.date===dayIso&&l.exercise===nm)}).length;
  let setsTotal=0,setsDone=0;
  plan.exs.forEach(ex=>{const e=exById(ex.eid);const nm=e?e.name:ex.eid;const c=(S.logs||[]).filter(l=>l.date===dayIso&&l.exercise===nm).length;const s=Math.max(1,Number(ex.sets)||1);setsTotal+=s;setsDone+=Math.min(c,s);});
  const RC=2*Math.PI*18;const ringOff=RC*(1-(setsTotal?Math.min(1,setsDone/setsTotal):0));
  const allDone=plan.exs.length>0&&doneCount>=plan.exs.length;
  const startedSome=doneCount>0&&!allDone;
  const startLabel=allDone?(finalized?"Review session":"Wrap up session"):startedSome?"Resume session":"Start session";
  const firstName=((S.profile.name||"").trim().split(/\s+/)[0])||"";
  return`<div id="p-today" class="${plan.exs.length?"train-session-active":""}">
  <div class="page-head"><div class="page-kicker">Today</div><div class="greet-row"><h1 class="greet">${firstName?`Hi ${firstName}`:"Let's train"}</h1><button type="button" class="greet-gear" id="greet-settings" aria-label="Open settings">${IC.gear}</button></div></div>
  ${dateStripHtml()}
  <div class="dom-row"><span class="dom-chip dom-train" aria-hidden="true">${IC.run}</span><span class="dom-kicker">Move</span></div>
  ${trainSessionDate&&trainSessionDate!==iso()?`<div class="session-banner" role="status"><span>Viewing <b style="color:var(--text)">${trainSessionDate}</b> — not today on the calendar.</span> <button type="button" class="btn btn-sm btn-secondary-solid" id="train-clear-date">Back to today</button></div>`:""}
  ${programPausedBannerHtml()}
  ${deloadBannerHtml(w)}
  ${isTaperWeek(w)&&!isDeloadWeek(w)?`<div class="card section taper-banner"><div class="taper-banner-icon">📉</div><div class="taper-banner-body"><div class="taper-banner-title">Taper Week ${w}</div><div class="taper-banner-text">Volume reduced by 40% while intensity stays high. This primes your nervous system for ${w===12?"next week's Test":"the Peak phase"}.</div></div></div>`:""}
  <div class="card today-hero section">
    ${plan.exs.length?`<div class="today-ring" role="img" aria-label="${setsDone} of ${setsTotal} sets done today"><svg viewBox="0 0 44 44" aria-hidden="true"><circle class="tr-track" cx="22" cy="22" r="18"/><circle class="tr-fill" cx="22" cy="22" r="18" style="stroke-dasharray:${RC};stroke-dashoffset:${ringOff}"/></svg><span class="tr-num">${setsDone}/${setsTotal}</span></div>`:""}
    <div class="today-hero-kicker">${DAYS[d.getDay()]}${dayIso===iso()?"":" · "+dayIso}</div>
    <div class="today-hero-title">${(plan.focus||(plan.exs.length?"Training day":"Recovery day")).replace(" (DELOAD)","")}</div>
    <div class="today-hero-sub">${coachedModeOn()?`Week ${w} of 13`:bc}</div>
    ${plan.exs.length?`<div class="today-hero-meta">~${qm>0?qm:(S.schedule.sessionMin||45)} min · ${plan.exs.length} exercise${plan.exs.length!==1?"s":""}${startedSome?` · ${doneCount} done`:""}${bpos&&!coachedModeOn()?` · ${bpos}`:""}</div>
    <div class="today-next"><div class="today-next-label">The session</div>${plan.exs.map((ex,i)=>{const e=exById(ex.eid);const nm=e?e.name:ex.eid;const exDone=(S.logs||[]).some(l=>l.date===dayIso&&l.exercise===nm);const spine=isRunExerciseName(nm)?"spine-run":(ex._abFinisher?"spine-core":"spine-lift");return`<div class="today-next-row ${spine}${exDone?" done":""}"><span class="today-next-num">${exDone?"✓":i+1}</span><span class="today-next-name">${nm}</span>${coachedModeOn()?"":`<span class="today-next-rx">${formatPrescribedRx(ex)}</span>`}</div>`}).join("")}</div>`
    :`<div class="today-hero-meta">Nothing scheduled — recovery is part of the program.</div>`}
    ${plan.exs.length?`${plan.deloadHint?`<div class="today-hero-note">${escPlanChip(plan.deloadHint)}</div>`:""}<div id="readiness-mount"></div><button type="button" class="btn btn-cta btn-block today-start" id="train-begin-session">${startLabel}</button><p class="today-hero-hint">Everything happens here — warm-up, sets, rest, and finish, one screen at a time.</p>`:""}
  </div>
  <div class="today-quick-row">
    <button type="button" class="chip-action" id="train-reschedule">${IC.cal} Reschedule week</button>
    <button type="button" class="chip-action" id="train-bring-friend">${IC.users} Train with a friend</button>
    ${plan.exs.length?`<button type="button" class="chip-action" id="today-preview-map">${IC.target} Muscles worked</button>`:""}
    ${plan.exs.length&&Object.prototype.hasOwnProperty.call(S.homeSessionByDate||{},dayIso)?`<button type="button" class="chip-action" id="today-home-gym">${S.homeSessionByDate[dayIso]?"🏠 Home gym":"🏋️ Gym"} · Change</button>`:""}
  </div>
  ${plan.exs.length?`<details class="card section" id="today-impact-fold"><summary style="font-size:13px;font-weight:600;cursor:pointer;list-style:none">What today works <span style="font-size:11px;color:var(--text3);font-weight:400">· muscle map${meta?" & coaching notes":""}</span></summary><div class="fig-wrap" style="margin-top:10px"><div class="fig-title">Combined stimulus</div>${anatomyContainer(zones)}<div class="fig-legend"><span><span class="dot" style="background:#00e676;opacity:1"></span>Primary</span><span><span class="dot" style="background:#00e676;opacity:.72"></span>Secondary</span><span><span class="dot" style="background:#00e676;opacity:.45"></span>Tertiary</span><span><span class="dot" style="background:#ff6b35;opacity:.65"></span>Burn</span></div></div>${meta?`<div style="margin-top:14px;border-top:1px solid var(--border);padding-top:12px"><div style="font-size:12px;color:var(--text2);margin-bottom:4px"><b style="color:var(--text)">Target:</b> ${meta.muscles}</div><div style="font-size:12px;color:var(--text2);margin-bottom:4px"><b style="color:var(--text)">Purpose:</b> ${meta.why}</div><div style="font-size:12px;color:var(--text2)"><b style="color:var(--text)">Progress:</b> ${meta.expect}</div></div>`:""}${planHasRun(plan)?`<div style="margin-top:12px">${runZonesPanelHtml()}</div>`:""}</div></details>`:""}
  ${catchBanner?`<div class="session-banner" role="status">Catch-up session loaded — this is the workout that moved from a missed day. Log when done; the queue clears after you train.</div>`:""}
  ${miss?`<div class="card section" style="border-left:3px solid var(--gold)"><div style="font-size:14px;font-weight:600">Missed ${miss.dayName}. What should we do?</div><details class="info-accordion" style="margin-top:6px"><summary class="info-accordion-sum">How does catch-up work?</summary><p style="font-size:12px;color:var(--text2);margin:8px 0 0;line-height:1.45">We only ask once per miss unless you use <b style="color:var(--text)">Adjust schedule</b>. Logging on the original day still counts and clears a queued move.</p></details><div class="row" style="flex-wrap:wrap;gap:8px;margin-top:12px"><button type="button" class="btn btn-cta btn-sm" id="miss-move">Move to next training day</button><button type="button" class="btn btn-secondary-solid btn-sm" id="miss-skip">Skip it</button><button type="button" class="btn btn-ghost btn-sm" id="miss-pick">Different day…</button><button type="button" class="btn btn-ghost btn-sm" id="miss-later">Decide later</button></div></div>`:""}
  ${showOffDayCatch?`<div class="card section" style="border-left:3px solid var(--border-lit)"><div style="font-size:13px;font-weight:600">Optional catch-up</div><details class="info-accordion" style="margin-top:6px"><summary class="info-accordion-sum">Why am I seeing this?</summary><p style="font-size:12px;color:var(--text2);margin:8px 0 0;line-height:1.45">No extra work is scheduled for today — totally optional. Add the queued session if you want more: <b style="color:var(--text)">${catchLabel||"Queued session"}</b></p></details><button type="button" class="btn btn-secondary-solid btn-sm" id="catchup-add-today" style="margin-top:8px">Add to today</button></div>`:""}
  ${micro?`<div class="card section" style="border-left:3px solid var(--gold)"><div style="font-size:11px;font-weight:700;color:var(--gold);margin-bottom:4px">Posture / prehab add-on</div><ol style="margin-left:16px;color:var(--text2);font-size:12px">${micro.map(x=>`<li>${x}</li>`).join("")}</ol></div>`:""}
  ${!plan.exs.length?`<div class="card section" style="text-align:center;padding:28px"><p style="font-size:15px;color:var(--text);font-weight:700;margin-bottom:8px">Recovery day</p><p style="font-size:13px;color:var(--text2)">Light walk or easy mobility — optional. Come back on your next scheduled train day.</p></div>${mindDomainHtml()}`:""}
  ${plan.exs.length?`<details class="card section" id="train-ease-panel"><summary style="font-size:13px;font-weight:600;cursor:pointer;list-style:none">Program feels too heavy? <span style="font-size:11px;color:var(--text3);font-weight:400">· ease it</span></summary><p style="font-size:12px;color:var(--text2);margin:10px 0;line-height:1.45">Nudge all lift/run adaptation down ~5% and add 5 minutes to your session budget (max 75 min).</p><button type="button" class="btn btn-cta btn-sm" id="train-ease-go">Ease my program</button></details>`:""}
  </div>`;
}
async function loadExercisePdfPreview(i){
  const plan=todayPlanFiltered();const ex=plan.exs[i];if(!ex)return;
  const e=exById(ex.eid);const pdf=document.getElementById("expdf-"+i);
  if(!pdf||pdf.dataset.pdfLoaded==="1")return;
  pdf.dataset.pdfLoaded="1";
  if(!e||!e.books||!e.books.length){pdf.innerHTML=`<p style="color:var(--gold);font-size:11px">PDF preview not configured. Use the steps and video above.</p>`;return}
  const bk=e.books[0],src=S.pdfs[bk];
  if(!src){pdf.innerHTML=`<p style="color:var(--gold);font-size:11px">PDF preview not configured.</p>`;return}
  pdf.innerHTML=`<p style="color:var(--text3);font-size:11px">Searching ${bk}…</p>`;
  try{
    const doc=await getPdf(bk,src);let best={pg:1,sc:-1};
    for(let p=1;p<=doc.numPages;p++){
      const pg=await doc.getPage(p);const tc=await pg.getTextContent();const txt=tc.items.map(x=>x.str).join(" ").toLowerCase();let sc=0;
      for(const k of e.kw)if(txt.includes(k))sc++;
      if(sc>best.sc)best={pg:p,sc};if(sc>=Math.min(e.kw.length,3))break
    }
    const pg=await doc.getPage(best.pg);const vp=pg.getViewport({scale:1.4});const cvs=document.createElement("canvas");
    cvs.width=vp.width;cvs.height=vp.height;cvs.style.cssText="width:100%;border-radius:8px;border:1px solid var(--border);margin-top:8px";
    await pg.render({canvasContext:cvs.getContext("2d"),viewport:vp}).promise;
    pdf.innerHTML=`<p style="color:var(--mint);font-size:11px">Page ${best.pg} of ${bk}</p>`;pdf.appendChild(cvs)
  }catch{pdf.innerHTML=`<p style="color:var(--red);font-size:11px">Could not load PDF preview.</p>`}
}
function generateWarmupSets(plan){
  if(!plan.exs||!plan.exs.length)return[];
  const compounds=new Set(["bench","squat","deadlift","rdl","ohp","cgbench","row"]);
  const first=plan.exs.find(ex=>compounds.has(ex.eid)&&Number(ex.target)>0);
  if(!first)return[];
  const w=Number(first.target);
  if(w<=0)return[];
  const e=exById(first.eid);
  const name=e?e.name:first.eid;
  return[
    {eid:first.eid,sets:1,reps:8,target:r5(w*.5),unit:first.unit||"lb",reason:"Warm-up · 50%",isWarmup:true},
    {eid:first.eid,sets:1,reps:5,target:r5(w*.7),unit:first.unit||"lb",reason:"Warm-up · 70%",isWarmup:true},
    {eid:first.eid,sets:1,reps:3,target:r5(w*.85),unit:first.unit||"lb",reason:"Warm-up · 85%",isWarmup:true}
  ];
}
function transitionTimerHtml(){
  return`<div class="transition-timer-block"><div class="transition-timer-icon">🔄</div><div class="transition-timer-body"><div class="transition-timer-title">Transition</div><div class="transition-timer-desc">Change shoes/gear. Take 3–5 min to reset heart rate before switching modalities.</div><button type="button" class="btn btn-sm btn-secondary-solid transition-start-btn">Start 5:00 timer</button></div></div>`;
}
function renderExerciseStack(exs){
  const supersetPairs=new Map();
  for(let i=0;i<exs.length;i++){
    const ex=exs[i];
    if(ex.reason&&ex.reason.toLowerCase().includes("superset")&&i>0){
      supersetPairs.set(i-1,i);
    }
  }
  const exTypes=exs.map(ex=>{const e=exById(ex.eid);return isRunExerciseName(e?e.name:ex.eid)?"run":"lift"});
  // Session progress bar (how many of today's lifts are logged).
  const total=exs.length;
  const doneN=exs.filter(e=>isExLoggedToday(e.eid)).length;
  const pct=total?Math.round(doneN/total*100):0;
  // "Main work" vs "Accessories": main lifts lead the session (heavy %1RM work);
  // everything after the leading main block is an accessory.
  const isMain=ex=>/1RM/.test(ex.reason||"");
  let mainCount=0;while(mainCount<exs.length&&isMain(exs[mainCount]))mainCount++;
  if(mainCount===0)mainCount=Math.min(1,exs.length);
  const labelCss="font-size:10px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--text3);margin:16px 2px 6px";
  let html=total?`<div class="card section" style="padding:10px 14px;margin-bottom:6px"><div style="display:flex;justify-content:space-between;font-size:11px;margin-bottom:6px"><span style="font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--text3)">Session progress</span><span style="color:${doneN>=total&&total?"var(--mint)":"var(--text2)"}">${doneN}/${total} done</span></div><div style="height:6px;border-radius:99px;background:var(--border);overflow:hidden"><div style="height:100%;width:${pct}%;background:var(--mint);transition:width .3s"></div></div></div>`:"";
  html+=`<div style="${labelCss}">Main work</div>`;
  let skip=new Set(),accLabelDone=false;
  for(let i=0;i<exs.length;i++){
    if(skip.has(i))continue;
    if(!accLabelDone&&i>=mainCount&&mainCount<total){html+=`<div style="${labelCss}">Accessories</div>`;accLabelDone=true;}
    if(i>0&&exTypes[i]!==exTypes[i-1]&&!skip.has(i-1)){
      html+=transitionTimerHtml();
    }
    if(supersetPairs.has(i)){
      const j=supersetPairs.get(i);
      skip.add(j);
      html+=`<div class="superset-group"><div class="superset-label">Superset</div>${cardHost(exs[i],i)}${cardHost(exs[j],j)}</div>`;
    }else{
      html+=cardHost(exs[i],i);
    }
  }
  return html;
}
function applyPowerFocusActive(){
  const cards=document.querySelectorAll("#p-today .ex-card");
  cards.forEach(c=>c.classList.remove("power-focus-active"));
  if(!powerFocusOn)return;
  const dayIso=activeTrainIso();
  const plan=todayPlanFiltered();
  let activeIdx=-1;
  for(let i=0;i<plan.exs.length;i++){
    const e=exById(plan.exs[i].eid),name=e?e.name:plan.exs[i].eid;
    if(!S.logs.some(l=>l.date===dayIso&&l.exercise===name)){activeIdx=i;break}
  }
  if(activeIdx<0&&plan.exs.length)activeIdx=plan.exs.length-1;
  const active=document.getElementById("exc-"+activeIdx);
  if(active){active.classList.add("power-focus-active");active.scrollIntoView({behavior:"smooth",block:"nearest"})}
}
function readLiftFeel(i){const on=document.querySelector(`#p-today .feel-chip.on[data-i="${i}"]`);return(on&&on.dataset.feel)||"ok"}
async function logSingleSetForExercise(i){
  const plan=todayPlanFiltered();
  const ex=plan.exs[i];
  if(!ex)return{ok:false};
  const e=exById(ex.eid);
  const name=e?e.name:ex.eid;
  const dayIso=activeTrainIso();
  const existing=(S.logs||[]).filter(l=>l.date===dayIso&&l.exercise===name).length;
  const setNo=Math.max(1,existing+1);
  const maxSets=Math.max(1,Number(ex.sets)||1);
  if(setNo>maxSets){toast(`All ${maxSets} sets already logged for ${name}.`);return{ok:false,atCap:true,maxSets,name};}
  const out=(document.getElementById("tq-o"+i)||{value:"ok"}).value;
  let aR,aW,aDist=0,aHR=0;
  if(isRunExerciseName(name)){
    aR=Number(document.getElementById("tq-r"+i)?.value)||0;
    aW=paceSecPerMiFromInput(document.getElementById("tq-w"+i)?.value);
    aDist=Number(document.getElementById("tq-dist"+i)?.value)||0;
    aHR=Number(document.getElementById("tq-hr"+i)?.value)||0;
    if(aR<=0){toast(isRunTempoStyle(ex)?"Enter minutes for this run.":"Enter intervals/reps for this set.");return{ok:false}}
    if(aW<=0){toast("Enter pace as mm:ss per mile (example: 8:42).");return{ok:false}}
  }else{
    aR=Number(document.getElementById("tq-r"+i)?.value)||0;
    aW=loadInputToLb(Number(document.getElementById("tq-w"+i)?.value)||0);
    if(aR<=0){toast("Enter reps for this set.");return{ok:false}}
  }
  const makeId=()=>((typeof crypto!=="undefined"&&crypto.randomUUID)?crypto.randomUUID():("log_"+Date.now()+"_"+Math.random().toString(36).slice(2,10)));
  const logWk=plan.blockWeek!=null?plan.blockWeek:getWkForDate(dayIso);
  let shoeId=null;
  if(isRunExerciseName(name)){
    const shoeSel=document.querySelector(`#shoe-pick-${i} .shoe-select`);
    if(shoeSel&&shoeSel.value)shoeId=shoeSel.value;
    const distMi=isRunTempoStyle(ex)?((aR/60)*(1609.34/aW)/1609.34)*aR : (aR*(1609.34/aW)*0.5/1609.34);
    const estMiles=aDist>0?aDist:(isRunTempoStyle(ex)?aR*(60/aW)/1.609344 : aR*0.5);
    if(shoeId&&estMiles>0){
      addMilesToShoe(shoeId,estMiles);
      const shoe=getShoeById(shoeId);
      if(shoe&&shoe.miles>=300)setTimeout(()=>toast(`⚠️ ${shoe.name} has ${Math.round(shoe.miles)} miles — consider replacing.`),800);
    }
  }
  const log={id:makeId(),date:dayIso,week:logWk,exercise:name,tS:ex.sets,tR:ex.reps,tW:ex.target,aS:1,aR,aW,liftFeel:readLiftFeel(i),outcome:out,score:1};
  if(isRunExerciseName(name)){
    const rpeEl=document.getElementById("tq-rpe"+i);
    const rpeVal=rpeEl?Number(rpeEl.value)||0:0;
    if(rpeVal>0)log.runRpe=rpeVal;
    if(aDist>0)log.aDist=aDist;
    if(aHR>0)log.aHR=aHR;
  }
  if(shoeId)log.shoeId=shoeId;
  log.score=calcLogScore(log);
  recordLoggedSet(log);
  S.lastLiftByEid[ex.eid]=aW;
  if(!S.sessionAdaptedByDate)S.sessionAdaptedByDate={};
  delete S.sessionAdaptedByDate[dayIso];
  resolveCatchUpQueueAfterLog(dayIso);
  if(!isRunExerciseName(name))checkVolumeMilestones();
  if(awardBlockCompletionBadge()){celebrateFinish();setTimeout(()=>showCustomModal("🏅 Block Complete!","You've finished all 13 weeks of this training block. A permanent medal has been added to your Trophy Room.",{confirmLabel:"View Trophy Room",cancelLabel:"Close"}),700)}
  await persist();
  return{ok:true,name,setNo,maxSets,aR,aW,outcome:out,ex};
}
async function ensureWorkoutWakeLock(){
  try{
    if(typeof navigator==="undefined"||!navigator.wakeLock||workoutWakeLock)return;
    workoutWakeLock=await navigator.wakeLock.request("screen");
    workoutWakeLock.addEventListener("release",()=>{workoutWakeLock=null});
  }catch{}
}
async function releaseWorkoutWakeLock(){
  try{if(workoutWakeLock){await workoutWakeLock.release();workoutWakeLock=null}}catch{}
}
// ── Exercise-card handlers (UI rebuild #4b): lifted out of bindToday so the
// <ExerciseCard> component owns its wiring declaratively. Bodies are verbatim;
// each takes the clicked/edited element, so logging/PR/adaptation logic and the
// DOM-id reads are unchanged. quick-video/lite-video/q-load-helper/ex-swap stay
// in bindToday (they live in passthrough HTML or use overlay closures).
function cardNoteInput(ta){
  clearTimeout(ta._noteT);
  ta._noteT=setTimeout(async()=>{
    if(!S.exerciseNotes)S.exerciseNotes={};
    const val=ta.value.trim();
    if(val)S.exerciseNotes[ta.dataset.eid]=val;else delete S.exerciseNotes[ta.dataset.eid];
    await persist();
    const badge=ta.parentElement?.querySelector(".ex-note-saved");
    if(badge){badge.textContent="Saved";badge.style.opacity="1";setTimeout(()=>{badge.style.opacity=".6"},1200)}
    else if(val){const s=document.createElement("span");s.className="ex-note-saved";s.textContent="Saved";ta.parentElement.appendChild(s)}
  },600);
}
function cardFeelClick(chip){const i=chip.dataset.i;document.querySelectorAll(`#p-today .feel-chip[data-i="${i}"]`).forEach(c=>c.classList.toggle("on",c===chip));const fc=chip.closest(".feel-chips");if(!fc)return;let tip=fc.querySelector(".rpe-guidance");if(chip.dataset.feel==="easy"&&chip.classList.contains("on")){if(!tip){tip=document.createElement("div");tip.className="rpe-guidance";fc.appendChild(tip)}const step=useMetric()?"2–5 kg":"5–10 lbs";tip.textContent=`Feels light! Consider increasing by ${step} next set.`}else if(tip){tip.remove()}}
async function cardSkip(b){const eid=b.dataset.eid,day=activeTrainIso();if(!S.skippedEidsByDate)S.skippedEidsByDate={};const snap=JSON.parse(JSON.stringify(S.skippedEidsByDate));const skip=new Set(S.skippedEidsByDate[day]||[]);skip.add(eid);S.skippedEidsByDate[day]=[...skip];await persist();if(trainFocusIdx!==null){const p=todayPlanFiltered();if(!p.exs.length)trainFocusIdx=null;else trainFocusIdx=Math.min(trainFocusIdx,p.exs.length-1)}toast("Skipped for today",{undo:()=>{S.skippedEidsByDate=snap;persist();render()}});render()}
function cardRest(b){const i=+b.dataset.i;const plan=todayPlanFiltered();const ex=plan.exs[i];if(!ex)return;const e=exById(ex.eid);const sec=parseRestSec(e&&e.rest);startRestTimer(sec,e?e.name:ex.eid);try{b.blur()}catch{}}
async function cardToggleBody(b){const i=b.dataset.i;const body=document.getElementById("exb-"+i);const opening=!body.classList.contains("open");body.classList.toggle("open");if(opening)await loadExercisePdfPreview(i)}
function cardStep(b){const t=document.getElementById(b.dataset.target);if(!t)return;if(t.classList&&t.classList.contains("input-mmss"))return;const d=Number(b.dataset.delta)||0;const min=(t.min!==""?Number(t.min):-Infinity);const step=(t.step&&t.step!=="any")?Number(t.step):1;const cur=Number(t.value)||0;const next=Math.max(min,cur+d);t.value=String(step>=1?Math.round(next):+next.toFixed(2));hapticPulse(8)}
async function cardLogSet(b){hapticKey();const i=+b.dataset.i;const result=await logSingleSetForExercise(i);if(!result.ok)return;const e=exById(result.ex.eid);let sub="";try{const loggedNow=(S.logs||[]).filter(l=>l.date===activeTrainIso()&&l.exercise===result.name).length;const totalSets=Math.max(1,Number(result.ex.sets)||1);if(loggedNow<totalSets){const tgt=Number(result.ex.target)||0;const wTxt=(!isRunExerciseName(result.name)&&tgt>0)?` · next ${formatLoadLbText(tgt)}`:"";sub=`Set ${loggedNow+1} of ${totalSets}${wTxt}`;}else{sub=`All ${totalSets} sets done ✓`;}}catch(err){}startRestTimer(parseRestSec(e&&e.rest),result.name,sub);const nextSet=Math.min(result.maxSets,result.setNo+1);const setLbl=document.getElementById("tq-set-lbl"+i);if(setLbl)setLbl.textContent=`Set ${nextSet} of ${result.maxSets}`;const tS=document.getElementById("t-s"+i),tR=document.getElementById("t-r"+i),tW=document.getElementById("t-w"+i),tqR=document.getElementById("tq-r"+i),tqW=document.getElementById("tq-w"+i),tqO=document.getElementById("tq-o"+i),tO=document.getElementById("t-o"+i);if(tS)tS.value="1";if(tR)tR.value=String(result.aR);if(tqR)tqR.value=String(result.aR);const wSync=isRunExerciseName(result.name)?paceSecPerMiDisplay(result.aW):String(loadInputDisplayFromLb(result.aW));if(tW)tW.value=wSync;if(tqW)tqW.value=wSync;if(tO&&tqO)tO.value=tqO.value;const run=isRunExerciseName(result.name);const prevLogs=(S.logs||[]).slice(0,-1);const qIsPR=!run&&result.aW>0&&!prevLogs.some(l=>l.exercise===result.name&&(l.aW||0)>=result.aW&&(l.aR||0)>=result.aR);if(qIsPR){triggerHaptic("pr");celebrateFinish()}if(result.setNo>=result.maxSets){toast(`${result.name}: all sets logged for today.${qIsPR?" 🏆 New Record!":""}`,{duration:qIsPR?4000:undefined});if(powerFocusOn)applyPowerFocusActive()}else toast(`${result.name} saved — ready for set ${nextSet}.${qIsPR?" 🏆 New Record!":""}`,{duration:qIsPR?4000:undefined});}
function cardCopyPrev(b){const i=+b.dataset.i;const plan=todayPlanFiltered();const ex=plan.exs[i];if(!ex)return;const e=exById(ex.eid);const name=e?e.name:ex.eid;const row=[...S.logs].reverse().find(l=>l.exercise===name);if(!row){toast("No previous set yet for this exercise.");return}const run=isRunExerciseName(name);const wVal=run?paceSecPerMiDisplay(Number(row.aW)||0):String(loadInputDisplayFromLb(Number(row.aW)||0));document.getElementById("t-s"+i).value=Number(row.aS)||1;document.getElementById("t-r"+i).value=Number(row.aR)||ex.reps||1;document.getElementById("t-w"+i).value=wVal;const tqW=document.getElementById("tq-w"+i);if(tqW)tqW.value=wVal;const o=document.getElementById("t-o"+i);if(o&&row.outcome)o.value=row.outcome;hapticPulse(12);toast("Copied previous set")}
async function cardSaveAll(b){const i=+b.dataset.i;const plan=todayPlanFiltered();const ex=plan.exs[i];const e=exById(ex.eid);const name=e?e.name:ex.eid;const prev=S.logs.slice();const prevEv=Array.isArray(S.events)?S.events.slice():[];const aS=Number(document.getElementById("t-s"+i).value)||0,aR=Number(document.getElementById("t-r"+i).value)||0;const run=isRunExerciseName(name);const aW=run?paceSecPerMiFromInput(document.getElementById("t-w"+i).value):loadInputToLb(Number(document.getElementById("t-w"+i).value)||0);if(run){if(aR<=0||aW<=0){toast("Enter minutes or intervals and pace (mm:ss per mile).");return}}else{if(aS<=0||aR<=0){toast("Enter sets and reps.");return}}const out=(document.getElementById("t-o"+i)||{value:"ok"}).value;const makeId=()=>((typeof crypto!=="undefined"&&crypto.randomUUID)?crypto.randomUUID():("log_"+Date.now()+"_"+Math.random().toString(36).slice(2,10)));const dayIso=activeTrainIso();const logWk=plan.blockWeek!=null?plan.blockWeek:getWkForDate(dayIso);const log={id:makeId(),date:dayIso,week:logWk,exercise:name,tS:ex.sets,tR:ex.reps,tW:ex.target,aS,aR,aW,liftFeel:readLiftFeel(i),outcome:out,score:1};if(run){const d=Number(document.getElementById("t-dist"+i)?.value)||0,hr=Number(document.getElementById("t-hr"+i)?.value)||0;if(d>0)log.aDist=d;if(hr>0)log.aHR=hr;}log.score=calcLogScore(log);recordLoggedSet(log);S.lastLiftByEid[ex.eid]=aW;if(!S.sessionAdaptedByDate)S.sessionAdaptedByDate={};delete S.sessionAdaptedByDate[dayIso];resolveCatchUpQueueAfterLog(dayIso);await persist();const vol=run?0:aS*aR*aW;lastLogSummary={name:name,streak:getStreak(),vol:vol>0?vol:"",next:nextScheduledDayTeaser()};let toastMsg=`${name} saved`;if(trainFocusIdx!==null){const ni=i;const p2=todayPlanFiltered();if(ni===trainFocusIdx){if(trainFocusIdx<p2.exs.length-1){trainFocusIdx++;toastMsg=`${name} saved — next lift`}else{trainFocusIdx=null;toastMsg=`${name} saved — session complete`;celebrateFinish()}}}const isPR=!run&&aW>0&&!prev.some(l=>l.exercise===name&&(l.aW||0)>=aW&&(l.aR||0)>=aR);if(isPR){triggerHaptic("pr");celebrateFinish();toastMsg+=" — 🏆 New Record!"}else{triggerHaptic("tick")}toast(toastMsg,{undo:()=>{S.events=prevEv;reprojectLogs();delete S.lastLiftByEid[ex.eid];lastLogSummary=null;persist();render()}});const restSec=e&&e.rest?parseRestSec(e.rest):90;startRestTimer(restSec,name);render()}
const cardActions={noteInput:cardNoteInput,feelClick:cardFeelClick,skip:cardSkip,rest:cardRest,toggleBody:cardToggleBody,step:cardStep,logSet:cardLogSet,copyPrev:cardCopyPrev,saveAll:cardSaveAll,benchmarkLog:(kind)=>openRunTestModal(kind)};
// ── Session-shell cards (UI rebuild #4c): actions + mount into render slots ──
async function readinessSelect(v){if(!S.sessionReadinessByDate)S.sessionReadinessByDate={};S.sessionReadinessByDate[activeTrainIso()]=v;await persist();render();toast(v==="fatigued"?"Got it — easing loads about 5% today.":v==="strong"?"Feeling strong — loads nudged up ~3% today.":"Targets as prescribed today.");}
async function sessionFeelSelect(feel){const day=activeTrainIso();if(!S.sessionFeelByDate)S.sessionFeelByDate={};const prev=S.sessionFeelByDate[day];if(prev===feel){revertSessionFeelNudge(prev);delete S.sessionFeelByDate[day];await persist();render();toast("Session feel cleared.");return}if(prev)revertSessionFeelNudge(prev);applySessionFeelNudge(feel);S.sessionFeelByDate[day]=feel;await persist();render();toast("Session feel updated.");}
async function sessionFeelClear(){const day=activeTrainIso();const prev=(S.sessionFeelByDate||{})[day];if(!prev)return;revertSessionFeelNudge(prev);delete S.sessionFeelByDate[day];await persist();render();toast("Session feel cleared.");}
async function warmupToggle(idx,checked){const day=activeTrainIso();if(!S.warmupDoneByDate)S.warmupDoneByDate={};if(!S.warmupDoneByDate[day])S.warmupDoneByDate[day]={};S.warmupDoneByDate[day][String(idx)]=checked;await persist();}
function mountReadiness(){const c=document.getElementById("readiness-mount");if(!c)return;const plan=todayPlanFiltered();mountReadinessCard(c,{readiness:plan.readiness||"",onSelect:readinessSelect});}
function mountSessionFeel(){const c=document.getElementById("session-feel-mount");if(!c)return;const day=activeTrainIso();const sf=(S.sessionFeelByDate&&S.sessionFeelByDate[day])||"";const finalized=!!((S.sessionAdaptedByDate||{})[day]);const savedLbl=sf==="easy"?"Light (~RPE 6)":sf==="hard"?"Hard (~RPE 9+)":sf==="ok"?"Solid (~RPE 7–8)":"";mountSessionFeelCard(c,{sf,savedLbl,finalized,dayIso:day,onFeel:sessionFeelSelect,onClear:sessionFeelClear});}
function mountWarmup(){const c=document.getElementById("warmup-mount");if(!c)return;const plan=todayPlanFiltered();if(!plan.warmup)return;const day=activeTrainIso();const wuSteps=warmupStepsFromPlan(plan.warmup);const wuState=(S.warmupDoneByDate&&S.warmupDoneByDate[day])||{};if(wuSteps.length){mountWarmupChecklist(c,{mode:"list",items:wuSteps.map((line,wi)=>({idx:wi,line,checked:!!wuState[String(wi)]})),text:"",onToggle:warmupToggle});}else{mountWarmupChecklist(c,{mode:"text",items:[],text:plan.warmup,onToggle:warmupToggle});}}
// ── Workout-tools fold (UI rebuild #4d): actions + mount into render slot ──
async function toolsEqToggle(){const h=((S.profile.prefs||{}).equipment||"gym")==="home";S.profile.prefs={...(S.profile.prefs||{}),equipment:h?"gym":"home"};await persist();render();toast(S.profile.prefs.equipment==="home"?"Home equipment — DB / bodyweight swaps.":"Gym equipment — barbell-friendly session.");}
async function toolsQuickToggle(){const cur=Number((S.profile.prefs||{}).quickSessionMin)||0;S.profile.prefs={...(S.profile.prefs||{}),quickSessionMin:cur>0?0:15};await persist();render();toast(cur>0?"Showing full session":"15-min mode — first two lifts");}
function toolsOpenPlates(){const tpb=document.getElementById("train-plates-body");if(tpb&&!tpb.classList.contains("open"))tpb.classList.add("open");document.getElementById("train-plates-card")?.scrollIntoView({behavior:"smooth",block:"start"});}
function toolsOpenHealth(){tab=TAB_YOU;youSub="settings";sessionStorage.setItem("hw-scroll","#settings-health");render();}
function toolsOpenEase(){document.getElementById("train-ease-panel")?.scrollIntoView({behavior:"smooth",block:"center"});document.getElementById("train-ease-wiz")?.classList.add("show");}
function toolsCaffeineToggle(btn){if(caffeineTimerId){stopCaffeineTimer();const lbl=document.getElementById("caffeine-time");if(lbl){lbl.textContent="";lbl.style.color=""}btn.textContent="☕ Pre-workout (45 min)";toast("Caffeine timer cancelled")}else{startCaffeineTimer();btn.textContent="Cancel timer";toast("Pre-workout timer started — 45 min to peak caffeine")}}
const workoutToolsActions={eqToggle:toolsEqToggle,quickToggle:toolsQuickToggle,openPlates:toolsOpenPlates,openHealth:toolsOpenHealth,openEase:toolsOpenEase,caffeineToggle:toolsCaffeineToggle};
function mountWorkoutTools(){const c=document.getElementById("train-tools-mount");if(!c)return;const eqHome=((S.profile.prefs||{}).equipment||"gym")==="home";const qmOn=(Number((S.profile.prefs||{}).quickSessionMin)||0)>0;mountWorkoutToolsCard(c,{eqHome,qmOn,actions:workoutToolsActions});if(caffeineTimerId&&caffeineEndMs>Date.now()){const lbl=document.getElementById("caffeine-time");if(lbl){const left=caffeineEndMs-Date.now();const m=Math.floor(left/60000),s=Math.floor((left%60000)/1000);lbl.textContent=`☕ Peak in ${m}:${String(s).padStart(2,"0")}`;lbl.style.color="var(--gold)"}const b=document.getElementById("caffeine-start");if(b)b.textContent="Cancel timer";}}
// ── Max calibration (post-phase-6): one submax set replaces a bodyweight estimate ──
function openMaxCalibration(liftId){
  const map={bench:"bench1RM",squat:"squat1RM",deadlift:"dead1RM"};
  const key=map[liftId];if(!key)return;
  const e=exById(liftId);const name=e?e.name:liftId;
  const host=document.createElement("div");host.className="sp-host";document.body.appendChild(host);
  const close=()=>{try{host.remove()}catch(e2){}};
  mountCalibrationSheet(host,{liftName:name,unit:massUnitLabel(),onCancel:close,
    onSubmit:async(max)=>{
      const lb=Math.round(massFieldToLb(String(max)))||0;
      if(lb>0)S.profile[key]=lb;
      await persist();close();render();
      toast(`${name} max set to ${formatLoadLbText(lb)} — targets recalculated.`);
    }});
}
// ── Coach layer (overhaul phase 4): engine signals → one visible voice ──
function coachInsights(){
  const ins=[];
  const dayIso=iso();const plan=todayPlanFiltered();
  const trainsToday=globalSessionIndexForDate(dayIso)!==null;
  const loggedToday=(S.logs||[]).some(l=>l.date===dayIso);
  if(trainsToday&&!loggedToday&&plan.exs.length)ins.push({k:"today",tone:"push",title:`Today: ${(plan.focus||"session").replace(" (DELOAD)","")}`,body:`${plan.exs.length} exercise${plan.exs.length!==1?"s":""} · ~${S.schedule.sessionMin||45} min. One tap to start.`,why:"It's a scheduled training day and nothing is logged yet.",action:{label:"Start now",hash:"#"+TAB_TRAIN}});
  else if(trainsToday&&loggedToday)ins.push({k:"done",tone:"win",title:"Today's session is in the books",body:"Logged and counted toward your streak.",why:"At least one set is logged for today."});
  try{
    const dAgo=n=>{const d=new Date();d.setDate(d.getDate()-n);return isoFromDate(d)};
    const seg=(a,b)=>(S.logs||[]).filter(l=>l.date>=a&&l.date<=b);
    const cur=seg(dAgo(6),iso()),prev=seg(dAgo(13),dAgo(7));
    const volOf=ls=>ls.reduce((t,l)=>isRunExerciseName(l.exercise)?t:t+(Number(l.aS)||1)*(Number(l.aR)||0)*(Number(l.aW)||0),0);
    const cs=new Set(cur.map(l=>l.date)).size,ps=new Set(prev.map(l=>l.date)).size;
    const cv=volOf(cur),pv=volOf(prev);
    if(ps>0&&cs>0&&pv>0){
      const dpct=Math.round((cv-pv)/pv*100);
      ins.push({k:"recap",tone:dpct>=0?"win":"info",action:{label:"See your week",hash:"wrapped:"},title:`Week in review: ${cs} session${cs!==1?"s":""} · volume ${dpct>=0?"up":"down"} ${Math.abs(dpct)}%`,body:coachedModeOn()?(dpct>=0?"More total work than the week before — that's how progress compounds.":"A lighter week — sometimes that's exactly right. The plan adjusts either way."):`${Math.round(loadInputDisplayFromLb(cv)).toLocaleString()} ${massUnitLabel()} vs ${Math.round(loadInputDisplayFromLb(pv)).toLocaleString()} prior · ${cs} vs ${ps} sessions.`,why:"Total lift volume (sets × reps × load) over the last 7 days, compared with the 7 days before that."});
    }
  }catch(eR){}
  for(const [cid,clbl] of [["bench","bench"],["squat","squat"],["deadlift","deadlift"]]){
    const ce=exById(cid);if(!ce)continue;
    if((S.logs||[]).some(l=>l.exercise===ce.name))continue;
    ins.push({k:"cal-"+cid,tone:"info",title:`Dial in your ${clbl} starting weight`,body:coachedModeOn()?"One comfortable set — no maxing out needed. Takes 30 seconds.":"No logged sets for this lift, so its 1RM is a bodyweight estimate. One submax set calibrates it (Epley).",why:"You haven't logged this lift yet — its target weights come from a bodyweight estimate, not your actual strength.",action:{label:"Calibrate",hash:"cal:"+cid}});
    break;
  }
  const w=S.program.week;
  if(isDeloadWeek(w))ins.push({k:"deload",tone:"info",title:`Deload week ${w} — lighter on purpose`,body:coachedModeOn()?"Easy weeks are where the strength actually shows up.":"Volume cut this week so adaptations consolidate before the next build.",why:"Weeks 4 and 8 of the block reduce volume deliberately."});
  for(const [id,label] of [["bench","Bench"],["squat","Squat"],["deadlift","Deadlift"]]){
    const e=exById(id);if(!e)continue;
    try{
      const res=detectPlateau(e1rmSeries(S.logs||[],e.name));
      if(res&&res.plateaued){ins.push({k:"plateau-"+id,tone:"warn",title:`${label} has gone flat`,body:coachedModeOn()?"Totally normal. The plan will change the stimulus before pushing weight again.":"e1RM flat across recent sessions — expect a rep-range or volume change rather than more load.",why:"Your estimated 1RM hasn't improved across recent logged sessions of this lift."});break;}
    }catch(e2){}
  }
  for(const [id,label,max,goal] of [["bench","bench",S.profile.bench1RM,S.goals.bench],["squat","squat",S.profile.squat1RM,S.goals.squat],["deadlift","deadlift",S.profile.dead1RM,S.goals.deadlift]]){
    const e=exById(id);if(!e)continue;
    const cur=Number(max)||0,tgt=Number(goal)||0;
    if(!tgt||tgt<=cur)continue;
    let rate=null;try{rate=liftRatePerWeek(e.name)}catch(e3){}
    if(rate==null||rate<=0)continue;
    const proj=projectWeeksToGoal(cur,tgt,rate);
    if(!proj||proj.weeks<=0)continue;
    ins.push({k:"eta-"+id,tone:"win",title:`On pace: ${tgt} lb ${label} in ~${proj.weeks} week${proj.weeks!==1?"s":""}`,body:coachedModeOn()?"Keep logging — you're climbing steadily.":`${cur}→${tgt} lb at +${rate.toFixed(1)} lb/wk from your e1RM trend.`,why:"Projected from the slope of your recent estimated-1RM history for this lift."});
    break;
  }
  try{
    const drift=[["bench",S.adapt.bench],["squat",S.adapt.squat],["deadlift",S.adapt.dead],["run pace",S.adapt.run]].filter(([,v])=>Math.abs(Number(v)-1)>=0.02);
    if(drift.length){
      const [nm,v]=drift.sort((a,b)=>Math.abs(Number(b[1])-1)-Math.abs(Number(a[1])-1))[0];
      const pct=Math.round((Number(v)-1)*100);
      ins.push({k:"adapt",tone:"info",title:`Your ${nm} targets auto-adjusted ${pct>0?"+":""}${pct}%`,body:coachedModeOn()?"The plan follows what you actually lift — not the other way around.":"Cumulative adaptation multiplier applied to prescriptions, driven by your set outcomes.",why:"Every finalized session nudges future targets toward your demonstrated capacity."});
    }
  }catch(e4){}
  return ins.slice(0,4);
}
function buildCoachProps(){
  const hr=new Date().getHours();
  const greet=hr<12?"Good morning":hr<18?"Good afternoon":"Good evening";
  const nm=((S.profile.name||"").trim().split(/\s+/)[0])||"";
  const today=new Date();const start=new Date(today);start.setDate(today.getDate()-6);
  const days=new Set((S.logs||[]).filter(l=>l.date>=isoFromDate(start)&&l.date<=iso()).map(l=>l.date));
  const sched=Math.max(1,(S.schedule.days||[]).length);
  const w=S.program.week;
  return{
    headline:nm?`${greet}, ${nm}`:greet,
    sub:coachedModeOn()?`Week ${w} of 13 · ${days.size} of ${sched} sessions this week`:`Week ${w}/13 · ${phaseName(w)} · ${days.size}/${sched} sessions (7d)`,
    insights:coachInsights(),
    coached:coachedModeOn(),
    onAction:h=>{if(h.indexOf("cal:")===0){openMaxCalibration(h.slice(4));return}if(h.indexOf("wrapped:")===0){showWeekWrapped();return}location.hash=h}
  };
}
// ── Exercise library: a browsable destination for every movement ──
const LIB_GROUPS=[["all","All"],["chest","Chest"],["back","Back"],["shoulders","Shoulders"],["arms","Arms"],["legs","Legs"],["glutes","Glutes"],["core","Core"],["cardio","Cardio"]];
/* Muscle-group filing for the library. Driven by the exercise's own tags,
   which are authored primary-group-first — not by search keywords (a row
   whose kw list mentions "chest" is still a back move) and not by name
   substrings ("Lateral Raise" starts with "lat" but is a shoulder move;
   "Cable Crunch" contains "run" but is core). The name patterns below only
   run for records with no group-bearing tag. */
const LIB_TAG_GROUP={
  running:"cardio",cardio:"cardio",conditioning:"cardio",
  core:"core",abs:"core",obliques:"core","lower abs":"core",
  glutes:"glutes",
  legs:"legs",quads:"legs",hamstrings:"legs",calves:"legs",lower:"legs",
  back:"back",posterior:"back",lats:"back",traps:"back",
  chest:"chest",
  shoulders:"shoulders",delts:"shoulders",
  biceps:"arms",triceps:"arms",arms:"arms",forearms:"arms"
};
function libGroupOf(e){
  for(const t of ((e&&e.tags)||[])){const g=LIB_TAG_GROUP[String(t).toLowerCase()];if(g)return g}
  const nm=((e&&e.name)||"").toLowerCase();
  if(/\b(run|jog|sprint|tempo|interval|fartlek|cardio|erg|bike|cycling|jump rope|burpee)\b/.test(nm))return"cardio";
  if(/\b(bench|push-?ups?|fly|chest press)\b/.test(nm))return"chest";
  if(/\b(rows?|pull-?ups?|pulldown|deadlift)\b/.test(nm))return"back";
  if(/\b(overhead|shoulder|lateral raise|face pull)\b/.test(nm))return"shoulders";
  if(/\b(curls?|tricep|extension)\b/.test(nm))return"arms";
  if(/\b(glute|hip thrust|bridge)\b/.test(nm))return"glutes";
  if(/\b(plank|crunch|leg raise|carry)\b/.test(nm))return"core";
  if(/\b(squats?|lunges?|legs?|calf)\b/.test(nm))return"legs";
  return "core";
}
let _libFilter="all";
function exerciseLibraryRows(q){
  const term=(q||"").trim().toLowerCase();
  const items=EX.filter(e=>{
    if(_libFilter!=="all"&&libGroupOf(e)!==_libFilter)return false;
    if(term){const blob=(e.name+" "+(e.tags||[]).join(" ")+" "+(e.kw||[]).join(" ")).toLowerCase();if(!blob.includes(term))return false;}
    return true;
  });
  if(!items.length)return`<p class="lib-empty">No moves match. Try another filter or search.</p>`;
  const eqIcon=e=>/db|dumbbell/i.test(e.name)?"Dumbbell":/band/i.test(e.name)?"Band":/barbell|bench|squat|deadlift|row/i.test(e.name)?"Barbell":"Bodyweight";
  return items.map(e=>{
    const grp=(LIB_GROUPS.find(g=>g[0]===libGroupOf(e))||["","Move"])[1];
    return`<button type="button" class="lib-row spine-${libGroupOf(e)==="cardio"?"run":"lift"}" data-eid="${e.id}"><span class="lib-row-main"><span class="lib-row-name">${e.name}</span><span class="lib-row-meta">${grp} \u00b7 ${eqIcon(e)}</span></span><span class="lib-row-chev">\u203a</span></button>`;
  }).join("");
}
function openExerciseLibrary(){
  const host=document.createElement("div");host.className="sp-host lib-overlay";
  host.innerHTML=`<div class="lib-panel" role="dialog" aria-label="Exercise library">
    <div class="lib-head"><button type="button" class="sp-close lib-close" aria-label="Close">\u00d7</button><div class="lib-title">Exercise library</div><div class="lib-count">${EX.length} moves</div></div>
    <div class="lib-search-wrap"><input type="search" id="lib-search" class="lib-search" placeholder="Search moves\u2026" autocomplete="off" aria-label="Search exercises"></div>
    <div class="lib-filters" id="lib-filters">${LIB_GROUPS.map(([k,l])=>`<button type="button" class="lib-filter ${k===_libFilter?"on":""}" data-g="${k}">${l}</button>`).join("")}</div>
    <div class="lib-list" id="lib-list">${exerciseLibraryRows("")}</div>
  </div>`;
  document.body.appendChild(host);
  document.body.classList.add("player-open");
  const list=host.querySelector("#lib-list"),search=host.querySelector("#lib-search");
  const bindRows=()=>{host.querySelectorAll(".lib-row").forEach(b=>b.onclick=()=>openLibDetail(b.dataset.eid));};
  const refresh=()=>{list.innerHTML=exerciseLibraryRows(search.value);bindRows();};
  const close=()=>{host.remove();document.body.classList.remove("player-open");};
  host.querySelector(".lib-close").onclick=close;
  host.onclick=e=>{if(e.target===host)close();};
  search.oninput=refresh;
  host.querySelectorAll(".lib-filter").forEach(f=>f.onclick=()=>{_libFilter=f.dataset.g;host.querySelectorAll(".lib-filter").forEach(x=>x.classList.toggle("on",x===f));refresh();});
  bindRows();
}
function openLibDetail(eid){
  const e=exById(eid);if(!e)return;
  let m={};try{m=exMedia(eid)||{}}catch(x){}
  const video=m.video?openVideoUrl(m.video):"";
  const mm=(function(){try{return exMuscles(eid)}catch(x){return null}})();
  const sheet=document.createElement("div");sheet.className="sp-host sp-sheet-backdrop lib-detail";
  sheet.innerHTML=`<div class="sp-sheet" role="dialog" aria-label="${e.name}"><div class="sp-sheet-title">${e.name}</div>
    <p class="sp-cue" style="margin:0 0 12px">${(e.tags||[]).join(" \u00b7 ")}</p>
    ${(e.howTo&&e.howTo.length)?`<ol class="sp-howto">${e.howTo.slice(0,6).map(s=>`<li>${s}</li>`).join("")}</ol>`:`<p class="sp-cue">No written guide for this one yet.</p>`}
    ${mm?`<div class="lib-anat">${anatomyContainer(mm)}</div>`:""}
    ${video?`<a class="sp-video-link" href="${video}" target="_blank" rel="noopener noreferrer">\u25b6 Watch video demo</a>`:""}
    <button type="button" class="sp-log sp-log-sm lib-detail-close">Back to library</button></div>`;
  document.body.appendChild(sheet);
  try{hydrateAnatomyTargets(sheet)}catch(x){}
  const close=()=>sheet.remove();
  sheet.onclick=ev=>{if(ev.target===sheet)close();};
  sheet.querySelector(".lib-detail-close").onclick=close;
}
// ── "Your Week" Wrapped: shareable weekly recap overlay ──
function buildWeekWrapped(){
  const p=x=>String(x).padStart(2,"0");
  const dAgo=n=>{const d=new Date();d.setDate(d.getDate()-n);return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`};
  const logs=(S.logs||[]).filter(l=>l.date>=dAgo(6)&&l.date<=iso());
  const days=[...new Set(logs.map(l=>l.date))];
  let vol=0,sets=0;const perEx={};
  for(const l of logs){if(isRunExerciseName(l.exercise))continue;const v=(Number(l.aS)||1)*(Number(l.aR)||0)*(Number(l.aW)||0);vol+=v;sets+=Number(l.aS)||1;perEx[l.exercise]=(perEx[l.exercise]||0)+v;}
  const top=Object.entries(perEx).sort((a,b)=>b[1]-a[1])[0];
  return{sessions:days.length,sets,vol:Math.round(loadInputDisplayFromLb(vol)),unit:massUnitLabel(),topLift:top?top[0]:"",topVol:top?Math.round(loadInputDisplayFromLb(top[1])):0,streak:getStreak()};
}
function showWeekWrapped(){
  const w=buildWeekWrapped();
  if(!w.sessions){toast("Log a session first — then your week gets its own highlight reel.");return;}
  const nm=((S.profile.name||"").trim().split(/\s+/)[0])||"Athlete";
  const host=document.createElement("div");host.className="sp-host wrapped-overlay";
  host.innerHTML=`<div class="wrapped-card" role="dialog" aria-label="Your week in review">
    <button type="button" class="sp-close wrapped-close" aria-label="Close">×</button>
    <div class="wrapped-kicker">Your week · ${nm}</div>
    <div class="wrapped-big">${w.vol.toLocaleString()}<span class="wrapped-unit">${w.unit} moved</span></div>
    <div class="wrapped-grid">
      <div class="wrapped-stat"><b>${w.sessions}</b><span>session${w.sessions!==1?"s":""}</span></div>
      <div class="wrapped-stat"><b>${w.sets}</b><span>sets</span></div>
      <div class="wrapped-stat"><b>${w.streak}</b><span>day streak</span></div>
    </div>
    ${w.topLift?`<div class="wrapped-top">Biggest mover: <b>${w.topLift}</b> · ${w.topVol.toLocaleString()} ${w.unit}</div>`:""}
    <button type="button" class="btn btn-cta btn-block wrapped-share">Share my week</button>
  </div>`;
  document.body.appendChild(host);
  host.onclick=e=>{if(e.target===host)host.remove();};
  host.querySelector(".wrapped-close").onclick=()=>host.remove();
  host.querySelector(".wrapped-share").onclick=async()=>{
    const text=`My week on Hybrid: ${w.sessions} sessions, ${w.sets} sets, ${w.vol.toLocaleString()} ${w.unit} moved${w.topLift?`, biggest mover ${w.topLift}`:""}. ${w.streak}-day streak. 🔥`;
    try{if(navigator.share){await navigator.share({text});return;}}catch(e){if(e&&e.name==="AbortError")return;}
    try{await navigator.clipboard.writeText(text);toast("Copied — paste it anywhere.");}catch(e){toast(text);}
  };
}
// ── Progress tab (overhaul phase 4): Coach + clean analytics; legacy dash = Classic ──
let progressSub="overview";
function progressMetricsHtml(){
  const streak=getStreak();
  const today=new Date();const start=new Date(today);start.setDate(today.getDate()-6);
  const recent=(S.logs||[]).filter(l=>l.date>=isoFromDate(start)&&l.date<=iso());
  const sessions=new Set(recent.map(l=>l.date)).size;
  let vol=0;for(const l of recent){if(isRunExerciseName(l.exercise))continue;vol+=(Number(l.aS)||1)*(Number(l.aR)||0)*(Number(l.aW)||0);}
  const lvl=calcWarriorLevel(calcTotalXP());
  const volTxt=vol>0?Math.round(loadInputDisplayFromLb(vol)).toLocaleString():"0";
  return`<div class="prog-metric"><span class="prog-metric-num">${streak}</span><span class="prog-metric-lbl">day streak</span></div>
  <div class="prog-metric"><span class="prog-metric-num">${sessions}</span><span class="prog-metric-lbl">sessions · 7d</span></div>
  <div class="prog-metric"><span class="prog-metric-num">${volTxt}</span><span class="prog-metric-lbl">${massUnitLabel()} volume · 7d</span></div>
  <div class="prog-metric"><span class="prog-metric-num">${lvl}</span><span class="prog-metric-lbl">level</span></div>`;
}
// ── Goal journey: the road to your #1 target, visualized with milestones ──
function goalJourneyHtml(){
  const cands=[["bench","Bench press",S.profile.bench1RM,S.goals.bench],["squat","Squat",S.profile.squat1RM,S.goals.squat],["deadlift","Deadlift",S.profile.dead1RM,S.goals.deadlift]];
  const primMap={"Bench Press":"bench","Squat":"squat","Deadlift":"deadlift","Powerlifting Total":"squat"};
  const prim=primMap[(S.profile.prefs||{}).primaryGoal||""]||"";
  let pick=null;
  const ordered=prim?[...cands.filter(c=>c[0]===prim),...cands.filter(c=>c[0]!==prim)]:cands;
  for(const [id,label,max,goal] of ordered){
    const e=exById(id);if(!e)continue;
    const tgt=Number(goal)||0;if(!tgt)continue;
    const best=bestLoggedE1RM(e.name);
    const cur=best>0?best:(Number(max)||0);
    if(!cur||tgt<=cur)continue;
    pick={id,label,name:e.name,cur,tgt};break;
  }
  if(!pick)return"";
  const first=(S.logs||[]).find(l=>l.exercise===pick.name&&Number(l.aW)>0&&Number(l.aR)>0);
  let start=first?Math.round(epley(Number(first.aW),Number(first.aR))):Math.round(pick.cur*0.9);
  if(start>=pick.tgt)start=Math.round(pick.cur*0.9);
  start=Math.min(start,pick.cur);
  const span=Math.max(1,pick.tgt-start);
  const pct=Math.max(0,Math.min(1,(pick.cur-start)/span));
  const disp=v=>Math.round(loadInputDisplayFromLb(v));
  const unit=massUnitLabel();
  const nodes=[start,start+span/3,start+2*span/3,pick.tgt];
  const next=nodes.find(n=>n>pick.cur+0.5)||pick.tgt;
  let etaTxt="";
  try{
    const rate=liftRatePerWeek(pick.name);
    if(rate&&rate>0){const proj=projectWeeksToGoal(pick.cur,pick.tgt,rate);if(proj&&proj.weeks>0){const d=new Date();d.setDate(d.getDate()+proj.weeks*7);etaTxt=d.toLocaleDateString(undefined,{month:"short",day:"numeric"});}}
  }catch(e){}
  const dots=nodes.map((n,i)=>{const left=(i/(nodes.length-1))*100;const hit=pick.cur+0.5>=n;return`<div class="jr-node ${hit?"hit":""}" style="left:${left}%"><span class="jr-node-dot"></span><span class="jr-node-lbl">${disp(n)}</span></div>`}).join("");
  return`<div class="card section journey-card">
    <div class="jr-kicker">The road to ${disp(pick.tgt)} ${unit}</div>
    <div class="jr-title">${pick.label}</div>
    <div class="jr-meta">Now <b>${disp(pick.cur)} ${unit}</b> · started at ${disp(start)}${etaTxt?` · on pace for <b>${etaTxt}</b>`:""}</div>
    <div class="jr-track-wrap"><div class="jr-track"><div class="jr-fill" style="width:${Math.round(pct*100)}%"></div></div>${dots}</div>
    <div class="jr-next">${pct>=1?"Goal reached — time to set the next one 🏆":`Next milestone: <b>${disp(next)} ${unit}</b>`}</div>
  </div>`;
}
function bodyLogInputsHtml(){
  const p=S.profile||{};const u=massUnitLabel();
  return`<div class="grid2" style="gap:8px">
    <div><label>Weight (${u})</label><input type="number" id="plog-wt" inputmode="decimal" step="any" value="${p.weight?massLbToField(p.weight):""}" placeholder="e.g. ${useMetric()?"82":"180"}"></div>
    <div><label>Waist (in)</label><input type="number" id="plog-waist" inputmode="decimal" step="0.1" value="${p.waist||""}" placeholder="e.g. 34"></div>
    <div><label>Hips (in)</label><input type="number" id="plog-hips" inputmode="decimal" step="0.1" value="${p.hips||""}" placeholder="e.g. 40"></div>
    <div><label>Shoulders (in)</label><input type="number" id="plog-sh" inputmode="decimal" step="0.1" value="${p.shoulders||""}" placeholder="e.g. 46"></div>
  </div>
  <button type="button" class="btn btn-cta btn-block" id="plog-save" style="margin-top:10px">Save measurements</button>`;
}
function bindBodyLogInputs(root){
  const host=root||document;
  const btn=host.querySelector?host.querySelector("#plog-save"):document.getElementById("plog-save");
  if(!btn)return;
  enhanceNumericInputs(host);
  btn.onclick=async()=>{
    const g=id=>{const el=document.getElementById(id);return el?Number(el.value)||0:0;};
    const wn=massFieldToLb(g("plog-wt"));
    if(wn>0){S.profile.weight=wn;if(!S.profile.startWt)S.profile.startWt=wn;S.weightLog.push({date:iso(),wt:wn});S.weightLog=S.weightLog.slice(-90);}
    const waist=g("plog-waist"),hips=g("plog-hips"),sh=g("plog-sh");
    if(waist>0)S.profile.waist=waist;if(hips>0)S.profile.hips=hips;if(sh>0)S.profile.shoulders=sh;
    await persist();render();toast("Measurements saved.");
  };
}
function renderProgressTab(){
  const goals=goalEtaCardHtml();
  return`<div id="progress-inner">
  <div class="page-head"><div class="page-kicker">Progress</div></div><div class="dom-row"><span class="dom-chip dom-progress" aria-hidden="true">${IC.chart}</span><span class="dom-kicker">Your journey</span></div>
  <div id="coach-mount"></div>
  <div class="prog-metrics">${progressMetricsHtml()}</div>
  ${goalJourneyHtml()}
  ${goals?`<section class="prog-section"><h2 class="prog-h">Goals &amp; forecast</h2>${goals}</section>`:""}
  <section class="prog-section"><div id="prog-strength"></div></section>
  <section class="prog-section"><div id="prog-heat"></div></section>
  <section class="prog-section"><div id="prog-pr"></div></section>
  <section class="prog-section"><div id="prog-ach"></div></section>
  <section class="prog-section"><div id="prog-body"></div><details class="card section" id="prog-log-body" style="margin-top:10px"><summary style="font-size:13px;font-weight:600;cursor:pointer;list-style:none">Log weight &amp; measurements <span style="font-size:11px;color:var(--text3);font-weight:400">· update your numbers</span></summary><div id="prog-body-log" style="margin-top:12px"></div></details></section>
  <section class="prog-section"><button type="button" class="btn btn-cta btn-block" id="prog-wrapped" style="margin-bottom:10px">${IC.spark} Your week — the highlight reel</button><button type="button" class="btn btn-secondary-solid btn-block" id="prog-export-pdf">Export progress report (PDF)</button></section>
  </div>`;
}
function bindProgressTab(){
  releaseWorkoutWakeLock();
  const cm=document.getElementById("coach-mount");if(cm)mountCoachCard(cm,buildCoachProps());
  const ps=document.getElementById("prog-strength");if(ps)mountStrengthProgress(ps,buildStrengthProgressProps());
  const ph=document.getElementById("prog-heat");if(ph)mountTrainingHeatmap(ph,buildTrainingHeatmapProps());
  const pp=document.getElementById("prog-pr");if(pp)mountPersonalRecords(pp,buildPersonalRecordsProps());
  const pa=document.getElementById("prog-ach");if(pa)mountAchievements(pa,buildAchievementsProps());
  const pb=document.getElementById("prog-body");if(pb)mountBodyMetrics(pb,buildBodyMetricsProps());
  const pbl=document.getElementById("prog-body-log");if(pbl)pbl.innerHTML=bodyLogInputsHtml();
  bindBodyLogInputs(document.getElementById("prog-log-body")||document);
  hydrateAnatomyTargets(document.getElementById("progress-inner")||document);
  const pe=document.getElementById("prog-export-pdf");if(pe)pe.onclick=()=>generateProgressPdf();
  const pw=document.getElementById("prog-wrapped");if(pw)pw.onclick=()=>showWeekWrapped();
}
async function finalizeSession(day){
  if(!S.sessionAdaptedByDate)S.sessionAdaptedByDate={};
  if(S.sessionAdaptedByDate[day]){toast("Already finalized for today. Logging new sets will re-open it.");return false}
  const snapAdapt=JSON.parse(JSON.stringify(S.adapt));const snapProfile=JSON.parse(JSON.stringify(S.profile));const snapAdapted=JSON.parse(JSON.stringify(S.sessionAdaptedByDate));
  triggerHaptic("success");
  const n=applyDayAdaptation(day);
  S.sessionAdaptedByDate[day]=true;
  celebrateFinish();save();render();showSessionSummary(day);
  toast(n?"Session finalized — tomorrow's loads are updated.":"Session finalized.",{undo:async()=>{S.adapt=snapAdapt;S.profile=snapProfile;S.sessionAdaptedByDate=snapAdapted;await persist();render()},duration:5000});
  await persist();
  return true;
}
// ── Session Player (overhaul phase 3): full-screen one-exercise-at-a-time flow ──
let sessionPlayerHost=null;
/** Event-sourced single-set log with explicit values (no DOM reads) — the
    player's logging path. Mirrors logSingleSetForExercise semantics. */
async function playerLogSet(exd,data){
  if(!exd||!exd.name)return{ok:false};
  const name=exd.name;const dayIso=activeTrainIso();
  const existing=(S.logs||[]).filter(l=>l.date===dayIso&&l.exercise===name).length;
  const maxSets=Math.max(1,Number(exd.sets)||1);
  if(existing>=maxSets)return{ok:false};
  const aR=Number(data.reps)||0;const aW=Math.max(0,Number(data.weightLb)||0);
  if(aR<=0)return{ok:false};
  const makeId=()=>((typeof crypto!=="undefined"&&crypto.randomUUID)?crypto.randomUUID():("log_"+Date.now()+"_"+Math.random().toString(36).slice(2,10)));
  const logWk=getWkForDate(dayIso);
  const out=data.outcome==="easy"||data.outcome==="hard"?data.outcome:"ok";
  const log={id:makeId(),date:dayIso,week:logWk,exercise:name,tS:exd.sets,tR:Number(exd.tReps)||aR,tW:Number(exd.target)||0,aS:1,aR,aW,outcome:out,score:1};
  log.score=calcLogScore(log);
  const prev=S.logs.slice();
  recordLoggedSet(log);
  S.lastLiftByEid[exd.eid]=aW;
  if(!S.sessionAdaptedByDate)S.sessionAdaptedByDate={};delete S.sessionAdaptedByDate[dayIso];
  resolveCatchUpQueueAfterLog(dayIso);
  await persist();
  const isPR=!isRunExerciseName(name)&&aW>0&&!prev.some(l=>l.exercise===name&&(l.aW||0)>=aW&&(l.aR||0)>=aR);
  triggerHaptic(isPR?"pr":"tick");
  playCue(isPR?"pr":"tick");
  return{ok:true,isPR};
}
function buildSessionPlayerProps(){
  const plan=todayPlanFiltered();const dayIso=activeTrainIso();
  const homeSess=isHomeSessionToday();
  const ladder=homeSess?homeGymLadder():[];
  const exercises=plan.exs.map(ex=>{
    const e=exById(ex.eid);const name=e?e.name:ex.eid;
    const run=isRunExerciseName(name);
    const barbell=!run&&exerciseNeeds(ex.eid)==="barbell";
    const homeBar=homeSess&&barbell&&ladder.length>0;
    const doneSets=(S.logs||[]).filter(l=>l.date===dayIso&&l.exercise===name).length;
    let lastW=(S.lastLiftByEid&&S.lastLiftByEid[ex.eid]!=null)?Number(S.lastLiftByEid[ex.eid]):(Number(ex.target)||0);
    if(homeBar&&lastW>0)lastW=snapToLadder(lastW,ladder); // open on a load this bar+plates can actually build
    let m={};try{m=exMedia(ex.eid)||{};}catch(e2){}
    let plateHtml="";try{plateHtml=run?"":(homeBar?homeGymPlateInlineHtml(lastW):(inlinePlateMathHtml(ex)||""));}catch(e3){}
    return{eid:ex.eid,origEid:ex.originalEid||ex.eid,name,sets:Math.max(1,Number(ex.sets)||1),reps:Number(ex.reps)||(run?20:8),tReps:Number(ex.reps)||0,target:Number(ex.target)||0,weightLb:lastW,stepLb:run?5:Math.max(1,Number(e&&e.increment)||5),restSec:e&&e.rest?parseRestSec(e.rest):90,isRun:run,runTempo:run&&isRunTempoStyle(ex),doneSets,cue:(e&&e.howTo&&e.howTo[0])?String(e.howTo[0]).slice(0,120):"",rx:formatPrescribedRx(ex),howTo:(e&&e.howTo)?e.howTo.slice(0,6).map(String):[],videoUrl:m.video?openVideoUrl(m.video):"",plateHtml,ladder:homeBar?ladder:[],repUnit:repUnitOf(ex),group:ex._abFinisher?"finisher":"main"};
  });
  const wuSteps=plan.warmup?warmupStepsFromPlan(plan.warmup):[];
  const wuState=(S.warmupDoneByDate&&S.warmupDoneByDate[dayIso])||{};
  const warmup=(wuSteps||[]).map((line,wi)=>({idx:wi,line:String(line),checked:!!wuState[String(wi)]}));
  const abAvail=!((S.abFinisherByDate||{})[dayIso])&&!plan.exs.some(x=>x._abFinisher);
  return{
    title:(plan.focus||"Session").replace(" (DELOAD)",""),
    coached:coachedModeOn(),
    exercises,warmup,
    finisherOffer:abAvail?"Add 5-min core finisher":"",
    finisherText:String(plan.finisher||""),
    formatW:(lb,isRun)=>isRun?(paceSecPerMiDisplay(lb)+"/mi"):formatLoadLbText(lb),
    platesFor:homeSess?(lb=>homeGymPlateInlineHtml(lb)):undefined,
    actions:{logSet:playerLogSet,toggleWarmup:warmupToggle,addFinisher:playerAddFinisher,getAlternatives:playerGetAlternatives,swapExercise:playerSwapExercise,cue:playCue,finish:playerFinish,exit:()=>closeSessionPlayer(true)}
  };
}
async function playerAddFinisher(){
  try{applyAbFinisher();await persist();}catch(e){}
  return buildSessionPlayerProps().exercises;
}
async function playerGetAlternatives(exd){
  try{
    const alts=similarExerciseAlternatives(exd.origEid||exd.eid)||[];
    return alts.filter(x=>x.id!==exd.eid).slice(0,6).map(x=>({eid:x.id,name:x.name,tag:(x.tags||[]).includes("home")?"home-friendly":((x.tags||[])[0]||"")}));
  }catch(e){return[];}
}
async function playerSwapExercise(exd,altEid){
  try{
    const day=activeTrainIso();
    if(!S.exerciseSwapsByDate)S.exerciseSwapsByDate={};
    const bucket={...(S.exerciseSwapsByDate[day]||{})};
    bucket[exd.origEid||exd.eid]=altEid;
    S.exerciseSwapsByDate[day]=bucket;
    await persist();
    toast("Swapped in — same muscles, your call.");
  }catch(e){}
  return buildSessionPlayerProps().exercises;
}
// ── Home-gym pre-session gate ──────────────────────────────────────────────
const HG_EQUIP_LABELS={dumbbell:["Dumbbells","fixed or adjustable"],kettlebell:["Kettlebell",""],machine:["Machines / cables","leg press, cable stack, lat pulldown"],bands:["Resistance bands",""],pullup_bar:["Pull-up bar",""],bench:["Bench",""]};
const HG_PLATE_SIZES={lb:[45,35,25,10,5,2.5],kg:[25,20,15,10,5,2.5,1.25]};
const HG_DEFAULT_PAIRS={lb:{45:2,25:1,10:1,5:1,2.5:1},kg:{20:2,15:1,10:1,5:1,2.5:1}};
// Non-barbell, non-bodyweight equipment today's plan calls for → the checklist.
function homeGymNeedsForToday(){
  try{
    const plan=todayPlanFiltered();const seen=new Set();const out=[];
    for(const ex of (plan.exs||[])){const n=exerciseNeeds(ex.eid);if(n==="barbell"||n==="bodyweight"||seen.has(n))continue;seen.add(n);out.push(n);}
    return out;
  }catch(e){return[];}
}
// Undo an equipment substitution this gate applied for a date (keeps any real reschedule slot).
function hgClearEquipOverride(dayIso){
  const cur=(S.scheduleOverrides||{})[dayIso];if(!cur||!cur.equip)return;
  const rest={...cur};delete rest.equip;
  if("slot" in rest)S.scheduleOverrides[dayIso]=rest;else delete S.scheduleOverrides[dayIso];
}
function openHomeGymGate(onProceed){
  const dayIso=activeTrainIso();
  const host=document.createElement("div");host.className="sp-host";document.body.appendChild(host);
  const done=()=>{try{host.remove()}catch(e){}try{onProceed&&onProceed()}catch(e2){}};
  const saved=(S.profile.prefs||{}).homeGym;
  const st={
    step:"choose",
    barLb:saved&&Number(saved.barLb)?Number(saved.barLb):45,
    unit:saved&&saved.plateUnit==="kg"?"kg":"lb",
    capDisp:0, // in the selected unit; 0 = no cap
    pairs:{lb:{...HG_DEFAULT_PAIRS.lb},kg:{...HG_DEFAULT_PAIRS.kg}},
    avail:{}
  };
  if(saved&&Array.isArray(saved.plates)){const u=st.unit;st.pairs[u]={};for(const p of saved.plates){st.pairs[u][Number(p.w)]=Math.max(0,Math.floor(Number(p.pairs)||0));}if(Number(saved.capLb)>0)st.capDisp=st.unit==="kg"?Math.round(saved.capLb/LB_PER_KG*10)/10:Math.round(saved.capLb*10)/10;}
  const needs=homeGymNeedsForToday();
  needs.forEach(n=>{st.avail[n]=true;});
  // working config → the live preview + save
  const workingCfg=()=>{
    const u=st.unit;const plates=HG_PLATE_SIZES[u].map(w=>({w,pairs:st.pairs[u][w]||0})).filter(p=>p.pairs>0);
    const capLb=st.capDisp>0?(u==="kg"?st.capDisp*LB_PER_KG:st.capDisp):0;
    return{enabled:true,barLb:st.barLb,plateUnit:u,plates,capLb};
  };
  const previewHtml=()=>{
    const cfg=workingCfg();const lad=homeGymLadder(cfg);
    if(!lad.length)return`<div class="hg-preview">Add at least one pair of plates and your bar builds a ladder of loads to train from.</div>`;
    const lo=lad[0],hi=lad[lad.length-1];
    const disp=v=>useMetric()?`${Math.round(v/LB_PER_KG*10)/10} kg`:`${Math.round(v*10)/10} lb`;
    const sample=[95,135,185].map(t=>{const s=homeGymSolve(t,cfg);return s?`${disp(s.total)} = ${s.plates.length?s.plates.map(p=>`${p.n>1?p.n+"×":""}${p.w}${s.unit}`).join(" + ")+"/side":"empty bar"}`:null;}).filter(Boolean);
    return`<div class="hg-preview"><b>${lad.length} loads</b> from <b>${disp(lo)}</b> to <b>${disp(hi)}</b> with your ${Math.round(st.barLb*10)/10} lb bar.${sample.length?`<div style="margin-top:6px;color:var(--text3)">Nearest builds · ${sample.join(" · ")}</div>`:""}</div>`;
  };
  const render=()=>{
    let inner="";
    if(st.step==="choose"){
      inner=`<div class="hg-kicker">Before you start</div>
        <div class="hg-title">Where are you training today?</div>
        <div class="hg-sub">Home gyms rarely have the full rack. Tell us and we'll match today's moves to your gear and do the plate math for your bar.</div>
        <div class="hg-choice">
          <button type="button" class="hg-opt" data-act="gym"><span class="hg-opt-ic" aria-hidden="true">🏋️</span><span><span class="hg-opt-tt">At a gym</span><span class="hg-opt-ds">Full equipment — use the plan as written.</span></span></button>
          <button type="button" class="hg-opt" data-act="home"><span class="hg-opt-ic" aria-hidden="true">🏠</span><span><span class="hg-opt-tt">Home gym</span><span class="hg-opt-ds">Custom bar &amp; plates, limited equipment.</span></span></button>
        </div>`;
    }else{
      const u=st.unit;
      const plateRows=HG_PLATE_SIZES[u].map(w=>`<div class="hg-plate-row"><div class="hg-plate-name">${w} ${u}<span>per pair</span></div><div class="hg-stepper" data-size="${w}"><button type="button" data-d="-1" aria-label="Fewer">−</button><div class="hg-stepper-v" data-v>${st.pairs[u][w]||0}</div><button type="button" data-d="1" aria-label="More">+</button></div></div>`).join("");
      const checkRows=needs.length?needs.map(n=>{const L=HG_EQUIP_LABELS[n]||[n,""];return`<label class="hg-check"><input type="checkbox" data-need="${n}" ${st.avail[n]!==false?"checked":""}><span><span class="hg-check-tt">${L[0]}</span>${L[1]?`<span class="hg-check-ds">${L[1]}</span>`:""}</span></label>`;}).join(""):`<div class="hg-section-note">Today's session only needs a barbell and your bodyweight — nothing to swap.</div>`;
      inner=`<div class="hg-kicker">Home gym setup</div>
        <div class="hg-title">Your bar &amp; plates</div>
        <div class="hg-sub">We'll recalculate the exact plates for every set and snap each load to a weight you can actually build.</div>
        <div class="hg-section">
          <div class="hg-section-h">Barbell weight</div>
          <div class="row" style="gap:10px;align-items:center">
            <input type="number" id="hg-bar" value="${st.barLb}" step="0.5" min="0" style="max-width:130px" inputmode="decimal">
            <span style="font-size:12px;color:var(--text3)">lb (standard 45 · women's 35 · yours may differ, e.g. 28.5)</span>
          </div>
        </div>
        <div class="hg-section">
          <div class="hg-section-h" style="display:flex;justify-content:space-between;align-items:center">Plates you own<span class="hg-unit-toggle" id="hg-unit"><button type="button" data-u="lb" class="${u==="lb"?"on":""}">lb</button><button type="button" data-u="kg" class="${u==="kg"?"on":""}">kg</button></span></div>
          <div class="hg-section-note">Pairs per size (one for each side of the bar).</div>
          ${plateRows}
        </div>
        <div class="hg-section">
          <div class="hg-section-h">Max total load <span style="font-weight:500;color:var(--text3)">(optional)</span></div>
          <div class="row" style="gap:10px;align-items:center">
            <input type="number" id="hg-cap" value="${st.capDisp||""}" step="0.5" min="0" placeholder="no limit" style="max-width:130px" inputmode="decimal">
            <span style="font-size:12px;color:var(--text3)">${u} — cap the heaviest load we'll program</span>
          </div>
        </div>
        <div class="hg-section">
          <div class="hg-section-h">Available today</div>
          <div class="hg-section-note">Uncheck anything you don't have — we'll swap those moves for ones you can do.</div>
          ${checkRows}
        </div>
        ${previewHtml()}
        <div class="hg-actions">
          <button type="button" class="btn btn-ghost" data-act="back">Back</button>
          <button type="button" class="btn btn-cta" data-act="start">Start session</button>
        </div>`;
    }
    host.innerHTML=`<div class="hg-overlay"><div class="hg-sheet" role="dialog" aria-modal="true" aria-label="Session setup">${inner}</div></div>`;
    bind();
  };
  const syncInputs=()=>{
    const bar=host.querySelector("#hg-bar");if(bar)st.barLb=Math.max(0,Number(bar.value)||0);
    const cap=host.querySelector("#hg-cap");if(cap)st.capDisp=Math.max(0,Number(cap.value)||0);
  };
  const refreshPreview=()=>{const wrap=host.querySelector(".hg-preview");if(wrap){const tmp=document.createElement("div");tmp.innerHTML=previewHtml();wrap.replaceWith(tmp.firstElementChild);}};
  const bind=()=>{
    host.querySelectorAll(".hg-opt").forEach(b=>b.addEventListener("click",()=>{
      const act=b.getAttribute("data-act");
      if(act==="gym"){if(!S.homeSessionByDate)S.homeSessionByDate={};S.homeSessionByDate[dayIso]=false;hgClearEquipOverride(dayIso);persist();done();}
      else{st.step="config";render();}
    }));
    const back=host.querySelector('[data-act="back"]');if(back)back.addEventListener("click",()=>{st.step="choose";render();});
    const bar=host.querySelector("#hg-bar");if(bar)bar.addEventListener("input",()=>{st.barLb=Math.max(0,Number(bar.value)||0);refreshPreview();});
    const cap=host.querySelector("#hg-cap");if(cap)cap.addEventListener("input",()=>{st.capDisp=Math.max(0,Number(cap.value)||0);refreshPreview();});
    const unit=host.querySelector("#hg-unit");if(unit)unit.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{const nu=b.getAttribute("data-u");if(nu===st.unit)return;syncInputs();st.unit=nu;st.capDisp=0;render();}));
    host.querySelectorAll(".hg-stepper").forEach(row=>{const size=Number(row.getAttribute("data-size"));row.querySelectorAll("button").forEach(btn=>btn.addEventListener("click",()=>{const u=st.unit;const d=Number(btn.getAttribute("data-d"));st.pairs[u][size]=Math.max(0,Math.min(6,(st.pairs[u][size]||0)+d));const v=row.querySelector("[data-v]");if(v)v.textContent=String(st.pairs[u][size]);refreshPreview();}));});
    host.querySelectorAll('input[data-need]').forEach(c=>c.addEventListener("change",()=>{st.avail[c.getAttribute("data-need")]=c.checked;}));
    const start=host.querySelector('[data-act="start"]');if(start)start.addEventListener("click",()=>{syncInputs();commit();});
  };
  const commit=()=>{
    const cfg=workingCfg();
    if(!S.profile.prefs)S.profile.prefs={};
    S.profile.prefs.homeGym=cfg;
    if(!S.homeSessionByDate)S.homeSessionByDate={};
    S.homeSessionByDate[dayIso]=true;
    // equipment availability → reuse the flexible-schedule per-day equip override
    const anyUnavail=needs.some(n=>st.avail[n]===false);
    if(anyUnavail){
      const avail=["barbell"].concat(needs.filter(n=>st.avail[n]!==false));
      const cur=(S.scheduleOverrides||{})[dayIso]||{};
      let slot=("slot" in cur)?cur.slot:null;
      if(slot===null||slot===undefined){try{slot=rollingPlanForDate(dayIso).slot;}catch(e){slot=null;}}
      if(slot!==null&&slot!==undefined){if(!S.scheduleOverrides)S.scheduleOverrides={};S.scheduleOverrides[dayIso]={...cur,slot,equip:avail};}
    }else{hgClearEquipOverride(dayIso);}
    persist();
    toast(needs.some(n=>st.avail[n]===false)?"Set — swapped what you don't have and dialed in your bar.":"Home gym set — loads matched to your bar & plates.");
    done();
  };
  render();
}
function openSessionPlayer(skipGate){
  const plan=todayPlanFiltered();
  if(!plan.exs.length){toast("Nothing scheduled today — recovery counts.");return}
  const dayIso=activeTrainIso();
  const decided=Object.prototype.hasOwnProperty.call(S.homeSessionByDate||{},dayIso);
  if(!skipGate&&!decided){openHomeGymGate(()=>openSessionPlayer(true));return}
  ensureWorkoutWakeLock();
  stopRestTimer();
  if(!sessionPlayerHost){sessionPlayerHost=document.createElement("div");sessionPlayerHost.id="session-player-host";document.body.appendChild(sessionPlayerHost)}
  document.body.classList.add("player-open");
  mountSessionPlayer(sessionPlayerHost,buildSessionPlayerProps());
}
function closeSessionPlayer(rerender){
  if(sessionPlayerHost){try{unmountSessionPlayer(sessionPlayerHost)}catch(e){}sessionPlayerHost.remove();sessionPlayerHost=null}
  document.body.classList.remove("player-open");
  if(rerender)render();
}
async function playerFinish(){
  playCue("finish");
  const day=activeTrainIso();
  closeSessionPlayer(false);
  await finalizeSession(day);
}
// ── Focus-mode shell (UI rebuild #4e): actions + mount with host-unwrap ──
function focusExit(){trainFocusIdx=null;render();}
function focusPrev(){if(trainFocusIdx>0){trainFocusIdx--;render();}}
function focusNext(){const p=todayPlanFiltered();if(trainFocusIdx!==null&&trainFocusIdx<p.exs.length-1){trainFocusIdx++;render();}}
const focusShellActions={exit:focusExit,prev:focusPrev,next:focusNext};
function mountFocusShellTab(){const c=document.getElementById("focus-shell-mount");if(!c||trainFocusIdx===null)return;const plan=todayPlanFiltered();if(!plan.exs.length)return;const dayIso=activeTrainIso();const w=plan.blockWeek!=null?plan.blockWeek:S.program.week;mountFocusShell(c,{n:plan.exs.length,idx:trainFocusIdx,day:DAYS[parseIsoNoon(dayIso).getDay()],breadcrumb:sessionBreadcrumb(w,plan),finalized:!!((S.sessionAdaptedByDate||{})[dayIso]),showClearDate:!!(trainSessionDate&&trainSessionDate!==iso()),trainSessionDate:trainSessionDate||"",showCatchBanner:!!(plan._catchUpDue||plan._catchUpExtra),overlayHtml:setLoadOverlayHtml(),actions:focusShellActions});const pt=c.firstElementChild;if(pt)c.replaceWith(pt);else c.remove();}
// ── Post-workout session summary (feature) ──
function buildSessionSummaryProps(dayIso){
  const logs=(S.logs||[]).filter(l=>l.date===dayIso);
  const lifts=logs.filter(l=>!isRunExerciseName(l.exercise));
  const runs=logs.filter(l=>isRunExerciseName(l.exercise));
  let volLb=0,reps=0,sets=0;
  for(const l of lifts){const s=Number(l.aS)||1,r=Number(l.aR)||0,w=Number(l.aW)||0;volLb+=s*r*w;reps+=s*r;sets+=s;}
  const exNames=[...new Set(logs.map(l=>l.exercise))];
  const liftNames=exNames.filter(n=>!isRunExerciseName(n));
  const prs=[];
  for(const name of liftNames){
    const todayBest=Math.max(0,...lifts.filter(l=>l.exercise===name).map(l=>Number(l.aW)||0));
    if(todayBest<=0)continue;
    const priorBest=Math.max(0,...(S.logs||[]).filter(l=>l.date<dayIso&&l.exercise===name).map(l=>Number(l.aW)||0));
    if(todayBest>priorBest)prs.push({name,detail:formatLoadLbText(todayBest)});
  }
  const volStr=Math.round(loadInputDisplayFromLb(volLb)).toLocaleString();
  const streak=(typeof getStreak==="function")?(getStreak()||0):0;
  const stats=[
    {label:"Sets",value:String(sets)},
    {label:"Reps",value:String(reps)},
    {label:"Lifts",value:String(liftNames.length)},
    {label:"Streak",value:String(streak),accent:streak>0}
  ];
  const runLabel=runs.length?(runs.length+" cardio effort"+(runs.length!==1?"s":"")):"";
  const sf=(S.sessionFeelByDate||{})[dayIso];
  const feelLabel=sf==="easy"?"Light · ~RPE 6":sf==="ok"?"Solid · ~RPE 7–8":sf==="hard"?"Hard · ~RPE 9+":"";
  let anatomyHtml="";
  // Muscles worked = what was actually LOGGED that day, not what the plan intended.
  try{
    const names=new Set(logs.map(l=>l.exercise));
    const loggedExs=[];
    for(const nm of names){const e=EX.find(x=>x.name===nm);if(e)loggedExs.push({eid:e.id});}
    anatomyHtml=loggedExs.length?anatomyContainer(mergeZones({exs:loggedExs})):"";
  }catch(e){anatomyHtml="";}
  const dateLabel=parseIsoNoon(dayIso).toLocaleDateString(undefined,{weekday:"long",month:"short",day:"numeric"});
  return{dateLabel,volume:volStr,volumeUnit:massUnitLabel(),stats,prs,feelLabel,runLabel,anatomyHtml,adaptationApplied:!!((S.sessionAdaptedByDate||{})[dayIso])};
}
function showSessionSummary(dayIso){
  if(!(S.logs||[]).some(l=>l.date===dayIso))return;
  const c=document.createElement("div");c.className="sp-host";
  document.body.appendChild(c);
  const close=()=>{try{c.remove()}catch(e){}};
  mountSessionSummary(c,Object.assign(buildSessionSummaryProps(dayIso),{onClose:close,onViewLog:()=>{close();tab=TAB_TRAIN;trainSub="log";render();}}));
  try{hydrateAnatomyTargets(c);}catch(e){}
}
// ── Personal Records board (feature) ──
function prBestSet(aliases){
  const set=new Set(aliases.map(a=>a.toLowerCase()));let best=null;
  for(const l of S.logs||[]){
    if(!l||!l.exercise||!set.has(String(l.exercise).toLowerCase()))continue;
    const w=Number(l.aW)||0,r=Number(l.aR)||0;if(w<=0||r<=0)continue;
    const e=epley(w,r);if(!best||e>best.e1RM)best={e1RM:e,weight:w,reps:r,date:l.date};
  }
  return best;
}
function prDateLabel(isoStr){try{return parseIsoNoon(isoStr).toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"});}catch(e){return "";}}
function buildPersonalRecordsProps(){
  const unit=massUnitLabel();
  const defs=[{label:"Bench Press",aliases:["Barbell Bench Press","Bench Press","Bench"]},{label:"Back Squat",aliases:["Back Squat","Squat"]},{label:"Deadlift",aliases:["Conventional Deadlift","Deadlift","Sumo Deadlift","Trap Bar Deadlift"]}];
  let totalLb=0;
  const big3=defs.map(d=>{const b=prBestSet(d.aliases);if(b)totalLb+=b.e1RM;return{label:d.label,has:!!b,e1rm:b?String(Math.round(loadInputDisplayFromLb(b.e1RM))):"—",set:b?(loadInputDisplayFromLb(b.weight)+" "+unit+" × "+b.reps):"No logs yet",date:b?prDateLabel(b.date):""};});
  const big3Names=new Set(defs.flatMap(d=>d.aliases.map(a=>a.toLowerCase())));
  const others={};
  for(const l of S.logs||[]){
    if(!l||!l.exercise)continue;const name=String(l.exercise);
    if(isRunExerciseName(name)||big3Names.has(name.toLowerCase()))continue;
    const w=Number(l.aW)||0,r=Number(l.aR)||0;if(w<=0||r<=0)continue;
    const e=epley(w,r);if(!others[name]||e>others[name].e1RM)others[name]={e1RM:e,weight:w,reps:r,date:l.date};
  }
  const otherList=Object.keys(others).map(name=>({name,e1rm:String(Math.round(loadInputDisplayFromLb(others[name].e1RM))),set:loadInputDisplayFromLb(others[name].weight)+" "+unit+" × "+others[name].reps})).sort((a,b)=>Number(b.e1rm)-Number(a.e1rm)).slice(0,12);
  return{unit,total:Math.round(loadInputDisplayFromLb(totalLb)).toLocaleString(),totalHas:totalLb>0,big3,others:otherList,hasAny:totalLb>0||otherList.length>0};
}
function mountPersonalRecordsTab(){
  const c=document.getElementById("pr-board-mount");if(!c)return;
  const props=buildPersonalRecordsProps();
  if(!props.hasAny){c.remove();return;}
  mountPersonalRecords(c,props);
  const card=c.firstElementChild;if(card)c.replaceWith(card);else c.remove();
}
// ── Strength Progress charts (feature) ──
function liftE1rmSeries(aliases){
  const set=new Set(aliases.map(a=>a.toLowerCase()));const byDate={};
  for(const l of S.logs||[]){
    if(!l||!l.exercise||!set.has(String(l.exercise).toLowerCase()))continue;
    const w=Number(l.aW)||0,r=Number(l.aR)||0;if(w<=0||r<=0)continue;
    const e=epley(w,r);if(!byDate[l.date]||e>byDate[l.date])byDate[l.date]=e;
  }
  return Object.keys(byDate).sort().map(d=>byDate[d]);
}
function buildStrengthProgressProps(){
  const unit=massUnitLabel();
  const defs=[{label:"Bench",aliases:["Barbell Bench Press","Bench Press","Bench"]},{label:"Squat",aliases:["Back Squat","Squat"]},{label:"Deadlift",aliases:["Conventional Deadlift","Deadlift","Sumo Deadlift","Trap Bar Deadlift"]}];
  const lifts=defs.map(d=>{
    const seriesLb=liftE1rmSeries(d.aliases);
    const points=seriesLb.map(v=>Math.round(loadInputDisplayFromLb(v)));
    const has=points.length>=2;
    const deltaPct=(has&&seriesLb[0]>0)?Math.round(((seriesLb[seriesLb.length-1]-seriesLb[0])/seriesLb[0])*100):0;
    return{label:d.label,has,points,current:String(points.length?points[points.length-1]:0),deltaPct};
  });
  const volByWeek={};
  for(const l of S.logs||[]){
    if(!l||!l.exercise||isRunExerciseName(l.exercise))continue;
    const wk=Number(l.week)||0;if(wk<=0)continue;
    const s=Number(l.aS)||1,r=Number(l.aR)||0,w=Number(l.aW)||0;if(w<=0||r<=0)continue;
    volByWeek[wk]=(volByWeek[wk]||0)+s*r*w;
  }
  const weeks=Object.keys(volByWeek).map(Number).sort((a,b)=>a-b);
  const volumeBars=weeks.map(wk=>({week:"W"+wk,value:Math.round(loadInputDisplayFromLb(volByWeek[wk]))}));
  const volumeMax=Math.max(0,...volumeBars.map(b=>b.value));
  return{unit,lifts,volumeBars,volumeMax,hasAny:lifts.some(l=>l.has)||volumeBars.length>0};
}
function mountStrengthProgressTab(){
  const c=document.getElementById("sp-board-mount");if(!c)return;
  const props=buildStrengthProgressProps();
  if(!props.hasAny){c.remove();return;}
  mountStrengthProgress(c,props);
  const card=c.firstElementChild;if(card)c.replaceWith(card);else c.remove();
}
// ── Training Consistency heatmap (feature) ──
function buildTrainingHeatmapProps(){
  const setsByDate={};
  for(const l of S.logs||[]){if(!l||!l.date)continue;const s=Number(l.aS)||1;setsByDate[l.date]=(setsByDate[l.date]||0)+s;}
  const numWeeks=13;
  const today=new Date();today.setHours(12,0,0,0);const todayIso=isoFromDate(today);
  const start=new Date(today);start.setDate(start.getDate()-today.getDay()-(numWeeks-1)*7);
  const days=[];
  for(let c=new Date(start);c<=today;c.setDate(c.getDate()+1)){
    const di=isoFromDate(c);const sets=setsByDate[di]||0;
    const level=sets===0?0:sets<=4?1:sets<=9?2:sets<=15?3:4;
    const md=c.toLocaleDateString(undefined,{month:"short",day:"numeric"});
    days.push({level,isToday:di===todayIso,title:sets>0?(md+" · "+sets+" set"+(sets!==1?"s":"")):(md+" · rest")});
  }
  const weeks=[];for(let i=0;i<days.length;i+=7)weeks.push(days.slice(i,i+7));
  const trainDates=Object.keys(setsByDate).sort();
  let longest=0,run=0,prev=null;
  for(const ds of trainDates){
    if(prev){const diff=Math.round((Date.parse(ds)-Date.parse(prev))/86400000);run=diff===1?run+1:1;}else run=1;
    if(run>longest)longest=run;prev=ds;
  }
  const now=new Date();const ym=now.getFullYear()+"-"+String(now.getMonth()+1).padStart(2,"0");
  const thisMonth=trainDates.filter(d=>d.indexOf(ym)===0).length;
  const currentStreak=(typeof getStreak==="function")?(getStreak()||0):0;
  return{weeks,windowWeeks:numWeeks,currentStreak,longestStreak:longest,thisMonth,totalDays:trainDates.length,hasAny:trainDates.length>0};
}
function mountTrainingHeatmapTab(){
  const c=document.getElementById("hm-board-mount");if(!c)return;
  const props=buildTrainingHeatmapProps();
  if(!props.hasAny){c.remove();return;}
  mountTrainingHeatmap(c,props);
  const card=c.firstElementChild;if(card)c.replaceWith(card);else c.remove();
}
// ── Achievements wall (feature) ──
function achLongestStreak(){
  const dates=[...new Set((S.logs||[]).map(l=>l.date).filter(Boolean))].sort();
  let longest=0,run=0,prev=null;
  for(const ds of dates){if(prev){const diff=Math.round((Date.parse(ds)-Date.parse(prev))/86400000);run=diff===1?run+1:1;}else run=1;if(run>longest)longest=run;prev=ds;}
  return longest;
}
function buildAchievementsProps(){
  const vol=(typeof calcLifetimeVolume==="function")?calcLifetimeVolume():0;
  const sessions=new Set((S.logs||[]).map(l=>l.date).filter(Boolean)).size;
  const lifts=new Set((S.logs||[]).filter(l=>l&&l.exercise&&!isRunExerciseName(l.exercise)&&(Number(l.aW)||0)>0).map(l=>l.exercise)).size;
  const longest=achLongestStreak();
  const blocks=((S.profile.prefs||{}).completedBlocks||[]).length;
  const unit=massUnitLabel();
  const fmtVol=v=>Math.round(loadInputDisplayFromLb(v)).toLocaleString();
  const mk=(icon,title,desc,cur,target,fmt)=>{const earned=cur>=target;return{icon,title,desc,earned,progressPct:earned?100:Math.max(2,Math.min(99,Math.round(cur/target*100))),progressLabel:earned?"Unlocked":((fmt?fmt(cur):cur)+" / "+(fmt?fmt(target):target))};};
  const badges=[
    ...VOLUME_MILESTONES.map(m=>mk(m.medal,m.label+" "+unit,"Lifetime volume",vol,m.threshold,fmtVol)),
    mk("🔥","7-Day Streak","Train 7 days running",longest,7),
    mk("⚡","14-Day Streak","Two weeks straight",longest,14),
    mk("🦾","30-Day Streak","A full month",longest,30),
    mk("📋","10 Sessions","Log 10 training days",sessions,10),
    mk("🗓️","50 Sessions","Log 50 training days",sessions,50),
    mk("🏛️","Centurion","Log 100 training days",sessions,100),
    mk("🤸","Versatile","Log 10 different lifts",lifts,10),
    mk("🏅","Block Finisher","Finish a 13-week block",blocks,1)
  ];
  badges.sort((a,b)=>(Number(b.earned)-Number(a.earned))||(b.progressPct-a.progressPct));
  return{earnedCount:badges.filter(b=>b.earned).length,totalCount:badges.length,badges,hasAny:sessions>0};
}
function mountAchievementsTab(){
  const c=document.getElementById("ach-board-mount");if(!c)return;
  const props=buildAchievementsProps();
  if(!props.hasAny){c.remove();return;}
  mountAchievements(c,props);
  const card=c.firstElementChild;if(card)c.replaceWith(card);else c.remove();
}
// ── Body Metrics (feature) ──
function buildBodyMetricsProps(){
  const p=S.profile;const unit=massUnitLabel();
  const wl=S.weightLog||[];
  const curLb=wl.length?Number(wl[wl.length-1].wt)||0:Number(p.weight)||0;
  const hasWeight=curLb>0;
  const startLb=Number(p.startWt)||(wl.length?Number(wl[0].wt)||curLb:curLb);
  const goalLb=Number(p.goalWt)||0;
  const weightPoints=wl.slice(-20).map(w=>Math.round(loadInputDisplayFromLb(Number(w.wt)||0)*10)/10);
  const changeDisp=Math.round((loadInputDisplayFromLb(curLb)-loadInputDisplayFromLb(startLb))*10)/10;
  let deltaLabel="",deltaDir=0,goalLabel="",goalPct=0;
  const haveStart=(Number(p.startWt)>0)||wl.length>=2;
  if(hasWeight&&haveStart){
    deltaLabel=(changeDisp>0?"+":"")+changeDisp+" "+unit+" since start";
    if(goalLb>0&&Math.abs(goalLb-startLb)>0.5){
      goalPct=Math.max(0,Math.min(100,Math.round(((curLb-startLb)/(goalLb-startLb))*100)));
      goalLabel="Goal "+Math.round(loadInputDisplayFromLb(goalLb))+" "+unit;
      deltaDir=changeDisp===0?0:(Math.sign(curLb-startLb)===Math.sign(goalLb-startLb)?1:-1);
    }
  }
  const comp=[];const num=v=>Number(v)||0;
  if(num(p.bodyFat)>0)comp.push({label:"Body Fat",value:p.bodyFat+"%"});
  if(num(p.waist)>0&&num(p.hips)>0)comp.push({label:"Waist / Hip",value:(p.waist/p.hips).toFixed(2),sub:"lower = leaner"});
  if(num(p.shoulders)>0&&num(p.waist)>0)comp.push({label:"V-Taper",value:(p.shoulders/p.waist).toFixed(2),sub:"shoulder ÷ waist"});
  if(num(p.waist)>0)comp.push({label:"Waist",value:p.waist+" in"});
  if(num(p.neckCirc)>0)comp.push({label:"Neck",value:p.neckCirc+" in"});
  return{unit,hasWeight,weightPoints,currentWeight:String(Math.round(loadInputDisplayFromLb(curLb)*10)/10),deltaLabel,deltaDir,goalLabel,goalPct,comp,hasAny:hasWeight||comp.length>0};
}
function mountBodyMetricsTab(){
  const c=document.getElementById("bm-board-mount");if(!c)return;
  const props=buildBodyMetricsProps();
  if(!props.hasAny){c.remove();return;}
  mountBodyMetrics(c,props);
  const card=c.firstElementChild;if(card)c.replaceWith(card);else c.remove();
}
// ── Partner Sessions (Lift Together) — M4 wiring ──
function makeFirestoreSessionBackend(){
  const col=fbDb.collection("partner_sessions");
  const codes=fbDb.collection("session_codes");
  return {
    now:()=>Date.now(),
    newId:()=>col.doc().id,
    async createSession(s){await col.doc(s.id).set(s);},
    async getSession(id){const d=await col.doc(id).get();return d.exists?d.data():null;},
    async patchSession(id,patch){await col.doc(id).set(patch,{merge:true});},
    watchSession(id,cb){return col.doc(id).onSnapshot(d=>cb(d.exists?d.data():null),()=>cb(null));},
    async putCode(rec){await codes.doc(rec.code).set(rec);},
    async getCode(code){const d=await codes.doc(code).get();return d.exists?d.data():null;},
    async deleteCode(code){try{await codes.doc(code).delete();}catch(e){}},
    async appendFeed(id,ev){await col.doc(id).collection("feed").doc(ev.id).set(ev);},
    watchFeed(id,cb){return col.doc(id).collection("feed").onSnapshot(snap=>{const a=[];snap.forEach(d=>a.push(d.data()));a.sort((x,y)=>(x.ts||0)-(y.ts||0));cb(a);},()=>cb([]));}
  };
}
function partnerFocusTags(){
  const p=S.profile,prefs=p.prefs||{};
  if(p.sex==="female"){const m=prefs.womenMode||"auto";if(m==="glute_shelf"||m==="hourglass")return["glutes","posterior","legs"];return["glutes","legs","posterior","core"];}
  const tags=new Set(["strength","push","legs"]);
  for(const a of ((S.goals&&S.goals.focusAreas)||[])){const s=String(a).toLowerCase();if(s.includes("muscle")||s.includes("hyper")){tags.add("push");tags.add("pull");tags.add("legs");}if(s.includes("strength")||s.includes("power")){tags.add("strength");}}
  return [...tags];
}
function partnerMaxes(){
  const p=S.profile,m={};
  if(Number(p.bench1RM)>0)m.bench=Number(p.bench1RM);
  if(Number(p.squat1RM)>0)m.squat=Number(p.squat1RM);
  if(Number(p.dead1RM)>0)m.deadlift=Number(p.dead1RM);
  try{const ht=bestEpleyForExercise(["Hip Thrust","Barbell Hip Thrust"]);if(ht>0)m.hipthrust=ht;}catch(e){}
  try{const oh=bestEpleyForExercise(["Overhead Press","Standing Overhead Press","OHP"]);if(oh>0)m.ohp=oh;}catch(e){}
  try{const rw=bestEpleyForExercise(["Barbell Row","Bent-Over Row","Bent Over Row"]);if(rw>0)m.row=rw;}catch(e){}
  return m;
}
// Representative scheme for the lifter's current program phase — drives the load
// for a JOINT lift borrowed from a partner (their own programmed lifts keep their rx).
function partnerScheme(){
  const w=(S.program&&S.program.week)||1;
  const p=S.profile,prefs=p.prefs||{};
  const womenTone=p.sex==="female"&&/(tone|glute|hourglass|shelf)/i.test(String(prefs.womenMode||"")+" "+JSON.stringify((S.goals&&S.goals.focusAreas)||[]));
  if(womenTone)return VIBE_SCHEMES.pump;
  const ph=String(phaseName(w)||"").toLowerCase();
  if(ph.includes("strength")||ph.includes("peak")||ph.includes("test"))return VIBE_SCHEMES.strength;
  return VIBE_SCHEMES.hypertrophy;
}
// Today's programmed working sets as DayPlanItem[] (eid drives cross-plan matching + the card).
function partnerDayPlan(){
  let exs=[];try{exs=(todayPlanFiltered().exs||[]).filter(e=>!e._joint&&!e._abFinisher);}catch(e){}
  return exs.map(e=>{const def=exById(e.eid);return{eid:e.eid,name:def?def.name:e.eid,sets:Number(e.sets)||0,reps:Number(e.reps)||0,load:Number(e.target)||0};});
}
function partnerCtx(){
  const p=S.profile,prefs=p.prefs||{};
  const home=(prefs.equipment||"gym")==="home";
  const dayPlan=partnerDayPlan();
  return {
    uid:currentUser?currentUser.uid:("local_"+(communityHandle()||"me")),
    handle:communityHandle()||p.name||"You",
    name:p.name||communityHandle()||"You",
    maxes:partnerMaxes(),
    strengthByKey:partnerMaxes(),
    scheme:partnerScheme(),
    dayPlan,
    bodyweightKeys:["pullup"],
    focus:partnerFocusTags(),
    equipment:home?["dumbbell","bodyweight"]:["barbell","dumbbell","machine","bodyweight"],
    unit:massUnitLabel(),
    bodyweightLb:Number(p.weight)||0,
    experience:"intermediate",
    planEids:dayPlan.map(e=>e.eid),
    shareMaxes:prefs.shareMaxesWithPartners!==false
  };
}
// ── Partner joint handoff: reprogram today's Train session as [joint lifts → accessories]. ──
function applyPartnerJointPlan(rx){
  try{
    const iso=activeTrainIso();
    const items=(rx||[]).filter(r=>r&&r.eid).map(r=>({eid:r.eid,sets:Number(r.sets)||1,reps:Number(r.reps)||1,target:Number(r.load)||0,reason:"🤝 Shared lift",_joint:true}));
    if(!S.partnerJointByDate)S.partnerJointByDate={};
    if(items.length)S.partnerJointByDate[iso]=items; else delete S.partnerJointByDate[iso];
    persist();
  }catch(e){console.warn("applyPartnerJointPlan",e&&e.message);}
}
function clearPartnerJointPlan(){try{const iso=activeTrainIso();if(S.partnerJointByDate)delete S.partnerJointByDate[iso];persist();}catch(e){}}
// ── Optional adaptive 5-min core finisher ──
const AB_FINISHER_EIDS=["cable_crunch","db_leg_raise","hanging_leg_raise","russian_twist","plank","side_plank","suitcase","toe_tap","mountain_climber"];
function abHistoryByEid(){
  const map={},today=parseIsoNoon(iso());
  for(const eid of AB_FINISHER_EIDS){
    const def=exById(eid),name=def?def.name:eid;
    const rows=(S.logs||[]).filter(l=>l.exercise===name);
    if(!rows.length)continue;
    const last=rows[rows.length-1];
    const daysAgo=Math.max(0,Math.round((today-parseIsoNoon(last.date))/86400000));
    map[eid]={weight:Number(last.aW)||0,reps:Number(last.aR)||0,daysAgo};
  }
  return map;
}
function abCtx(){
  const p=S.profile;
  return {historyByEid:abHistoryByEid(),maxes:{bench:Number(p.bench1RM)||0,squat:Number(p.squat1RM)||0,deadlift:Number(p.dead1RM)||0,ohp:0},bodyweightLb:Number(p.weight)||170,unit:massUnitLabel()};
}
function abRxToItem(rx){
  const reason="🧱 Core finisher"+(rx.perSide?" · per side":"");
  if(rx.mode==="time")return{eid:rx.eid,sets:rx.sets,reps:rx.seconds,target:0,unit:"sec",reason,_abFinisher:true};
  if(rx.mode==="weighted")return{eid:rx.eid,sets:rx.sets,reps:rx.reps,target:Number(rx.load)||0,unit:rx.unit||massUnitLabel(),reason,_abFinisher:true};
  return{eid:rx.eid,sets:rx.sets,reps:rx.reps,target:0,unit:"BW",reason,_abFinisher:true};
}
function applyAbFinisher(templateId){
  try{
    const ctx=abCtx();
    const tpl=templateId?abTemplateById(templateId):selectAbTemplate(ctx);
    if(!tpl)return;
    const items=buildAbFinisher(tpl,ctx).map(abRxToItem);
    const isoT=activeTrainIso();
    if(!S.abFinisherByDate)S.abFinisherByDate={};
    S.abFinisherByDate[isoT]={templateId:tpl.id,name:tpl.name,items};
    persist();
  }catch(e){console.warn("applyAbFinisher",e&&e.message);}
}
function clearAbFinisher(){try{const isoT=activeTrainIso();if(S.abFinisherByDate)delete S.abFinisherByDate[isoT];persist();}catch(e){}}
function cycleAbFinisher(){
  const fin=(S.abFinisherByDate||{})[activeTrainIso()];if(!fin)return;
  const idx=AB_TEMPLATES.findIndex(t=>t.id===fin.templateId);
  applyAbFinisher(AB_TEMPLATES[(idx+1)%AB_TEMPLATES.length].id);
}
function abFinisherControlHtml(){
  const fin=(S.abFinisherByDate||{})[activeTrainIso()];
  if(fin)return`<div class="ab-finisher-bar"><span class="ab-fin-label">🧱 Core finisher · ${fin.name}</span><div class="ab-fin-actions"><button type="button" class="btn btn-ghost btn-sm" id="ab-fin-swap">Swap</button><button type="button" class="btn btn-ghost btn-sm" id="ab-fin-remove">Remove</button></div></div>`;
  return`<button type="button" class="btn btn-secondary-solid btn-block ab-finisher-add" id="ab-fin-add">🧱 Add 5-min core finisher · optional</button>`;
}
// ── Running benchmark tests → adaptive pace zones ──
function logBenchmark(kind,value){
  if(!(value>0))return;
  if(!S.running||typeof S.running!=="object")S.running={benchmarks:[]};
  if(!Array.isArray(S.running.benchmarks))S.running.benchmarks=[];
  S.running.benchmarks.push({kind,value,date:iso()});
  S.running.benchmarks=S.running.benchmarks.slice(-20);
  persist();
}
function planHasRun(plan){return (plan.exs||[]).some(e=>{const def=exById(e.eid);return isRunExerciseName(def?def.name:e.eid);});}
function runZonesPanelHtml(){
  const z=runZones(),r=S.running||{},bms=r.benchmarks||[],latest=latestBenchmark(bms);
  const src=latest?(latest.kind==="cooper"?`Cooper test (${latest.value} mi)`:latest.kind==="mile"?`1-mile test (${mmss(latest.value)})`:`5K test (${mmss(latest.value)})`):"estimated from your profile — log a test to dial it in";
  const cell=(lbl,s)=>`<div class="rz-cell"><span>${lbl}</span><b>${mmss(s)}</b></div>`;
  return`<div class="card section run-zones"><div class="run-zones-h"><b>Your pace zones <span class="rz-unit">/mi</span></b><button type="button" class="btn btn-secondary-solid btn-sm" id="run-test-btn">${IC.chart} Log fitness test</button></div>
  <div class="run-zones-grid">${cell("Easy",z.easy)}${cell("Steady",z.steady)}${cell("Tempo",z.tempo)}${cell("Interval",z.interval)}${cell("Long",z.long)}</div>
  <div class="run-zones-src">From: ${src}</div></div>`;
}
function openRunTestModal(preKind){
  const host=document.createElement("div");host.className="pn-overlay";
  const close=()=>{try{host.remove()}catch(e){}};
  host.innerHTML=`<div class="cal-sheet run-test-sheet"><div class="cal-title">Log a fitness test</div>
    <p class="cal-sub">Record a benchmark you just completed — it recalculates your adaptive pace zones.</p>
    <label>Test type</label>
    <select id="rt-kind" class="input-sm" style="width:100%">${'<option value="cooper">Cooper 12-min (distance)</option><option value="mile">1-Mile time trial</option><option value="fivek">5K time trial</option>'}</select>
    <div id="rt-input-wrap" style="margin-top:10px"></div>
    <div class="cal-actions"><button type="button" class="btn btn-ghost cal-cancel" id="rt-cancel">Cancel</button><button type="button" class="btn btn-cta cal-submit" id="rt-save">Save &amp; set zones</button></div></div>`;
  document.body.appendChild(host);
  host.onclick=e=>{if(e.target===host)close();};
  const wrap=host.querySelector("#rt-input-wrap"),kindSel=host.querySelector("#rt-kind");
  if(preKind&&["cooper","mile","fivek"].includes(preKind))kindSel.value=preKind;
  const renderInput=()=>{const k=kindSel.value;wrap.innerHTML=k==="cooper"
    ?`<label>Distance covered in 12:00 (miles)</label><input type="number" id="rt-val" class="input-sm" step="0.01" min="0" placeholder="1.5" inputmode="decimal" style="width:120px">`
    :`<label>${k==="mile"?"Mile":"5K"} time (mm:ss)</label><input type="text" id="rt-val" class="input-sm input-mmss" placeholder="${k==="mile"?"7:00":"25:00"}" inputmode="numeric" autocomplete="off" style="width:120px">`;};
  renderInput();kindSel.onchange=renderInput;
  host.querySelector("#rt-cancel").onclick=close;
  host.querySelector("#rt-save").onclick=()=>{
    const k=kindSel.value,raw=host.querySelector("#rt-val").value;
    const val=k==="cooper"?(Number(raw)||0):paceSecPerMiFromInput(raw);
    if(!(val>0)){toast("Enter a valid result.");return;}
    logBenchmark(k,val);close();render();toast("Pace zones updated from your test.");
  };
}
// ── Flexible weekly schedule planner ──
function slotLabel(slot){try{return String((mkDay(slot,S.program.week||1)||{}).focus||slot).replace(/\s*\(DELOAD\)/,"").replace(/\s*[·—].*/,"").trim()||slot;}catch(e){return slot;}}
function openSchedulePlanner(weekStartIso){
  const plan=PLANS[S.planId!=null?S.planId:0];
  const slots=(plan&&plan.slots)||[];
  const wkDates=weekDates(weekStartIso||iso(),1);
  const tpl=S.schedule&&S.schedule.template;const tplActive=!!(tpl&&Object.keys(tpl).length);
  const rolling=defaultPlacement(wkDates,sortedScheduleDays(),slots);
  const baseline=wkDates.map((date,idx)=>({date,dow:dowOf(date),slot:tplActive?(tpl[dowOf(date)]??null):(rolling[idx]?rolling[idx].slot:null)}));
  const days=wkDates.map((date,idx)=>{
    const dow=dowOf(date),ov=(S.scheduleOverrides||{})[date];
    let slot=baseline[idx].slot,equip;
    if(ov){slot=("slot"in ov)?ov.slot:slot;equip=ov.equip;}
    return{date,dow,label:DOW_LABELS[dow]+" "+parseIsoNoon(date).getDate(),slot,equip,isToday:date===iso()};
  });
  const seen=new Set(),sessionOptions=[];
  for(const s of slots){if(seen.has(s))continue;seen.add(s);sessionOptions.push({slot:s,label:slotLabel(s)});}
  const host=document.createElement("div");host.className="sp-host";document.body.appendChild(host);
  const close=()=>{try{host.remove()}catch(e){}};
  mountSchedulePlanner(host,{
    weekLabel:"Week of "+parseIsoNoon(wkDates[0]).toLocaleDateString(undefined,{month:"short",day:"numeric"}),
    days,sessionOptions,canReset:tplActive,
    equipOptions:[{value:"gym",label:"Gym / full"},{value:"home",label:"Home / limited"}],
    actions:{
      // Hardened: any failure closes the sheet cleanly and re-renders a valid
      // Plan rather than leaving the app wedged behind a broken planner.
      apply:(board)=>{try{applyWeekOverrides(board,baseline);close();render();toast("This week's schedule updated.");}catch(err){console.warn("reschedule apply failed",err&&err.message);close();render();toast("Couldn't apply that change — nothing was altered.");}},
      saveDefault:(board)=>{try{saveScheduleTemplate(board);close();render();toast("Saved as your default weekly schedule.");}catch(err){console.warn("reschedule saveDefault failed",err&&err.message);close();render();toast("Couldn't save that schedule — nothing was altered.");}},
      reset:()=>{try{close();clearScheduleTemplate();}catch(err){console.warn("reschedule reset failed",err&&err.message);close();render();}},
      cancel:close
    }
  });
}
function applyWeekOverrides(board,def){
  const ov=overridesFromBoard(board.map(d=>({date:d.date,dow:d.dow,slot:d.slot,equip:d.equip})),def);
  if(!S.scheduleOverrides)S.scheduleOverrides={};
  for(const d of board){if(ov[d.date])S.scheduleOverrides[d.date]=ov[d.date];else delete S.scheduleOverrides[d.date];}
  persist();
}
function saveScheduleTemplate(board){
  const tpl={},days=[];
  for(const d of board){if(d.slot){tpl[d.dow]=d.slot;days.push(d.dow);}else tpl[d.dow]=null;}
  if(!S.schedule)S.schedule={};
  S.schedule.template=tpl;
  S.schedule.days=[...new Set(days)].sort((a,b)=>a-b);
  if(S.scheduleOverrides)for(const d of board)delete S.scheduleOverrides[d.date];
  persist();
}
function clearScheduleTemplate(){if(S.schedule){S.schedule.template=null;}persist();render();toast("Back to your program's automatic schedule.");}
function partnerLogSet(ev){
  try{
    const day=activeTrainIso();
    const id=((typeof crypto!=="undefined"&&crypto.randomUUID)?crypto.randomUUID():("plog_"+Date.now()+"_"+Math.random().toString(36).slice(2,8)));
    const log={id,date:day,exercise:ev.name,aS:1,aR:ev.reps,aW:ev.weight,tW:ev.weight,tR:ev.reps,tS:1,outcome:"ok",score:1,partnerSession:true};
    try{log.score=calcLogScore(log);}catch(e){}
    recordLoggedSet(log);
    if(S.lastLiftByEid&&ev.eid)S.lastLiftByEid[ev.eid]=ev.weight;
    persist();
  }catch(e){console.warn("partnerLogSet",e&&e.message);}
}
function openPartnerSession(initialCode){
  if(!fbDb||!currentUser){toast("Sign in to lift with a friend.");return;}
  const host=document.createElement("div");host.className="pn-overlay";
  const closeBtn=document.createElement("button");closeBtn.type="button";closeBtn.className="pn-overlay-close";closeBtn.setAttribute("aria-label","Close");closeBtn.textContent="×";
  const exitAll=()=>{try{host.remove();}catch(e){}try{closeBtn.remove();}catch(e){}};
  closeBtn.onclick=exitAll;
  document.body.appendChild(host);document.body.appendChild(closeBtn);
  try{
    mountPartnerApp(host,{
      backend:makeFirestoreSessionBackend(),
      ctx:partnerCtx(),
      initialJoinCode:initialCode||undefined,
      onLogSet:partnerLogSet,
      onGoToSplit:()=>{exitAll();tab=TAB_TRAIN;trainSub="workout";render();},
      onStartJoint:(rx)=>{applyPartnerJointPlan(rx);exitAll();clearTrainDate();tab=TAB_TRAIN;trainSub="workout";trainFocusIdx=null;sessionStorage.setItem("hw-scroll","#p-today");render();toast("Shared lifts loaded — train together, then finish your accessories.");},
      onToast:(m)=>toast(m),
      onExit:exitAll
    });
  }catch(e){console.warn("openPartnerSession",e&&e.message);exitAll();toast("Could not open partner session.");}
}
function bindToday(){
  if(!S.lastLiftByEid)S.lastLiftByEid={};
  {const bf=document.getElementById("train-bring-friend");if(bf)bf.onclick=()=>openPartnerSession();}
  {const rs=document.getElementById("train-reschedule");if(rs)rs.onclick=()=>openSchedulePlanner();}
  mountReadiness();
  ensureWorkoutWakeLock();
  const tcd=document.getElementById("train-clear-date");
  if(tcd)tcd.onclick=()=>{trainSessionDate=null;render()};
  const tbs=document.getElementById("train-begin-session");
  if(tbs)tbs.onclick=()=>openSessionPlayer();
  {const gg=document.getElementById("greet-settings");if(gg)gg.onclick=()=>{tab=TAB_YOU;youSub="settings";if(location.hash!=="#"+TAB_YOU)location.hash=TAB_YOU;else render();};}
  bindDateStrip();
  {const pm=document.getElementById("today-preview-map");if(pm)pm.onclick=()=>{const f=document.getElementById("today-impact-fold");if(f){f.open=true;f.scrollIntoView({behavior:"smooth",block:"start"})}};}
  {const hg=document.getElementById("today-home-gym");if(hg)hg.onclick=()=>openHomeGymGate(()=>render());}
  hydrateAnatomyTargets(document.getElementById("p-today")||document);
  const teg=document.getElementById("train-ease-go");
  if(teg)teg.onclick=async()=>{
    const snapA={...S.adapt},snapM=Number(S.schedule.sessionMin)||45;
    S.adapt.bench=clamp(S.adapt.bench*.95,.85,1.2);S.adapt.squat=clamp(S.adapt.squat*.95,.85,1.2);S.adapt.dead=clamp(S.adapt.dead*.95,.85,1.2);S.adapt.run=clamp(S.adapt.run*.95,.85,1.2);
    S.schedule.sessionMin=Math.min(75,(Number(S.schedule.sessionMin)||45)+5);
    await persist();render();toast("Program eased — check updated targets on your next session.",{undo:()=>{S.adapt=snapA;S.schedule.sessionMin=snapM;persist();render()}});
  };
  bindProgramPauseControls();
  const mm=document.getElementById("miss-move"),ms=document.getElementById("miss-skip"),mp=document.getElementById("miss-pick"),ml=document.getElementById("miss-later"),cu=document.getElementById("catchup-add-today"),tas=document.getElementById("train-adjust-schedule");
  if(mm)mm.onclick=async()=>{const m=oldestUnresolvedMiss();if(!m)return;const pl=rollingPlanForDate(m.date);const due=nextTrainingIso(m.date);if(!due){toast("Could not find a next training day.");return}const a=ensureScheduleAdjust();a.catchUpQueue.push({missedIso:m.date,slot:pl.slot,blockWeek:pl.blockWeek,globalIdx:pl.globalIdx,dueIso:due});a.missChoices[m.date]={choice:"move"};await persist();render();toast(`Queued for ${DAYS[parseIsoNoon(due).getDay()]} (${due}).`)};
  if(ms)ms.onclick=async()=>{const m=oldestUnresolvedMiss();if(!m)return;ensureScheduleAdjust().missChoices[m.date]={choice:"skip"};await persist();render();toast("Session skipped for this block week.")};
  if(mp)mp.onclick=async()=>{const m=oldestUnresolvedMiss();if(!m)return;const def=nextTrainingIso(iso())||iso();const raw=await showCustomModal("Pick a catch-up date","Enter the date you'd like to reschedule this session to.",{inputPlaceholder:"YYYY-MM-DD",inputDefault:def,confirmLabel:"Schedule"});if(raw==null)return;const nd=raw.trim();if(!/^\d{4}-\d{2}-\d{2}$/.test(nd)){toast("Use YYYY-MM-DD.");return}if(Number.isNaN(parseIsoNoon(nd).getTime())){toast("Invalid date.");return}const pl=rollingPlanForDate(m.date);const a=ensureScheduleAdjust();a.catchUpQueue.push({missedIso:m.date,slot:pl.slot,blockWeek:pl.blockWeek,globalIdx:pl.globalIdx,dueIso:nd});a.missChoices[m.date]={choice:"pick",pickIso:nd};await persist();render();toast("Catch-up scheduled for "+nd+".")};
  if(ml)ml.onclick=async()=>{const m=oldestUnresolvedMiss();if(!m)return;ensureScheduleAdjust().missSnoozed[m.date]=true;await persist();render();toast("Okay — we won't nag. Use Adjust schedule to revisit.")};
  if(cu)cu.onclick=async()=>{ensureScheduleAdjust().extraTrainingIso=iso();await persist();render();toast("Catch-up added to today.")};
  if(tas)tas.onclick=async()=>{const a=ensureScheduleAdjust();a.missSnoozed={};await persist();render();toast("Schedule choices unlocked for missed days.")};
  const closeExSwap=()=>{const ov=document.getElementById("ex-swap-overlay");if(ov){ov.classList.remove("open");ov.setAttribute("aria-hidden","true")}};
  const openExSwap=origEid=>{
    const ov=document.getElementById("ex-swap-overlay"),list=document.getElementById("ex-swap-list");
    if(!ov||!list||!origEid)return;
    const plan=todayPlanFiltered();
    const row=plan.exs.find(x=>(x.originalEid||x.eid)===origEid);
    const curEid=row?row.eid:null;
    const day=activeTrainIso();
    const curMap=(S.exerciseSwapsByDate&&S.exerciseSwapsByDate[day])||{};
    const hasSwap=!!curMap[origEid];
    const alts=similarExerciseAlternatives(origEid);
    let html="";
    const origMuscles=exMuscles(origEid);
    const origPrimary=[...new Set((origMuscles.primary||[]).map(m=>m.replace(/_[lr]$/,"").replace(/_\d+$/,"").replace(/_/g," ")))].slice(0,3);
    html+=`<div class="swap-filter-info" style="font-size:11px;color:var(--text3);margin-bottom:10px;line-height:1.45">Showing exercises matching: <b style="color:var(--text)">${origPrimary.join(", ")||"similar muscles"}</b> · ${(S.profile.prefs||{}).equipment==="home"?"Home equipment":"Gym equipment"}</div>`;
    if(hasSwap)html+=`<button type="button" class="btn btn-secondary-solid btn-block ex-swap-pick" data-orig="${origEid}" data-reset="1">Use programmed exercise</button>`;
    for(const x of alts){
      if(x.id===curEid)continue;
      if(x.id===origEid&&!hasSwap)continue;
      const tags=(x.tags||[]).slice(0,3).map(t=>`<span class="swap-tag">${t}</span>`).join("");
      const eq=(x.tags||[]).some(t=>t==="home")?"Home":"Gym";
      html+=`<button type="button" class="btn btn-ghost btn-block ex-swap-pick" data-orig="${origEid}" data-eid="${x.id}"><span class="swap-pick-name">${x.name}</span><span class="swap-pick-meta">${tags}<span class="swap-tag swap-tag-eq">${eq}</span></span></button>`;
    }
    if(alts.length===0&&!hasSwap)html+=`<p style="font-size:12px;color:var(--text2)">No close matches in this catalog. Try the equipment toggle or Settings.</p>`;
    list.innerHTML=html;
    ov.classList.add("open");
    ov.setAttribute("aria-hidden","false");
    list.querySelectorAll(".ex-swap-pick").forEach(btn=>{btn.onclick=async()=>{
      const o=btn.dataset.orig,reset=btn.dataset.reset==="1",e=btn.dataset.eid;
      if(!S.exerciseSwapsByDate)S.exerciseSwapsByDate={};
      const snap=JSON.parse(JSON.stringify(S.exerciseSwapsByDate));
      const bucket={...(S.exerciseSwapsByDate[day]||{})};
      if(reset)delete bucket[o];else bucket[o]=e;
      if(Object.keys(bucket).length)S.exerciseSwapsByDate[day]=bucket;else delete S.exerciseSwapsByDate[day];
      closeExSwap();
      await persist();
      if(trainFocusIdx!==null){const p=todayPlanFiltered();trainFocusIdx=Math.min(trainFocusIdx,Math.max(0,p.exs.length-1))}
      render();
      toast(reset?"Restored programmed lift":"Exercise swapped",{undo:()=>{S.exerciseSwapsByDate=snap;persist();render()}});
    }});
  };
  const exOv=document.getElementById("ex-swap-overlay");
  if(exOv)exOv.onclick=e=>{if(e.target===exOv)closeExSwap()};
  const exSc=document.getElementById("ex-swap-close");if(exSc)exSc.onclick=closeExSwap;
  document.querySelectorAll(".ex-swap").forEach(b=>{b.onclick=()=>openExSwap(b.dataset.orig)});
}

// ═══════════════════════════════════════════════════════════
//  RENDER — LOG
// ═══════════════════════════════════════════════════════════
function renderLog(){
  const dObj=new Date(logDate+"T12:00:00");const dayIdx=dObj.getDay();const wk=getWkForDate(logDate);const plan=rollingPlanForDate(logDate);
  const sessLbl=plan.sessionInWeek&&plan.sessionsPerWeek?` · Sess ${plan.sessionInWeek}/${plan.sessionsPerWeek}`:"";
  const allDates=[...new Set(S.logs.map(l=>l.date))].sort().reverse();
  const qRaw=logHistoryFilter.trim().toLowerCase();
  const filterDay=(d,dl)=>{if(!qRaw)return true;if(d.toLowerCase().includes(qRaw))return true;return dl.some(l=>String(l.exercise||"").toLowerCase().includes(qRaw)||String(l.note||"").toLowerCase().includes(qRaw))};
  const filteredDates=allDates.filter(d=>filterDay(d,S.logs.filter(l=>l.date===d)));
  const showDates=filteredDates.slice(0,80);
  const avgScoreTitle="Average log score vs plan for this day (volume and estimated strength vs prescription). 1.0 ≈ on target; higher = you outperformed; lower = lighter loads or a tough day.";
  const lineHtml=l=>{const txt=`${l.exercise}: ${formatLogPerfSummary(l)}${l.note?" — "+l.note:""}${l.outcome==="fail"?" · failed rep target":l.outcome==="time"?" · time-capped":""}`;return`<div class="log-detail log-detail-row"><span>${txt}</span><span class="row log-line-actions" style="gap:4px;flex-shrink:0"><button type="button" class="btn btn-sm btn-ghost log-move-line" data-id="${l.id}" style="padding:4px 8px;font-size:10px;color:var(--ice)" aria-label="Move ${l.exercise} entry">Move</button><button type="button" class="btn btn-sm btn-ghost log-del-line" data-id="${l.id}" style="padding:4px 8px;font-size:10px;color:var(--red)" aria-label="Remove ${l.exercise} set">Remove</button></span></div>`};
  const bulkCb=logBulkSelectOn?`<label class="bulk-select-cb" style="margin-right:8px;flex-shrink:0"><input type="checkbox" class="bulk-day-cb" data-d="__D__"></label>`:"";
  const historyBlocks=allDates.length?(showDates.length?showDates.map(d=>{const dl=S.logs.filter(l=>l.date===d);const avg=dl.reduce((s,l)=>s+(l.score||1),0)/dl.length;const cls=avg>=1.02?"score-good":avg>=.9?"score-ok":"score-low";const dd=new Date(d+"T12:00:00");return`<details class="log-entry ${logBulkSelectOn?"bulk-mode":""}" data-d="${d}"><summary class="log-entry-summary">${bulkCb.replace("__D__",d)}<span class="log-sum-lead"><span class="log-sum-chev" aria-hidden="true">▸</span><span class="log-date">${d} (${DAYS[dd.getDay()]})</span><span class="log-tap-hint">Tap for sets</span></span><span class="log-sum-meta"><span class="log-score ${cls}" title="${avgScoreTitle}"><span class="log-score-prefix">Avg</span> ${avg.toFixed(2)}</span><span class="log-avg-hint" title="${avgScoreTitle}">intensity vs plan</span></span><span class="row log-history-actions" style="gap:6px"><button type="button" class="btn btn-sm btn-ghost log-edit" data-d="${d}" style="padding:4px 8px;font-size:10px;color:var(--ice)" aria-label="Edit log for ${d}">Edit log</button><button type="button" class="btn btn-sm btn-ghost log-del" data-d="${d}" style="padding:4px 8px;font-size:10px;color:var(--red)" aria-label="Delete all logs for ${d}">✕</button></span></summary><div class="log-entry-expanded">${dl.map(lineHtml).join("")}</div></details>`}).join(""):`<p style="color:var(--text3);font-size:12px">No days match your search.</p>`):`<div class="empty-state" style="padding:20px 8px;text-align:center"><div class="empty-ico" aria-hidden="true">📓</div><div class="empty-title">No logs yet</div><p class="empty-body">Your first session lands here with per-set detail — everything you lift, remembered.</p></div>`;
  const filterMeta=qRaw&&allDates.length?`<p class="log-history-meta">${showDates.length===filteredDates.length?`Showing ${showDates.length} day${showDates.length!==1?"s":""}`:`Showing ${showDates.length} of ${filteredDates.length} matching days`}${filteredDates.length<allDates.length?` (${allDates.length} total)`:""}</p>`:"";
  const editingOther=logDate!==iso();
  const editBanner=editingOther?`<div class="log-edit-banner session-banner" role="status"><b style="color:var(--text)">Editing mode.</b> Showing <b>${logDate}</b> (${DAYS[dayIdx]}). Update the table and save — or pick another date.</div>`:"";
  return`<div class="section">${editBanner}<div class="card"><div class="card-h"><h2>Session report</h2><span class="badge badge-ice">Updates loads</span></div>
    <p style="font-size:12px;color:var(--text2);margin-bottom:12px">Log actual performance. The program recalculates all future workouts from your reports.</p>
    <div class="grid2" style="max-width:400px;margin-bottom:14px"><div><label>Date</label><input type="date" id="log-date" value="${logDate}"></div><div><label>Day / training week</label><input disabled value="${DAYS[dayIdx]} — Wk ${wk}${sessLbl}"></div></div>
    ${plan.exs.length?`<div class="table-wrap"><table class="log-report-table log-report-stack"><thead><tr><th>Exercise</th><th>Target</th><th>Sets</th><th>Reps / min</th><th>Load / pace</th><th>Notes</th></tr></thead><tbody>${plan.exs.map((ex,i)=>{const e=exById(ex.eid);const nm=e?e.name:ex.eid;const run=isRunExerciseName(nm);const w0=typeof ex.target==="number"&&ex.target>0?(run?paceSecPerMiDisplay(ex.target):loadInputDisplayFromLb(ex.target)):0;const wCell=run?`<input type="text" class="input-sm input-mmss" id="lg-w${i}" value="${w0}" placeholder="8:42" inputmode="numeric" autocomplete="off" style="width:88px">`:`<input type="number" class="input-sm" id="lg-w${i}" value="${w0}" min="0" step="any" style="width:70px">`;return`<tr><td class="lr-name" style="color:var(--text);font-weight:600">${nm}</td><td data-label="Target" style="white-space:nowrap">${formatPrescribedRx(ex)}</td><td data-label="Sets"><input type="number" class="input-sm" id="lg-s${i}" value="${ex.sets}" min="1" style="width:55px"></td><td data-label="Reps / min"><input type="number" class="input-sm" id="lg-r${i}" value="${ex.reps}" min="1" style="width:55px"></td><td data-label="Load / pace">${wCell}</td><td data-label="Notes"><input type="text" class="input-sm" id="lg-n${i}" placeholder="optional" style="width:100px"></td></tr>`}).join("")}</tbody></table></div>
    <button class="btn btn-mint btn-block" id="log-save" style="margin-top:12px">Save report</button>`:`<div style="padding:16px;color:var(--text3);text-align:center">Recovery day.</div>`}
  </div></div>
  <div class="section"><details class="settings-fold log-history-fold" id="log-history-fold" open><summary class="log-history-summary"><span style="font-weight:600;font-size:14px">History</span><span class="badge badge-ice">${S.logs.length} entries</span></summary>
    <div class="settings-fold-body">
      <div class="log-history-toolbar">
        <label class="log-history-search"><span class="log-history-search-lbl">Search</span><input type="search" id="log-history-q" placeholder="Exercise or date (YYYY-MM-DD)…" autocomplete="off" aria-label="Search workout history"></label>
        <button type="button" class="btn btn-sm ${logBulkSelectOn?"btn-ice":"btn-ghost"}" id="log-bulk-toggle">${logBulkSelectOn?"Cancel selection":"Select multiple"}</button>
      </div>
      ${logBulkSelectOn?`<div class="bulk-action-bar"><label class="bulk-select-all-label"><input type="checkbox" id="bulk-select-all"> <span>Select all visible</span></label><span class="bulk-count" id="bulk-count">0 selected</span><button type="button" class="btn btn-sm btn-ghost" id="bulk-move" disabled style="color:var(--ice)">Move to date</button><button type="button" class="btn btn-sm btn-ghost" id="bulk-delete" disabled style="color:var(--red)">Delete selected</button></div>`:""}
      ${filterMeta}${historyBlocks}
    </div>
  </details></div>`;
}
function bindLog(){
  const di=document.getElementById("log-date");if(di)di.onchange=()=>{logDate=di.value;render()};
  const lq=document.getElementById("log-history-q");
  if(lq){
    lq.value=logHistoryFilter;
    lq.oninput=()=>{logHistoryFilter=lq.value;sessionStorage.setItem("hw-refocus-log-q","1");render()};
    if(sessionStorage.getItem("hw-refocus-log-q")==="1"){
      sessionStorage.removeItem("hw-refocus-log-q");
      requestAnimationFrame(()=>{const el=document.getElementById("log-history-q");if(!el)return;el.focus();const n=el.value.length;try{el.setSelectionRange(n,n)}catch{}});
    }
  }
  document.querySelectorAll(".log-history-actions").forEach(el=>{el.addEventListener("click",e=>e.stopPropagation());el.addEventListener("mousedown",e=>e.stopPropagation())});
  document.querySelectorAll("#train-inner .input-mmss").forEach(el=>bindMmssPaceInput(el));
  const sb=document.getElementById("log-save");if(sb)sb.onclick=async()=>{hapticKey();const wk=getWkForDate(logDate);const plan=rollingPlanForDate(logDate);let c=0;plan.exs.forEach((ex,i)=>{const e=exById(ex.eid);const name=e?e.name:ex.eid;tombstoneLogs(l=>l.date===logDate&&l.exercise===name);const aS=Number(document.getElementById("lg-s"+i).value)||0,aR=Number(document.getElementById("lg-r"+i).value)||0;const run=isRunExerciseName(name);const aW=run?paceSecPerMiFromInput(document.getElementById("lg-w"+i).value):loadInputToLb(Number(document.getElementById("lg-w"+i).value)||0);const ok=run?(aS>0&&aR>0&&aW>0):(aS>0&&aR>0);if(ok){const makeId=()=>((typeof crypto!=="undefined"&&crypto.randomUUID)?crypto.randomUUID():("log_"+Date.now()+"_"+Math.random().toString(36).slice(2,10)));const log={id:makeId(),date:logDate,week:plan.blockWeek!=null?plan.blockWeek:wk,exercise:name,tS:ex.sets,tR:ex.reps,tW:ex.target,aS,aR,aW,note:document.getElementById("lg-n"+i).value||"",outcome:"ok",score:1};log.score=calcLogScore(log);recordLoggedSet(log);c++}});if(c>0)resolveCatchUpQueueAfterLog(logDate);if(!S.sessionAdaptedByDate)S.sessionAdaptedByDate={};delete S.sessionAdaptedByDate[logDate];const n=applyDayAdaptation(logDate);S.sessionAdaptedByDate[logDate]=true;await persist();render();toast(`${c} exercises saved/updated · adaptation ${n?"applied":"saved"}`)};
  document.querySelectorAll(".log-edit").forEach(b=>b.onclick=e=>{e.preventDefault();e.stopPropagation();logDate=b.dataset.d;render();toast("Editing "+logDate+" — update the table, then Save report.")});
  document.querySelectorAll(".log-del").forEach(b=>b.onclick=async e=>{e.preventDefault();e.stopPropagation();const ds=b.dataset.d;const ok=await showCustomModal("Delete logs?",`Remove all logged sets for <b>${ds}</b>?`,{confirmLabel:"Delete"});if(!ok)return;const prevEv=Array.isArray(S.events)?S.events.slice():[];tombstoneLogs(l=>l.date===ds);await persist();render();toast("Removed "+ds,{undo:()=>{S.events=prevEv;reprojectLogs();persist();render()}})});
  document.querySelectorAll(".log-move-line").forEach(b=>b.onclick=async e=>{e.stopPropagation();const id=b.dataset.id;const log=S.logs.find(x=>x.id===id);if(!log)return;const nd=await showCustomModal("Move log entry","Move this set to a different date.",{inputPlaceholder:"YYYY-MM-DD",inputDefault:log.date,confirmLabel:"Move"});if(nd==null)return;const nd2=nd.trim();if(!/^\d{4}-\d{2}-\d{2}$/.test(nd2)){toast("Use YYYY-MM-DD.");return}if(Number.isNaN(new Date(nd2+"T12:00:00").getTime())){toast("Invalid date.");return}const oldDate=log.date;log.date=nd2;log.week=getWkForDate(nd2);if(!S.sessionAdaptedByDate)S.sessionAdaptedByDate={};delete S.sessionAdaptedByDate[oldDate];delete S.sessionAdaptedByDate[nd2];await persist();render();toast("Entry moved to "+nd2)});
  document.querySelectorAll(".log-del-line").forEach(b=>b.onclick=async e=>{e.stopPropagation();const id=b.dataset.id;const ok=await showCustomModal("Remove set?","Delete this logged set? You can undo from the toast.",{confirmLabel:"Remove"});if(!ok)return;const prevEv=Array.isArray(S.events)?S.events.slice():[];const rm=(S.logs||[]).find(x=>x.id===id);tombstoneLogs(x=>x.id===id);if(rm&&S.sessionAdaptedByDate)delete S.sessionAdaptedByDate[rm.date];await persist();render();toast("Removed",{undo:()=>{S.events=prevEv;reprojectLogs();persist();render()}})});
  const bulkToggle=document.getElementById("log-bulk-toggle");
  if(bulkToggle)bulkToggle.onclick=()=>{logBulkSelectOn=!logBulkSelectOn;render()};
  function updateBulkCount(){
    const checked=[...document.querySelectorAll(".bulk-day-cb:checked")];
    const cnt=checked.length;
    const cEl=document.getElementById("bulk-count");if(cEl)cEl.textContent=cnt+" selected";
    const delBtn=document.getElementById("bulk-delete");if(delBtn)delBtn.disabled=cnt===0;
    const movBtn=document.getElementById("bulk-move");if(movBtn)movBtn.disabled=cnt===0;
  }
  document.querySelectorAll(".bulk-day-cb").forEach(cb=>{cb.onclick=e=>{e.stopPropagation()};cb.onchange=updateBulkCount});
  const selAll=document.getElementById("bulk-select-all");
  if(selAll){selAll.onchange=()=>{document.querySelectorAll(".bulk-day-cb").forEach(cb=>{cb.checked=selAll.checked});updateBulkCount()}}
  const bulkDel=document.getElementById("bulk-delete");
  if(bulkDel)bulkDel.onclick=async()=>{
    const dates=[...document.querySelectorAll(".bulk-day-cb:checked")].map(cb=>cb.dataset.d);
    if(!dates.length)return;
    const ok=await showCustomModal("Bulk delete?",`Delete all logs for <b>${dates.length} day${dates.length>1?"s":""}</b>? This removes ${S.logs.filter(l=>dates.includes(l.date)).length} entries total.`,{confirmLabel:"Delete all"});
    if(!ok)return;
    const prevEv=Array.isArray(S.events)?S.events.slice():[];
    const dateSet=new Set(dates);
    tombstoneLogs(l=>dateSet.has(l.date));
    if(S.sessionAdaptedByDate)dates.forEach(d=>delete S.sessionAdaptedByDate[d]);
    logBulkSelectOn=false;
    await persist();render();
    toast(`Deleted ${dates.length} day${dates.length>1?"s":""}`,{undo:()=>{S.events=prevEv;reprojectLogs();persist();render()}});
  };
  const bulkMov=document.getElementById("bulk-move");
  if(bulkMov)bulkMov.onclick=async()=>{
    const dates=[...document.querySelectorAll(".bulk-day-cb:checked")].map(cb=>cb.dataset.d);
    if(!dates.length)return;
    const nd=await showCustomModal("Move logs to date",`Move all logs from <b>${dates.length} day${dates.length>1?"s":""}</b> to a single new date.`,{inputPlaceholder:"YYYY-MM-DD",confirmLabel:"Move all"});
    if(nd==null)return;
    const nd2=nd.trim();
    if(!/^\d{4}-\d{2}-\d{2}$/.test(nd2)||Number.isNaN(new Date(nd2+"T12:00:00").getTime())){toast("Use a valid YYYY-MM-DD date.");return}
    const dateSet=new Set(dates);
    let moved=0;
    const _mv=(S.logs||[]).filter(l=>dateSet.has(l.date));ensureEvents();_mv.forEach(l=>{if(l.id)S.events.push(setDeletedEvent(String(l.id)));S.events.push(setLoggedFromLog({...l,id:makeLogId(),date:nd2,week:getWkForDate(nd2)}));moved++});reprojectLogs();
    if(S.sessionAdaptedByDate){dates.forEach(d=>delete S.sessionAdaptedByDate[d]);delete S.sessionAdaptedByDate[nd2]}
    logBulkSelectOn=false;
    await persist();render();
    toast(`${moved} entries moved to ${nd2}`);
  };
}

// ═══════════════════════════════════════════════════════════
//  RENDER — PROGRAM (all 13 weeks)
// ═══════════════════════════════════════════════════════════
function planAnchorSummaryHtml(short){
  autoWeek();
  const a=firstTrainingIsoOnOrAfter(S.program.start);
  if(!a)return`<div class="card plan-anchor-card section" style="border-left:3px solid var(--gold)"><div style="font-size:12px;color:var(--text2)">${short?"Add your <b style=\"color:var(--text)\">program start date</b> in Settings.":"Add a valid <b style=\"color:var(--text)\">program start date</b> under Settings → Account &amp; plan so Week 1 lines up with your real calendar."}</div></div>`;
  const d=parseIsoNoon(a);
  const human=d.toLocaleDateString(undefined,{weekday:"long",month:"short",day:"numeric"});
  if(short)return`<div class="card plan-anchor-card section" style="border-left:3px solid var(--ice)"><div style="font-size:13px;color:var(--text2);line-height:1.45">Your first session lands on <b style="color:var(--text)">${human}</b>. Tap a week below — real dates, not a spreadsheet.</div></div>`;
  const longInner=`<div style="font-size:12px;color:var(--text2);line-height:1.5"><b style="color:var(--text)">How this block is ordered:</b> Session 1 is your first scheduled train day on or after <b style="color:var(--text)">${S.program.start}</b> — that lands on <b style="color:var(--text)">${human}</b>. Each week lists those workouts by <b style="color:var(--text)">actual dates</b> (Wed → Fri → Mon…), not a Monday-first calendar. If you still see only “Monday / Wednesday…” with no dates, pull to refresh or reopen the app once to load the latest version.</div>`;
  return`<details class="plan-intro-fold card section"><summary class="plan-intro-sum">How this block lines up on your calendar</summary><div class="plan-intro-body">${longInner}</div></details>`;
}
// ── Plan tab (13-week block): Preact component (UI rebuild #3) ──
// ── Plan tab (overhaul phase 5): this-week-first; 13-week block one tap away ──
let planSub="week";
function wk7DaysHtml(){
  const rows=[];const today=iso();
  for(let d=0;d<7;d++){
    const dt=new Date();dt.setDate(dt.getDate()+d);const dIso=isoFromDate(dt);
    let p=null;try{p=rollingPlanForDate(dIso)}catch(e){}
    const has=!!(p&&p.exs&&p.exs.length);
    const logged=(S.logs||[]).some(l=>l.date===dIso);
    const focus=has?(p.focus||"Session").replace(" (DELOAD)","").split("·")[0].trim():"Rest day";
    const isToday=dIso===today;
    const spine=has?(/interval|run|pace|tempo|recovery/i.test(focus)?"spine-run":"spine-lift"):"";rows.push(`<div class="wk7-day ${spine} ${isToday?"wk7-today":""} ${has?"":"wk7-rest"}">
      <div class="wk7-left"><span class="wk7-dow">${DAYS[dt.getDay()].slice(0,3)}</span><span class="wk7-date">${dt.getDate()}</span></div>
      <div class="wk7-main"><span class="wk7-focus">${focus}</span><span class="wk7-meta">${[isToday?"Today":"",has&&!coachedModeOn()?`${p.exs.length} exercises · ~${S.schedule.sessionMin||45} min`:"",p&&p._rescheduled?"moved by you":""].filter(Boolean).join(" · ")}</span></div>
      <div class="wk7-right">${logged?`<span class="wk7-check" title="Logged">✓</span>`:isToday&&has?`<button type="button" class="wk7-go">Start</button>`:""}</div>
    </div>`);
  }
  return rows.join("");
}
function renderPlanTab(){
  if((sessionStorage.getItem("hw-plan-scroll-wk")||"")!=="")planSub="block";
  const inner=planSub==="block"?`<div id="plan-mount"></div>`:`
  <div class="card section wk7-card">
    <div class="wk7-head"><div><div class="today-hero-kicker">This week</div><div class="wk7-title">Week ${S.program.week} of 13${coachedModeOn()?"":" · "+phaseName(S.program.week)}</div></div>
    <button type="button" class="btn btn-secondary-solid btn-sm" id="plan-adjust-week">Adjust week</button></div>
    <div class="wk7-days">${wk7DaysHtml()}</div>
    <div class="card section" id="program-dials">
    <div class="today-hero-kicker" style="margin-bottom:10px">Program dials · tune it live</div>
    <div class="grid2" style="gap:10px">
      <div><label>Priority goal</label><select id="dial-priority"><option value="">Auto — balance all</option>${(S.goals.focusAreas||[]).map(a=>`<option value="${a}" ${((S.profile.prefs||{}).primaryGoal||"")===a?"selected":""}>${a}</option>`).join("")}</select></div>
      <div><label>Session length</label><select id="dial-mins">${[30,45,60,75,90].map(m=>`<option value="${m}" ${(S.schedule.sessionMin||45)===m?"selected":""}>${m} min</option>`).join("")}</select></div>
      <div><label>Session style</label><select id="dial-style"><option value="balanced" ${(S.profile.prefs||{}).style!=="burner"?"selected":""}>Balanced</option><option value="burner" ${(S.profile.prefs||{}).style==="burner"?"selected":""}>Burners (10–20 min)</option></select></div>
      <div><label>Emphasis</label><select id="dial-emphasis"><option value="classic" ${(PLANS[S.planId||0].variant||"classic")==="classic"?"selected":""}>Classic barbell</option><option value="sculpt" ${PLANS[S.planId||0].variant==="sculpt"?"selected":""}>Glute/curve sculpt</option></select></div>
    </div>
    <p style="font-size:11px;color:var(--text3);margin:10px 0 0;line-height:1.5">Every dial reshapes upcoming sessions instantly — your logs and progress carry over.</p>
  </div>
  <button type="button" class="btn btn-ghost btn-block" id="open-exercise-library" style="margin-top:4px">Browse the exercise library</button>
  <p class="wk7-note">${coachedModeOn()?"Life happens — move or skip any day with Adjust week. The program bends, it never breaks.":"Days follow your real calendar (overrides + standing template honored). Adjust week edits per-date slots and equipment."}</p>
  </div>`;
  return`<div class="page-head"><div class="page-kicker">Plan</div></div><div class="dom-row"><span class="dom-chip dom-plan" aria-hidden="true">${IC.cal}</span><span class="dom-kicker">Your schedule</span></div><div class="subtab-row" role="tablist" aria-label="Plan views"><button type="button" class="subtab ${planSub==="week"?"on":""} plan-sub" role="tab" aria-selected="${planSub==="week"}" data-s="week">This week</button><button type="button" class="subtab ${planSub==="block"?"on":""} plan-sub" role="tab" aria-selected="${planSub==="block"}" data-s="block">13-week block</button></div><div id="plan-inner">${inner}</div>`;
}
function bindPlanTab(){
  releaseWorkoutWakeLock();
  document.querySelectorAll(".plan-sub").forEach(b=>b.onclick=()=>{planSub=b.dataset.s;render()});
  if(planSub==="block"){mountPlanTab();return}
  const aw=document.getElementById("plan-adjust-week");if(aw)aw.onclick=()=>openSchedulePlanner();
  {const lb=document.getElementById("open-exercise-library");if(lb)lb.onclick=()=>openExerciseLibrary();}
  {const dp=document.getElementById("dial-priority");if(dp)dp.onchange=async()=>{S.profile.prefs={...(S.profile.prefs||{}),primaryGoal:dp.value||""};await persist();render();toast(dp.value?`Priority: ${dp.value} — sessions re-weighted.`:"Balancing all goals.");};}
  {const dm=document.getElementById("dial-mins");if(dm)dm.onchange=async()=>{S.schedule.sessionMin=Number(dm.value)||45;await persist();render();toast(`Sessions sized for ~${dm.value} min.`);};}
  {const ds=document.getElementById("dial-style");if(ds)ds.onchange=async()=>{S.profile.prefs={...(S.profile.prefs||{}),style:ds.value};await persist();render();toast(ds.value==="burner"?"Burner style — short and sharp.":"Balanced strength + cardio.");};}
  {const de=document.getElementById("dial-emphasis");if(de)de.onchange=async()=>{
    const cur=PLANS[S.planId||0];const want=de.value;
    if((cur.variant||"classic")===want)return;
    const freq=/5-6 Day/.test(cur.name),exp=/Express/.test(cur.name),adv=/Advanced/.test(cur.name);
    const match=PLANS.find(p=>p.goal===cur.goal&&(p.variant||"classic")===want&&/5-6 Day/.test(p.name)===freq&&/Express/.test(p.name)===exp&&/Advanced/.test(p.name)===adv);
    if(!match){toast("No matching plan for that emphasis.");return;}
    S.planId=match.id;await persist();render();toast(`Emphasis switched: ${match.name}`);
  };}
  document.querySelectorAll(".wk7-go").forEach(b=>b.onclick=()=>{tab=TAB_TRAIN;if(location.hash!=="#"+TAB_TRAIN)location.hash=TAB_TRAIN;render();requestAnimationFrame(()=>openSessionPlayer());});
}
function buildPlanProps(){
  autoWeek();const cur=S.program.week;if(expandedWeek===null)expandedWeek=cur;
  const compact=planCompactOn(),wSimple=useWomenSoftUi(),slots=planSlotsN();
  const toggleLabel=compact?(wSimple?"Show more detail":"Show all exercises"):"Simpler view";
  const todayIso=iso();
  const timeline=Array.from({length:13},(_,i)=>{const w=i+1;return{week:w,phaseClass:phaseClass(w),current:w===cur,complete:weekHasLogs(w),deload:w===4||w===8,phaseName:phaseName(w)};});
  const weeks=Array.from({length:13},(_,i)=>{
    const w=i+1,isOpen=w===expandedWeek,tDates=trainingDatesInBlockWeek(w);
    const logCount=tDates.length?S.logs.filter(l=>tDates.includes(l.date)).length:0;
    let days=null,rhythmHtml="",emptyReason="";
    if(isOpen){
      if(tDates.length){
        rhythmHtml=rhythmStripHtmlForWeek(w);
        days=tDates.map((ds,si)=>{
          const pl=rollingPlanForDate(ds),dow=parseIsoNoon(ds).getDay();
          const isToday=ds===todayIso&&w===cur;
          const dateLong=parseIsoNoon(ds).toLocaleDateString(undefined,{weekday:"long",month:"short",day:"numeric",year:"numeric"});
          const exercises=(pl.exs||[]).map(ex=>{const e=exById(ex.eid);return{eid:ex.eid,name:e?e.name:ex.eid,rx:formatPrescribedRx(ex)};});
          return{dateIso:ds,dateLong,dow:DAYS[dow],sessIdx:si+1,total:tDates.length,isToday,estMin:estimateDayMinutes(pl),focusHead:planFocusHeadline(pl.focus),phaseColor:phaseColor(w),phaseClass:phaseClass(w),phaseAbbrev:phaseAbbrev(w),phaseName:phaseName(w),exercises,recovery:exercises.length===0,finisher:pl.finisher||null};
        });
      }else emptyReason="No sessions mapped (check program start & schedule).";
    }
    return{week:w,phaseName:phaseName(w),phaseBadgeClass:phaseClass(w).replace("phase-","badge-"),deload:w===4||w===8,isCurrent:w===cur,isOpen,logLabel:logCount?logCount+" entries":"scheduled",rhythmHtml,days,emptyReason};
  });
  return{compact,womenSimple:wSimple,toggleLabel,context:{week:cur,phaseName:phaseName(cur),slots,slotsPlural:slots!==1},heatmap:weeklyExpectedChanges(),women:womenProgramSummary(),anchorSummaryHtml:planAnchorSummaryHtml(wSimple),nextDotsHtml:nextTrainingDotsHtml(8),timeline,weeks,actions:{toggleCompact:planToggleCompact,jumpCurrent:planJumpCurrent,selectWeek:planSelectWeek,toggleWeek:planToggleWeek,reorder:planReorderExercise}};
}
function mountPlanTab(){const c=document.getElementById("plan-mount");if(c)mountPlan(c,buildPlanProps());}
function planToggleCompact(){
  if(useWomenSoftUi()){const on=sessionStorage.getItem("hw-plan-compact")!=="0";sessionStorage.setItem("hw-plan-compact",on?"0":"1");}
  else sessionStorage.setItem("hw-plan-compact",sessionStorage.getItem("hw-plan-compact")==="1"?"0":"1");
  render();
}
function planJumpCurrent(){autoWeek();expandedWeek=S.program.week;sessionStorage.setItem("hw-plan-scroll-wk",String(S.program.week));render();}
function planSelectWeek(w){expandedWeek=w;render();}
function planToggleWeek(w){expandedWeek=expandedWeek===w?null:w;render();}
async function planReorderExercise(dateIso,fromEid,toEid){
  if(!fromEid||!toEid||fromEid===toEid)return;
  const plan=rollingPlanForDate(dateIso),order=(plan.exs||[]).map(ex=>ex.eid);
  const i=order.indexOf(fromEid),j=order.indexOf(toEid);
  if(i<0||j<0)return;
  order.splice(i,1);order.splice(j,0,fromEid);
  if(!S.exerciseOrderByDate)S.exerciseOrderByDate={};
  S.exerciseOrderByDate[dateIso]=order;
  await persist();render();toast("Exercise order updated for this session");
}

// ═══════════════════════════════════════════════════════════
//  RENDER — SETTINGS
// ═══════════════════════════════════════════════════════════
// At-a-glance preview of any of the 128 programs: session types this week +
// the 13-week phase arc + quick tags. Updates live as the plan dropdown changes.
const COVER_ART={strength:["#f06844","#7a2f1c"],hybrid:["#4c9ff0","#123a63"],fat_loss:["#f0687f","#6b1f2e"],muscle:["#9b7bff","#3a2a6b"],beginner:["#4fc79a","#1c5c46"],powerlifting:["#e0b25c","#6b4f1f"],endurance:["#67c3e8","#1c4a5c"],hybrid_runner:["#4fc7ae","#1c5c50"]};
function planCoverHtml(plan){
  const c=COVER_ART[plan.goal]||["#6b7280","#2b2f36"];
  const run=plan.goal==="endurance"||plan.goal==="hybrid_runner";
  const emblem=run?IC.run:'<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 6.5a2 2 0 0 0-3 0L2 8l4.5 4.5M17.5 6.5a2 2 0 0 1 3 0L22 8l-4.5 4.5"/><path d="M2 12h20"/><path d="M6 12v4a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-4"/></svg>';
  const gn=plan.name.split(" \u00b7 ")[0];
  const variant=plan.variant==="sculpt"?"Sculpt":"Classic";
  return`<div class="pp-cover" style="background:linear-gradient(145deg,${c[0]},${c[1]})"><div class="pp-cover-emblem">${emblem}</div><div class="pp-cover-name">${gn}</div><div class="pp-cover-sub">${variant} \u00b7 ${plan.slots.length}-day program</div></div>`;
}
function planPreviewHtml(pid){
  const plan=PLANS[pid];if(!plan)return"";
  const goal=plan.goal;
  const nSess=plan.slots.length;
  const isExpress=/Express/i.test(plan.name);
  const isAdv=/Advanced/i.test(plan.name);
  const isSculpt=plan.variant==="sculpt";
  const tags=[`${nSess}×/week`,isExpress?"~30-min sessions":"full sessions",isAdv?"advanced":"foundation",isSculpt?"glute/curve emphasis":"barbell classic"];
  let sessionRows="";
  try{
    sessionRows=plan.slots.map((sl,i)=>{
      const day=mkDay(sl,1);
      const focus=(day.focus||"Session").replace(" (DELOAD)","").split("·")[0].trim();
      const nEx=(day.exs||[]).length;
      return`<div class="pp-sess"><span class="pp-sess-num">${i+1}</span><span class="pp-sess-focus">${focus}</span>${nEx?`<span class="pp-sess-ex">${nEx} ex</span>`:""}</div>`;
    }).join("");
  }catch(e){sessionRows="";}
  let phases="";
  try{phases=`${goalPhaseLabel(goal,1)} → ${goalPhaseLabel(goal,5)} → ${goalPhaseLabel(goal,9)} → ${goalPhaseLabel(goal,13)}${peakIsMaxTest(goal)?" (max test)":""}`;}catch(e){phases="";}
  return`<div class="plan-preview">
    ${planCoverHtml(plan)}
    <div class="pp-tags">${tags.map(t=>`<span class="pp-tag">${t}</span>`).join("")}</div>
    <div class="pp-label">A week in this program</div>
    <div class="pp-sessions">${sessionRows}</div>
    ${phases?`<div class="pp-label" style="margin-top:12px">13-week arc · deloads wk 4 &amp; 8</div><div class="pp-phases">${phases}</div>`:""}
  </div>`;
}
function renderSettings(){
  const isFemale=S.profile.sex==="female";
  const run4Disp=S.profile.run4mi>0?mmss(S.profile.run4mi):"";
  const wmOpts=[["auto","Auto"],["hourglass","Hourglass"],["glute_shelf","Glute Shelf"],["posture","Posture"],["pilates","Pilates"],["home","Home Sculpt"]];
  const wmSel=(S.profile.prefs||{}).womenMode||"auto";
  return`<label class="settings-search"><span style="font-size:10px;color:var(--text3);display:block;margin-bottom:4px">Search settings</span><input type="search" id="s-filter" placeholder="Try: bench, export, steps, bar…" autocomplete="off" aria-label="Filter settings sections"></label>
  <details class="settings-fold settings-section" data-k="profile strength bench squat deadlift weight measurement body sex women life equipment style appearance theme light dark oled units metric audio altitude biometric save adaptation reset advanced multiplier">
    <summary>Profile, body &amp; app settings</summary>
    <div class="settings-fold-body"><div class="grid2 section" style="margin-bottom:0">
    <div id="settings-profile-mount"></div>
        </div></div>
  </details>
  <details class="settings-fold settings-section" data-k="account email firebase sign plan switch onboard offline sync program start date calendar block parked trial onboarding wizard resume">
    <summary>Account &amp; plan</summary>
    <div class="settings-fold-body"><div class="grid2 section" style="margin-bottom:0">
    <div class="card settings-section" data-k="account email firebase sign plan switch onboard offline sync program start date calendar block" id="settings-account">
      ${currentUser?`<div style="font-size:13px;font-weight:700;margin-bottom:4px">${currentUser.email}</div><div style="font-size:10px;color:var(--mint);margin-bottom:10px">Syncing to cloud</div><button class="btn btn-ghost btn-block" id="s-signout">Sign out</button>`:`<div style="font-size:12px;color:var(--gold);margin-bottom:8px">${offlineMode?"Offline mode":"Not connected"}</div>`}
      <div style="margin-top:12px"><label>Program start date</label><input type="date" id="s-pstart" value="${(S.program&&S.program.start)||iso()}"></div>
      <details class="info-accordion" style="margin-top:6px"><summary class="info-accordion-sum">How does the start date work?</summary><p style="font-size:10px;color:var(--text3);margin:6px 0 0;line-height:1.45">Session 1 = first allowed train day on or after this date (then your template continues in weekday order).</p></details>
      <div style="margin-top:12px"><label>Browse plans (#${(S.planId||0)+1}/${PLANS.length})</label>
        <select id="s-plan" class="settings-plan-select">${PLANS.map(p=>`<option value="${p.id}" ${p.id===S.planId?"selected":""}>${p.name}</option>`).join("")}</select>
        <p style="font-size:10px;color:var(--text3);margin-top:4px">Preview any of the ${PLANS.length} programs below — then switch to make it yours.</p></div>
      <div id="plan-preview-mount">${planPreviewHtml(S.planId||0)}</div>
      <button class="btn btn-ice btn-block" id="s-plan-save" style="margin-top:10px">Switch plan</button>
      <div class="program-mgmt-card">
        <div class="program-mgmt-header"><div class="program-mgmt-icon">▶</div><div><div class="program-mgmt-title">Active Program</div><div class="program-mgmt-meta">${PLANS[S.planId||0].name} · Week ${S.program.week}/13 · ${(S.logs||[]).length} total logs</div></div></div>
        <div class="program-mgmt-actions">
          <button class="btn btn-ghost btn-sm btn-block" id="s-park-program">${IC.pause} Pause &amp; park this block</button>
          <button class="btn btn-ghost btn-sm btn-block" id="s-trial-plan">${IC.flask} Start 1-week trial (parks current)</button>
        </div>
      </div>
      ${(S.parkedPrograms||[]).length?`<div class="parked-programs-section"><div class="parked-programs-header"><span style="font-size:13px;font-weight:700;color:var(--text)">Parked Programs</span><span class="parked-count-badge">${(S.parkedPrograms||[]).length}/5</span></div><p style="font-size:11px;color:var(--text3);margin-bottom:10px;line-height:1.45">Your progress is fully preserved — logs, adaptation, and schedule. Resume anytime without data loss.</p>${(S.parkedPrograms||[]).map(pp=>{const vol=(pp.logs||[]).reduce((a,l)=>{if(isRunExerciseName(l.exercise))return a;return a+(Number(l.aS)||1)*(Number(l.aR)||0)*(Number(l.aW)||0)},0);const volLabel=vol>=1000?Math.round(vol/1000)+"k lb":Math.round(vol)+" lb";return`<div class="parked-program-card"><div class="parked-program-info"><div class="parked-program-name">${pp.label}</div><div class="parked-program-detail">Parked ${pp.parkedAt} · ${(pp.logs||[]).length} logs · ${volLabel} volume</div></div><div class="parked-program-btns"><button type="button" class="btn btn-sm btn-mint parked-resume" data-pid="${pp.id}">▶ Resume</button><button type="button" class="btn btn-sm btn-ghost parked-delete" data-pid="${pp.id}" title="Delete parked program">✕</button></div></div>`}).join("")}</div>`:""} 
      ${typeof Notification!=="undefined"?`<div style="margin-top:12px;border-top:1px solid var(--border);padding-top:12px">
        <label>Training reminders</label>
        ${(S.profile.prefs||{}).reminders&&Notification.permission==="granted"?`<p style="font-size:12px;color:var(--text2);margin:4px 0 8px">On — a nudge on training days you haven't logged. <button type="button" class="btn btn-sm btn-ghost" id="s-reminders-off">Turn off</button></p>`:`<p style="font-size:12px;color:var(--text3);margin:4px 0 8px;line-height:1.45">A gentle nudge on training days you haven't logged yet.</p><button type="button" class="btn btn-secondary-solid btn-block" id="s-reminders-on">Enable reminders</button>`}
      </div>`:""}
      <div class="settings-pause-block" style="margin-top:12px;border-top:1px solid var(--border);padding-top:12px">
        <label>Going away? Pause your program</label>
        ${isProgramPaused()?`<p style="font-size:12px;color:var(--text2);margin:4px 0 8px;line-height:1.45">Paused until <b style="color:var(--text)">${parseIsoNoon(S.program.pause.until).toLocaleDateString(undefined,{month:"short",day:"numeric"})}</b> — nothing counts as missed.</p><button type="button" class="btn btn-cta btn-block" id="s-pause-resume">Resume now</button>`:`<p style="font-size:12px;color:var(--text3);margin:4px 0 8px;line-height:1.45">Freeze the block for a vacation. Your schedule shifts forward so you pick up exactly where you left off — no missed-day guilt.</p><div class="row" style="gap:8px"><button type="button" class="btn btn-secondary-solid s-pause-go" data-days="7" style="flex:1">1 week</button><button type="button" class="btn btn-secondary-solid s-pause-go" data-days="14" style="flex:1">2 weeks</button><button type="button" class="btn btn-secondary-solid s-pause-go" data-days="21" style="flex:1">3 weeks</button></div>`}
      </div>
      <button class="btn btn-ghost btn-block" id="s-reonboard" style="margin-top:12px">Re-run onboarding</button>
    </div>
        </div></div>
  </details>
  <details class="settings-fold settings-section settings-adv-group" data-k="advanced integrations plate bar activity health shoes data backup export apple watch wearable smartwatch"><summary>Advanced &amp; integrations</summary><div class="settings-fold-body settings-adv-body">
  <details class="settings-fold settings-section" id="settings-plates" data-k="plate barbell calculator load weight gym plates per side olympic metric kg lb"><summary>Bar load helper</summary><div class="settings-fold-body">
    ${(()=>{const m=useMetric();const hint=m?"Pairs per side for a standard kg set (25, 20, 15, 10, 5, 2.5, 1.25 kg).":"Pairs per side for a standard Olympic set (45, 35, 25, 10, 5, 2.5 lb).";const tot=m?"Target total (kg)":"Target total (lb)";const ph=m?"e.g. 102.5":"e.g. 225";const bi=m?`<option value="20" selected>20 kg</option><option value="15">15 kg</option><option value="10">10 kg technique</option><option value="0">No bar</option>`:`<option value="45" selected>45 lb</option><option value="35">35 lb</option><option value="20">20 lb technique</option><option value="0">No bar</option>`;const bl=m?"Bar (kg)":"Bar weight";return`<p style="font-size:12px;color:var(--text2);margin-bottom:10px">${hint}</p><div class="grid3"><div><label>${tot}</label><input type="number" id="pl-total" step="0.5" placeholder="${ph}" min="0"></div><div><label>${bl}</label><select id="pl-bar">${bi}</select></div><div style="align-self:end"><button type="button" class="btn btn-secondary-solid btn-block" id="pl-calc">Calculate</button></div></div>`})()}
    <div id="pl-out" style="font-size:13px;color:var(--text);margin-top:12px;line-height:1.45;font-weight:500"></div>
  </div></details>
  <details class="settings-fold settings-section" id="settings-health" data-k="health wearables apple google fit steps calories activity privacy clipboard manual sync metrics exercise"><summary>Activity &amp; health</summary><div class="settings-fold-body">
    <details class="info-accordion" style="margin-bottom:12px"><summary class="info-accordion-sum">Privacy &amp; data notice</summary><p style="font-size:12px;color:var(--text2);line-height:1.5;margin:8px 0 0">Browser PWAs cannot read Apple Health or Google Fit directly. Log activity here (or paste step counts). Nothing leaves this device except via Firebase sync or export. Walks and hikes also fit under Overview → <b style="color:var(--text)">Walks, hikes &amp; extras</b>.</p></details>
    <div class="settings-health-panel card" style="padding:14px;margin-bottom:14px;background:var(--surface);border:1px solid var(--border-lit)">
      <div style="font-size:12px;font-weight:600;margin-bottom:10px;color:var(--text)">Daily health log</div>
      <details class="info-accordion" style="margin:-4px 0 10px"><summary class="info-accordion-sum">How is this used?</summary><p style="font-size:11px;color:var(--text3);margin:8px 0 0;line-height:1.45">Optional totals for today. High activity can nudge run conditioning; very low days do the opposite.</p></details>
      <div class="grid3" style="gap:10px">
        <div><label>Active calories</label><input type="number" id="health-cal" placeholder="540" min="0"></div>
        <div><label>Exercise minutes</label><input type="number" id="health-exmin" placeholder="42" min="0"></div>
        <div><label>Steps</label><input type="number" id="health-steps" placeholder="9800" min="0"></div>
      </div>
      <button type="button" class="btn btn-ice btn-block" id="health-log-save" style="margin-top:12px">Save health entry</button>
    </div>
    <div class="step-goal-section">
      <div style="font-size:12px;font-weight:600;margin-bottom:6px">Step goal progress</div>
      ${stepGaugeHtml(todaySteps(),STEP_GOAL)}
      <div style="font-size:11px;color:var(--text3);margin-top:6px;margin-bottom:10px">Daily goal: <b style="color:var(--text)">${STEP_GOAL.toLocaleString()}</b> steps</div>
    </div>
    <div style="font-size:12px;font-weight:600;margin-bottom:6px">Quick steps</div>
    <p style="font-size:11px;color:var(--text3);margin-bottom:8px;line-height:1.45"><b style="color:var(--text)">Shortcut tip:</b> copy steps from Health or Fit, then paste here.</p>
    <label>Steps only (fast log)</label>
    <div class="row" style="gap:8px;margin-top:6px;flex-wrap:wrap"><input type="number" id="health-steps-quick" placeholder="e.g. 8420" style="max-width:160px"><button type="button" class="btn btn-sm btn-mint" id="health-steps-save">Save steps</button><button type="button" class="btn btn-sm btn-ghost" id="health-paste-steps">Paste clipboard</button></div>
  </div></details>
  <details class="settings-fold settings-section" data-k="shoes running shoe mileage tracker retire replace footwear" id="settings-shoes"><summary>Running shoes</summary><div class="settings-fold-body">
    <p style="font-size:12px;color:var(--text2);line-height:1.5;margin-bottom:12px">Register shoes and track mileage. We'll warn you when a pair exceeds 300 miles so you can replace them before injury risk increases.</p>
    <div class="grid2" style="gap:10px;margin-bottom:10px">
      <div><label>Shoe name</label><input type="text" id="shoe-name" placeholder="Nike Pegasus 41" maxlength="60"></div>
      <div><label>Brand (optional)</label><input type="text" id="shoe-brand" placeholder="Nike" maxlength="40"></div>
    </div>
    <div class="grid2" style="gap:10px;margin-bottom:10px">
      <div><label>Starting miles</label><input type="number" id="shoe-start-mi" min="0" step="1" value="0" placeholder="0"></div>
      <div style="align-self:end"><button type="button" class="btn btn-mint btn-block" id="shoe-add">Add shoe</button></div>
    </div>
    ${(S.shoes||[]).length?`<div style="margin-top:10px;font-size:11px;font-weight:600;color:var(--text3);margin-bottom:6px">Registered shoes</div>${(S.shoes||[]).map(s=>{const warn=s.miles>=300;return`<div class="shoe-mgmt-row ${warn?"shoe-warn":""}" data-sid="${s.id}"><div><span style="font-size:13px;font-weight:600;color:var(--text)">${s.name}</span>${s.brand?` <span style="font-size:10px;color:var(--text3)">${s.brand}</span>`:""}<div style="font-size:11px;color:${warn?"var(--red)":"var(--text2)"}">${Math.round(s.miles)} mi${warn?" — replace recommended ⚠️":""}${s.retired?" (retired)":""}</div></div><div class="row" style="gap:6px">${!s.retired?`<button type="button" class="btn btn-sm btn-ghost shoe-retire" data-sid="${s.id}">Retire</button>`:""}</div></div>`}).join("")}`:""}</div></details>
  <details class="settings-fold settings-section" data-k="data backup export import clear logs json csv" id="settings-data"><summary>Data &amp; backup</summary><div class="settings-fold-body">
    <p style="font-size:12px;color:var(--text2);margin-bottom:10px">Export a full backup of your training state, or import a saved JSON file from another device.</p>
    <div class="row settings-data-actions" style="flex-wrap:wrap;gap:8px"><button type="button" class="btn btn-ghost" id="s-clear">Clear logs</button><button type="button" class="btn btn-ghost" id="s-export">Export JSON</button><button type="button" class="btn btn-ghost" id="s-export-csv">Export CSV</button><button type="button" class="btn btn-cta" id="s-export-pdf">📄 PDF Report</button><button type="button" class="btn btn-ghost" id="s-import-btn">Import</button><input type="file" id="s-import-file" accept="application/json" style="display:none"></div>
  </div></details>
  <details class="settings-fold settings-section" data-k="healthkit apple health watch wearable shortcut ios bridge sync webhook fitness" id="settings-healthkit">
    <summary>Apple Health &amp; wearable bridge</summary>
    <div class="settings-fold-body">
      <div class="healthkit-bridge-card">
        <div class="healthkit-bridge-icon">🍎</div>
        <div class="healthkit-bridge-body">
          <div style="font-size:13px;font-weight:700;color:var(--text);margin-bottom:4px">Sync Apple Health → Hybrid Training</div>
          <p style="font-size:12px;color:var(--text2);line-height:1.5;margin-bottom:10px">Browser PWAs can't read Apple Health directly. Use an <b style="color:var(--text)">iOS Shortcut</b> to bridge the gap — it reads your Health data and pushes it into your Hybrid Training account automatically.</p>
        </div>
      </div>
      <div class="healthkit-steps">
        <div class="healthkit-step"><span class="healthkit-step-num">1</span><div><b style="color:var(--text)">Install the Shortcut</b><p style="font-size:11px;color:var(--text2);line-height:1.45;margin-top:2px">Tap the button below to add the "Hybrid Health Sync" Shortcut to your iPhone. It uses the Shortcuts app built into iOS 15+.</p></div></div>
        <div class="healthkit-step"><span class="healthkit-step-num">2</span><div><b style="color:var(--text)">Grant Health permissions</b><p style="font-size:11px;color:var(--text2);line-height:1.45;margin-top:2px">The Shortcut will ask to read Steps, Active Calories, and Exercise Minutes from Apple Health. Approve these to enable sync.</p></div></div>
        <div class="healthkit-step"><span class="healthkit-step-num">3</span><div><b style="color:var(--text)">Run daily or automate</b><p style="font-size:11px;color:var(--text2);line-height:1.45;margin-top:2px">Run the Shortcut manually, or use iOS Automations to trigger it at 9 PM every day. It writes steps, calories, and exercise minutes directly to your Hybrid Training Firebase account.</p></div></div>
      </div>
      <details class="info-accordion" style="margin:12px 0 10px"><summary class="info-accordion-sum">How it works (technical)</summary><div style="font-size:11px;color:var(--text3);line-height:1.5;padding:8px 0 0">
        <p>The Shortcut reads Health samples → formats them as JSON → sends an HTTPS POST to your Firebase project's Cloud Function endpoint (or Firestore REST API). The payload updates <code>hw/{your-uid}/healthSync</code> with today's metrics. The app merges these values on next load.</p>
        <p style="margin-top:6px"><b style="color:var(--text2)">Your Firebase UID:</b> <code id="healthkit-uid" style="user-select:all">${currentUser?currentUser.uid:"(sign in first)"}</code></p>
        <p style="margin-top:6px"><b style="color:var(--text2)">Project ID:</b> <code style="user-select:all">${(()=>{try{return getResolvedFirebaseConfig().projectId}catch{return"—"}})()}</code></p>
      </div></details>
      <button type="button" class="btn btn-cta btn-block" id="s-healthkit-guide" style="margin-bottom:8px">📲 View Shortcut setup guide</button>
      <button type="button" class="btn btn-ghost btn-sm btn-block" id="s-healthkit-copy-uid">Copy my Firebase UID</button>
    </div>
  </details>
  <details class="settings-fold settings-section" data-k="watch wearos apple watch smartwatch remote logging compact" id="settings-watch">
    <summary>Smartwatch remote logging</summary>
    <div class="settings-fold-body">
      <div style="font-size:12px;color:var(--text2);line-height:1.5;margin-bottom:10px">Log sets from your Apple Watch or WearOS watch using the ultra-compact watch interface. Open this URL on your watch's browser:</div>
      <div class="watch-url-box"><code id="watch-url" style="user-select:all;word-break:break-all">${typeof location!=="undefined"?location.origin+"/watch.html":"./watch.html"}</code></div>
      <button type="button" class="btn btn-ghost btn-sm btn-block" id="s-watch-copy-url" style="margin-top:8px">Copy watch URL</button>
      <p style="font-size:11px;color:var(--text3);margin-top:8px;line-height:1.45">The watch page uses the same Firebase account — sign in once and log sets with two taps. Designed for ~200px screens.</p>
    </div>
  </details>
  </div></details>`;
}
// ── Profile/body/app settings: Preact component (UI rebuild #2) ──
function buildProfileSettingsProps(){
  const p=S.profile,prefs=p.prefs||{};
  const wmOpts=[["auto","Auto"],["hourglass","Hourglass"],["glute_shelf","Glute Shelf"],["posture","Posture"],["pilates","Pilates"],["home","Home Sculpt"]];
  return{
    initial:{
      bench:String(massLbToField(p.bench1RM)),squat:String(massLbToField(p.squat1RM)),dead:String(massLbToField(p.dead1RM)),
      weight:String(massLbToField(p.weight)),goalWt:String(massLbToField(p.goalWt)),run:p.run4mi>0?mmss(p.run4mi):"",
      waist:p.waist?String(p.waist):"",hips:p.hips?String(p.hips):"",shoulders:p.shoulders?String(p.shoulders):"",
      bodyFat:p.bodyFat?String(p.bodyFat):"",neck:p.neckCirc?String(p.neckCirc):"",age:p.age?String(p.age):"",
      sex:p.sex||"male",lifeStage:prefs.lifeStage||"general",womenMode:prefs.womenMode||"auto",
      equipment:prefs.equipment||"gym",style:prefs.style||"balanced",units:prefs.units||"imperial",
      quick:Number(prefs.quickSessionMin)>0?"15":"0",
      light:(prefs.appearance||"dark")==="light",oled:!!prefs.oledMode,uiMode:uiModePref(),accent:accentPref(),
      audioCues:!!prefs.audioCues,altitude:!!prefs.altitudeTraining,biometric:!!localStorage.getItem("hw-webauthn-cred"),shareMaxes:prefs.shareMaxesWithPartners!==false,tabSwipe:prefs.tabSwipe!==false
    },
    massLabel:massUnitLabel(),isFemale:p.sex==="female",biometricAvailable:typeof window!=="undefined"&&!!window.PublicKeyCredential,
    womenModeOptions:wmOpts,adapt:{bench:S.adapt.bench,squat:S.adapt.squat,dead:S.adapt.dead,run:S.adapt.run},
    actions:{save:applyProfileSettings,applyAppearance:applyProfileAppearance,applyAccent:applyProfileAccent,applyUiMode:applyProfileUiMode,applyUnits:applyProfileUnits,setAudioCues:setProfileAudio,setAltitude:setProfileAltitude,setBiometric:setProfileBiometric,resetAdaptation:resetProfileAdaptation}
  };
}
function mountProfileSettingsTab(){const c=document.getElementById("settings-profile-mount");if(c)mountProfileSettings(c,buildProfileSettingsProps());}
async function applyProfileSettings(form){
  S.profile.bench1RM=massFieldToLb(form.bench)||S.profile.bench1RM;
  S.profile.squat1RM=massFieldToLb(form.squat)||S.profile.squat1RM;
  S.profile.dead1RM=massFieldToLb(form.dead)||S.profile.dead1RM;
  S.profile.weight=massFieldToLb(form.weight)||S.profile.weight;
  S.profile.goalWt=massFieldToLb(form.goalWt)||S.profile.goalWt;
  S.profile.waist=Number(form.waist)||0;S.profile.hips=Number(form.hips)||0;S.profile.shoulders=Number(form.shoulders)||0;
  S.profile.bodyFat=Number(form.bodyFat)||0;S.profile.neckCirc=Number(form.neck)||0;S.profile.age=Number(form.age)||S.profile.age;
  S.profile.sex=form.sex;
  const appearance=form.light?"light":"dark",units=form.units==="metric"?"metric":"imperial";
  const _prefs={...(S.profile.prefs||{}),lifeStage:form.lifeStage,womenMode:form.womenMode||((S.profile.prefs||{}).womenMode||"auto"),equipment:form.equipment,style:form.style,appearance,units,quickSessionMin:Number(form.quick)||0,audioCues:!!form.audioCues,altitudeTraining:!!form.altitude,oledMode:!!form.oled,shareMaxesWithPartners:!!form.shareMaxes,tabSwipe:!!form.tabSwipe};
  _prefs.uiMode=form.uiMode==="coached"?"coached":"pro";
  _prefs.accentTheme=ACCENT_THEMES.includes(form.accent)?form.accent:"ember";
  delete _prefs.womenSimpleUi;
  S.profile.prefs=_prefs;
  const r=parseMM(form.run);if(r>0)S.profile.run4mi=r;
  const ps=document.getElementById("s-pstart");if(ps){const v=(ps.value||"").trim();if(/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(parseIsoNoon(v).getTime()))S.program.start=v}
  await persist();applyVisualTheme(false);render();toast("Saved");
}
async function applyProfileAppearance(light,oled){S.profile.prefs={...(S.profile.prefs||{}),appearance:light?"light":"dark",oledMode:!!oled};await persist();applyVisualTheme(false);}
async function applyProfileAccent(a){S.profile.prefs={...(S.profile.prefs||{}),accentTheme:ACCENT_THEMES.includes(a)?a:"ember"};await persist();applyVisualTheme(false);}
async function applyProfileUiMode(m){const v=m==="coached"?"coached":"pro";S.profile.prefs={...(S.profile.prefs||{}),uiMode:v};await persist();render();toast(v==="coached"?"Coached mode — simpler screens, plain language.":"Pro mode — full data density.");}
async function applyProfileUnits(units){S.profile.prefs={...(S.profile.prefs||{}),units:units==="metric"?"metric":"imperial"};await persist();render();toast("Units updated");}
async function setProfileAudio(v){S.profile.prefs={...(S.profile.prefs||{}),audioCues:!!v};await persist();toast(v?"Audio cues enabled":"Audio cues disabled");}
async function setProfileAltitude(v){S.profile.prefs={...(S.profile.prefs||{}),altitudeTraining:!!v};await persist();toast(v?"Altitude adjustment enabled — run paces +5%":"Altitude adjustment disabled");}
async function setProfileBiometric(v){if(v){const ok=await webAuthnRegister();toast(ok?"Biometric lock enabled":"Biometric not available on this device");return!!ok}localStorage.removeItem("hw-webauthn-cred");toast("Biometric lock removed");return false}
async function resetProfileAdaptation(){const ok=await showCustomModal("Reset adaptation?","Reset all multipliers to 1.000? Prescribed loads and run pace will change until your logs move them again.",{confirmLabel:"Reset"});if(!ok)return;const prev={...S.adapt};S.adapt={bench:1,squat:1,dead:1,run:1,setsBonus:{bench:0,squat:0,dead:0},runRestAdj:0};await persist();render();toast("Adaptation reset",{undo:()=>{S.adapt=prev;persist();render()}});}
function bindSettings(){
  {
    const open=new Set(JSON.parse(sessionStorage.getItem("hw-open-folds")||"[]"));
    document.querySelectorAll("#you-inner details.settings-fold").forEach(d=>{
      const key=((d.querySelector("summary")||{}).textContent||"").trim();
      if(open.has(key))d.open=true;
      d.addEventListener("toggle",()=>{
        if(d.open)open.add(key);else open.delete(key);
        sessionStorage.setItem("hw-open-folds",JSON.stringify([...open]));
      });
    });
  }
  mountProfileSettingsTab();
  const fil=document.getElementById("s-filter");
  function applySettingsFilter(){
    const root=document.getElementById("you-inner");
    if(!root||!fil)return;
    const q=fil.value.toLowerCase().trim();
    const all=[...root.querySelectorAll(".settings-section")];
    if(!q.length){all.forEach(sec=>sec.classList.remove("hidden"));return;}
    const blob=sec=>((sec.dataset.k||"")+" "+(sec.textContent||"")).toLowerCase();
    const matched=new Set(all.filter(sec=>blob(sec).includes(q)));
    all.forEach(sec=>{
      let ok=matched.has(sec);
      if(!ok){
        let p=sec.parentElement;
        while(p){
          if(p.classList&&p.classList.contains("settings-section")&&matched.has(p)){ok=true;break}
          p=p.parentElement;
        }
      }
      if(!ok)ok=[...sec.querySelectorAll(".settings-section")].some(sub=>matched.has(sub));
      sec.classList.toggle("hidden",!ok);
      if(ok&&q.length){if(sec.tagName==="DETAILS")sec.open=true;let pa=sec.parentElement;while(pa){if(pa.tagName==="DETAILS")pa.open=true;pa=pa.parentElement;}}
    });
  }
  if(fil){fil.oninput=applySettingsFilter;if(fil.value.trim())applySettingsFilter()}
  bindMmssPaceInput(document.getElementById("s-run"));
  const hsq=document.getElementById("health-steps-save"),hst=document.getElementById("health-steps-quick"),hpa=document.getElementById("health-paste-steps");
  const hls=document.getElementById("health-log-save"),hcal=document.getElementById("health-cal"),hex=document.getElementById("health-exmin"),hst2=document.getElementById("health-steps");
  if(hls&&hcal&&hex&&hst2)hls.onclick=async()=>{const cal=Number(hcal.value)||0,exMin=Number(hex.value)||0,steps=Number(hst2.value)||0;if(cal<=0&&exMin<=0&&steps<=0){toast("Enter at least one of calories, exercise minutes, or steps.");return}const snap=S.healthLog.slice(),ar=S.adapt.run;S.healthLog.push({date:iso(),cal,exMin,steps});S.healthLog=S.healthLog.slice(-120);if(steps>=500){if(steps>10500)S.adapt.run=clamp(S.adapt.run+0.01,.85,1.2);if(steps<3500)S.adapt.run=clamp(S.adapt.run-0.01,.85,1.2)}if(exMin>=50)S.adapt.run=clamp(S.adapt.run+0.005,.85,1.2);if(exMin>0&&exMin<15)S.adapt.run=clamp(S.adapt.run-0.005,.85,1.2);hcal.value="";hex.value="";hst2.value="";await persist();render();toast("Health entry saved",{undo:()=>{S.healthLog=snap;S.adapt.run=ar;persist();render()}})};
  if(hsq&&hst)hsq.onclick=async()=>{const steps=Number(hst.value)||0;if(steps<500){toast("Enter a realistic step count (500+).");return}const snap=S.healthLog.slice(),ar=S.adapt.run;S.healthLog.push({date:iso(),cal:0,exMin:0,steps});S.healthLog=S.healthLog.slice(-120);if(steps>10500)S.adapt.run=clamp(S.adapt.run+0.01,.85,1.2);if(steps<3500)S.adapt.run=clamp(S.adapt.run-0.01,.85,1.2);hst.value="";await persist();render();toast("Steps saved",{undo:()=>{S.healthLog=snap;S.adapt.run=ar;persist();render()}})};
  if(hpa&&hst)hpa.onclick=async()=>{try{const t=await navigator.clipboard.readText();const n=parseInt(String(t).replace(/[^0-9]/g,""),10);if(n>=500)hst.value=String(n);else toast("Clipboard did not look like a step count.")}catch{toast("Allow clipboard access or type steps manually.")}};
  const plBtn=document.getElementById("pl-calc"),plOut=document.getElementById("pl-out");
  if(plBtn&&plOut)plBtn.onclick=()=>{const total=Number(document.getElementById("pl-total").value)||0,bar=Number(document.getElementById("pl-bar").value)||(useMetric()?20:45);const o=runPlateCalc(total,bar);if(o.err){plOut.textContent=o.err;return}plOut.textContent=o.text};
  const so=document.getElementById("s-signout");if(so)so.onclick=async()=>{const ok=await showCustomModal("Sign out?","You can sign back in later. Local data on this device stays until you clear it.",{confirmLabel:"Sign out"});if(ok)doSignOut()};
       {const sp=document.getElementById("s-plan"),ppm=document.getElementById("plan-preview-mount");if(sp&&ppm)sp.onchange=()=>{ppm.innerHTML=planPreviewHtml(Number(sp.value)||0);};}
       document.getElementById("s-plan-save").onclick=async()=>{const next=Number(document.getElementById("s-plan").value);const nm=PLANS[next].name;const ok=await showCustomModal("Switch plan?",`Change to <b>${nm}</b>? Week alignment stays the same; review Plan when ready.`,{confirmLabel:"Switch"});if(!ok)return;S.planId=next;const ps=document.getElementById("s-pstart");if(ps){const v=(ps.value||"").trim();if(/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(parseIsoNoon(v).getTime()))S.program.start=v}await persist();render();toast("Switched to: "+nm)};
  const sTrial=document.getElementById("s-trial-plan");
  if(sTrial)sTrial.onclick=async()=>{const next=Number(document.getElementById("s-plan").value);const nm=PLANS[next].name;const ok=await showCustomModal("Start 1-week trial?",`Your current program (Week ${S.program.week}) will be parked and can be resumed anytime. You'll start <b>${nm}</b> from Week 1.`,{confirmLabel:"Start trial"});if(!ok)return;startTrialProgram(next);await persist();render();toast("Trial started — previous program parked.")};
  const sPark=document.getElementById("s-park-program");
  if(sPark)sPark.onclick=async()=>{const ok=await showCustomModal("Park program?",`Save your current progress (Week ${S.program.week}) and park it. You can resume it later from the parked list.`,{confirmLabel:"Park"});if(!ok)return;parkCurrentProgram();await persist();render();toast("Program parked.")};
  document.querySelectorAll(".parked-resume").forEach(btn=>{btn.onclick=async()=>{const pp=(S.parkedPrograms||[]).find(p=>p.id===btn.dataset.pid);if(!pp)return;const ok=await showCustomModal("Resume program?",`Resume <b>${pp.label}</b>? Your current program will be parked automatically.`,{confirmLabel:"Resume"});if(!ok)return;resumeParkedProgram(pp.id);await persist();render();toast("Program resumed.")}});
  document.querySelectorAll(".parked-delete").forEach(btn=>{btn.onclick=async()=>{const pp=(S.parkedPrograms||[]).find(p=>p.id===btn.dataset.pid);if(!pp)return;const ok=await showCustomModal("Delete parked program?",`Permanently delete <b>${pp.label}</b>? This cannot be undone — ${(pp.logs||[]).length} logs will be lost.`,{confirmLabel:"Delete",cancelLabel:"Keep it"});if(!ok)return;S.parkedPrograms=(S.parkedPrograms||[]).filter(p=>p.id!==btn.dataset.pid);await persist();render();toast("Parked program deleted.")}});
  document.getElementById("s-reonboard").onclick=async()=>{const ok=await showCustomModal("Re-run onboarding?","Your logs stay saved, but you'll step through goals and schedule again.",{confirmLabel:"Re-run"});if(!ok)return;S.profile.onboarded=false;save();showOnboarding()};
  document.querySelectorAll(".s-pause-go").forEach(b=>b.onclick=async()=>{const days=Number(b.dataset.days)||7;const ok=await showCustomModal("Pause program?",`Freeze your block for ${days} days. Your schedule shifts forward — nothing counts as missed, and you resume right where you are now.`,{confirmLabel:"Pause"});if(ok)pauseProgram(days);});
  {const r=document.getElementById("s-pause-resume");if(r)r.onclick=()=>resumeProgramNow();}
  {const ron=document.getElementById("s-reminders-on");if(ron)ron.onclick=async()=>{try{const p=await Notification.requestPermission();if(p==="granted"){S.profile.prefs={...(S.profile.prefs||{}),reminders:true};await persist();render();toast("Reminders on.");maybeTrainingReminder();}else toast("Notifications blocked by the browser.");}catch(e){toast("Notifications unavailable here.");}};}
  {const roff=document.getElementById("s-reminders-off");if(roff)roff.onclick=async()=>{S.profile.prefs={...(S.profile.prefs||{}),reminders:false};await persist();render();toast("Reminders off.");};}
  document.getElementById("s-clear").onclick=async()=>{const ok=await showCustomModal("Clear all data?","Delete all workout logs and weight history? Use undo in the toast or a backup to restore.",{confirmLabel:"Clear everything"});if(!ok)return;const logs=S.logs.slice(),ev=Array.isArray(S.events)?S.events.slice():[],wl=S.weightLog.slice(),ad={...S.adapt};S.events=[];S.logs=[];S.weightLog=[];S.adapt={bench:1,squat:1,dead:1,run:1,setsBonus:{bench:0,squat:0,dead:0},runRestAdj:0};await persist();render();toast("Logs cleared.",{undo:()=>{S.events=ev;S.logs=logs;S.weightLog=wl;S.adapt=ad;persist();render()},duration:7200})};
  const shoeAdd=document.getElementById("shoe-add");
  if(shoeAdd)shoeAdd.onclick=async()=>{
    const name=(document.getElementById("shoe-name")?.value||"").trim();
    if(!name){toast("Enter a shoe name.");return}
    const brand=(document.getElementById("shoe-brand")?.value||"").trim();
    const startMi=Number(document.getElementById("shoe-start-mi")?.value)||0;
    if(!Array.isArray(S.shoes))S.shoes=[];
    const id=(typeof crypto!=="undefined"&&crypto.randomUUID)?crypto.randomUUID():("shoe_"+Date.now());
    S.shoes.push({id,name,brand,addedDate:iso(),miles:startMi,retired:false});
    await persist();render();toast(`${name} added`);
  };
  document.querySelectorAll(".shoe-retire").forEach(b=>{b.onclick=async()=>{
    const shoe=(S.shoes||[]).find(s=>s.id===b.dataset.sid);
    if(!shoe)return;
    const ok=await showCustomModal("Retire shoe?",`Retire <b>${shoe.name}</b> (${Math.round(shoe.miles)} mi)? It won't appear in the run picker anymore.`,{confirmLabel:"Retire"});
    if(!ok)return;
    shoe.retired=true;
    await persist();render();toast(`${shoe.name} retired`);
  }});
  document.getElementById("s-export").onclick=()=>{const b=new Blob([JSON.stringify(S,null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="hybrid-warrior-backup.json";a.click()};
  const pdfBtn=document.getElementById("s-export-pdf");
  if(pdfBtn)pdfBtn.onclick=()=>generateProgressPdf();
  const csvBtn=document.getElementById("s-export-csv");
  if(csvBtn)csvBtn.onclick=()=>{
    const esc=(v)=>`"${String(v??"").replace(/"/g,'""')}"`;
    const logsHead=["type","date","week","exercise","planned_sets","planned_reps","planned_weight","actual_sets","actual_reps","actual_weight","outcome","score","note"];
    const logsRows=(S.logs||[]).map(l=>["log",l.date,l.week,l.exercise,l.tS,l.tR,l.tW,l.aS,l.aR,l.aW,l.outcome,l.score,l.note||""]);
    const healthHead=["type","date","active_calories","exercise_minutes","steps"];
    const healthRows=(S.healthLog||[]).map(h=>["health",h.date,h.cal||0,h.exMin||0,h.steps||0]);
    const lines=[logsHead.join(","),...logsRows.map(r=>r.map(esc).join(",")),"",healthHead.join(","),...healthRows.map(r=>r.map(esc).join(","))];
    const b=new Blob([lines.join("\n")],{type:"text/csv;charset=utf-8"});
    const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="hybrid-training-export.csv";a.click();
  };
  document.getElementById("s-import-btn").onclick=()=>document.getElementById("s-import-file").click();
  document.getElementById("s-import-file").onchange=async ev=>{const f=ev.target.files[0];if(!f)return;try{const raw=JSON.parse(await f.text());const err=validateImportSchema(raw);if(err){toast("Import rejected: "+err);return}const prev=structuredClone(S);S=merge(structuredClone(DEF),raw);trimStaleSkipped(S);normalizeProgramStart(S);await persist();render();toast("Imported state — validated.",{undo:()=>{S=prev;persist();render()},duration:7200})}catch{toast("Invalid JSON file")}};
  const hkGuide=document.getElementById("s-healthkit-guide");
  if(hkGuide)hkGuide.onclick=()=>showCustomModal("📲 iOS Shortcut Setup",`<div style="font-size:12px;line-height:1.6;text-align:left"><p style="margin-bottom:8px"><b>Step 1:</b> Open Safari on your iPhone and navigate to:</p><p style="margin-bottom:8px;padding:6px 10px;background:var(--bg);border-radius:var(--radius-sm);font-family:monospace;font-size:11px;word-break:break-all">icloud.com/shortcuts (search "Health to Firebase")</p><p style="margin-bottom:8px"><b>Step 2:</b> Or create a new Shortcut manually:</p><ol style="margin:0 0 8px 16px;padding:0"><li>Add action: <b>Find Health Samples</b> (Steps, Active Energy, Exercise Time)</li><li>Add action: <b>Get Contents of URL</b><br>Method: POST<br>URL: <code>https://firestore.googleapis.com/v1/projects/${(()=>{try{return getResolvedFirebaseConfig().projectId}catch{return"YOUR_PROJECT"}})()}/databases/(default)/documents/hw/${currentUser?currentUser.uid:"YOUR_UID"}/healthSync/daily</code></li><li>Set body to JSON with keys: steps, calories, exerciseMin, date</li></ol><p style="margin-bottom:8px"><b>Step 3:</b> Create an iOS Automation to run daily at 9 PM for hands-free sync.</p><p style="font-size:11px;color:var(--text3)">Your UID and project ID are shown in Settings → Apple Health & wearable bridge.</p></div>`,{confirmLabel:"Got it",cancelLabel:"Close"});
  const hkCopy=document.getElementById("s-healthkit-copy-uid");
  if(hkCopy)hkCopy.onclick=()=>{const uid=currentUser?currentUser.uid:"";if(!uid){toast("Sign in first to get your UID.");return}navigator.clipboard.writeText(uid).then(()=>toast("Firebase UID copied!")).catch(()=>toast("Couldn't copy — check permissions."))};
  const watchCopy=document.getElementById("s-watch-copy-url");
  if(watchCopy)watchCopy.onclick=()=>{const url=typeof location!=="undefined"?location.origin+"/watch.html":"./watch.html";navigator.clipboard.writeText(url).then(()=>toast("Watch URL copied!")).catch(()=>toast("Couldn't copy — check permissions."))};
}

// ═══════════════════════════════════════════════════════════
//  PDF LOADER
// ═══════════════════════════════════════════════════════════
async function ensurePdf(){if(pdfLib)return;pdfLib=await import("https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.5.136/pdf.min.mjs");pdfLib.GlobalWorkerOptions.workerSrc="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.5.136/pdf.worker.min.mjs"}
async function getPdf(n,s){await ensurePdf();if(pdfCache.has(n))return pdfCache.get(n);const d=await pdfLib.getDocument(s).promise;pdfCache.set(n,d);return d}

// ═══════════════════════════════════════════════════════════
//  MASTER RENDER
// ═══════════════════════════════════════════════════════════
function maybeShowMissWelcome(){
  if(!coachedModeOn()||!S.profile.onboarded)return;
  const m=oldestUnresolvedMiss();
  if(!m)return;
  if(document.querySelector(".miss-welcome-overlay")){
    return;
  }
  const key="hw-miss-welcome-"+iso();
  if(sessionStorage.getItem(key))return;
  const ob=document.getElementById("obScreen");
  if(ob&&ob.classList.contains("show"))return;
  const auth=document.getElementById("authScreen");
  if(auth&&auth.style.display!=="none"&&getComputedStyle(auth).display!=="none")return;
  const app=document.getElementById("app");
  if(!app||getComputedStyle(app).display==="none")return;
  const pl=rollingPlanForDate(m.date);
  const focus=(pl.focus||"Training").split("·")[0].trim().slice(0,56);
  const wrap=document.createElement("div");
  wrap.className="miss-welcome-overlay";
  wrap.setAttribute("role","dialog");
  wrap.setAttribute("aria-modal","true");
  wrap.setAttribute("aria-labelledby","miss-welcome-title");
  wrap.innerHTML=`<div class="miss-welcome-card"><h3 id="miss-welcome-title">Missed ${m.dayName}</h3><p>Want to do the <b>${m.date}</b> session now, or skip it for this block?</p><p style="font-size:12px;color:var(--text3);margin-bottom:0;line-height:1.45">${focus}${pl.exs.length?` · ${pl.exs.length} exercise${pl.exs.length!==1?"s":""}`:""}</p><div class="miss-welcome-actions"><button type="button" class="btn btn-cta" id="mw-do">Do this workout</button><button type="button" class="btn btn-secondary-solid" id="mw-skip">Skip this session</button><button type="button" class="btn btn-ghost" id="mw-later">Not now</button></div></div>`;
  document.body.appendChild(wrap);
  const done=()=>{sessionStorage.setItem(key,"1");wrap.remove()};
  const btnDo=wrap.querySelector("#mw-do");
  const btnSkip=wrap.querySelector("#mw-skip");
  const btnLater=wrap.querySelector("#mw-later");
  if(btnDo)btnDo.onclick=()=>{
    done();trainSessionDate=m.date;tab=TAB_TRAIN;trainSub="workout";render()
  };
  if(btnSkip)btnSkip.onclick=async()=>{
    ensureScheduleAdjust().missChoices[m.date]={choice:"skip"};await persist();done();render()
  };
  if(btnLater)btnLater.onclick=()=>{
    done()
  };
}
let _prevTab=null;
function render(){
  try{
    autoWeek();
    normalizeTabs();
    applyVisualTheme(document.getElementById("obScreen")&&document.getElementById("obScreen").classList.contains("show"));
    renderNav();
    const app=document.getElementById("app");
    const tabChanged=_prevTab!==null&&_prevTab!==tab;
    _prevTab=tab;
    if(tab!==TAB_TRAIN&&powerFocusOn){powerFocusOn=false;document.body.classList.remove("power-focus")}
    if(!socialViewActive()&&typeof stopSocialSubs==="function")stopSocialSubs();
    let html,bindFn;
    if(tab===TAB_TRAIN){html=`<div class="pane show" id="p-train">${renderTrain()}</div>`;bindFn=bindTrain}
    else if(tab===TAB_PLAN){
      const planClass=[coachedModeOn()?"plan-simple":"",planCompactOn()?"plan-compact":""].filter(Boolean).join(" ");
      html=`<div class="pane show ${planClass}" id="p-plan">${renderPlanTab()}</div>`;
      bindFn=bindPlanTab;
    }
    else if(tab===TAB_PROGRESS){html=`<div class="pane show" id="p-progress">${renderProgressTab()}</div>`;bindFn=bindProgressTab}
    else{html=`<div class="pane show" id="p-you">${renderYou()}</div>`;bindFn=bindYou}
    if(tabChanged){
      const old=app.firstElementChild;
      if(old){old.classList.add("fade-exit");old.addEventListener("transitionend",()=>old.remove(),{once:true})}
    }
    const frag=document.createDocumentFragment();
    const tpl=document.createElement("template");
    tpl.innerHTML=html;
    frag.appendChild(tpl.content);
    if(tabChanged){
      const newPane=frag.querySelector(".pane");
      if(newPane)newPane.classList.add("fade-enter");
    }
    app.replaceChildren(frag);
    if(tabChanged){
      const entered=app.querySelector(".fade-enter");
      if(entered)requestAnimationFrame(()=>requestAnimationFrame(()=>entered.classList.remove("fade-enter")));
    }
    bindFn();
    const psw=sessionStorage.getItem("hw-plan-scroll-wk");
    if(psw&&tab===TAB_PLAN){sessionStorage.removeItem("hw-plan-scroll-wk");requestAnimationFrame(()=>{document.querySelector(`#p-plan .pw-head[data-w="${psw}"]`)?.scrollIntoView({behavior:"smooth",block:"start"})})}
    const hs=sessionStorage.getItem("hw-scroll");if(hs){sessionStorage.removeItem("hw-scroll");scrollToHashAfterRender(hs)}
    if(sessionStorage.getItem("ease-open")==="1"){sessionStorage.removeItem("ease-open");requestAnimationFrame(()=>document.getElementById("train-ease-wiz")?.classList.add("show"))}
    maybeShowMissWelcome();
    updateGlobalFabVisibility();
  }catch(err){
    const e=document.getElementById("authErr");
    if(e){e.textContent=`render failed: ${err&&err.message?err.message:"unknown"}`;e.classList.add("show")}
    throw err;
  }
}

// ═══════════════════════════════════════════════════════════
//  BOOT
// ═══════════════════════════════════════════════════════════
function isThemePreviewHost(){
  const h=(location.hostname||"").toLowerCase();
  return h==="localhost"||h==="127.0.0.1"||h==="[::1]";
}
/** Local dev only: e.g. http://127.0.0.1:8080/index.html?themePreview=coached&accent=ocean — previews UI modes/accents without Firebase (does not save profile). Legacy female/male values map to coached/pro. */
function tryThemePreviewBoot(){
  if(!isThemePreviewHost())return false;
  const q=new URLSearchParams(location.search);
  const t=(q.get("themePreview")||"").toLowerCase();
  if(!t)return false;
  const coached=t==="coached"||t==="female"||t==="feminine"||t==="woman"||t==="simple";
  const pro=t==="pro"||t==="male"||t==="masculine"||t==="man";
  const onboard=t==="onboarding"||t==="ob";
  if(!coached&&!pro&&!onboard)return false;
  if(onboard){
    S.profile.onboarded=false;
    const auth=document.getElementById("authScreen");if(auth)auth.style.display="none";
    showOnboarding();
    return true;
  }
  S.profile.onboarded=true;
  const acc=(q.get("accent")||"").toLowerCase();
  S.profile.prefs={...(S.profile.prefs||{}),uiMode:coached?"coached":"pro",accentTheme:ACCENT_THEMES.includes(acc)?acc:"ember"};
  const auth=document.getElementById("authScreen");if(auth)auth.style.display="none";
  const ob=document.getElementById("obScreen");if(ob)ob.classList.remove("show");
  const nav=document.getElementById("mainNav");if(nav)nav.style.display="";
  const appEl=document.getElementById("app");if(appEl)appEl.style.display="";
  applyVisualTheme(false);
  const routeTab=tabFromHash();if(routeTab)tab=routeTab;
  window.addEventListener("hashchange",()=>{closeTransientOverlays();const t=tabFromHash();if(t){tab=t;render();}});
  render();
  return true;
}
function initRestBarDock(){/* retired: the session player owns rest timing (phase 7+) */}
export async function bootstrapApp(){
  setTimeout(()=>{try{maybeTrainingReminder()}catch(e){}},4000);
  initRestBarDock();
  bindGlobalSearch();
  bindGlobalFab();
  bindAppSwipeNav();
  const sk=document.getElementById("skip-main");
  if(sk)sk.addEventListener("click",()=>{requestAnimationFrame(()=>{const a=document.getElementById("app");if(a)try{a.focus()}catch{}})});
  if(tryThemePreviewBoot())return;
  applyVisualTheme(true);
  try{
    bindAuthUI();
  }catch(err){
    throw err;
  }
  // Partner deep-link (QR / shared link): capture #join=CODE, then route to Train.
  const _jm=(location.hash||"").match(/[#&]join=([A-Za-z0-9-]+)/i);
  if(_jm){pendingPartnerJoin=_jm[1];try{history.replaceState(null,"","#"+TAB_TRAIN)}catch(e){location.hash=TAB_TRAIN}}
  if(!location.hash)location.hash=TAB_YOU;
  const routeTab=tabFromHash();
  if(routeTab)tab=routeTab;
  window.addEventListener("hashchange",()=>{closeTransientOverlays();const t=tabFromHash();if(t){tab=t;render();}});
  window.addEventListener("online",()=>{
    const ind=document.getElementById("navSyncInd");
    if(ind){ind.className="nav-sync-indicator online";ind.textContent="●";ind.title="Synced"}
    if(currentUser){toast("Back online — syncing.");cloudPush()}
    render();
  });
  window.addEventListener("offline",()=>{
    const ind=document.getElementById("navSyncInd");
    if(ind){ind.className="nav-sync-indicator offline";ind.textContent="○";ind.title="Offline"}
    render();
  });
  const cfg=getResolvedFirebaseConfig();
  if(cfg){
    try{showAuthLoading();await initFB(cfg);fbAuth.onAuthStateChanged(u=>{if(u)enterApp(u);else{offlineMode=false;showAuthLogin()}})}
    catch(err){
      showAuthSetup()}
  }
  else{showAuthLogin();showAuthErr("Missing Firebase config. Add window.__HYBRID_FIREBASE_CONFIG__ in index.html.");}
  if("serviceWorker" in navigator && (location.protocol==="https:" || location.hostname==="localhost")){
    navigator.serviceWorker.register("./sw.js").then((reg)=>{
      try{reg.update()}catch{}
      if(reg.waiting)reg.waiting.postMessage({type:"SKIP_WAITING"});
      reg.addEventListener("updatefound",()=>{
        const nw=reg.installing;
        if(!nw)return;
        nw.addEventListener("statechange",()=>{
          if(nw.state==="installed"&&navigator.serviceWorker.controller)nw.postMessage({type:"SKIP_WAITING"});
        });
      });
      navigator.serviceWorker.addEventListener("controllerchange",()=>{
        location.reload();
      },{once:true});
    }).catch(()=>{});
  }
  setInterval(()=>{const p=document.getElementById("navPill");if(p){const w=S.program.week;p.textContent=`Week ${w}/13 · ${phaseName(w)}`}},6e4);
  updateGlobalFabVisibility();
}

// Restored from pre-module-split workout_tracker.html (program engine).
function applyWomenBlueprint(out,slot,w){
  if(womenBlueprintMode()==="none")return out;
  const mode=womenBlueprintMode();
  const tier=womenBaselineTier();
  const quick=(S.profile.prefs||{}).style==="burner"||S.schedule.sessionMin<=35;
  const life=(S.profile.prefs||{}).lifeStage||"general";
  const isHome=(S.profile.prefs||{}).equipment==="home"||mode==="home";
  const dn=w===4||w===8?" (DELOAD)":"";
  const phase=w<=4?"foundation":w<=8?"build":w<=12?"intensify":"test";
  const phaseSetBoost=phase==="build"?1:phase==="intensify"?1:0;
  const phaseRepShift=phase==="foundation"?2:phase==="intensify"?-2:phase==="test"?-1:0;
  const phaseLoad=phase==="foundation"?0.92:phase==="build"?1:phase==="intensify"?1.08:0.96;
  const isDeload=w===4||w===8;
  const roundSets=Math.max(2,(quick?2:(tier==="advanced"?4:3))+phaseSetBoost-(isDeload?1:0));
  const repMain=Math.max(8,(tier==="advanced"?12:15)+phaseRepShift);
  const repHigh=Math.max(10,(tier==="advanced"?15:20)+phaseRepShift);
  const squatBase=Math.max(10,r5((S.profile.squat1RM||95)*0.15));
  const hingeBase=Math.max(20,r5((S.profile.dead1RM||135)*0.35));
  const rowBase=Math.max(12,r5((S.profile.bench1RM||95)*0.4));

  const block={
    glute:[{eid:"hip_thrust",sets:roundSets,reps:repMain,target:hingeBase,unit:"lb/band",reason:"Glute shelf mass builder"},
      {eid:"fire_hydrant",sets:roundSets,reps:repHigh,target:0,unit:"BW/band",reason:"Glute medius and side booty"},
      {eid:"clamshell",sets:roundSets,reps:repHigh,target:0,unit:"BW/band",reason:"Hip stability and outer glute"},
      {eid:"donkey_kick",sets:roundSets,reps:repHigh,target:0,unit:"BW/band",reason:"Round glute shape"},
      {eid:"side_leg_raise",sets:roundSets,reps:repHigh,target:0,unit:"BW/band",reason:"Hip-dip and abductors"}],
    backArms:[{eid:"row",sets:roundSets,reps:repMain,target:rowBase,unit:"lb/hand",reason:"Hourglass V-taper width"},
      {eid:"cross_press",sets:roundSets,reps:repMain,target:10,unit:"lb/hand",reason:"Back + arm sculpt"},
      {eid:"face_pull",sets:roundSets,reps:repHigh,target:0,unit:"band",reason:"Posture and rounded-shoulder fix"},
      {eid:"chest_sweep",sets:roundSets,reps:repHigh,target:5,unit:"lb/hand",reason:"Long and lean arm tone"},
      {eid:"champagne",sets:roundSets,reps:repHigh,target:5,unit:"lb/hand",reason:"Shoulder definition"}],
    abs:[{eid:"kb_around",sets:roundSets,reps:repMain,target:10,unit:"lb",reason:"Deep core anti-rotation"},
      {eid:"suitcase",sets:roundSets,reps:35,target:12,unit:"sec/side",reason:"Oblique and waistline control"},
      {eid:"db_leg_raise",sets:roundSets,reps:repMain,target:0,unit:"BW",reason:"Lower belly control"},
      {eid:"toe_tap",sets:roundSets,reps:repHigh,target:0,unit:"BW",reason:"DR-friendly deep core"},
      {eid:"plank",sets:roundSets,reps:40,target:0,unit:"sec",reason:"Corset stability"}],
    medball:[{eid:"medball_circuit",sets:roundSets,reps:45,target:0,unit:"sec",reason:"Full body medball power"},
      {eid:"air_squat",sets:roundSets,reps:repHigh,target:0,unit:"BW",reason:"Metabolic lower-body burn"},
      {eid:"suitcase",sets:roundSets,reps:30,target:12,unit:"sec/side",reason:"Core under fatigue"},
      {eid:"chest_sweep",sets:roundSets,reps:repHigh,target:5,unit:"lb/hand",reason:"Upper body toning"},
      {eid:"toe_tap",sets:roundSets,reps:repHigh,target:0,unit:"BW",reason:"Core finisher"}],
    postpartum:[{eid:"pelvic_breath",sets:3,reps:10,target:0,unit:"breaths",reason:"360 breathing + pelvic floor"},
      {eid:"toe_tap",sets:3,reps:12,target:0,unit:"BW",reason:"Modified deadbug / DR safe"},
      {eid:"hip_thrust",sets:3,reps:15,target:0,unit:"BW",reason:"Glute + pelvic support"},
      {eid:"face_pull",sets:2,reps:15,target:0,unit:"band",reason:"Posture restoration"},
      {eid:"side_leg_raise",sets:2,reps:12,target:0,unit:"BW",reason:"Hip stability and alignment"}],
    pregnancy:[{eid:"pelvic_breath",sets:3,reps:10,target:0,unit:"breaths",reason:"Prenatal breath-pelvic coordination"},
      {eid:"toe_tap",sets:3,reps:10,target:0,unit:"BW",reason:"Gentle abs activation"},
      {eid:"hip_thrust",sets:3,reps:12,target:0,unit:"BW",reason:"Bridge pelvic tilt pattern"},
      {eid:"lunge",sets:2,reps:10,target:0,unit:"BW",reason:"Labor prep lower-body strength"},
      {eid:"suitcase",sets:2,reps:20,target:8,unit:"sec/side",reason:"Safe trunk stability"}]
  };

  if(life==="pregnancy"||mode==="pregnancy"){out.focus="Pregnancy Safe Core + Mobility"+dn;out.exs=block.pregnancy;out.warmup="5 min walk + hip circles + side-body breathing";out.finisher="Gentle prenatal flow: child pose, happy baby, breathing (2 rounds).";return out}
  if(life==="postpartum"||mode==="postpartum"){out.focus="Postpartum Core Restore"+dn;out.exs=block.postpartum;out.warmup="3-5 min walk + 360 breathing + pelvic tilts";out.finisher="DR-friendly circuit: toe taps, bridges, bird-dog pattern (2-3 rounds).";return out}

  const fa=S.goals.focusAreas||[];
  const wantsGlute=fa.includes("Glute Shelf");
  const wantsPosture=fa.includes("Posture & Back Tone");
  const wantsAbs=fa.includes("Pilates Plus Tone")||fa.includes("Hourglass Shape");
  if(["GL","HYG","HL"].includes(slot)){out.focus=(mode==="glute_shelf"?"Glute Shelf Program":"Hourglass Glute Sculpt")+" · Focus: glutes/hips"+dn;out.exs=block.glute}
  else if(["HYL","HPL","HP"].includes(slot)){out.focus=(mode==="posture"?"Back & Posture Tone":"Hourglass Back Circuit")+" · Focus: upper-back/arms"+dn;out.exs=block.backArms}
  else if(["CT","FB","FBC","HB","HYP"].includes(slot)){
    if(wantsGlute&&!wantsPosture){out.focus="Glute + Lower Belly Sculpt · Focus: shelf + core"+dn;out.exs=w%2?block.glute:block.abs}
    else if(wantsPosture&&!wantsGlute){out.focus="Posture + Core Sculpt · Focus: back + waistline"+dn;out.exs=w%2?block.backArms:block.abs}
    else if(wantsAbs){out.focus="Lower Belly Sculpt Flow · Focus: deep core"+dn;out.exs=(isHome||quick)?block.medball:block.abs}
    else{out.focus=(mode==="pilates"?"Pilates Plus Abs & Arms":"Lower Belly Sculpt Flow")+" · Focus: core conditioning"+dn;out.exs=(isHome||quick)?block.medball:block.abs}
  }
  else if(slot==="SR"||slot==="TR"){out.focus="Runner Core + Shin Splint Prep"+dn;out.exs=[{eid:"toe_tap",sets:roundSets,reps:repHigh,target:0,unit:"BW",reason:"Core stability for running"},{eid:"side_leg_raise",sets:roundSets,reps:repMain,target:0,unit:"BW",reason:"Hip abduction alignment"},{eid:"suitcase",sets:roundSets,reps:30,target:10,unit:"sec/side",reason:"Oblique control"}]}
  else {out.focus="Targeted Home Sculpt Session"+dn;out.exs=(isHome||quick)?block.medball:block.abs}

  out.warmup="Dynamic prep: leg swings 10/side, high lunge, downward dog, glute activation";
  out.exs=out.exs.map(ex=>({...ex,target:(typeof ex.target==="number"&&ex.target>0)?r5(ex.target*phaseLoad):ex.target}));
  out.finisher=mode==="glute_shelf"
    ?"Glute Burnout (2-3 rounds): hydrants 20/side, donkey kicks 20/side, clamshells 20/side."
    :mode==="pilates"
    ?"Pilates Arm + Core Burner (2-3 rounds): chest sweeps 15, champagne pours 15, toe taps 16."
    :"Hourglass Circuit (2-3 rounds): rows 12, cross press 12, suitcase hold 30s/side.";
  return out;
}

function calcLogScore(log){
  const type=inferType(log.exercise);
  const tW=Number(log.tW)||0,aW=Number(log.aW)||0,tR=Number(log.tR)||0,aR=Number(log.aR)||0;
  if(type==="run"){
    if(tW>0&&aW>0)return +(tW/aW).toFixed(2);
    return 1;
  }
  if(tW>0&&aW>0&&tR>0&&aR>0){
    const tEst=epley(tW,tR),aEst=epley(aW,aR);
    if(tEst>0&&aEst>0)return +clamp(aEst/tEst,.55,1.6).toFixed(2);
  }
  return 1;
}
function applyLog(log){
  const type=inferType(log.exercise);
  const tVol=Math.max(1,(log.tW||0)*(log.tR||1)*(log.tS||1));
  const aVol=Math.max(1,(log.aW||0)*(log.aR||1)*(log.aS||1));
  const liftScore=tVol>1?aVol/tVol:1;
  if(type==="bench"){const tw=clamp((liftScore-1)*.08,-.025,.025);S.adapt.bench=clamp(S.adapt.bench+tw,.88,1.25);const e=epley(log.aW,log.aR);if(e>S.profile.bench1RM*1.01)S.profile.bench1RM=Math.round(e);log.score=+liftScore.toFixed(2)}
  else if(type==="squat"){const tw=clamp((liftScore-1)*.08,-.025,.025);S.adapt.squat=clamp(S.adapt.squat+tw,.88,1.25);const e=epley(log.aW,log.aR);if(e>S.profile.squat1RM*1.01)S.profile.squat1RM=Math.round(e);log.score=+liftScore.toFixed(2)}
  else if(type==="dead"){const tw=clamp((liftScore-1)*.08,-.025,.025);S.adapt.dead=clamp(S.adapt.dead+tw,.88,1.25);const e=epley(log.aW,log.aR);if(e>S.profile.dead1RM*1.01)S.profile.dead1RM=Math.round(e);log.score=+liftScore.toFixed(2)}
  else if(type==="run"){
    const t=Number(log.tW||0),a=Number(log.aW||0);
    if(t>0&&a>0){
      const runScore=t/a;
      S.adapt.run=clamp(S.adapt.run+clamp((runScore-1)*.07,-.025,.025),.85,1.2);
      log.score=+runScore.toFixed(2);
    } else log.score=1;
  }
  else log.score=+liftScore.toFixed(2);
  applyFeelToLogAdapt(log);
  return log;
}
function ensureAdaptExtras(){if(!S.adapt.setsBonus)S.adapt.setsBonus={bench:0,squat:0,dead:0};if(S.adapt.runRestAdj==null)S.adapt.runRestAdj=0}
function applyDayAdaptation(dateStr){
  ensureAdaptExtras();
  const wk=getWkForDate(dateStr);
  const plan=rollingPlanForDate(dateStr);
  let touched=0;
  for(const ex of (plan.exs||[])){
    const e=exById(ex.eid),name=e?e.name:ex.eid;
    const rows=S.logs.filter(l=>l.date===dateStr&&l.exercise===name);
    if(!rows.length)continue;
    const type=inferType(name);
    if(type==="run"){
      const t=Number(ex.target)||Number(rows[0].tW)||0;
      const samples=rows.map(r=>Number(r.aW)||0).filter(Boolean);
      if(!samples.length)continue;
      let runScore=t>0?t/(samples.reduce((a,b)=>a+b,0)/samples.length):1;
      if(rows.some(r=>r.outcome==="time"))runScore=Math.max(runScore,1);
      if(rows.some(r=>r.outcome==="fail"))runScore*=0.97;
      if(runScore>1.02&&(ex.eid==="int800"||name.toLowerCase().includes("800"))){
        S.adapt.runRestAdj=Math.max(-60,(S.adapt.runRestAdj||0)-5);
      }else{
        S.adapt.run=clamp(S.adapt.run+clamp((runScore-1)*.07,-.025,.025),.85,1.2);
      }
      touched++;
      continue;
    }
    const plannedReps=Math.max(1,(Number(ex.reps)||1)*(Number(ex.sets)||1));
    let actualReps=0,bestEst=0;
    for(const r of rows){
      actualReps+=(Number(r.aR)||1)*(Number(r.aS)||1);
      bestEst=Math.max(bestEst,epley(Number(r.aW)||0,Number(r.aR)||0));
    }
    let liftScore=rows.reduce((s,r)=>s+(Number(r.score)||calcLogScore(r)),0)/rows.length;
    const failedReps=actualReps<plannedReps*0.95;
    if(failedReps)liftScore*=0.97;
    liftScore=clamp(liftScore,.6,1.4);
    const hardSession=rows.some(r=>(r.liftFeel||"ok")==="hard");
    const tw=clamp((liftScore-1)*.08,-.025,.025);
    if(type==="bench"||type==="squat"||type==="dead"){
      if(hardSession&&failedReps){
        S.adapt[type]=clamp(S.adapt[type]-.05,.88,1.25);
        S.adapt.setsBonus[type]=Math.min(2,(S.adapt.setsBonus[type]||0)+1);
      }else{
        S.adapt[type]=clamp(S.adapt[type]+tw,.88,1.25);
        if(liftScore>=1.02&&S.adapt.setsBonus[type]>0)S.adapt.setsBonus[type]=Math.max(0,S.adapt.setsBonus[type]-1);
      }
      if(bestEst>S.profile[type==="dead"?"dead1RM":type+"1RM"]*1.01)S.profile[type==="dead"?"dead1RM":type+"1RM"]=Math.round(bestEst);
      touched++;
    }
  }
  return touched;
}

// Benchmark-driven pace zones (Holistic Hybrid Running framework). Falls back to
// the legacy est-5K estimate so existing runners get sensible zones immediately;
// a logged Cooper/mile/5K test refines them via S.running.benchmarks.
function runZones(){
  const r=S.running||{};
  const latest=latestBenchmark(r.benchmarks||[]);
  if(latest)return paceZonesFromBenchmark(latest);
  const p=S.profile;const fk=est5k(p.run4mi)/Math.max(S.adapt.run||1,.5);
  return paceZonesFromBenchmark({kind:"fivek",value:fk>0?fk:1500});
}
// Build a run day (SR=speed / TR=endurance) from the framework's pillar run types,
// paced off the athlete's zones. Benchmark tests land on weeks 1, 7, 13.
function runDayPlan(slot,w,opts){
  const z=opts.zones,isDeload=!!opts.isDeload,dn=opts.dn||"",xf=opts.xf||"";
  const wi=Math.max(0,(w-1)%13),benchWeek=(w===1||w===7||w===13);
  const core=(sec,reason)=>({eid:"plank",sets:3,reps:sec,target:0,unit:"sec",reason});
  const cont=(eid,rw)=>{const min=rw.totalMin!=null?rw.totalMin:Math.max(8,Math.round((rw.totalMiles||0)*(rw.targetPaceSecPerMi||0)/60));
    return{eid,sets:1,reps:min,target:rw.targetPaceSecPerMi||0,unit:rw.targetPaceSecPerMi?fmtPace(rw.targetPaceSecPerMi):"min",reason:rw.title+" — "+rw.cue,runType:rw.type};};
  // Long run (framework Day 5): push the distance, easy pace.
  if(slot==="LR"){
    const rw=longRun(z,progressiveDistance(isDeload?3:5,Math.floor(wi/2),{capMiles:13}));
    return{focus:rw.title+dn,warmup:"5 min easy jog → dynamic stretches",
      exs:[cont("long_run",rw),core(45,"Core for the back half")],finisher:""};
  }
  // Active recovery / mind-body (framework Day 4): mindful run + mobility, or a deload recovery jog.
  if(slot==="MB"){
    const rw=isDeload?recoveryRun(z,20):mindfulRun(25);
    return{focus:(isDeload?"Active Recovery":"Mind-Body Run")+dn,warmup:"Light mobility flow",
      exs:[cont(isDeload?"recovery_run":"mindful_run",rw),{eid:"plank",sets:2,reps:40,target:0,unit:"sec",reason:"Gentle core + breathing"}],
      finisher:"Optional: 10-min yoga / stretch + journal how the run felt."};
  }
  if(slot==="TR"){
    if(benchWeek){const rw=benchmarkWorkout("cooper");
      return{focus:"Benchmark · Cooper 12-min Test"+dn,warmup:"10 min easy jog → dynamic stretches → strides",
        exs:[{eid:"cooper_test",sets:1,reps:12,target:0,unit:"min",reason:rw.cue,runType:"benchmark",isBenchmark:true},core(45,"Core for running economy")],finisher:""};}
    let rw,eid;
    if(isDeload){rw=recoveryRun(z,20);eid="recovery_run";}
    else if(w%6===0){rw=mindfulRun(25);eid="mindful_run";}
    else if(w%3===0){rw=longRun(z,progressiveDistance(4,Math.floor(wi/3),{capMiles:10}));eid="long_run";}
    else{rw=steadyRun(z,progressiveDistance(3,Math.floor(wi/2),{capMiles:6}));eid="steady_run";}
    return{focus:rw.title+dn,warmup:"10 min jog → dynamic stretches → strides",
      exs:[cont(eid,rw),core(45,"Core for running economy")],finisher:rw.type==="mindful"?"":("Optional 4-min AMRAP burpees"+xf)};
  }
  // SR — speed work
  if(isDeload){return{focus:"Recovery Jog"+dn,warmup:"easy",exs:[cont("recovery_run",recoveryRun(z,20))],finisher:""};}
  const mod=w%3;let exs,title;
  if(mod===0){const rw=fartlek(z,{totalMin:30});exs=[cont("fartlek",rw)];title=rw.title;}
  else if(mod===1){const reps=w<=4?6:w<=8?8:10,perRep=Math.round(z.interval*0.25),rec=Math.max(60,90+(S.adapt.runRestAdj||0));
    exs=[{eid:"intervals",sets:reps,reps:1,target:perRep,unit:"sec ("+fmtPace(z.interval)+")",reason:`${reps}×400m @ ${fmtPace(z.interval)} · ${rec}s jog recovery`,runType:"intervals"}];title=`Intervals · ${reps}×400m`;}
  else{const rw=progressionRun(z,{miles:2});exs=[cont("pace_prog",rw)];title=rw.title;}
  exs.push(core(60,"Core for running economy"));
  return{focus:title+dn,warmup:"10 min jog → leg swings → 2×100m strides",exs,finisher:"2-min plank + 2×30s mountain climbers"+xf};
}
function mkDay(slot,w){
  ensureAdaptExtras();
  const wf=wkFactor(w),p=S.profile,reps=phaseReps(w),sets=phaseSets(w);
  const sb=S.adapt.setsBonus||{bench:0,squat:0,dead:0};
  const b=r5(wmax1RM("bench")*wf*S.adapt.bench),sq=r5(wmax1RM("squat")*wf*S.adapt.squat),dl=r5(wmax1RM("dead")*wf*S.adapt.dead);
  const bSets=sets+(sb.bench||0),sqSets=sets+(sb.squat||0),dlSets=sets+(sb.dead||0);
  const isDeload=w===4||w===8,dn=isDeload?" (DELOAD)":"";
  // Week-rotating, equipment-aware accessory pools → real variety across the
  // 13 weeks (and different day types pull from different pools).
  const _eqSet=equipSetOf(userEquip());
  // Build a fully personalized accessory: equipment-filtered + week-rotated
  // pick, then sets/reps/load from accessoryRx (phase + experience + the
  // user's own logged history for that movement).
  const accFrom=(pool,base,salt)=>{
    const avail=pool.filter(o=>{const n=exerciseNeeds(o.eid);return n==="bodyweight"||_eqSet.has(n);});
    const arr=avail.length?avail:pool.filter(o=>exerciseNeeds(o.eid)==="bodyweight");
    const list=arr.length?arr:pool;
    const o=list[((Math.max(1,w)-1)+(salt||0))%list.length];
    const e=exById(o.eid),name=e?e.name:o.eid;
    const weighted=o.ratio>0;
    const last=weighted?((S.lastLiftByEid&&Number(S.lastLiftByEid[o.eid]))||0):0;
    const recent=weighted?(S.logs||[]).filter(l=>l.exercise===name).slice(-1)[0]:null;
    const beatTarget=recent?((Number(recent.aR)||0)*(Number(recent.aS)||0))>((Number(recent.tR)||0)*(Number(recent.tS)||0)):false;
    const rx=accessoryRx({goal:currentPlanGoal(),week:w,isolation:!o.comp,experienceMonths:(S.profile.prefs||{}).experienceMonths,estTarget:weighted?base*o.ratio:0,lastLogged:last,lastFeel:recent?recent.liftFeel:null,beatTarget});
    let target=weighted?r5(rx.target):0;
    if(weighted&&last>0&&/progressed/.test(rx.basis)&&target<=last)target=last+5; // ensure a real bump survives rounding
    return {eid:o.eid,sets:rx.sets,reps:rx.reps,target,unit:o.unit||(weighted?"lb":"BW"),reason:`${name} — ${o.tag||"accessory"} · ${weighted?rx.basis:"bodyweight"}`};
  };
  const PUSH_ACC=[{eid:"incline_db",ratio:.4,unit:"lb/hand",tag:"upper chest",comp:1},{eid:"cgbench",ratio:.65,tag:"triceps",comp:1},{eid:"machine_chest_press",ratio:.6,tag:"chest volume",comp:1},{eid:"dip",ratio:0,tag:"triceps",comp:1},{eid:"decline_pushup",ratio:0,tag:"chest",comp:1}];
  const LEG_ACC=[{eid:"lunge",ratio:.2,unit:"lb/hand",tag:"unilateral",comp:1},{eid:"bss",ratio:.18,unit:"lb/hand",tag:"single-leg",comp:1},{eid:"step_up",ratio:.18,unit:"lb/hand",tag:"step-up",comp:1},{eid:"leg_press",ratio:1.2,tag:"quad volume",comp:1},{eid:"leg_ext",ratio:.35,tag:"quad isolation"},{eid:"leg_curl",ratio:.3,tag:"hamstring"},{eid:"glute_bridge",ratio:0,tag:"glutes"},{eid:"air_squat",ratio:0,tag:"bodyweight squat",comp:1}];
  const SH_ACC=[{eid:"ohp",ratio:.3,tag:"overhead press",comp:1},{eid:"lat_raise",ratio:.08,unit:"lb/hand",tag:"side delt"},{eid:"arnold_press",ratio:.25,unit:"lb/hand",tag:"shoulder press",comp:1},{eid:"rear_delt_fly",ratio:.06,unit:"lb/hand",tag:"rear delt"},{eid:"pike_pushup",ratio:0,tag:"bodyweight shoulders",comp:1}];
  const ARM_ACC=[{eid:"bb_curl",ratio:.3,tag:"biceps"},{eid:"db_curl",ratio:.15,unit:"lb/hand",tag:"biceps"},{eid:"hammer_curl",ratio:.15,unit:"lb/hand",tag:"biceps"},{eid:"tricep_pushdown",ratio:.3,tag:"triceps"},{eid:"skullcrusher",ratio:.3,tag:"triceps"},{eid:"overhead_ext",ratio:.2,unit:"lb/hand",tag:"triceps"},{eid:"diamond_pushup",ratio:0,tag:"bodyweight triceps"}];
  const PULL_ACC=[{eid:"pullup",ratio:0,tag:"vertical pull",comp:1},{eid:"lat_pulldown",ratio:.6,tag:"lats",comp:1},{eid:"seated_cable_row",ratio:.6,tag:"mid back",comp:1},{eid:"chest_supported_row",ratio:.3,unit:"lb/hand",tag:"upper back",comp:1},{eid:"face_pull",ratio:0,unit:"band",tag:"rear delt"},{eid:"inverted_row",ratio:0,tag:"bodyweight row",comp:1}];
  const accPush=accFrom(PUSH_ACC,b,0),accLeg=accFrom(LEG_ACC,sq,0),accLeg2=accFrom(LEG_ACC,sq,2),accShoulder=accFrom(SH_ACC,b,0),accArm=accFrom(ARM_ACC,b,0),accPull=accFrom(PULL_ACC,b,1);
  // legacy aliases kept so any untouched reference still resolves
  const accP=accPush.eid,accL=accLeg.eid,accSh=accShoulder.eid;
  const wt=weightTrend();let xf="";
  if(wt&&S.goals.fatLoss>0&&wt.perWeek>-S.goals.fatLoss/13*0.5)xf=" + Extra 5-min AMRAP (behind pace)";
  const h=(S.healthLog||[]).slice(-1)[0];
  if(h&&h.cal>0&&h.cal<250&&slot!=="TR"&&slot!=="SR")xf+=" + 10-min brisk walk (low burn day)";

  const S_={
    HP:{focus:"Heavy Push"+dn,warmup:"5 min cardio → band pull-aparts → bar×10, 95×8, 135×5",
      exs:[{eid:"bench",sets:bSets,reps:reps[1],target:b,unit:"lb",reason:`${Math.round(wf*100)}% 1RM × ${S.adapt.bench.toFixed(2)}`+(sb.bench?` (+${sb.bench} vol set${sb.bench>1?"s":""})`:"")},
        {...accPush},
        {eid:"row",sets:4,reps:w<=4?10:8,target:r5(b*.75),unit:"lb",reason:"Superset — stay at rack"},
        {...accPull},
        {...accArm},
        {eid:"pushup",sets:1,reps:100,target:0,unit:"BW",reason:"100 reps AFAP"}],
      finisher:"50 Burpees + 50 Sit-Ups for time"+xf},
    HPL:{focus:"Heavy Pull"+dn,warmup:"5 min row machine → band pull-aparts → light rows",
      exs:[{eid:"row",sets:bSets,reps:reps[1],target:r5(b*.8),unit:"lb",reason:"Heavy barbell row"},
        {eid:"pullup",sets:4,reps:w<=4?8:6,target:0,unit:"BW",reason:"Vertical pull"},
        {eid:"face_pull",sets:3,reps:15,target:0,unit:"band",reason:"Rear delt health"},
        {eid:"farmer",sets:4,reps:40,target:r5(dl*.2),unit:"lb/hand",reason:"Grip + core"},
        {eid:"plank",sets:3,reps:60,target:0,unit:"sec",reason:"Anti-extension core"}],
      finisher:"4 rounds: 15 Burpees + 20 Sit-Ups"+xf},
    HL:{focus:"Heavy Lower"+dn,warmup:"5 min bike → BW squats → 95×10, 135×8, 185×5",
      exs:[{eid:"squat",sets:sqSets,reps:reps[1],target:sq,unit:"lb",reason:`${Math.round(wf*100)}% 1RM × ${S.adapt.squat.toFixed(2)}`+(sb.squat?` (+${sb.squat} vol set${sb.squat>1?"s":""})`:"")},
        {eid:"deadlift",sets:Math.max(isDeload?2:w<=4?3:4,isDeload?2:(w<=4?3:4)+(sb.dead||0)),reps:w<=8?5:3,target:dl,unit:"lb",reason:`${Math.round(wf*100)}% 1RM × ${S.adapt.dead.toFixed(2)}`+(sb.dead?` (+${sb.dead} vol)`:"")},
        {...accLeg},
        {eid:"rdl",sets:3,reps:10,target:r5(dl*.3),unit:"lb",reason:"Hamstring volume",tempo:"3-0-1-0"}],
      finisher:"100 BW Squats for time"+xf},
    GL:{focus:"Glute & Hip"+dn,warmup:"5 min bike → hip circles → BW squats ×15",
      exs:[{eid:"rdl",sets:dlSets,reps:reps[0],target:r5(dl*.45),unit:"lb",reason:"Posterior chain"},
        {eid:"bss",sets:3,reps:10,target:r5(sq*.15),unit:"lb/hand",reason:"Single-leg strength"},
        {eid:"squat",sets:3,reps:w<=4?10:8,target:r5(sq*.7),unit:"lb",reason:"Squat volume"},
        {eid:"lunge",sets:3,reps:12,target:r5(sq*.15),unit:"lb/hand",reason:"Walking lunges"},
        {eid:"plank",sets:3,reps:45,target:0,unit:"sec",reason:"Core stability"}],
      finisher:"50 Air Squats + 50 Lunges for time"+xf},
    // SR (speed) and TR (endurance) are built by runDayPlan() below — see the
    // post-literal reassignment. Kept out of this literal to avoid duplication.
    FB:{focus:"Full Body"+dn,warmup:"5 min cardio → dynamic stretches → bar×10",
      exs:[{eid:"squat",sets:3,reps:w<=4?8:6,target:r5(sq*.85),unit:"lb",reason:"Squat foundation"},
        {eid:"bench",sets:3,reps:w<=4?8:6,target:r5(b*.85),unit:"lb",reason:"Bench foundation"},
        {eid:"row",sets:3,reps:w<=4?10:8,target:r5(b*.65),unit:"lb",reason:"Pull balance"},
        {eid:"plank",sets:3,reps:45,target:0,unit:"sec",reason:"Core"}],
      finisher:"5-min AMRAP: 10 Burpees + 10 Air Squats"+xf},
    FBC:{focus:"Full Body Circuit"+dn,warmup:"5 min jog → dynamic stretches",
      exs:[{eid:"squat",sets:3,reps:12,target:r5(sq*.6),unit:"lb",reason:"Circuit squat"},
        {eid:"bench",sets:3,reps:12,target:r5(b*.6),unit:"lb",reason:"Circuit bench"},
        {eid:"row",sets:3,reps:12,target:r5(b*.5),unit:"lb",reason:"Circuit row"},
        {eid:"burpee",sets:3,reps:10,target:0,unit:"BW",reason:"Metabolic boost"},
        {eid:"plank",sets:3,reps:30,target:0,unit:"sec",reason:"Core"}],
      finisher:"Tabata Burpees 8×20/10"+xf},
    HYP:{focus:"Hypertrophy Push"+dn,warmup:"5 min cardio → arm circles → bar×10, 95×8",
      exs:[{eid:"bench",sets:4,reps:w<=4?10:8,target:r5(b*.8),unit:"lb",reason:"Volume bench"},
        {eid:"incline_db",sets:3,reps:12,target:r5(b*.3),unit:"lb/hand",reason:"Upper chest"},
        {...accShoulder},
        {...accArm,setType:"Drop Set"},
        {eid:"pushup",sets:1,reps:100,target:0,unit:"BW",reason:"100-rep finisher",setType:"Myo-Rep"}],
      finisher:"50 Burpees for time"+xf},
    HYL:{focus:"Hypertrophy Pull"+dn,warmup:"5 min row machine → band pull-aparts",
      exs:[{eid:"row",sets:4,reps:w<=4?10:8,target:r5(b*.65),unit:"lb",reason:"Volume row"},
        {...accPull},
        {...accArm},
        {eid:"face_pull",sets:4,reps:15,target:0,unit:"band",reason:"Rear delt / posture"},
        {eid:"farmer",sets:4,reps:40,target:r5(dl*.15),unit:"lb/hand",reason:"Grip + traps"}],
      finisher:"100 Push-Ups + 100 Sit-Ups for time"+xf},
    HYG:{focus:"Hypertrophy Legs"+dn,warmup:"5 min bike → BW squats ×20 → leg swings",
      exs:[{eid:"squat",sets:4,reps:w<=4?10:8,target:r5(sq*.75),unit:"lb",reason:"Volume squat"},
        {eid:"rdl",sets:3,reps:12,target:r5(dl*.3),unit:"lb",reason:"Hamstring volume",tempo:"3-1-1-0"},
        {...accLeg},
        {...accLeg2},
        {eid:"air_squat",sets:1,reps:100,target:0,unit:"BW",reason:"100-rep Beatdown"}],
      finisher:"3-min AMRAP burpees (or 5-min easy walk if legs are fried)"+xf},
    CT:{focus:"Conditioning Circuit"+dn,warmup:"5 min light jog → dynamic stretches",
      exs:[{eid:"burpee",sets:5,reps:isDeload?10:15,target:0,unit:"BW",reason:"Full-body conditioning"},
        {eid:"air_squat",sets:5,reps:20,target:0,unit:"BW",reason:"Leg endurance"},
        {eid:"pushup",sets:5,reps:isDeload?10:20,target:0,unit:"BW",reason:"Push endurance"},
        {eid:"plank",sets:3,reps:45,target:0,unit:"sec",reason:"Core"},
        {eid:"pushup",sets:3,reps:25,target:0,unit:"BW",reason:"Push volume after metabolic work"}],
      finisher:"Tabata Burpees 8×20/10"+xf},
    PW:{focus:"Power Day"+dn,warmup:"5 min cardio → bar×10, 95×5, 135×3",
      exs:[{eid:"deadlift",sets:isDeload?3:5,reps:w<=8?3:2,target:r5(dl*.9),unit:"lb",reason:"Heavy pulls"},
        {eid:"bench",sets:4,reps:w<=4?5:3,target:r5(b*.9),unit:"lb",reason:"Speed bench"},
        {eid:"squat",sets:3,reps:w<=4?5:3,target:r5(sq*.85),unit:"lb",reason:"Power squat"},
        {eid:"farmer",sets:4,reps:40,target:r5(dl*.25),unit:"lb/hand",reason:"Heavy carry"}],
      finisher:"5×100m all-out sprints"+xf},
    HB:{focus:"Hybrid Power + Conditioning"+dn,warmup:"5 min cardio → arm circles → bar×10, 95×8",
      exs:[{eid:"bench",sets:4,reps:w<=4?8:6,target:r5(b*.85),unit:"lb",reason:"85% of main target"},
        {...accShoulder},
        {eid:"farmer",sets:isDeload?4:6,reps:40,target:r5(dl*.2),unit:"lb/hand",reason:"Grip + core"},
        {eid:"air_squat",sets:1,reps:100,target:0,unit:"BW",reason:"100-rep Beatdown"}],
      finisher:"5-min AMRAP Burpees"+xf}
  };
  // Running overhaul: replace the run slots with the framework's pillar run types
  // (paced off benchmark zones). Strength/powerlifting slots are untouched.
  {const _ro={zones:runZones(),isDeload,dn,xf};S_.SR=runDayPlan("SR",w,_ro);S_.TR=runDayPlan("TR",w,_ro);S_.LR=runDayPlan("LR",w,_ro);S_.MB=runDayPlan("MB",w,_ro);}
  const out=S_[slot]||{focus:"Recovery",exs:[],finisher:"Rest."};
  applyWomenBlueprint(out,slot,w);
  // Equipment-aware auto-substitution (covers full inventory, not just "home").
  out.exs=dedupeExs((out.exs||[]).map(subExForEquip));
  if(S.profile.prefs&&S.profile.prefs.style==="burner"){
    out.exs=out.exs.map(ex=>({ ...ex, sets:Math.min(ex.sets,3), reps:typeof ex.reps==="number"?Math.min(ex.reps,15):ex.reps }));
    if(out.finisher&&slot!=="SR"&&slot!=="TR")out.finisher="10-15 min targeted burner: 3 rounds of 12-15 reps per move.";
  }
  const safety=getSafetyMode();
  if(safety==="pregnancy"||safety==="postpartum"){
    const blocked=safety==="pregnancy"
      ?["burpee","int800","tempo","deadlift"]
      :["burpee","int800"];
    out.exs=out.exs.map(ex=>{
      if(!blocked.includes(ex.eid))return ex;
      if(ex.eid==="deadlift")return {...ex,eid:"rdl",target:r5((ex.target||0)*0.35),reason:"Pregnancy-safe hinge swap"};
      if(ex.eid==="int800"||ex.eid==="tempo")return {...ex,eid:"plank",sets:3,reps:45,target:0,unit:"sec",reason:"Safe core conditioning swap"};
      return {...ex,eid:"lunge",sets:3,reps:10,target:0,unit:"BW",reason:"Low-impact safety swap"};
    });
    out.warmup=(out.warmup?out.warmup+" · ":"")+(safety==="pregnancy"
      ?"Prenatal breathing 2 min + gentle mobility + pelvic floor coordination"
      :"Postpartum breathing 2 min + gentle core activation");
    out.finisher=safety==="pregnancy"
      ?"Low-impact finisher: 10-min walk + diaphragmatic breathing"
      :"Postpartum finisher: 8-10 min easy incline walk + core reset";
  }
  injectComputedWarmup(out);
  return out;
}

export { EX, exById, EX_MEDIA, EX_MEDIA_FEMALE, EX_QUICK_DEMO_VIDEO, EX_MUSCLE_IDS, DEF, S, currentUser, persist, load, save, initFB, cloudPush, mkDay, todayPlanFiltered, applyLog, applyDayAdaptation, rollingPlanForDate, render, renderDash, renderToday, renderSettings, buildPlanProps, buildExerciseCardProps, buildSessionSummaryProps, buildPersonalRecordsProps, buildStrengthProgressProps, buildTrainingHeatmapProps, buildAchievementsProps, buildBodyMetricsProps, bindDash, bindToday, bindAuthUI, recordLoggedSet, tombstoneLogs, reprojectLogs, inferType, isRunExerciseName, libGroupOf, formatPrescribedRx, unitRole };

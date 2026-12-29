// ═══════════════════════════════════════════════════════════
import { EX, exById, EX_MEDIA, EX_MEDIA_FEMALE, EX_QUICK_DEMO_VIDEO, EX_MUSCLE_IDS } from "./exercises.js?v=h7a0cc5c676be";
import {
  goalFromFocus, equipmentSet as equipSetOf, fitEid, canDo, capLoad, exerciseGear, swapLoad, exerciseNeeds,
  wkFactorFor, phaseRepsFor, phaseSetsFor, peakIsMaxTest, phaseLabel as goalPhaseLabel,
  warmupText, recentBestE1RM, workingMax,
  rankPlans, bestPlanId, whyPlan, toEmbedUrl,
  e1rmSeries, detectPlateau, projectWeeksToGoal,
  accessoryRx, mergeEvents, editedLogEvent, stampChanges, fieldPrints, mergeStates, eventsByMonth, eventsOf, cloudSettings,
  setLoggedFromLog, setDeletedEvent, projectLogs, fromLegacyLogs,
  VIBE_SCHEMES,
  AB_TEMPLATES, abTemplateById, selectAbTemplate, buildAbFinisher,
  paceZonesFromBenchmark, latestBenchmark, runPlanFor, plausiblePace, progressiveDistance,
  steadyRun, longRun, intervalSession, fartlek, progressionRun, recoveryRun, mindfulRun, benchmarkWorkout,
  liftTrend, trendOf, forecast, findRepairs, repairedRep, runWeeks, trainingWeeks, longestWeekRun, progressAnswer,
  calendarBlockWeek, weekFromAnchor, weekDates, defaultPlacement, overridesFromBoard, dowOf, DOW_LABELS,
  PROFILES, WANTS, TEST_TYPES, FOCUS_OPTIONS, DEFAULT_DAYS, PRIMARY, profileById, weekSlots, weekInfo, buildSession, parseSlot,
  readHealth, findWorkouts, mergeWorkouts, sumBetween,
  normalizeConfig, planWeeks, matchProfile, profileForLegacyPlan, spacedDays, sessionMinutes, deloadWeeks, longRunMiles,
  PATTERN,
} from "./programming.js?v=h7a0cc5c676be";
import { mountSocial, mountProfileSettings, mountPlan, mountExerciseCard, mountReadinessCard, mountSessionFeelCard, mountWarmupChecklist, mountWorkoutToolsCard, mountFocusShell, mountSessionSummary, mountAchievements, mountBodyMetrics, mountPartnerApp, mountSchedulePlanner,mountSessionPlayer,unmountSessionPlayer,mountRecordSheet,mountProgress,mountHistory,mountHomeKit,mountHealthImport, dragToClose, homeKitSummary, mountAsk, mountBodyPhotos, mountGoalSheet,mountTestSheet,mountCalibrationSheet,mountProgramPicker,unmountProgramPicker} from "./ui-components.js?v=h7a0cc5c676be";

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
const isoOfMs=ms=>isoFromDate(new Date(ms));
let trainSessionDate=null;
let trainFocusIdx=null;
function activeTrainIso(){
  if(trainSessionDate&&/^\d{4}-\d{2}-\d{2}$/.test(trainSessionDate)&&!Number.isNaN(parseIsoNoon(trainSessionDate).getTime()))return trainSessionDate;
  return iso();
}
const DEF={
  v:7,
  profile:{name:"",sex:"male",age:24,height:70,bench1RM:0,squat1RM:0,dead1RM:0,run4mi:0,weight:0,startWt:0,goalWt:0,waist:0,hips:0,shoulders:0,bodyFat:0,neckCirc:0,onboarded:false,prefs:{equipment:"gym",equipmentInv:null,experienceMonths:0,primaryGoal:"",style:"balanced",lifeStage:"general",barrier:"none",womenMode:"auto",appearance:"light",units:"imperial",quickSessionMin:0,uiMode:"",accentTheme:"",homeGym:null}},
  goals:{bench:0,squat:0,deadlift:0,fiveK:0,fatLoss:0,focusAreas:[],main:""},
  schedule:{days:[1,2,3,4,5],sessionMin:45},
  scheduleAdjust:{catchUpQueue:[],missChoices:{},missSnoozed:{},extraTrainingIso:null,catchUpClearedDate:null},
  program:{week:1,start:iso()},
  adapt:{bench:1,squat:1,dead:1,run:1,setsBonus:{bench:0,squat:0,dead:0},runRestAdj:0},
  logs:[],events:[],weightLog:[],healthLog:[],watchWorkouts:[],
  planId:null,
  profileCfg:null,
  planOffer:null,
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
async function idbDel(store,key){const db=await idbOpen();if(!db)return;await new Promise(r=>{const tx=db.transaction(store,"readwrite");tx.objectStore(store).delete(key);tx.oncomplete=()=>r();tx.onerror=()=>r()});db.close()}
async function idbAll(store){const db=await idbOpen();if(!db)return[];const out=await new Promise(r=>{const tx=db.transaction(store,"readonly");const q=tx.objectStore(store).getAll();q.onsuccess=()=>r(q.result||[]);q.onerror=()=>r([])});db.close();return out}
const photoId=d=>"photo-"+(currentUser?currentUser.uid+"-":"")+d;
function todaySteps(){
  const today=iso();
  let total=0;
  const apple=(S.healthLog||[]).find(h=>h.date===today&&h.src==="apple");
  for(const h of S.healthLog||[]){if(h.date===today&&h.steps>0&&h!==apple)total+=h.steps}
  const dh=(S.dailyHealth||{})[today];
  if(dh&&dh.steps>0)total+=dh.steps;
  // Apple Health already holds the whole day: typed-in steps would count twice.
  return apple&&apple.steps>0?apple.steps:total;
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
function parkCurrentProgram(label){
  if(!Array.isArray(S.parkedPrograms))S.parkedPrograms=[];
  const snap={
    id:(typeof crypto!=="undefined"&&crypto.randomUUID)?crypto.randomUUID():("park_"+Date.now()),
    label:label||`${activeProgram().name} — Week ${S.program.week}`,
    parkedAt:iso(),
    planId:S.planId,
    profileCfg:S.profileCfg?{...S.profileCfg}:null,
    program:{...S.program},
    adapt:{...S.adapt},
    schedule:{...S.schedule},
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
  S.profileCfg=parked.profileCfg?{...parked.profileCfg}:null;
  resetWeekEdits();
  S.program={...parked.program};
  S.adapt={...parked.adapt};
  S.schedule={...parked.schedule};
  // One history for every plan: older parked copies carried their own, so add it back in.
  S.events=mergeEvents(S.events||[],parked.events||fromLegacyLogs(parked.logs||[]));
  reprojectLogs();
  if(!(S.weightLog||[]).length&&parked.weightLog)S.weightLog=parked.weightLog;
  S.lastLiftByEid=parked.lastLiftByEid||{};
  S.sessionAdaptedByDate=parked.sessionAdaptedByDate||{};
  return true;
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
  if(obj.watchWorkouts&&!Array.isArray(obj.watchWorkouts))errors.push("watchWorkouts must be an array");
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
// Each account keeps its own copy on the device. "hw5" alone is data from before
// accounts were separated, or from someone who never signed in.
const LS={last:"hw5-last-account",key:uid=>uid?"hw5:"+uid:"hw5",dirty:uid=>"hw5-unsynced:"+uid,synced:uid=>"hw5-synced:"+uid};
const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const lsSet=(k,v)=>{try{if(v==null)localStorage.removeItem(k);else localStorage.setItem(k,v);return true}catch(e){return false}};
let storeUid=lsGet(LS.last)||"";
function load(uid=storeUid){try{const r=localStorage.getItem(LS.key(uid));const s=r?merge(structuredClone(DEF),JSON.parse(r)):structuredClone(DEF);trimStaleSkipped(s);normalizeProgramStart(s);backfillEventsOnce(s);return s}catch{return structuredClone(DEF)}}
function merge(b,s){if(!s||typeof s!=="object")return b;for(const k of Object.keys(s)){if(s[k]&&typeof s[k]==="object"&&!Array.isArray(s[k]))b[k]=merge(b[k]||{},s[k]);else b[k]=s[k]}return b}
// ── Event-sourced log (overhaul 2b): S.events is the source of truth; S.logs
// is a derived projection. These helpers keep them in lock-step and never let a
// log/delete fail (try/catch falls back to the legacy array mutation). ──
function makeLogId(){return(typeof crypto!=="undefined"&&crypto.randomUUID)?crypto.randomUUID():("log_"+Date.now()+"_"+Math.random().toString(36).slice(2,10))}
function ensureEvents(){if(!Array.isArray(S.events))S.events=[]}
function reprojectLogs(){ensureEvents();try{S.logs=projectLogs(S.events)}catch(e){}}
function recordLoggedSet(log){
  try{ensureEvents();if(!log.id)log.id=makeLogId();S.events.push(setLoggedFromLog(log));reprojectLogs();}
  catch(e){try{if(!Array.isArray(S.logs))S.logs=[];S.logs.push(log);}catch(_){}}
  return log;
}
function tombstoneLogs(pred){
  const removed=[];
  try{ensureEvents();for(const l of (S.logs||[])){if(l&&pred(l)){removed.push(l);if(l.id)S.events.push(setDeletedEvent(String(l.id)));}}reprojectLogs();}
  catch(e){try{S.logs=(S.logs||[]).filter(l=>!pred(l));}catch(_){}}
  return removed;
}
/** Go back to an earlier history. Deletes are permanent once synced, so a set
    that comes back is saved as a new entry instead of un-deleting the old one. */
function revertHistory(prevEv){
  ensureEvents();
  const before=new Map(projectLogs(prevEv||[]).map(l=>[String(l.id),l])),now=new Map(projectLogs(S.events).map(l=>[String(l.id),l]));
  for(const [id] of now)if(!before.has(id))S.events.push(setDeletedEvent(id));
  for(const [id,l] of before){
    if(!now.has(id))S.events.push(setLoggedFromLog({...l,id:makeLogId()}));
    else if(JSON.stringify(now.get(id))!==JSON.stringify(l))S.events.push(editedLogEvent(l));
  }
  reprojectLogs();
}
/** Change a logged set in place. */
function editLog(id,patch){
  const l=(S.logs||[]).find(x=>String(x.id)===String(id));if(!l)return null;
  const next={...l,...patch,id:l.id};
  if(!isRunExerciseName(next.exercise)||patch.score==null)next.score=calcLogScore(next);
  S.events.push(editedLogEvent(next));reprojectLogs();
  if(S.sessionAdaptedByDate)for(const d of [l.date,next.date])delete S.sessionAdaptedByDate[d];
  return next;
}
function backfillEventsOnce(st){
  try{
    if(!Array.isArray(st.events))st.events=[];
    if(st.events.length===0&&Array.isArray(st.logs)&&st.logs.length)st.events=fromLegacyLogs(st.logs);
    if(st.events.length)st.logs=projectLogs(st.events);
  }catch(e){if(!Array.isArray(st.logs))st.logs=[];}
  return st;
}
let _prints=null,_changeSeq=0,_storageWarned=false;
function save(){
  if(Array.isArray(S.events)&&S.events.length>12000)S.events=S.events.slice(-12000);
  // Logs are rebuilt from the events on load, so storing both only fills the phone.
  const text=JSON.stringify(S,(k,v)=>k==="logs"&&v===S.logs&&S.events.length?undefined:v);
  if(!lsSet(LS.key(storeUid),text)&&!_storageWarned){_storageWarned=true;try{toast("This phone's storage for the app is full. Export a backup in Settings.")}catch(e){}}
}
// Saved on the device first, then synced in the background. Never await the
// cloud here: Firestore's set() doesn't settle while offline, so awaiting it
// froze "Log set" in any gym without signal.
async function persist(){
  _prints=stampChanges(S,_prints||{},Date.now());_changeSeq++;
  save();
  if(storeUid)lsSet(LS.dirty(storeUid),"1");
  if(currentUser)cloudPush().catch(e=>console.warn("cloudPush",e&&e.message));
}

let fbApp=null,fbDb=null,fbAuth=null,fbUnsub=null;
async function loadFBSDK(){
  if(typeof firebase!=="undefined"&&firebase.app)return;
  const ld=(src,timeoutMs=8000)=>new Promise((resolve,reject)=>{
    const el=document.createElement("script");
    const t=setTimeout(()=>{el.remove();reject(new Error("Timed out loading Firebase SDK: "+src))},timeoutMs);
    el.crossOrigin="anonymous"; // lets sw.js keep a checked copy, so the next launch needs no signal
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
// ── Cloud sync ──
// hw/{uid} holds settings; hw/{uid}/history/{YYYY-MM} holds that month's workout
// events, so years of history never hit Firestore's 1 MB document limit. If the
// live rules don't allow the subcollection yet, history stays in the main document.
let _pulled=false,_cloudIds=new Set(),_historyByMonth=true,_pushing=null,_pushAgain=false,_retryTimer=null;
const deviceId=()=>{let d=lsGet("hw5-device");if(!d){d=makeLogId();lsSet("hw5-device",d)}return d};
const userDoc=()=>fbDb.collection("hw").doc(currentUser.uid);
const isDenied=e=>!!e&&(e.code==="permission-denied"||/insufficient permissions/i.test(e.message||""));
const isUnsynced=()=>!!(storeUid&&lsGet(LS.dirty(storeUid)));
const withTimeout=(p,ms)=>Promise.race([p,new Promise((_,rej)=>setTimeout(()=>rej(new Error("Cloud timed out")),ms))]);
/** Fold a cloud copy into this device's state. Returns true if anything changed. */
function applyRemote(remote,at){
  const before=fieldPrints(S),n=(S.events||[]).length;
  const next=mergeStates(S,remote||{},{trustLocal:!!lsGet(LS.synced(storeUid)),remoteAt:Date.parse(at||"")||0});
  S=merge(structuredClone(DEF),next);S.events=next.events;S._ts=next._ts;
  normalizeProgramStart(S);reprojectLogs();
  const after=fieldPrints(S);let changed=S.events.length!==n;
  _prints=_prints||{};
  for(const k of Object.keys(after))if(after[k]!==before[k]){_prints[k]=after[k];changed=true}
  if(changed)save();
  return changed;
}
async function cloudPullOnce(){
  if(offlineMode||!fbDb||!currentUser)return false;
  const uid=currentUser.uid,doc=await withTimeout(userDoc().get(),12000);
  let events=[];const ids=new Set();
  try{
    const q=await withTimeout(userDoc().collection("history").get(),12000);
    q.forEach(d=>{for(const e of (d.data().events||[]))if(e&&e.id){events.push(e);ids.add(e.id)}});
    _historyByMonth=true;
  }catch(e){if(!isDenied(e))throw e;_historyByMonth=false}
  if(!currentUser||currentUser.uid!==uid)return false;
  const d=doc.exists?doc.data():null,state=(d&&d.state)||{};
  const mainEvents=(state.events||state.logs)?eventsOf(state):[];
  if(!_historyByMonth)mainEvents.forEach(e=>ids.add(e.id));
  _cloudIds=ids;
  const changed=applyRemote({...state,logs:undefined,events:mergeEvents(events,mainEvents)},d&&d.at);
  if(!(doc.metadata&&doc.metadata.fromCache)){lsSet(LS.synced(uid),"1");_pulled=true}
  return changed;
}
/** The next 8 days, small enough for watch.html to read at a glance. */
function watchPlan(){
  const days={},out={v:1,metric:useMetric(),step:useMetric()?2.5:5,days};
  for(let i=0;i<8;i++){
    const d=addCalendarDaysIso(iso(),i);
    try{
      const pl=i||trainSessionDate?rollingPlanForDate(d):todayPlanFiltered();
      days[d]={title:String(pl.focus||"Workout"),week:getWkForDate(d),exs:(pl.exs||[]).map(x=>{
        const e=exById(x.eid),name=e?e.name:x.eid,ru=repUnitOf(x),run=isRunExerciseName(name)||isTimedEx(x,name);
        return{name,rx:plainRx(x),sets:Math.max(1,Number(x.sets)||1),reps:Number(x.reps)||1,lb:run?0:Number(x.target)||0,rest:run?0:Number(x.restSec)||(e&&e.rest?parseRestSec(e.rest):90),unit:/^sec/.test(ru)?"sec":"reps",...(run?{phone:true}:{})};
      })};
    }catch(e){days[d]={title:"",week:1,exs:[]}}
  }
  return JSON.parse(JSON.stringify(out));
}
async function pushOnce(){
  if(!_pulled)await cloudPullOnce();
  if(!_pulled)throw new Error("Cloud not reachable");
  const seq=_changeSeq,uid=currentUser.uid,col=userDoc().collection("history");
  // History first: the main document only drops its copy once the months hold it.
  if(_historyByMonth)for(const [m,evs] of Object.entries(eventsByMonth(S.events,_cloudIds))){
    try{
      const all=await fbDb.runTransaction(async tx=>{
        const d=await tx.get(col.doc(m)),have=(d.exists&&d.data().events)||[];
        const next=mergeEvents(have,evs);tx.set(col.doc(m),{events:JSON.parse(JSON.stringify(next))});return next;
      });
      all.forEach(e=>_cloudIds.add(e.id));applyRemote({events:all},"");
    }catch(e){if(!isDenied(e))throw e;_historyByMonth=false;break}
  }
  if(!currentUser||currentUser.uid!==uid)return;
  let retry=false;
  await fbDb.runTransaction(async tx=>{
    retry=false;
    const d=await tx.get(userDoc()),data=d.exists?d.data():null;
    if(data&&data.state)applyRemote(data.state,data.at);
    // An older copy of the app may have saved sets straight into the main document.
    if(_historyByMonth&&Object.keys(eventsByMonth(S.events,_cloudIds)).length){retry=true;return}
    const state=cloudSettings(S);if(!_historyByMonth)state.events=JSON.parse(JSON.stringify(S.events));
    tx.set(userDoc(),{state,watch:watchPlan(),at:new Date().toISOString(),by:deviceId()});
  });
  if(retry||seq!==_changeSeq){_pushAgain=true;return}
  if(!_historyByMonth)S.events.forEach(e=>_cloudIds.add(e.id));
  lsSet(LS.dirty(uid),null);
}
/** Sends whatever the cloud is missing. One at a time; a failure keeps the work marked unsynced and tries again later. */
function cloudPush(){
  if(offlineMode||!fbDb||!currentUser)return Promise.resolve();
  if(_pushing){_pushAgain=true;return _pushing}
  _pushing=(async()=>{
    try{
      let left=5;do{_pushAgain=false;await withTimeout(pushOnce(),30000)}while(_pushAgain&&currentUser&&--left>0);
      if(typeof communityOptedIn==="function"&&communityOptedIn()){try{await communityPublishProfile()}catch(_){}}
    }catch(e){
      console.warn("Sync will retry:",e&&e.message);
      clearTimeout(_retryTimer);_retryTimer=setTimeout(()=>{if(isUnsynced())cloudPush()},60000);
    }finally{_pushing=null}
  })();
  return _pushing;
}
function startSync(){
  if(!fbDb||!currentUser)return;
  if(fbUnsub)fbUnsub();
  const mine=deviceId(),offs=[];
  const safe=(ref,fn)=>{try{offs.push(ref.onSnapshot(fn,e=>console.warn("sync listener",e&&e.message)))}catch(e){}};
  safe(userDoc(),doc=>{
    if(!doc.exists||(doc.metadata&&doc.metadata.hasPendingWrites))return;
    const d=doc.data();if(!d||!d.state||d.by===mine)return;
    if(applyRemote(d.state,d.at))render();
    if(isUnsynced()||Object.keys(eventsByMonth(S.events,_cloudIds)).length)cloudPush();
  });
  if(_historyByMonth)safe(userDoc().collection("history"),q=>{
    const evs=[];q.forEach(d=>{for(const e of (d.data().events||[]))if(e&&e.id&&!_cloudIds.has(e.id)){evs.push(e);_cloudIds.add(e.id)}});
    if(evs.length&&applyRemote({events:evs},""))render();
  });
  fbUnsub=()=>{offs.forEach(f=>{try{f&&f()}catch(e){}});fbUnsub=null};
}

/** Open the signed-in person's own copy. Data saved before accounts were kept
    apart goes to the account already signed in here; on a fresh sign-in we ask. */
async function openAccountStore(uid,typedSignIn){
  const legacy=lsGet("hw5");
  let claim=false;
  if(!lsGet(LS.key(uid))&&legacy){
    let had=0;try{const l=JSON.parse(legacy);had=((l.events||[]).length||(l.logs||[]).length)}catch(e){}
    claim=!typedSignIn;
    if(typedSignIn&&had)claim=!!(await showCustomModal("Add workouts from this phone?",`There are ${had} saved sets here that aren't linked to an account. Add them to yours only if they're your workouts.`,{confirmLabel:"They're mine",cancelLabel:"Not mine"}));
  }
  if(claim){lsSet(LS.key(uid),legacy);lsSet(LS.dirty(uid),"1")}
  storeUid=uid;lsSet(LS.last,uid);
  S=load(uid);_prints=fieldPrints(S);resetViewState();
  if(claim){
    // Saves an earlier version queued while offline may hold sets that never arrived.
    try{for(const q of await idbAll("queue")){S.events=mergeEvents(S.events||[],eventsOf(q.payload&&q.payload.state));await idbDel("queue",q.id)}reprojectLogs()}catch(e){}
    save();
    if(lsGet(LS.key(uid)))lsSet("hw5",null);
  }
}
function resetViewState(){trainSessionDate=null;trainFocusIdx=null;expandedWeek=null}
function showApp(){
  document.getElementById("authScreen").style.display="none";
  applyVisualTheme(false);
  if(!S.profile.onboarded){showOnboarding();return false}
  document.getElementById("mainNav").style.display="";
  document.getElementById("app").style.display="";
  render();
  return true;
}
let _enteredUid=null,_typedSignIn=false,_openedEarly=false;
/** Someone who has synced here before sees their plan at once. Signing in and
    syncing finish behind it, so a weak signal never holds up a workout. */
function openKnownAccount(){
  if(!storeUid||!lsGet(LS.synced(storeUid))||!lsGet(LS.key(storeUid))||!S.profile.onboarded||lsGet("hw-webauthn-cred"))return false;
  return _openedEarly=showApp();
}
/** Opened early, but this account is no longer signed in here. */
function closeEarlyAccount(){
  if(!_openedEarly)return;
  _openedEarly=false;closeTransientOverlays();
  document.getElementById("authScreen").style.display="flex";
  for(const id of ["mainNav","app"])document.getElementById(id).style.display="none";
}
async function enterApp(user){
  if(_enteredUid===user.uid)return; // Firebase reports a typed sign-in twice
  _enteredUid=user.uid;
  try{
    offlineMode=false;
    showAuthLoading();
    if(lsGet("hw-webauthn-cred")&&window.PublicKeyCredential){
      const ok=await webAuthnVerify();
      if(!ok){_enteredUid=null;showAuthLogin();toast("Biometric verification failed.");return}
    }
    const typed=_typedSignIn;_typedSignIn=false;
    _pulled=false;_cloudIds=new Set();currentUser=user;
    if(storeUid!==user.uid||!lsGet(LS.key(user.uid)))await openAccountStore(user.uid,typed);
    // Known on this device: open straight away and sync behind it. A new device
    // waits, so an existing account never sees the sign-up screens.
    const known=S.profile.onboarded&&!!lsGet(LS.synced(user.uid));
    const early=_openedEarly&&storeUid===user.uid;_openedEarly=false;
    let shown=known&&(early?(render(),true):showApp());
    try{const changed=await cloudPullOnce();if(shown&&changed)render()}
    catch(e){console.warn("First sync failed:",e&&e.message);if(!shown&&!S.profile.onboarded&&!lsGet(LS.synced(user.uid)))toast("Couldn't reach the cloud. If you already have an account, reconnect before setting up.",{duration:8000})}
    if(currentUser!==user)return;
    startSync();
    if(isUnsynced()||Object.keys(eventsByMonth(S.events,_cloudIds)).length)cloudPush();
    if(!shown)shown=showApp();
    if(shown)maybeOpenPendingPartnerJoin();
  }catch(err){
    _enteredUid=null;
    const e=document.getElementById("authErr");
    if(e){e.textContent=`enterApp failed: ${err&&err.message?err.message:"unknown"}`;e.classList.add("show")}
    throw err;
  }
}
/** The cloud library couldn't load. Someone who has used the app here can still train. */
function openLocalCopy(){
  if(!storeUid||!lsGet(LS.key(storeUid)))return false;
  // Already open: keep what's on screen, which may be a workout in progress.
  if(!_openedEarly){S=load(storeUid);_prints=fieldPrints(S);}
  if(!S.profile.onboarded)return false;
  offlineMode=true;
  if(_openedEarly)document.getElementById("authScreen").style.display="none";else showApp();
  toast("You're offline. Workouts are saved on this phone and sync next time you open the app online.",{duration:6000});
  return true;
}
async function doSignOut(){
  offlineMode=false;
  if(isUnsynced()&&currentUser)try{await withTimeout(cloudPush(),4000)}catch(e){}
  const kept=isUnsynced();
  save();
  if(fbUnsub)fbUnsub();
  clearTimeout(_retryTimer);
  try{closeTransientOverlays()}catch(e){}
  currentUser=null;_enteredUid=null;_pulled=false;_cloudIds=new Set();
  storeUid="";lsSet(LS.last,null);
  S=structuredClone(DEF);_prints=fieldPrints(S);resetViewState();
  const app=document.getElementById("app");if(app)app.innerHTML="";
  if(fbAuth)await fbAuth.signOut();
  document.getElementById("authScreen").style.display="flex";
  document.getElementById("mainNav").style.display="none";
  document.getElementById("app").style.display="none";
  showAuthLogin();
  if(kept)toast("Some workouts haven't synced yet. They're safe on this phone and will upload when you sign back in.",{duration:7000});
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
  document.body.classList.remove("boot");
  const setup=document.getElementById("auth-setup");
  if(setup)setup.style.display="none";
  document.getElementById("auth-login").style.display="block";
  document.getElementById("auth-loading").style.display="none";
  applyAuthTabUI();
}
function showAuthLoading(){
  document.body.classList.remove("boot");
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
    try{showAuthLoading();_typedSignIn=true;let u;if(authMode==="in"){const c=await fbAuth.signInWithEmailAndPassword(em,pw);u=c.user}else{const c=await fbAuth.createUserWithEmailAndPassword(em,pw);u=c.user;try{await u.sendEmailVerification()}catch(err){console.warn(err)}}await enterApp(u)}catch(e){
      _typedSignIn=false;showAuthLogin();showAuthErr(e.code==="auth/user-not-found"?"No account. Switch to Create Account.":e.code==="auth/wrong-password"||e.code==="auth/invalid-credential"?"Wrong email or password.":e.code==="auth/email-already-in-use"?"Email in use. Switch to Sign In.":e.message)}};
    document.getElementById("auth-pass").onkeydown=e=>{if(e.key==="Enter")document.getElementById("auth-go").click()};
}


let S=load();(()=>{const nid=()=>(typeof crypto!=="undefined"&&crypto.randomUUID?crypto.randomUUID():"log_"+Date.now()+"_"+Math.random().toString(36).slice(2,10));let ch=false;for(const l of S.logs){if(!l.id){l.id=nid();ch=true}}if(ch)save()})();
_prints=fieldPrints(S);
/** Only pregnancy and postpartum change what a legacy session contains. Profile
    type, Sculpt emphasis and look-and-feel goals never replace a workout: doing
    that removed every run and big lift from 104 of the 128 old plans. */
function womenBlueprintMode(){
  const m=getSafetyMode();
  return m==="pregnancy"||m==="postpartum"?m:"none";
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
let tab=TAB_TRAIN;let youSub="settings";let expandedWeek=null;let pdfLib=null,pdfCache=new Map();let toastTimer=null;let powerFocusOn=false;let ghostModeOn=false;
const DASH_RANGES=[["1w","1W"],["1m","1M"],["3m","3M"],["6m","6M"],["all","All-Time"]];
let authMode="up";let currentUser=null;let offlineMode=false;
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
      :kind==="go"?[[659,0,.1],[988,.13,.25]]
      :kind==="count"?[[880,0,.07]]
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
    <div style="font-size:12px;color:var(--text3)">${w.temperature>90?"Heat advisory — hydrate extra, consider indoor":""}${w.temperature<32?"Freezing — layer up or consider indoor":""}${w.windspeed>20?"Strong wind — plan route accordingly":""}</div></div></div>`;
}
function getShoeById(id){return(S.shoes||[]).find(s=>s.id===id)||null}
function shoeSelectHtml(selectedId){
  const shoes=(S.shoes||[]).filter(s=>!s.retired);
  if(!shoes.length)return"";
  return`<div class="shoe-select-wrap"><label style="font-size:12px;color:var(--text3)">Shoe</label><select class="input-sm shoe-select" data-selected="${selectedId||""}">${shoes.map(s=>`<option value="${s.id}" ${s.id===selectedId?"selected":""}>${s.name}${s.miles>=300?" ⚠️":""} (${Math.round(s.miles)} mi)</option>`).join("")}<option value="">No shoe</option></select></div>`;
}
function addMilesToShoe(shoeId,miles){
  if(!shoeId||!miles)return;
  const shoe=(S.shoes||[]).find(s=>s.id===shoeId);
  if(!shoe)return;
  shoe.miles=Math.max(0,(shoe.miles||0)+miles);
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
  m.setAttribute("content",light||document.body.classList.contains("appearance-light")?"#edecea":"#000000");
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
  if(forceNeutral||!S.profile.onboarded||(S.profile.prefs||{}).appearance==="light")b.classList.add("appearance-light");
  if(!forceNeutral&&S.profile.onboarded&&(S.profile.prefs||{}).oledMode)b.classList.add("theme-oled");
  // Blackout Pro: true-black performance look in dark mode (light mode opts out).
  if(!b.classList.contains("appearance-light"))b.classList.add("blackout");
  // index.html starts the next launch in this look, so it never flashes another.
  if(!forceNeutral&&S.profile.onboarded)lsSet("hw-look",[...b.classList].filter(c=>/^(theme-|appearance-|blackout$)/.test(c)).join(" "));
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
// ── Training profiles (src/core/profiles.ts) ──
// S.profileCfg holds the chosen profile and its settings. Without one, the user
// is still finishing an old plan and everything below falls back to PLANS.
let _cfgMemo={k:"",v:null};
function profileSlotTemplate(id){
  const t=S.schedule&&S.schedule.template;if(!t)return null;
  const ok=Object.values(t).some(x=>{const q=parseSlot(x);return q&&q.id===id;});
  return ok?t:null;
}
function activeCfg(){
  const raw=S.profileCfg;if(!raw||!raw.id)return null;
  const days=[...new Set(S.schedule.days||[])];
  const k=JSON.stringify([raw,days,S.schedule.sessionMin,S.schedule.template||0]);
  if(_cfgMemo.k===k)return _cfgMemo.v;
  // Days and minutes live in the schedule, so changing them there really does
  // change the plan.
  const v=normalizeConfig({...raw,days:profileSlotTemplate(raw.id)?raw.days:(days.length||raw.days),minutes:Number(S.schedule.sessionMin)||raw.minutes});
  _cfgMemo={k,v};
  return v;
}
function activeProgram(){
  const c=activeCfg();
  if(c){const p=profileById(c.id);return{id:c.id,name:p.name,goal:p.goal,slots:weekSlots(c),weeks:c.weeks,profile:p};}
  const plan=PLANS[S.planId!=null?S.planId:0]||PLANS[0];
  return{id:plan.id,name:plan.name,goal:plan.goal,slots:plan.slots,weeks:13,profile:null};
}
function programWeeks(){return activeProgram().weeks;}
/** Weekday → session for the active profile, Monday first. */
function profileDowSlots(c){
  const t=profileSlotTemplate(c.id);
  if(t){const o={};for(const d of Object.keys(t)){const q=parseSlot(t[d]);if(q&&q.id===c.id)o[d]=t[d];}return o;}
  const slots=weekSlots(c),o={};
  spacedDays(S.schedule.days||[],slots.length).forEach((d,i)=>{o[d]=slots[i];});
  return o;
}
/** Unclamped block week: 0 or less before the start, past the end once finished. */
function profileRawWeek(dateIso){return Math.floor(daysBetweenIso(S.program.start,dateIso)/7)+1;}
function isBlockDone(){const c=activeCfg();return!!c&&!isProgramPaused()&&profileRawWeek(iso())>c.weeks;}
/** Moves, swaps and catch-ups belong to the plan they were made in. */
function resetWeekEdits(){
  S.scheduleOverrides={};if(S.schedule)S.schedule.template=null;
  S.scheduleAdjust={catchUpQueue:[],missChoices:{},missSnoozed:{},extraTrainingIso:null,catchUpClearedDate:null};
  S.exerciseOrderByDate={};
  expandedWeek=null;
}
let _genDate=null; // the date a session is being built for: only earlier logs may shape it
function profileHistory(eid,before){
  const e=exById(eid);if(!e)return null;
  const c=activeCfg();
  const easyWeek=d=>{if(!c||d<S.program.start)return false;const k=weekInfo(c,profileRawWeek(d)).kind;return k!=="build";};
  const rows=(S.logs||[]).filter(l=>l.exercise===e.name&&l.date<before&&!l.partnerSession);
  if(!rows.length)return null;
  // A lighter week shouldn't pull the next normal week down with it.
  const dates=[...new Set(rows.map(l=>l.date))].sort().reverse();
  const day=dates.find(d=>!easyWeek(d))||dates[0];
  const sets=rows.filter(l=>l.date===day);
  const weight=Math.max(...sets.map(l=>Number(l.aW)||0));
  const top=sets.filter(l=>(Number(l.aW)||0)===weight);
  const feel=l=>l.liftFeel||l.outcome||"ok";
  return{weight,minReps:Math.min(...top.map(l=>Number(l.aR)||0)),sets:sets.length,hard:sets.filter(l=>feel(l)==="hard").length*2>=sets.length,easy:sets.every(l=>feel(l)==="easy")};
}
/** Two sessions in a row that mostly felt too hard. */
function twoHardSessions(before){
  const byDate={};
  for(const l of S.logs||[])if(l.date<before&&l.date>=S.program.start)(byDate[l.date]=byDate[l.date]||[]).push((l.liftFeel||l.outcome)==="hard");
  const last=Object.keys(byDate).sort().slice(-2);
  if(last.length<2||daysBetweenIso(last[1],before)>5)return false;
  return last.every(d=>byDate[d].filter(Boolean).length*2>=byDate[d].length);
}
function runMilesOnLog(l){
  if(Number(l.aDist)>0)return Number(l.aDist);
  const pace=Number(l.aW)||0,min=Number(l.aR)||0;
  return pace>0&&min>3?min*60/pace:0;
}
/** Longest run in the 30 days before a date, in miles (0 if none logged). */
function longestRunBefore(before){
  const from=addCalendarDaysIso(before,-30),by={};
  for(const l of S.logs||[])if(l.date<before&&l.date>=from&&isRunExerciseName(l.exercise))by[l.date]=(by[l.date]||0)+runMilesOnLog(l);
  return Object.values(by).reduce((m,x)=>Math.max(m,x),0);
}
function profileInputs(c,week){
  const today=iso(),before=_genDate||today;
  const cur=profileRawWeek(today);
  let recentRun=null;
  if(week>=cur&&cur>=1){
    const seen=Math.round(longestRunBefore(before<today?before:today)*10)/10;
    if(seen>0)recentRun={week:Math.min(cur,week),miles:seen};
    else if(cur>=5)recentRun={week:Math.min(cur,week),miles:Math.max(1,Math.min(3,c.longestRun||1))}; // a month without a logged run: start again gently
  }
  const life=getSafetyMode();
  return{
    equip:userEquip(),
    max:{bench:wmax1RM("bench"),squat:wmax1RM("squat"),dead:wmax1RM("dead")},
    adapt:S.adapt,zones:runZones(),
    history:eid=>profileHistory(eid,before),
    tired:before<=addCalendarDaysIso(today,2)&&twoHardSessions(before),
    lifeStage:life==="none"?"general":life,recentRun
  };
}
function profileDay(slot,week){
  const q=parseSlot(slot);if(!q)return null;
  let c=activeCfg();
  if(!c||c.id!==q.id)c=normalizeConfig({id:q.id,days:7,minutes:S.schedule.sessionMin});
  const day=buildSession(c,q.index,week,profileInputs(c,week));
  const out={...day,exs:day.exs};
  injectComputedWarmup(out);
  return out;
}
/** Start a profile now. The log, maxes and pace zones carry over. */
function applyProfile(cfg,opts={}){
  const c=normalizeConfig(cfg);if(!c)return false;
  resetWeekEdits();
  S.profileCfg=c;
  const chosen=opts.days&&opts.days.length?opts.days:(S.schedule.days||[]);
  S.schedule.days=spacedDays(chosen.length>=c.days?chosen:DEFAULT_DAYS[c.days],c.days);
  S.schedule.sessionMin=c.minutes;
  const start=firstTrainingIsoOnOrAfter(opts.start||iso())||iso();
  S.program={week:1,start,weekAnchor:{iso:start,week:1}};
  S.planOffer=null;
  return true;
}

function phaseName(w){const _c=activeCfg();if(_c)return weekInfo(_c,w).phase;try{return goalPhaseLabel(currentPlanGoal(),w);}catch(e){return w<=4?"Hypertrophy":w<=8?"Strength":w<=12?"Peak":"Test";}}
function phaseClass(w){const _s=profilePhaseStep(w);if(_s)return["phase-hyp","phase-str","phase-peak","phase-test"][_s-1];return w<=4?"phase-hyp":w<=8?"phase-str":w<=12?"phase-peak":"phase-test"}
/** 1–4 for profile blocks (thirds of the block, then taper/test), 0 for old plans. */
function profilePhaseStep(w){const c=activeCfg();if(!c)return 0;const i=weekInfo(c,w);if(i.kind==="test"||i.kind==="taper")return 4;const t=w/c.weeks;return t<=.34?1:t<=.67?2:3;}
function phaseColor(w){const _s=profilePhaseStep(w);if(_s)return["var(--ice)","var(--gold)","var(--fire)","var(--mint)"][_s-1];return w<=4?"var(--ice)":w<=8?"var(--gold)":w<=12?"var(--fire)":"var(--mint)"}
function phaseAbbrev(w){const _s=profilePhaseStep(w);if(_s)return phaseName(w).split(" ")[0].slice(0,5);return w<=4?"Hyp":w<=8?"Str":w<=12?"Peak":"Test"}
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
  // A squat with no weight chosen yet isn't a bodyweight squat.
  return exerciseNeeds(ex.eid)==="bodyweight"?"BW":"";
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
    const load=formatPrescribedLoad(ex);
    rx=`${sets}×${reps}${load?` @ ${load}`:""}`;
  }
  if(ex.tempo)rx+=` <span class="rx-tag rx-tag-tempo">${ex.tempo}</span>`;
  if(ex.setType)rx+=` <span class="rx-tag rx-tag-type">${ex.setType}</span>`;
  if(ex.isWarmup)rx=`<span class="rx-tag rx-tag-warmup">Warm-up</span> `+rx;
  return rx;
}
/** Minutes from the real sets, reps and rests — not the length that was asked for. */
function estimateDayMinutes(plan){
  const exs=(plan&&plan.exs)||[];
  if(!exs.length)return 0;
  return Math.max(5,Math.round(sessionMinutes(exs.map(ex=>{
    const e=exById(ex.eid);
    return{...ex,sets:Number(ex.sets)||1,reps:Number(ex.reps)||0,target:Number(ex.target)||0,unit:String(ex.unit||""),restSec:ex.restSec!=null?ex.restSec:(e&&e.rest?parseRestSec(e.rest):60)};
  }),6)));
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
// The active plan's goal (drives goal-aware periodization).
function currentPlanGoal(){return activeProgram().goal||"hybrid";}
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
let _dayEquipOverride=null; // what the day being built can use; null = the profile's usual gear
let _dayKit=null;           // the home kit while a home day is being built (heaviest weights)
/** What the user has at home: {have:[...],db,kb}, or null if never asked. */
function homeKit(){const k=(S.profile.prefs||{}).homeKit;return k&&Array.isArray(k.have)?k:null}
/** true = home, false = gym, null = never said. The day's own answer beats the usual one. */
function trainsAtHome(dateIso){
  const m=S.homeSessionByDate||{},pl=(S.profile.prefs||{}).trainPlace;
  return Object.prototype.hasOwnProperty.call(m,dateIso)?!!m[dateIso]:pl?!!pl.home:null;
}
/** Build a day with the equipment available where it will be done. */
function withDayGear(dateIso,fn,only){
  const e0=_dayEquipOverride,k0=_dayKit,home=only?only==="home":trainsAtHome(dateIso),kit=homeKit();
  if(home&&kit){_dayKit=kit;_dayEquipOverride=["exact",...kit.have]}
  else if(only){_dayKit=null;_dayEquipOverride=only}
  // "At a gym" from someone set up for home means the full plan.
  else if(home===false){_dayKit=null;_dayEquipOverride=equipSetOf(userEquip()).has("machine")?null:"gym"}
  try{return fn()}finally{_dayEquipOverride=e0;_dayKit=k0}
}
const gearFor=dateIso=>withDayGear(dateIso,()=>equipSetOf(userEquip()));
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
const GEAR_NAMES={barbell:"a barbell",rack:"a rack",bench:"a bench",dumbbell:"dumbbells",kettlebell:"a kettlebell",bands:"bands",pullup_bar:"a pull-up bar",cable:"a cable machine",machine:"that machine",treadmill:"a treadmill",bike:"a bike",rower:"a rower",dip_bars:"dip bars",box:"a box",jump_rope:"a jump rope",medball:"a medicine ball"};
function missingGear(eid,have){const g=exerciseGear(eid).find(x=>!x.split("|").some(y=>have.has(y)));return g?GEAR_NAMES[g.split("|")[0]]||g:""}
/** Turn a prescription into the same work on another exercise: its own load, sensible reps. */
function swapForGear(ex,id,have,light){
  const max={bench:wmax1RM("bench"),squat:wmax1RM("squat"),dead:wmax1RM("dead")},to=swapLoad(id,max),from=exById(ex.eid);
  const wasHold=unitRole(ex.unit)==="duration",n=missingGear(ex.eid,have),out={...ex,eid:id};delete out.repRange;delete out.pair;
  out.reason=n?`Instead of ${from?from.name:ex.eid}: you don't have ${n}.`:`Varied so you don't repeat ${from?from.name:ex.eid}.`;
  if(/^min/.test(String(ex.unit||"")))return{...out,target:0};
  const loaded=/^lb/.test(to.unit),bars=exerciseNeeds(id)==="barbell"&&exerciseNeeds(ex.eid)==="barbell"&&/^lb$/.test(ex.unit||"");
  const last=Number((S.lastLiftByEid||{})[id])||0,reps=Number(ex.reps)||10;
  out.unit=to.unit;
  out.target=!loaded?0:r5((last||(bars?(Number(ex.target)||0)*.85:to.start))*(light?.9:1));
  out.reps=to.hold?(wasHold?reps:30):wasHold?12:bars?reps:Math.max(reps,loaded?8:10);
  return out;
}
/** Last word on every generated day: nothing in it may need gear that isn't there. */
function fitDayToGear(p){
  try{
    if(!p||!p.exs||!p.exs.length)return p;
    const have=equipSetOf(userEquip()),kit=_dayKit,light=/deload|lighter week/i.test(p.focus||"");
    const own=new Set(p.exs.filter(x=>canDo(x.eid,have)).map(x=>x.eid)),used=new Set();
    p.exs=p.exs.map(ex=>{
      if(canDo(ex.eid,have)&&!used.has(ex.eid)){used.add(ex.eid);return ex}
      const id=fitEid(ex.eid,have,new Set([...own,...used]));
      if(!id)return canDo(ex.eid,have)?ex:null;
      used.add(id);return swapForGear(ex,id,have,light);
    }).filter(Boolean);
    if(kit)p.exs=p.exs.map(ex=>capToKit(ex,kit,new Set(p.exs.map(x=>x.eid))));
    if(!have.has("bike")&&!have.has("rower")&&!have.has("treadmill"))p.warmup=String(p.warmup||"").replace(/\d+(?:-\d+)? min (?:row machine|light rowing|bike|(?:easy |light )?cardio)/i,"5 min marching or jogging on the spot");
    if(!have.has("bands"))p.warmup=String(p.warmup||"").replace(/band pull-aparts/i,"arm circles");
  }catch(err){console.warn("fitDayToGear",err&&err.message)}
  return p;
}
/** Heavier than anything at home? Same effort from more reps with the heaviest there is. */
function capToKit(ex,kit,on){
  const need=exerciseNeeds(ex.eid),kbOnly=need==="dumbbell"&&!kit.have.includes("dumbbell")&&kit.have.includes("kettlebell");
  if(kbOnly)ex={...ex,reason:`${ex.reason?ex.reason+" ":""}Use your kettlebell.`};
  if(!(Number(ex.target)>0)||!/^lb/.test(String(ex.unit||""))||isRunExerciseName((exById(ex.eid)||{}).name||""))return ex;
  const bar=need==="barbell"?homeGymLadder():[];
  const cap=need==="barbell"?(bar.length?bar[bar.length-1]:0):kbOnly||need==="kettlebell"?kit.kb:need==="dumbbell"?kit.db:0;
  if(!(cap>0)||ex.target<=cap)return ex;
  const h=profileHistory(ex.eid,_genDate||iso());
  const c=capLoad(ex.target,Number(ex.reps)||8,cap,h?{weight:h.weight,reps:h.minReps}:null);
  if(!h&&c.reps>15)c.reps=15; // work up to the very long sets
  // Far too light for two legs? Put the same weight through one at a time.
  if(ex.eid==="goblet_squat"&&c.reps>=15&&!on.has("bss")&&canDo("bss",equipSetOf(userEquip())))
    return{...swapForGear(ex,"bss",equipSetOf(userEquip()),false),target:c.weight,reps:10,reason:`${formatLoadLbText(c.weight)} is light for both legs, so work one at a time.`};
  const out={...ex,target:c.weight,reps:c.reps,reason:`${formatLoadLbText(c.weight)} is the heaviest you have, so do more reps.`};delete out.repRange;
  return out;
}
// Replace any hard-coded numeric warmup ramp with one scaled to the day's main
// lift. Only touches days that actually have a weighted lift, so running/
// bodyweight warmups (which may legitimately contain digits) are left intact.
function injectComputedWarmup(out){
  try{
    const weighted=(out.exs||[]).filter(e=>/^lb$/.test(e.unit||"")&&Number(e.target)>0&&exerciseNeeds(e.eid)==="barbell");
    if(!weighted.length)return; // run/bodyweight day — leave warmup untouched
    const intro=String(out.warmup||"").split(/→\s*(?:bar|\d)/)[0].replace(/→\s*$/,"").trim();
    const ramp=warmupText(Number(weighted[0].target)||0,{unit:"lb"});
    out.warmup=ramp?(intro?intro+" → ":"")+ramp:(intro||out.warmup);
  }catch(err){}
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
function sortedScheduleDays(){
  const c=activeCfg();
  if(c)return Object.keys(profileDowSlots(c)).map(Number).sort((a,b)=>a-b);
  const raw=S.schedule.days||[1,2,3,4,5];return[...new Set(raw)].sort((a,b)=>a-b);
}
function planSlotsN(){return Math.max(1,activeProgram().slots.length)}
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
function blockWeekFromGlobalIdx(g){const N=planSlotsN();return clamp(Math.floor(g/N)+1,1,programWeeks())}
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
    S.program.weekAnchor={iso:iso(),week:clamp(w,1,programWeeks())};
  }
  return S.program.weekAnchor;
}
function programWeekForDate(dateIso){
  const c=activeCfg();if(c)return clamp(profileRawWeek(dateIso),1,c.weeks);
  const wa=ensureWeekAnchor();
  return weekFromAnchor(wa.iso,wa.week,dateIso,programWeeks());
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
    return Math.max(1,Math.min(programWeeks(),Math.floor(d/7)+1));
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
    if(!activeCfg()&&!isProgramPaused()&&S.program&&S.program.weekAnchor){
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
function trainingDatesInBlockWeek(blockWeek){
  const dows=new Set(sortedScheduleDays());
  let from;
  if(activeCfg())from=addCalendarDaysIso(S.program.start,(blockWeek-1)*7);
  else{const wa=ensureWeekAnchor();from=addCalendarDaysIso(wa.iso,(blockWeek-wa.week)*7);}
  return Array.from({length:7},(_,i)=>addCalendarDaysIso(from,i)).filter(d=>d>=S.program.start&&dows.has(parseIsoNoon(d).getDay()));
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
  const prev=_genDate;_genDate=dateIso;
  try{return withDayGear(dateIso,()=>{const c=activeCfg();return c?profilePlanForDate(c,dateIso):legacyPlanForDate(dateIso)});}
  finally{_genDate=prev;}
}
function profilePlanForDate(c,dateIso){
  const N=weekSlots(c).length;
  const off=(focus,finisher,o={})=>({focus,exs:[],finisher,slot:null,blockWeek:null,globalIdx:null,sessionInWeek:null,sessionsPerWeek:N,...o});
  const ov=(S.scheduleOverrides||{})[dateIso];
  let slot,bw=null,equip=null,moved=false;
  if(ov&&(ov.slot===null||ov.slot==="rest"))return off("Rest day · you moved this","Light walk or mobility — optional.",{_rescheduled:true});
  if(ov&&ov.slot&&(parseSlot(ov.slot)||{}).id===c.id){slot=ov.slot;bw=Number(ov.blockWeek)||null;equip=ov.equip||null;moved=true;}
  else slot=profileDowSlots(c)[parseIsoNoon(dateIso).getDay()];
  if(!slot)return off("Rest day","Easy walk or stretching, if you feel like it.");
  const raw=profileRawWeek(dateIso);
  if(raw<1&&!moved)return off("Program starts soon","Your first session is on "+S.program.start+".",{blockWeek:1});
  const week=bw||Math.min(Math.max(1,raw),c.weeks+1);
  const p=equip?withDayGear(dateIso,()=>mkDay(slot,week),equip):mkDay(slot,week);

  p.slot=slot;p.blockWeek=Math.min(week,c.weeks);p.betweenBlocks=week>c.weeks;p.globalIdx=null;
  p.sessionInWeek=parseSlot(slot).index+1;p.sessionsPerWeek=N;
  if(moved)p._rescheduled=true;if(equip)p._equipOverride=equip;
  p.exs=applyExerciseOrderForDate(dateIso,p.exs||[]);
  return p;
}
function legacyPlanForDate(dateIso){
  // Flexible-planner override: this date was hand-placed (slot moved, day toggled
  // off, or equipment changed) for one week. Honored before the default rolling map.
  const ov=(S.scheduleOverrides||{})[dateIso];
  if(ov){
    try{
      if(ov.slot===null||ov.slot==="rest")return{focus:"Rest day · you moved this",exs:[],finisher:"Light walk or mobility — optional.",slot:null,blockWeek:null,globalIdx:null,sessionInWeek:null,sessionsPerWeek:planSlotsN(),_rescheduled:true};
      const bw=Number(ov.blockWeek)||programWeekForDate(dateIso);
      const p=ov.equip?withDayGear(dateIso,()=>mkDay(ov.slot,bw),ov.equip):mkDay(ov.slot,bw);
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
  // The week follows the calendar, like every other screen; sessions keep rotating.
  const blockWeek=programWeekForDate(dateIso);
  const slotIdx=g%N;
  const slot=(plan.slots&&plan.slots[slotIdx])||"FB";
  const p=mkDay(slot,blockWeek);
  p.slot=slot;
  p.blockWeek=blockWeek;
  p.globalIdx=g;
  const wkDates=trainingDatesInBlockWeek(blockWeek),at=wkDates.indexOf(dateIso);
  p.sessionInWeek=at>=0?at+1:null;
  p.sessionsPerWeek=at>=0?wkDates.length:N;
  p.exs=applyExerciseOrderForDate(dateIso,p.exs||[]);
  return p;
}
function getWkForDate(d){return programWeekForDate(d);}
/** The only set of a catch-up was removed: the session is still owed. */
function reopenCatchUp(day){
  const adj=ensureScheduleAdjust(),a=adj.catchUpActive;
  if(!a||a.date!==day||(S.logs||[]).some(l=>l.date===day))return;
  adj.catchUpQueue.unshift(a.item);if(a.extra)adj.extraTrainingIso=day;
  adj.catchUpActive=null;adj.catchUpClearedDate=null;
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
    // Keep today's screen on this session until the day is over.
    adj.catchUpActive={date:logDate,item:adj.catchUpQueue.shift(),extra:q.dueIso!==logDate};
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
  return`<div class="card section pause-banner"><div class="pause-banner-body"><div class="pause-banner-title">Program paused</div><div class="pause-banner-text">You're on a break until <b style="color:var(--text)">${backLabel}</b>. Nothing counts as missed, and your block picks up right where you left off.</div></div><button type="button" class="btn btn-cta btn-sm" id="program-resume-now">Resume now</button></div>`;
}
function bindProgramPauseControls(){
  const r=document.getElementById("program-resume-now");
  if(r)r.onclick=()=>resumeProgramNow();
}
/** Put another day's session on today, so sets are always saved to the day they
    were done. A future session trades places with today's; a missed one takes
    today's place (after asking). Returns true once today holds the session. */
async function moveSessionToToday(fromIso){
  const today=iso();
  if(!fromIso||fromIso===today){trainSessionDate=null;return true}
  const src=rollingPlanForDate(fromIso);
  if(!src.slot||!(src.exs||[]).length){toast("There's no session on that day.");return false}
  if((S.logs||[]).some(l=>l.date===today)){toast("You've already logged training today. Use Reschedule week to move this session.");return false}
  const viewing=trainSessionDate;trainSessionDate=null;
  const cur=todayPlanFiltered();
  const curHasWork=!!cur.slot&&(cur.exs||[]).length>0;
  if(fromIso<today&&curHasWork){
    const nm=x=>String(x.focus||"session").split("·")[0].trim();
    const ok=await showCustomModal("Replace today's session?",`Today is <b>${nm(cur)}</b>. Doing the missed <b>${nm(src)}</b> session instead replaces it.`,{confirmLabel:"Replace today's"});
    if(!ok){trainSessionDate=viewing;return false}
  }
  const adj=ensureScheduleAdjust();
  const snapOv=JSON.parse(JSON.stringify(S.scheduleOverrides||{})),snapAdj=JSON.parse(JSON.stringify(adj));
  if(!S.scheduleOverrides)S.scheduleOverrides={};
  const place=(p)=>({slot:p.slot,blockWeek:p.blockWeek,...(p._equipOverride?{equip:p._equipOverride}:{})});
  S.scheduleOverrides[today]=place(src);
  if(fromIso>today)S.scheduleOverrides[fromIso]=curHasWork?place(cur):{slot:null};
  else adj.missChoices[fromIso]={choice:"done_today",on:today};
  // A catch-up that was due today has just been re-placed or replaced.
  if(cur._catchUpDue||cur._catchUpExtra){adj.catchUpQueue.shift();adj.extraTrainingIso=null}
  await persist();
  const label=parseIsoNoon(fromIso).toLocaleDateString(undefined,{weekday:"long"});
  toast(fromIso>today?(curHasWork?`Swapped today's session with ${label}'s.`:`${label}'s session moved to today.`):`${label}'s missed session is on for today.`,{undo:()=>{
    if((S.logs||[]).some(l=>l.date===today)){toast("You've already logged sets, so this stays on today.");return false}
    closeSessionPlayer(false);S.scheduleOverrides=snapOv;S.scheduleAdjust=snapAdj;persist();render();
  }});
  return true;
}
async function startSessionFromDay(fromIso){
  if(!(await moveSessionToToday(fromIso)))return;
  tab=TAB_TRAIN;render();openSessionPlayer();
}
function oldestUnresolvedMiss(){
  if(isProgramPaused()||isBlockDone())return null;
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
  return parts.length?`<div class="train-tl" role="presentation"><span style="font-size:12px;color:var(--text3);margin-right:8px">Next sessions</span>${parts.join("")}</div>`:"";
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
  const _c=activeCfg();if(_c)return weekInfo(_c,w).note;
  const phase=phaseName(w).toLowerCase();
  const plan=activeProgram();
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
  const plan=activeProgram();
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
function todayPlanFiltered(){
  autoWeek();
  const todayIso=activeTrainIso();
  const adj=ensureScheduleAdjust();
  const act=adj.catchUpActive&&adj.catchUpActive.date===todayIso?adj.catchUpActive:null;
  const q=act?act.item:adj.catchUpQueue[0];
  let base;
  if(q&&(act?!act.extra:q.dueIso===todayIso)){
    base=withDayGear(todayIso,()=>mkDay(q.slot,q.blockWeek));
    base.slot=q.slot;
    base.blockWeek=q.blockWeek;
    base.globalIdx=q.globalIdx;
    const N=planSlotsN();
    base.sessionInWeek=q.globalIdx!=null?(q.globalIdx%N)+1:((parseSlot(q.slot)||{index:0}).index+1);
    base.sessionsPerWeek=N;
    base._catchUpDue=true;
    base.exs=applyExerciseOrderForDate(todayIso,base.exs||[]);
  }else if(q&&(act||adj.extraTrainingIso===todayIso)){
    base=withDayGear(todayIso,()=>mkDay(q.slot,q.blockWeek));
    base.slot=q.slot;
    base.blockWeek=q.blockWeek;
    base.globalIdx=q.globalIdx;
    const N=planSlotsN();
    base.sessionInWeek=q.globalIdx!=null?(q.globalIdx%N)+1:((parseSlot(q.slot)||{index:0}).index+1);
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
    const oe=exById(originalEid),wasRun=isRunExerciseName(oe?oe.name:originalEid),nowRun=isRunExerciseName(ne?ne.name:alt);
    // A load from another exercise means nothing here: use your own last one, or start empty.
    const target=nowRun?ex.target:Number((S.lastLiftByEid||{})[alt])||0;
    const tag=ne?`Similar: ${ne.name}`:"Swapped";
    if(wasRun&&!nowRun)return{...ex,eid:alt,originalEid,sets:1,reps:runMinutes(ex),target:0,unit:"min",runType:"easy",miles:0,reason:"Easy effort, same time as the run."};
    return{...ex,eid:alt,originalEid,target,unit:exerciseNeeds(alt)==="bodyweight"&&unitRole(ex.unit)!=="duration"?"BW":ex.unit==="BW"?"lb":ex.unit,reason:ex.reason?`${ex.reason} · ${tag}`:tag};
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
  const effectiveQuick=qm;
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
  if(abFin&&abFin.items&&abFin.items.length){
    const have=gearFor(todayIso),on=new Set(exs.map(x=>x.eid));
    for(const it of abFin.items){const id=canDo(it.eid,have)?it.eid:fitEid(it.eid,have,on);if(!id)continue;on.add(id);exs=exs.concat(id===it.eid?it:swapForGear(it,id,have))}
  }
  const deloadHint=detectMainLiftPlateau(exs);
  return{...base,exs,quickNote,shortened:quickNote&&!qm,readiness,isTaper:taperMul<1,deloadHint,jointCount};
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
  {label:"Account",sub:"Sign out, set up again",blob:"account email sign onboard",scroll:"#settings-account"},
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
        return`<button type="button" class="global-search-hit" data-kind="ex" data-eid="${escSearch(e?e.id:name)}"><span class="global-search-hit-title">${escSearch(name)}</span><span class="global-search-hit-sub">${ct} logs</span></button>`;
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
      const rows=exHits.map(e=>`<button type="button" class="global-search-hit" data-kind="ex" data-eid="${escSearch(e.id)}"><span class="global-search-hit-title">${escSearch(e.name)}</span><span class="global-search-hit-sub">Exercise</span></button>`).join("");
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
    btn.onclick=()=>{closeGlobalSearch();openLibDetail(btn.dataset.eid)};
  });
  host.querySelectorAll(".global-search-hit[data-kind=\"log\"]").forEach(btn=>{
    btn.onclick=()=>{closeGlobalSearch();openRecord(btn.dataset.date)};
  });
  host.querySelectorAll(".global-search-hit[data-kind=\"set\"]").forEach(btn=>{
    btn.onclick=()=>{closeGlobalSearch();tab=TAB_YOU;youSub="settings";location.hash=TAB_YOU;sessionStorage.setItem("hw-scroll",btn.dataset.scroll);render()};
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
let restTimerId=null,restEndMs=0;
let workoutWakeLock=null;
function stopRestTimer(){if(restTimerId){clearInterval(restTimerId);restTimerId=null}const bar=document.getElementById("restBar");if(bar)bar.style.display="none"}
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
  return`<div class="ex-plate-inline" style="font-size:12px;color:var(--text2);margin-top:4px;display:flex;align-items:center;gap:5px;line-height:1.3"><span>${body}</span></div>`;
}
function snapToLadder(lb,ladder){
  if(!ladder||!ladder.length)return lb;
  let best=ladder[0],bd=Infinity;
  for(const v of ladder){const d=Math.abs(v-lb);if(d<bd-1e-9||(Math.abs(d-bd)<1e-9&&v<best)){bd=d;best=v;}}
  return best;
}
// Today is a home-gym session only if the user marked it so AND a bar/plate config exists.
function isHomeSessionToday(){
  const kit=homeKit();return trainsAtHome(activeTrainIso())===true&&!!kit&&kit.have.includes("barbell")&&!!homeGymCfg();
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
    return`<div class="ex-plate-inline" style="font-size:12px;color:var(--text2);margin-top:4px;display:flex;align-items:center;gap:5px;line-height:1.3"><span aria-hidden="true">🏋️</span><span>Per side: <b style="color:var(--text)">${parts}</b> <span style="color:var(--text3)">(${bar} ${unit} bar)</span></span></div>`;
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
function runPlateCalc(totalInput,barInput){
  const total=Number(totalInput)||0,bar=Number(barInput)||0;
  if(total<=0)return{err:"Enter a target weight."};
  if(useMetric()){const r=calcPlatesPerSideKg(total,bar);return{text:formatPlateResultKg(r,bar)}}
  const r=calcPlatesPerSide(total,bar);return{text:formatPlateResult(r,bar)};
}
function normalizeTabs(){if(tab==="dash"||tab==="ref"){tab=TAB_PROGRESS}else if(tab==="today"){tab=TAB_TRAIN}else if(tab==="log"){tab=TAB_PROGRESS}else if(tab==="program")tab=TAB_PLAN;else if(tab==="settings"){tab=TAB_YOU;youSub="settings"}else if(tab===TAB_SOCIAL){tab=TAB_YOU;youSub="community"}if(tab===TAB_YOU&&(youSub==="home"||youSub==="ref"))youSub="settings"}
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
/** Weeks in a row with training. This week counts once you train in it, and doesn't break the run before then. */
function weeksInARow(){
  const on=new Set((S.logs||[]).filter(l=>l.date&&l.date<=iso()).map(l=>weekDates(l.date,1)[0]));
  let d=weekDates(iso(),1)[0],n=0;if(!on.has(d))d=addCalendarDaysIso(d,-7);
  while(on.has(d)){n++;d=addCalendarDaysIso(d,-7)}
  return n;
}
function weekHasLogs(w){const dates=trainingDatesInBlockWeek(w);return dates.some(ds=>S.logs.some(l=>l.date===ds))}
function toast(m,opt){
  opt=opt||{};
  const el=document.getElementById("toast");if(!el)return;
  if(toastTimer)clearTimeout(toastTimer);
  el.classList.remove("show");
  const dur=opt.duration||(opt.undo?6800:3400);
  requestAnimationFrame(()=>{
    if(opt.undo){
      el.innerHTML=`<span class="toast-msg">${m}</span><button type="button" class="toast-undo">Undo</button>`;
      el.querySelector(".toast-undo").onclick=()=>{el.classList.remove("show");if(opt.undo()!==false)toast("Undone")};
    }else el.innerHTML=`<span class="toast-msg">${m}</span>`;
    el.classList.add("show");toastTimer=setTimeout(()=>el.classList.remove("show"),dur);
  });
}
/** Ask one question. `text` may hold markup, so callers escape anything a person typed. */
function showCustomModal(title,text,{inputPlaceholder,inputDefault,confirmLabel,cancelLabel,onConfirm}={}){
  return new Promise(resolve=>{
    const host=document.createElement("div");host.className="sp-host";document.body.appendChild(host);
    mountAsk(host,{title:title||"",html:text||"",input:inputPlaceholder?{label:inputPlaceholder,value:inputDefault||""}:null,confirm:confirmLabel||"Confirm",cancel:cancelLabel||"Cancel",
      onDone:v=>{host.remove();if(v!==null&&onConfirm)onConfirm(v);resolve(v)}});
  });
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
  const have=gearFor(activeTrainIso());
  function score(x){
    if(x.id===templateEid)return-1;
    if(!canDo(x.id,have))return-1;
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
  if(!id)return`<p style="font-size:12px;color:var(--text3)">Video coming soon.</p>`;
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
  node.innerHTML=`<div class="row" style="justify-content:space-between;margin-bottom:6px"><div class="row" style="gap:6px"><button class="btn btn-sm btn-ghost anat-view active" data-view="both">Both</button><button class="btn btn-sm btn-ghost anat-view" data-view="front">Front</button><button class="btn btn-sm btn-ghost anat-view" data-view="back">Back</button></div><div style="font-size:12px;color:var(--text2)" class="anat-readout">Tap a highlighted muscle to inspect</div></div><div class="anatomy-grid" style="position:relative"><div class="anatomy-panel anat-front">${front}<div class="anatomy-lbl">FRONT</div></div><div class="anatomy-panel anat-back">${back}<div class="anatomy-lbl">BACK</div></div><div class="anat-tooltip" id="anat-tooltip" hidden></div></div>`;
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
function showOnboarding(){
  applyVisualTheme(true);
  const scr=document.getElementById("obScreen"),card=document.getElementById("obCard");
  scr.classList.add("show");
  try{unmountProgramPicker(card);}catch(e){}
  card.innerHTML="";
  mountProgramPicker(card,{
    mode:"signup",today:iso(),weightUnit:massUnitLabel(),
    initial:{...pickerInitial(),name:S.profile.name==="Athlete"?"":(S.profile.name||""),...(S.profile.onboarded||activeCfg()?{}:{experience:"never",days:[1,3,5],minutes:45})},
    sample:profileSample,preview:previewProfileWeek,
    onFinish:finishOnboarding
  });
}
function hideOnboarding(){const c=document.getElementById("obCard");try{unmountProgramPicker(c)}catch(e){}document.getElementById("obScreen").classList.remove("show");document.getElementById("mainNav").style.display="";document.getElementById("app").style.display="";applyVisualTheme(false);startSync();render()}

/** Goal tags the rest of the app (coach notes, goal cards) already understands. */
const PROFILE_FOCUS_AREAS={
  first_steps:["Brand New to Training"],healthy_start:["Lose Weight"],lean_strong:["Lose Weight"],three_day_muscle:["Build Muscle"],muscle_45:["Build Muscle"],
  glutes_back:["Glute Shelf","Posture & Back Tone"],thirty_minute:["Build Muscle"],strength_34:["Bench Press","Squat","Deadlift"],serious_strength:["Bench Press","Squat","Deadlift"],
  meet_prep:["Powerlifting Total"],first_5k:["5K Running"],faster_5k:["5K Running"],half_marathon:["Run a Race (5K/10K/Half)"],lift_run:["General Fitness"],fitness_test:["Improve Conditioning"]
};
/** Starting maxes when none are known: low on purpose for people new to lifting,
    then corrected by what they log. Never based on sex. */
function startingMaxes(weightLb,experience){
  const bw=weightLb>0?weightLb:150,k=experience==="regular"?1:experience==="some"?.8:.6;
  return{bench:r5(bw*.65*k),squat:r5(bw*.85*k),dead:r5(bw*1.2*k)};
}
const PICKER_GEAR=["barbell","rack","bench","dumbbell","kettlebell","machine","bands","pullup_bar"];
function pickerInitial(){
  const pr=S.profile.prefs||{},c=activeCfg(),em=Number(pr.experienceMonths)||0;
  const liftDays=new Set((S.logs||[]).filter(l=>!isRunExerciseName(l.exercise)).map(l=>l.date)).size;
  const eq=userEquip(),seen=longestRunBefore(addCalendarDaysIso(iso(),1));
  const near=[10,8,5,3,2,1,0].find(x=>x<=(seen||(c?c.longestRun:0)))||0;
  const days=[...new Set(S.schedule.days||[])];
  return{
    experience:em>=18||liftDays>=60?"regular":em>=6||liftDays>=8?"some":"never",
    days:days.length>=3?days:[1,3,5],
    minutes:[30,45,60,75,90].reduce((b,m)=>Math.abs(m-(S.schedule.sessionMin||45))<Math.abs(b-(S.schedule.sessionMin||45))?m:b,45),
    equip:PICKER_GEAR.filter(x=>equipSetOf(eq).has(x)),
    longestRun:near,life:pr.lifeStage||"general",
    ...(c?{focus:c.focus,cardio:c.cardio,test:c.test,eventDate:c.eventDate>iso()?c.eventDate:""}:{})
  };
}
/** Plain words for one exercise: "3 × 8–12", "2.5 miles", "30 min". */
function plainRx(ex,range){
  const sets=Math.max(1,Number(ex.sets)||1),role=unitRole(ex.unit),ru=repUnitOf(ex);
  const pre=sets>1?`${sets} × `:"";
  if(role==="pace")return isRunTempoStyle(ex)?(ex.miles?`${ex.miles} ${ex.miles===1?"mile":"miles"}`:`${ex.reps} min`):`${sets} × ${mmss(Number(ex.target)||0)} fast`;
  if(ru==="min")return`${pre}${ex.reps} min`;
  if(ru==="sec")return`${pre}${ex.reps} sec`;
  if(ru==="sec/side")return`${pre}${ex.reps} sec each side`;
  return`${pre}${range&&ex.repRange?ex.repRange.join("–"):ex.reps}${sets>1?"":" reps"}`;
}
const exLine=(ex,range)=>{const e=exById(ex.eid);return`${e?e.name:ex.eid}: ${plainRx(ex,range===true)}`;};
function profileSample(id){
  const c=normalizeConfig({id});
  return weekSlots(c).map((_,i)=>buildSession(c,i,1,{equip:"gym",max:{bench:100,squat:130,dead:180},zones:runZones()}).focus);
}
function previewProfileWeek(cfg,a){
  const known=(S.logs||[]).length>0||S.profile.bench1RM>0,m=startingMaxes(massFieldToLb(a.weight)||S.profile.weight,a.experience);
  const inputs={equip:a.equip.includes("machine")?a.equip:["exact",...a.equip],max:known?{bench:wmax1RM("bench"),squat:wmax1RM("squat"),dead:wmax1RM("dead")}:m,zones:runZones(),lifeStage:a.life,recentRun:null};
  const slots=weekSlots(cfg),days=spacedDays(a.days,slots.length);
  return slots.map((_,i)=>{const s=buildSession(cfg,i,1,inputs);return{dow:days[i]!=null?days[i]:i+1,focus:s.focus,minutes:s.minutes,exercises:s.exs.map(x=>exLine(x,true))};});
}
/** Save what the picker learned. Health answers stay in the picker: only the
    "keep it gentle" result is stored, inside the plan setup. */
function applyPickerAnswers(r,signup){
  const a=r.answers,pr=S.profile.prefs||{};
  const months={never:0,some:6,regular:24}[a.experience];
  const cur=Number(pr.experienceMonths)||0,band=cur>=18?"regular":cur>=6?"some":"never";
  S.profile.prefs={...pr,
    experienceMonths:band===a.experience?cur:months,
    uiMode:pr.uiMode||(signup?(a.experience==="regular"?"pro":"coached"):pr.uiMode),
    equipmentInv:a.equip.slice(),equipment:a.equip.includes("machine")?"gym":"home",...(a.equip.includes("machine")?{trainPlace:{home:false}}:{trainPlace:{home:true},homeKit:{db:0,kb:0,...(pr.homeKit||{}),have:a.equip.filter(x=>x!=="bodyweight")}}),
    lifeStage:a.life,primaryGoal:"",style:"balanced"};
  S.goals.focusAreas=(PROFILE_FOCUS_AREAS[r.config.id]||["General Fitness"]).slice();
  const wt=massFieldToLb(a.weight);
  if(wt>0){S.profile.weight=wt;if(!S.profile.startWt)S.profile.startWt=wt;}
  const m=startingMaxes(S.profile.weight,a.experience);
  if(!S.profile.bench1RM)S.profile.bench1RM=m.bench;
  if(!S.profile.squat1RM)S.profile.squat1RM=m.squat;
  if(!S.profile.dead1RM)S.profile.dead1RM=m.dead;
  if(!S.profile.weight)S.profile.weight=S.profile.startWt=180;
  if(!S.profile.run4mi)S.profile.run4mi=a.longestRun>=5?2400:2640;
  if(S.planId==null)S.planId=0;
  applyProfile(r.config,{days:a.days});
}
async function finishOnboarding(r){
  const nm=(r.answers.name||"").trim();
  applyPickerAnswers(r,true);
  S.profile.name=nm||S.profile.name||"Athlete";
  S.profile.onboarded=true;
  await persist();
  tab=TAB_TRAIN;
  hideOnboarding();
  toast(`You're set${nm?", "+nm:""}. ${activeProgram().name} starts ${S.program.start===iso()?"today":parseIsoNoon(S.program.start).toLocaleDateString(undefined,{weekday:"long"})}.`);
}
/** Plan → Change program. Same questions as sign-up, with the week before and after. */
function openProgramPicker(startAt,opts={}){
  document.querySelectorAll(".pk-host").forEach(h=>h.remove());
  const host=document.createElement("div");host.className="sp-host pk-host";
  host.innerHTML=`<div class="pk-overlay" role="dialog" aria-modal="true" aria-label="Change program"><div class="ob-card pk-card"></div></div>`;
  document.body.appendChild(host);
  const card=host.querySelector(".pk-card");
  const close=()=>{try{unmountProgramPicker(card)}catch(e){}host.remove();};
  mountProgramPicker(card,{
    mode:"change",today:iso(),weightUnit:massUnitLabel(),initial:{...pickerInitial(),...(opts.initial||{})},startAt:startAt||null,
    before:{name:activeProgram().name,days:currentWeekSummary()},
    sample:profileSample,preview:previewProfileWeek,
    laterLabel:opts.laterLabel,onLater:opts.onLater?()=>{close();opts.onLater();}:undefined,
    onCancel:close,
    onFinish:async r=>{
      const keys=["planId","profileCfg","planOffer","program","schedule","scheduleOverrides","scheduleAdjust","exerciseOrderByDate","goals","profile"];
      const snap=JSON.parse(JSON.stringify(Object.fromEntries(keys.map(k=>[k,S[k]===undefined?null:S[k]]))));
      applyPickerAnswers(r,false);S.planOffer=null;
      await persist();close();render();
      toast(`${activeProgram().name} is your plan now. Your history is kept.`,{undo:()=>{for(const k of keys)S[k]=snap[k];expandedWeek=null;persist();render();},duration:8000});
    }
  });
}
/** This plan's sessions, week-1 style, for "your week now". */
function currentWeekSummary(){
  const from=iso(),out=[];
  for(let i=0;i<7;i++){
    const d=addCalendarDaysIso(from,i);let pl;try{pl=rollingPlanForDate(d)}catch(e){continue}
    if((pl.exs||[]).length)out.push({dow:parseIsoNoon(d).getDay(),focus:sessionName(pl),minutes:estimateDayMinutes(pl),exercises:pl.exs.map(exLine)});
  }
  return out.sort((x,y)=>(x.dow+6)%7-(y.dow+6)%7);
}
const sessionName=pl=>String((pl&&pl.focus)||"Session").replace(" (DELOAD)","").replace(/ · lighter week$/,"").split("·")[0].trim();

// ── Moving to the new plans, and finishing one ──
function legacyFinished(){return!activeCfg()&&!isProgramPaused()&&Math.floor(daysBetweenIso(S.program.start,iso())/7)>=13;}
function legacyMatch(){const m=profileForLegacyPlan(Number(S.planId)||0);return{...m,profile:profileById(m.id)};}
function openLegacyOffer(){
  const m=legacyMatch(),done=legacyFinished();
  openProgramPicker(m.id,{initial:{focus:m.focus,cardio:m.cardio},laterLabel:"Finish my current block first",
    onLater:done?undefined:async()=>{S.planOffer={choice:"finish",on:iso()};await persist();render();toast("Finish your block. We'll ask again at the end.");}});
}
/** One card at the top of Today and Plan when there's a plan decision to make. */
function planCardHtml(){
  if(!S.profile.onboarded||isProgramPaused())return"";
  const c=activeCfg();
  if(c){
    if(!isBlockDone())return"";
    const p=profileById(c.id);
    return`<div class="card section plan-next" id="plan-next"><h2 class="pn-title">You finished ${p.name}</h2><p class="pn-text">${c.weeks} weeks done. Sessions stay light until you pick what's next.</p>
      ${p.next.map((id,i)=>{const q=profileById(id);return`<button type="button" class="pk-choice plan-next-go" data-pid="${id}"><span class="pk-choice-title">${q.name}${i===0?" (our pick)":""}</span><span class="pk-choice-sub">${q.about}</span></button>`;}).join("")}
      <button type="button" class="pk-secondary plan-next-go" data-pid="${c.id}">Repeat ${p.name}</button></div>`;
  }
  const done=legacyFinished();
  if(S.planOffer&&S.planOffer.choice==="finish"&&!done)return"";
  const m=legacyMatch();
  return`<div class="card section plan-next" id="plan-offer"><h2 class="pn-title">Your plan is now ${m.profile.name}</h2><p class="pn-text">${done?"You reached the end of your old block. ":""}We replaced the old 128 programs with 15 better ones. ${m.profile.about} Your history stays.</p>
    <button type="button" class="pk-primary" id="plan-offer-open">See my new week</button>
    ${done?"":`<button type="button" class="pk-secondary" id="plan-offer-later">Finish my current block first</button>`}</div>`;
}
function bindPlanCard(){
  document.querySelectorAll(".plan-next-go").forEach(b=>b.onclick=()=>openProgramPicker(b.dataset.pid));
  const o=document.getElementById("plan-offer-open");if(o)o.onclick=openLegacyOffer;
  const l=document.getElementById("plan-offer-later");if(l)l.onclick=async()=>{S.planOffer={choice:"finish",on:iso()};await persist();render();toast("Finish your block. We'll ask again at the end.");};
}

// ── One sheet for any day: do today, move, swap or skip ──
const placeOf=p=>({slot:p.slot,blockWeek:p.blockWeek,...(p._equipOverride?{equip:p._equipOverride}:{})});
const dayLabel=d=>d===iso()?"Today":parseIsoNoon(d).toLocaleDateString(undefined,{weekday:"long",month:"short",day:"numeric"});
/** Days a session can go to. A missed session only goes to a free day, so it
    never pushes another one out; a coming session can trade places. */
function moveTargets(fromIso){
  const today=iso(),past=fromIso<today,out=[];
  for(let i=0;i<=7;i++){
    const d=addCalendarDaysIso(today,i);if(d===fromIso)continue;
    if((S.logs||[]).some(l=>l.date===d))continue;
    const pl=rollingPlanForDate(d),busy=!!(pl.exs||[]).length;
    if(past&&busy)continue;
    out.push({date:d,label:dayLabel(d),swap:busy?sessionName(pl):""});
  }
  return out;
}
async function moveSessionTo(fromIso,toIso){
  const src=rollingPlanForDate(fromIso),dst=rollingPlanForDate(toIso),today=iso();
  if(!src.slot||!(src.exs||[]).length||fromIso===toIso)return false;
  const adj=ensureScheduleAdjust(),busy=!!dst.slot&&(dst.exs||[]).length>0;
  if(fromIso<today&&busy)return false;
  const snapOv=JSON.parse(JSON.stringify(S.scheduleOverrides||{})),snapAdj=JSON.parse(JSON.stringify(adj));
  if(!S.scheduleOverrides)S.scheduleOverrides={};
  S.scheduleOverrides[toIso]=placeOf(src);
  if(fromIso<today)adj.missChoices[fromIso]={choice:"moved",to:toIso};
  else S.scheduleOverrides[fromIso]=busy?placeOf(dst):{slot:null};
  await persist();render();
  toast(busy?`Swapped ${dayLabel(fromIso)} and ${dayLabel(toIso)}.`:`${sessionName(src)} moved to ${dayLabel(toIso)}.`,{undo:()=>{S.scheduleOverrides=snapOv;S.scheduleAdjust=snapAdj;persist();render();}});
  return true;
}
async function skipSession(dateIso){
  const adj=ensureScheduleAdjust(),snapOv=JSON.parse(JSON.stringify(S.scheduleOverrides||{})),snapAdj=JSON.parse(JSON.stringify(adj));
  if(dateIso<iso())adj.missChoices[dateIso]={choice:"skip"};
  else{if(!S.scheduleOverrides)S.scheduleOverrides={};S.scheduleOverrides[dateIso]={slot:null};}
  await persist();render();
  toast("Session skipped.",{undo:()=>{S.scheduleOverrides=snapOv;S.scheduleAdjust=snapAdj;persist();render();}});
}
function openDaySheet(dateIso,showMove){
  document.querySelectorAll(".ds-host").forEach(h=>h.remove());
  const pl=rollingPlanForDate(dateIso),today=iso(),has=(pl.exs||[]).length>0;
  const logged=(S.logs||[]).some(l=>l.date===dateIso),past=dateIso<today,changed=!!(S.scheduleOverrides||{})[dateIso]&&!past&&!logged;
  const targets=has&&!logged?moveTargets(dateIso):[];
  const opener=document.activeElement;
  const host=document.createElement("div");host.className="sp-host ds-host";
  host.innerHTML=`<div class="ds-overlay"><div class="ds-sheet" role="dialog" aria-modal="true" aria-labelledby="ds-title" tabindex="-1">
    <div class="ds-date">${dayLabel(dateIso)}${logged?" · Done":""}</div>
    <h2 class="ds-title" id="ds-title">${has?sessionName(pl):"Rest day"}</h2>
    ${has?`<p class="ds-sub">About ${estimateDayMinutes(pl)} min${pl.summary?`. ${pl.summary}`:""}</p><ul class="ds-list">${pl.exs.map(ex=>{const e=exById(ex.eid);return`<li><span>${e?e.name:ex.eid}</span><span>${plainRx(ex)}</span></li>`;}).join("")}</ul>`:`<p class="ds-sub">${pl.finisher||"Rest is part of the plan."}</p>`}
    ${has&&!logged?`<button type="button" class="pk-primary" data-act="today">${dateIso===today?"Start":"Do it today"}</button>
    ${targets.length?`<details class="ds-move"${showMove?" open":""}><summary>Move to another day</summary>${targets.map(t=>`<button type="button" class="ds-target" data-to="${t.date}"><span>${t.label}</span><span>${t.swap?`Swap with ${t.swap}`:"Free"}</span></button>`).join("")}</details>`:""}
    <button type="button" class="pk-secondary" data-act="skip">Skip this session</button>`:""}
    ${changed?`<button type="button" class="pk-secondary" data-act="restore">Put back the planned session</button>`:""}
    <button type="button" class="pk-link" data-act="close">Close</button></div></div>`;
  document.body.appendChild(host);
  const close=()=>{host.remove();try{if(opener&&opener.isConnected)opener.focus()}catch(e){}};
  host.querySelector(".ds-overlay").onclick=e=>{if(e.target===e.currentTarget)close();};
  host.onkeydown=e=>{if(e.key==="Escape")close();};
  host.querySelectorAll(".ds-target").forEach(b=>b.onclick=()=>{close();moveSessionTo(dateIso,b.dataset.to);});
  host.querySelectorAll("[data-act]").forEach(b=>b.onclick=()=>{
    const act=b.dataset.act;close();
    if(act==="today"){if(dateIso===today){trainSessionDate=null;tab=TAB_TRAIN;if(location.hash!=="#"+TAB_TRAIN)location.hash=TAB_TRAIN;render();requestAnimationFrame(()=>openSessionPlayer());}else startSessionFromDay(dateIso);}
    else if(act==="skip")skipSession(dateIso);
    else if(act==="restore"){delete S.scheduleOverrides[dateIso];persist();render();toast("Back to the planned session.");}
  });
  const sheet=host.querySelector(".ds-sheet");sheet.focus();dragToClose(sheet,close);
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
  return[[TAB_TRAIN,"Today","Your session & log",NAV_ICONS.train],[TAB_PLAN,"Plan","Weekly schedule & block",NAV_ICONS.plan],[TAB_PROGRESS,"Progress","Trends, records & history",NAV_ICONS.progress],[TAB_YOU,"You","Profile, settings & community",NAV_ICONS.you]];
}
// One-glance training status on the Today tab: a reminder dot if today is a
// training day you haven't logged yet, a check once you've trained today.
/** Today has sets logged but isn't finished: more to do, and "Finish" not pressed. */
function todayInProgress(){
  const d=iso();
  if((S.sessionAdaptedByDate||{})[d]||!(S.logs||[]).some(l=>l.date===d))return false;
  try{return(rollingPlanForDate(d).exs||[]).some(ex=>{const x=exProgress(ex,d);return x.done<x.total})}catch(e){return false}
}
function trainStatusBadge(cls){
  try{
    const today=iso(),trains=globalSessionIndexForDate(today)!==null,loggedToday=(S.logs||[]).some(l=>l.date===today);
    if(trains&&loggedToday&&!todayInProgress())return`<span class="${cls} done" aria-hidden="true" style="position:absolute;top:4px;right:6px;font-size:12px;line-height:1;color:var(--mint)">✓</span>`;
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
    const title="Time to train";
    const body=`${(plan.focus||"Your session").replace(" (DELOAD)","")} · ${plan.exs.length} exercises is waiting.`;
    if(navigator.serviceWorker&&navigator.serviceWorker.ready){navigator.serviceWorker.ready.then(r=>r.showNotification(title,{body,icon:"./icons/icon-192.png"})).catch(()=>{try{new Notification(title,{body})}catch(e){}});}
    else{try{new Notification(title,{body})}catch(e){}}
  }catch(e){}
}
function closeTransientOverlays(){
  // Body-appended modal hosts (planner, calibration, run-test, summary) must
  // not survive tab navigation, and nor may the class that hides the tab bar.
  document.querySelectorAll(".sp-host,.pn-overlay").forEach(h=>{try{h.remove()}catch(e){}});
  if(sessionPlayerHost)closeSessionPlayer(false);
  document.body.classList.remove("player-open");
}
function renderTabBar(){
  let bar=document.getElementById("tabBar");
  if(!bar){bar=document.createElement("nav");bar.id="tabBar";bar.className="tabbar";bar.setAttribute("aria-label","Primary");document.body.appendChild(bar)}
  const nav=document.getElementById("mainNav");
  bar.hidden=!nav||nav.style.display==="none";
  bar.innerHTML=navTabs().map(([id,lb,hint,ic])=>`<button class="tabbar-btn ${tab===id?"active":""}" data-t="${id}" type="button" aria-label="${lb}: ${hint}" ${tab===id?'aria-current="page"':""}><span class="tabbar-ic" aria-hidden="true">${ic}</span>${lb}${id===TAB_TRAIN?trainStatusBadge("tabbar-badge"):""}</button>`).join("");
  bar.querySelectorAll(".tabbar-btn").forEach(b=>b.onclick=()=>{triggerHaptic("light");closeTransientOverlays();const t=b.dataset.t;if(location.hash==="#"+t){tab=t;render();window.scrollTo({top:0,behavior:"smooth"});}else location.hash=t;});
}
function renderNav(){
  renderNavBanners();
  const el=document.getElementById("navInner");const w=S.program.week;
  el.innerHTML=`<div class="logo">Hybrid<span class="logo-tag">Training</span></div><button type="button" class="nav-search-btn" id="nav-global-search" aria-label="Open search" title="Search"><svg class="nav-search-svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg></button>`+navTabs().map(([id,lb,hint,ic])=>`<button class="nav-btn ${tab===id?"active":""}" data-t="${id}" type="button" aria-label="${lb}: ${hint}" ${tab===id?'aria-current="page"':""} style="position:relative"><span class="nav-ic" aria-hidden="true">${ic}</span><span class="nav-lb">${lb}</span>${id===TAB_TRAIN?trainStatusBadge("nav-train-status"):""}</button>`).join("")+
    `<div class="nav-pill" id="navPill">Week ${w} of ${programWeeks()}</div>`+
    `<span class="nav-sync-indicator ${typeof navigator!=="undefined"&&navigator.onLine?"online":"offline"}" id="navSyncInd" title="${typeof navigator!=="undefined"&&navigator.onLine?"Synced":"Offline"}">${typeof navigator!=="undefined"&&navigator.onLine?"●":"○"}</span>`;
  el.querySelectorAll(".nav-btn[data-t]").forEach(b=>b.onclick=()=>{const t=b.dataset.t;if(location.hash==="#"+t){tab=t;render();}else location.hash=t;});
  const gs=document.getElementById("nav-global-search");if(gs)gs.onclick=()=>openGlobalSearch();
  renderTabBar();
}

// ═══════════════════════════════════════════════════════════
//  RENDER — DASHBOARD
// ═══════════════════════════════════════════════════════════
function warriorBadges(){
  const p=S.profile,n=(S.logs||[]).length,w=longestWeekRun((S.logs||[]).filter(l=>l.date)),b=Number(p.bench1RM)||0,q=Number(p.squat1RM)||0,d=Number(p.dead1RM)||0;
  const top=(list,v,f)=>{const x=list.filter(t=>v>=t).pop();return x?[f(x)]:[]};
  const lb=x=>formatLoadLbText(x);
  return[...top([4,13,26,52],w,x=>`${x} weeks in a row`),...top([50,150,500],n,x=>`${x} sets logged`),
    ...(b>=185?[`Bench ${lb(185)}`]:[]),...(q>=225?[`Squat ${lb(225)}`]:[]),...(d>=275?[`Deadlift ${lb(275)}`]:[]),...top([700,1000],b+q+d,x=>`${lb(x)} total`)];
}
function calcTotalXP(){
  let xp=0;
  for(const l of S.logs||[]){
    if(isRunExerciseName(l.exercise)){
      xp+=Math.round(runMilesOnLog(l)*100);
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
      const miles=runMilesOnLog(l);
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
.stat-label{font-size:12px;color:#5c6070;text-transform:uppercase;letter-spacing:.04em;margin-top:2px}
table{width:100%;border-collapse:collapse;font-size:12px}
th{text-align:left;font-weight:700;font-size:12px;color:#5c6070;text-transform:uppercase;letter-spacing:.04em;padding:6px 8px;border-bottom:2px solid #e0e2ea}
td{padding:6px 8px;border-bottom:1px solid #ecedf2}
.footer{margin-top:32px;text-align:center;font-size:12px;color:#8b8b9a;border-top:1px solid #e0e2ea;padding-top:12px}
.badge{display:inline-block;background:#f0f8ff;color:#4e8cff;border-radius:6px;padding:2px 8px;font-size:12px;font-weight:700;margin:2px}
@media print{body{padding:16px}button{display:none!important}}
</style></head><body>
<h1>Monthly Progress Report</h1>
<div class="subtitle">${monthName} · Week ${S.program.week}/${programWeeks()} · Level ${lvl} · ${xp.toLocaleString()} XP</div>
<div class="stats-grid">
  <div class="stat-card"><div class="stat-val">${sessionDays}</div><div class="stat-label">Training days</div></div>
  <div class="stat-card"><div class="stat-val">${totalSets}</div><div class="stat-label">Total sets</div></div>
  <div class="stat-card"><div class="stat-val">${totalVol>0?(totalVol>=1000?Math.round(totalVol/1000)+"k":Math.round(totalVol)):"0"}</div><div class="stat-label">Volume (lb)</div></div>
  <div class="stat-card"><div class="stat-val">${totalRun>0?totalRun.toFixed(1):"0"}</div><div class="stat-label">Miles run</div></div>
  <div class="stat-card"><div class="stat-val">${longestWeekRun((S.logs||[]).filter(l=>l.date))}</div><div class="stat-label">Most weeks in a row</div></div>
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
  const prog=activeProgram(),last=prog.weeks;
  if(S.program.week<last)return false;
  // Every planned day of the last week, or three for the old 13-week plans.
  const days=new Set((S.logs||[]).filter(l=>l.week===last&&l.date>=S.program.start).map(l=>l.date)).size;
  if(prog.profile?days<Math.max(2,prog.slots.length-1):(S.logs||[]).filter(l=>l.week===13).length<3)return false;
  const completed=(S.profile.prefs||{}).completedBlocks||[];
  if(completed.some(b=>b.start===S.program.start&&b.planId===prog.id))return false;
  completed.push({planId:prog.id,planName:prog.name,weeks:last,start:S.program.start,date:iso()});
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
    miles+=runMilesOnLog(l);
  }
  return Math.round(miles*10)/10;
}
function buildCommunityProfileSnapshot(){
  const handle=communityHandle();
  const xp=calcTotalXP();
  const level=calcWarriorLevel(xp);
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
    weeks:weeksInARow(),streak:0, // older versions showed days here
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
function postAgo(ts){
  const s=Math.max(0,Math.floor((Date.now()-ts)/1000));
  if(s<60)return`${s}s ago`;
  if(s<3600)return`${Math.floor(s/60)}m ago`;
  if(s<86400)return`${Math.floor(s/3600)}h ago`;
  return`${Math.floor(s/86400)}d ago`;
}
// Build the Social tab's view-model from app state + Firestore cache, with
// action callbacks bridging to the existing data layer.
function buildSocialProps(){
  const mode=(!currentUser&&!offlineMode)?"signed-out":offlineMode?"offline":"active";
  const optedIn=communityOptedIn();
  const myUid=currentUser?currentUser.uid:"";
  const map={hybrid:["hybridTotal",true],bench:["bench1RM",true],squat:["squat1RM",true],deadlift:["deadlift1RM",true],volume:["monthVolume",true],miles:["monthMiles",false],level:["level",false],weeks:["weeks",false]};
  const lt=map[_socialCache.leaderTab]?_socialCache.leaderTab:"weeks",[metric,unitLb]=map[lt],my=buildCommunityProfileSnapshot();
  const lift=v=>v>0?`${Math.round(loadInputDisplayFromLb(v)).toLocaleString()} ${massUnitLabel()}`:"not yet";
  const leaderRows=sortedLeaderboard(metric).filter(p=>Number(p[metric])>0).map((p,i)=>{const v=Number(p[metric])||0;return{uid:p.uid||"",handle:p.handle||"Athlete",level:p.level||1,me:p.uid===myUid,rank:i+1,display:unitLb?lift(v):metric==="monthMiles"?distText(v):metric==="weeks"?`${v} wk`:String(v)}});
  const posts=(_socialCache.posts||[]).map(p=>{const hb=Array.isArray(p.heartedBy)?p.heartedBy:[];return{id:p.id,uid:p.uid||"",handle:p.handle||"Athlete",text:p.text||"",ago:postAgo(Number(p.createdAt)||Date.now()),liked:!!(myUid&&hb.indexOf(myUid)>=0),own:p.uid===myUid,hearts:hb.length}});
  return{mode,totalAthletes:(_socialCache.profiles||[]).length,optedIn,handle:communityHandle(),myStats:{level:my.level,weeks:my.weeks,bench:lift(my.bench1RM),squat:lift(my.squat1RM),deadlift:lift(my.deadlift1RM),distance:distText(my.monthMiles)},leaderTab:lt,leaderRows,posts,actions:{join:socialJoin,editHandle:socialEditHandle,pushStats:socialPushStats,leave:socialLeave,setLeaderTab:(id)=>{_socialCache.leaderTab=id;mountSocialTab();},post:socialPost,heart:socialHeart,del:socialDelete}};
}
function mountSocialTab(){const c=document.getElementById("p-social");if(c)mountSocial(c,buildSocialProps());}
async function socialJoin(raw){const handle=safeHandle(raw);if(!handle||handle.length<3){toast("Pick a handle with 3-24 letters.");return}S.profile.prefs={...(S.profile.prefs||{}),community:true,communityHandle:handle};await persist();const ok=await communityPublishProfile();if(ok){triggerHaptic("heavy");toast(`Welcome to the community, ${handle}!`)}render();}
async function socialEditHandle(){const next=await showCustomModal("Edit handle","Pick a new public handle (3-24 chars).",{inputPlaceholder:"New handle",confirmLabel:"Save"});if(!next)return;const handle=safeHandle(next);if(handle.length<3){toast("Handle must be at least 3 characters.");return}S.profile.prefs={...(S.profile.prefs||{}),communityHandle:handle};await persist();await communityPublishProfile();render();}
async function socialPushStats(){const ok=await communityPublishProfile();if(ok)toast("Stats pushed to the community.");else toast("Couldn't push — check connection.");}
async function socialLeave(){const ok=await showCustomModal("Leave community?","Your community profile and posts will be removed. You can rejoin anytime.",{confirmLabel:"Leave",cancelLabel:"Stay"});if(!ok)return;await communityRemoveProfile();S.profile.prefs={...(S.profile.prefs||{}),community:false};await persist();toast("You've left the community.");render();}
async function socialPost(raw){const text=String(raw||"").trim();if(!text){toast("Write something first.");return}if(!communityOptedIn()){toast("Join the community to post.");return}const ok=await communityPostMessage(text);if(ok)triggerHaptic("light");}
async function socialHeart(id){if(!communityOptedIn()){toast("Join the community below to react.");return}triggerHaptic("light");await communityHeartPost(id);}
async function socialDelete(id){const ok=await showCustomModal("Delete post?","This will permanently remove your message from the community.",{confirmLabel:"Delete",cancelLabel:"Keep"});if(!ok)return;await communityDeletePost(id);}
function bindSocial(){startSocialSubs();mountSocialTab();}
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
// Per-week e1RM trend (lb/week) for a lift, from logged sessions.
// Single source of truth for a lift's displayed estimated 1RM = best logged
// e1RM (the same number Trophy Room and the chart use). 0 if never logged.
// Recent direction using the SAME recent-vs-older avg-e1RM method as the AI
// insights, so the projection's wording agrees with the insight card.
// "Goal projections" card: project ETA from logged trend toward each set goal.
// "Current" uses best LOGGED e1RM so it matches Trophy Room / the chart /
// AI insights (was using the stored profile max, which disagreed with them).
// Recent-runs analytics — surfaces the framework's logged distance/pace/HR.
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
  const mlHtml=monthLabels.map(m=>`<span style="grid-column:${m.week+1};font-size:12px;color:var(--text3)">${m.label}</span>`).join("");
  const dayLbls=["S","M","T","W","T","F","S"].map((l,i)=>`<span style="grid-row:${i+1};font-size:12px;color:var(--text3);text-align:right;padding-right:4px">${i%2===1?l:""}</span>`).join("");
  return`<div class="heatmap-wrap"><div class="heatmap-months" style="display:grid;grid-template-columns:20px repeat(${totalCols},minmax(0,14px));margin-bottom:2px"><span></span>${mlHtml}</div><div class="heatmap-grid" style="display:grid;grid-template-columns:20px repeat(${totalCols},minmax(0,14px));grid-template-rows:repeat(7,1fr);gap:2px">${dayLbls}${cells.join("")}</div><div class="heatmap-legend"><span style="font-size:12px;color:var(--text3)">Less</span>${[0,1,2,3,4].map(l=>`<div class="heatmap-cell heatmap-lvl-${l}" style="width:10px;height:10px"></div>`).join("")}<span style="font-size:12px;color:var(--text3)">More</span></div></div>`;
}
function isDeloadWeek(w){const c=activeCfg();return c?weekInfo(c,w).kind==="deload":w===4||w===8}
function isTaperWeek(w){const c=activeCfg();return c?weekInfo(c,w).kind==="taper":w===8||w===12}
/** Profile sessions already carry their own taper, so only old plans are scaled here. */
function taperSetMultiplier(w){return!activeCfg()&&isTaperWeek(w)?0.6:1}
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
  return`<div class="card section active-recovery-card"><div class="active-recovery-header"><span class="active-recovery-icon">${s.icon}</span><div><div class="active-recovery-title">Suggested Active Recovery</div><div class="active-recovery-subtitle">Today is a rest day — stay moving without stress</div></div></div><div class="active-recovery-body"><div class="active-recovery-name">${s.title}</div><div class="active-recovery-desc">${s.desc}</div></div><details class="info-accordion" style="margin-top:8px"><summary class="info-accordion-sum">Why active recovery?</summary><p style="font-size:12px;color:var(--text3);margin:6px 0 0;line-height:1.45">Light movement on rest days promotes blood flow and nutrient delivery to muscles without creating additional training stress. It speeds recovery and reduces stiffness.</p></details></div>`;
}
function deloadBannerHtml(w){
  const c=activeCfg();
  if(c){const i=weekInfo(c,w);if(i.kind==="build"||isBlockDone())return"";return`<div class="card section week-note"><h2 class="pn-title">Week ${w}: ${i.phase}</h2><p class="pn-text">${i.note}</p></div>`;}
  if(!isDeloadWeek(w))return"";
  const phase=w===4?"Hypertrophy":"Strength";
  return`<div class="card section deload-banner"><div class="deload-banner-body"><div class="deload-banner-title">Deload Week ${w}</div><div class="deload-banner-text">Goal: Systemic CNS recovery. Volume and intensity are reduced this week on purpose. Keep RPE below 7 — let your body absorb the ${phase} block gains.</div><details class="info-accordion" style="margin-top:6px"><summary class="info-accordion-sum">Why deload?</summary><p style="font-size:12px;color:var(--text3);margin:6px 0 0;line-height:1.45">After ${w===4?4:4} weeks of progressive loading, accumulated fatigue masks your true fitness. Backing off lets tendons, joints, and the nervous system recover. You'll come back stronger in the next phase.</p></details></div></div>`;
}

// ═══════════════════════════════════════════════════════════
//  RENDER — TRAIN / YOU WRAPPERS
// ═══════════════════════════════════════════════════════════
function renderTrain(){return`<div id="train-inner">${renderToday()}</div>`}
function renderYou(){
  if((youSub!=="settings"&&youSub!=="community")||!currentUser)youSub="settings";
  const tabs=currentUser?`<div class="subtab-row you-subtabs" role="tablist" aria-label="You sections">${[["settings","Settings"],["community","Community"]].map(([k,l])=>`<button type="button" class="subtab ${youSub===k?"on":""} you-sub" role="tab" aria-selected="${youSub===k}" data-s="${k}">${l}</button>`).join("")}</div>`:"";
  return`<div class="page-head"><h1 class="greet">You</h1></div>${tabs}<div id="you-inner">${youSub==="community"?`<div class="pane show" id="p-social"></div>`:renderSettings()}</div>`;
}
function bindTrain(){bindToday()}
function bindYou(){
  releaseWorkoutWakeLock();
  document.querySelectorAll(".you-sub").forEach(b=>b.onclick=()=>{youSub=b.dataset.s;render()});
  if(youSub==="community"){if(currentUser)bindSocial();}
  else{enhanceNumericInputs(document.getElementById("you-inner")||document);bindSettings()}
}

// ═══════════════════════════════════════════════════════════
//  RENDER — TODAY
// ═══════════════════════════════════════════════════════════
let _trainCardProps=new Map();
// ↑ Unwrap the host: the rendered .ex-card replaces the placeholder so its DOM
// position is identical to the old string output — preserving descendant and
// :last-child CSS (e.g. .superset-group .ex-card:last-child) and flex/grid gaps.
// Safe because the card is stateless and never re-renders after mount.
function renderToday(){
  _trainCardProps.clear();
  const dayIso=activeTrainIso();
  if(activeTrainIso()===iso())rememberPlace(activeTrainIso());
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
                <div class="today-hero-title" style="font-size:24px">On a break</div>
        <p style="font-size:13px;color:var(--text2);line-height:1.55;margin:10px auto 0;max-width:340px">Your program is paused until <b style="color:var(--text)">${backLabel}</b>. Rest up — nothing counts as missed. Feel like moving anyway? Resume and your block picks right back up.</p>
      </div>
    </div>`;
  }
  const prog=plan.exs.map(ex=>exProgress(ex,dayIso)),doneCount=prog.filter(x=>x.done>=x.total).length,anyLogged=prog.some(x=>x.done>0);
  let setsTotal=0,setsDone=0;
  prog.forEach(x=>{setsTotal+=x.total;setsDone+=x.done;});
  const RC=2*Math.PI*18;const ringOff=RC*(1-(setsTotal?Math.min(1,setsDone/setsTotal):0));
  const allDone=plan.exs.length>0&&doneCount>=plan.exs.length;
  const startedSome=anyLogged&&!allDone;
  const isPreviewDay=dayIso!==iso();
  const startLabel=isPreviewDay?"Do it today instead":allDone?(finalized?"Review session":"Wrap up session"):startedSome?(finalized?"Add more sets":"Resume session"):"Start session";
  const firstName=S.profile.name==="Athlete"?"":((S.profile.name||"").trim().split(/\s+/)[0])||"";
// One alert at a time, most useful first. The rest can wait until it's dealt with.
  const alerts=[planCardHtml(),!!catchBanner&&`<div class="session-banner" role="status">This is the workout you missed, moved to today.</div>`,`${miss?`<div class="card section miss-card"><h2 class="pn-title">You missed ${miss.dayName}</h2><p class="pn-text">${sessionName(rollingPlanForDate(miss.date))}. Do it another day, or let it go.</p><button type="button" class="pk-secondary" id="miss-more">Choose what to do</button><button type="button" class="pk-link" id="miss-skip">Skip it</button></div>`:""}`,`${showOffDayCatch?`<div class="card section" style="border-left:3px solid var(--border-lit)"><div style="font-size:13px;font-weight:600">Optional catch-up</div><details class="info-accordion" style="margin-top:6px"><summary class="info-accordion-sum">Why am I seeing this?</summary><p style="font-size:12px;color:var(--text2);margin:8px 0 0;line-height:1.45">No extra work is scheduled for today — totally optional. Add the queued session if you want more: <b style="color:var(--text)">${catchLabel||"Queued session"}</b></p></details><button type="button" class="btn btn-secondary-solid btn-sm" id="catchup-add-today" style="margin-top:8px">Add to today</button></div>`:""}`,deloadBannerHtml(w),`${!activeCfg()&&isTaperWeek(w)&&!isDeloadWeek(w)?`<div class="card section taper-banner"><div class="taper-banner-body"><div class="taper-banner-title">Taper Week ${w}</div><div class="taper-banner-text">Volume reduced by 40% while intensity stays high. This primes your nervous system for ${w===12?"next week's Test":"the Peak phase"}.</div></div></div>`:""}`];
  const alert=alerts.find(a=>a&&String(a).trim())||"";
  const short=plan.quickNote?`<p class="today-hero-note">${plan.shortened?"Shortened to two exercises to ease you back in after a missed workout.":"Shortened to two exercises: you chose short sessions in Settings."}${plan.shortened?` <button type="button" class="link-btn" id="today-full">Do the full session</button>`:""}</p>`:"";
  const start=plan.exs.length?`<button type="button" class="btn btn-cta btn-block today-start" id="train-begin-session">${startLabel}</button>${isPreviewDay?`<p class="today-hero-hint">This is a preview. Workouts are saved to the day you do them.</p>`:""}`:"";
  // A run outdoors is the same from the gym or from home.
  const place=(plan.exs||[]).some(x=>!isRunExerciseName((exById(x.eid)||{}).name||""))?trainsAtHome(dayIso):null;
  return`<div id="p-today" class="${plan.exs.length?"train-session-active":""}">
  <div class="page-head"><div class="greet-row"><h1 class="greet">Today</h1><button type="button" class="greet-gear" id="greet-settings" aria-label="Open settings">${IC.gear}</button></div></div>
  ${dateStripHtml()}
  ${trainSessionDate&&trainSessionDate!==iso()?`<div class="session-banner" role="status"><span>Viewing <b style="color:var(--text)">${dayLabel(trainSessionDate)}</b></span> <button type="button" class="btn btn-sm btn-secondary-solid" id="train-clear-date">Back to today</button></div>`:""}
  <div class="card today-hero section">
    ${plan.exs.length&&anyLogged?`<div class="today-ring" role="img" aria-label="${setsDone} of ${setsTotal} sets done today"><svg viewBox="0 0 44 44" aria-hidden="true"><circle class="tr-track" cx="22" cy="22" r="18"/><circle class="tr-fill" cx="22" cy="22" r="18" style="stroke-dasharray:${RC};stroke-dashoffset:${ringOff}"/></svg><span class="tr-num">${setsDone}/${setsTotal}</span></div>`:""}
    <div class="today-hero-title">${(plan.focus||(plan.exs.length?"Training day":"Recovery day")).replace(" (DELOAD)","")}</div>
    <div class="today-hero-sub">${plan.betweenBlocks?"Between plans":`${activeProgram().name}, week ${w} of ${programWeeks()}`}${coachedModeOn()||plan.betweenBlocks?"":`, ${phaseName(w)}`}</div>
    ${plan.exs.length?`<div class="today-hero-meta">About ${estimateDayMinutes(plan)} min, ${plan.exs.length} exercise${plan.exs.length!==1?"s":""}${place===null?"":place?", at home":", gym"}${place===null?"":` <button type="button" class="link-btn" id="today-home-gym">Change</button>`}</div>`:`<div class="today-hero-meta">Nothing scheduled. Rest is part of the plan.</div>`}
    ${short}${start}
    ${plan.exs.length&&!isPreviewDay?`<div id="readiness-mount"></div>`:""}
    ${plan.exs.length?`<div class="today-next"><div class="today-next-label">The session</div>${plan.exs.map((ex,i)=>{const e=exById(ex.eid);const nm=e?e.name:ex.eid;const exDone=prog[i].done>=prog[i].total;const spine=isRunExerciseName(nm)?"spine-run":(ex._abFinisher?"spine-core":"spine-lift");return`<div class="today-next-row ${spine}${exDone?" done":""}"><span class="today-next-num">${exDone?"✓":i+1}</span><span class="today-next-name">${nm}</span><span class="today-next-rx">${coachedModeOn()?plainRx(ex):formatPrescribedRx(ex)}</span></div>`}).join("")}</div>`:""}
    ${plan.exs.length&&plan.summary?`<p class="today-hero-note">${escPlanChip(plan.summary)}</p>`:""}${plan.exs.length&&plan.deloadHint?`<div class="today-hero-note">${escPlanChip(plan.deloadHint)}</div>`:""}
  </div>
  ${alert}
  <div class="today-quick-row">
    <button type="button" class="chip-action" id="train-reschedule">${IC.cal} Move or skip</button>
    <button type="button" class="chip-action" id="train-bring-friend">${IC.users} Train with a friend</button>
  </div>
  ${plan.exs.length?`<details class="card section" id="today-impact-fold"><summary style="font-size:13px;font-weight:600;cursor:pointer;list-style:none">What today works <span style="font-size:12px;color:var(--text3);font-weight:400">· muscle map${meta?" & coaching notes":""}</span></summary><div class="fig-wrap" style="margin-top:10px"><div class="fig-title">Combined stimulus</div>${anatomyContainer(zones)}<div class="fig-legend"><span><span class="dot" style="background:#00e676;opacity:1"></span>Primary</span><span><span class="dot" style="background:#00e676;opacity:.72"></span>Secondary</span><span><span class="dot" style="background:#00e676;opacity:.45"></span>Tertiary</span><span><span class="dot" style="background:#ff6b35;opacity:.65"></span>Burn</span></div></div>${meta?`<div style="margin-top:14px;border-top:1px solid var(--border);padding-top:12px"><div style="font-size:12px;color:var(--text2);margin-bottom:4px"><b style="color:var(--text)">Target:</b> ${meta.muscles}</div><div style="font-size:12px;color:var(--text2);margin-bottom:4px"><b style="color:var(--text)">Purpose:</b> ${meta.why}</div><div style="font-size:12px;color:var(--text2)"><b style="color:var(--text)">Progress:</b> ${meta.expect}</div></div>`:""}</div></details>`:""}
  ${micro?`<div class="card section" style="border-left:3px solid var(--gold)"><div style="font-size:12px;font-weight:700;color:var(--gold);margin-bottom:4px">Posture / prehab add-on</div><ol style="margin-left:16px;color:var(--text2);font-size:12px">${micro.map(x=>`<li>${x}</li>`).join("")}</ol></div>`:""}
  ${!plan.exs.length?`<div class="card section" style="text-align:center;padding:28px"><p style="font-size:15px;color:var(--text);font-weight:700;margin-bottom:8px">Recovery day</p><p style="font-size:13px;color:var(--text2)">Light walk or easy mobility — optional. Come back on your next scheduled train day.</p></div>${mindDomainHtml()}`:""}
  ${plan.exs.length?`<details class="card section" id="train-ease-panel"><summary style="font-size:13px;font-weight:600;cursor:pointer;list-style:none">Program feels too heavy? <span style="font-size:12px;color:var(--text3);font-weight:400">· ease it</span></summary><p style="font-size:12px;color:var(--text2);margin:10px 0;line-height:1.45">Nudge all lift/run adaptation down ~5% and add 5 minutes to your session budget (max 75 min).</p><button type="button" class="btn btn-cta btn-sm" id="train-ease-go">Ease my program</button></details>`:""}
  </div>`;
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
  if(awardBlockCompletionBadge()){celebrateFinish();setTimeout(()=>showCustomModal("🏅 Block Complete!",`You finished all ${programWeeks()} weeks. The medal is in your Trophy Room.`,{confirmLabel:"View Trophy Room",cancelLabel:"Close"}),700)}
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
// ── Session-shell cards (UI rebuild #4c): actions + mount into render slots ──
async function readinessSelect(v){if(!S.sessionReadinessByDate)S.sessionReadinessByDate={};S.sessionReadinessByDate[activeTrainIso()]=v;await persist();render();toast(v==="fatigued"?"Got it — easing loads about 5% today.":v==="strong"?"Feeling strong — loads nudged up ~3% today.":"Targets as prescribed today.");}
async function warmupToggle(idx,checked){const day=activeTrainIso();if(!S.warmupDoneByDate)S.warmupDoneByDate={};if(!S.warmupDoneByDate[day])S.warmupDoneByDate[day]={};S.warmupDoneByDate[day][String(idx)]=checked;await persist();}
function mountReadiness(){const c=document.getElementById("readiness-mount");if(!c)return;const plan=todayPlanFiltered();mountReadinessCard(c,{readiness:plan.readiness||"",onSelect:readinessSelect});}
// ── Workout-tools fold (UI rebuild #4d): actions + mount into render slot ──
async function toolsEqToggle(){const h=((S.profile.prefs||{}).equipment||"gym")==="home";S.profile.prefs={...(S.profile.prefs||{}),equipment:h?"gym":"home"};await persist();render();toast(S.profile.prefs.equipment==="home"?"Home equipment — DB / bodyweight swaps.":"Gym equipment — barbell-friendly session.");}
async function toolsQuickToggle(){const cur=Number((S.profile.prefs||{}).quickSessionMin)||0;S.profile.prefs={...(S.profile.prefs||{}),quickSessionMin:cur>0?0:15};await persist();render();toast(cur>0?"Showing full session":"15-min mode — first two lifts");}
function toolsOpenPlates(){const tpb=document.getElementById("train-plates-body");if(tpb&&!tpb.classList.contains("open"))tpb.classList.add("open");document.getElementById("train-plates-card")?.scrollIntoView({behavior:"smooth",block:"start"});}
function toolsOpenHealth(){tab=TAB_YOU;youSub="settings";sessionStorage.setItem("hw-scroll","#settings-health");render();}
function toolsOpenEase(){document.getElementById("train-ease-panel")?.scrollIntoView({behavior:"smooth",block:"center"});document.getElementById("train-ease-wiz")?.classList.add("show");}
function toolsCaffeineToggle(btn){if(caffeineTimerId){stopCaffeineTimer();const lbl=document.getElementById("caffeine-time");if(lbl){lbl.textContent="";lbl.style.color=""}btn.textContent="☕ Pre-workout (45 min)";toast("Caffeine timer cancelled")}else{startCaffeineTimer();btn.textContent="Cancel timer";toast("Pre-workout timer started — 45 min to peak caffeine")}}
const workoutToolsActions={eqToggle:toolsEqToggle,quickToggle:toolsQuickToggle,openPlates:toolsOpenPlates,openHealth:toolsOpenHealth,openEase:toolsOpenEase,caffeineToggle:toolsCaffeineToggle};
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
  if(trainsToday&&!loggedToday&&plan.exs.length)ins.push({k:"today",tone:"push",title:`Today: ${(plan.focus||"session").replace(" (DELOAD)","")}`,body:`${plan.exs.length} exercise${plan.exs.length!==1?"s":""} · about ${estimateDayMinutes(plan)} min. One tap to start.`,why:"It's a scheduled training day and nothing is logged yet.",action:{label:"Start now",hash:"#"+TAB_TRAIN}});
  else if(trainsToday&&loggedToday)ins.push({k:"done",tone:"win",title:"Today's session is in the books",body:"Logged. Rest up.",why:"At least one set is logged for today."});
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
  if(isDeloadWeek(w))ins.push({k:"deload",tone:"info",title:`Deload week ${w} — lighter on purpose`,body:coachedModeOn()?"Easy weeks are where the strength actually shows up.":"Volume cut this week so adaptations consolidate before the next build.",why:"Your plan sets lighter weeks so you recover before the next build."});
  for(const [id,label] of [["bench","Bench"],["squat","Squat"],["deadlift","Deadlift"]]){
    const e=exById(id);if(!e)continue;
    try{
      const res=detectPlateau(e1rmSeries(S.logs||[],e.name));
      if(res&&res.plateaued){ins.push({k:"plateau-"+id,tone:"warn",title:`${label} has gone flat`,body:coachedModeOn()?"Totally normal. The plan will change the stimulus before pushing weight again.":"e1RM flat across recent sessions — expect a rep-range or volume change rather than more load.",why:"Your estimated 1RM hasn't improved across recent logged sessions of this lift."});break;}
    }catch(e2){}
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
  return{sessions:days.length,sets,vol:Math.round(loadInputDisplayFromLb(vol)),unit:massUnitLabel(),topLift:top?top[0]:"",topVol:top?Math.round(loadInputDisplayFromLb(top[1])):0,days:days.length,miles:logs.reduce((t,l)=>isRunExerciseName(l.exercise)?t+runMilesOnLog(l):t,0)};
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
      <div class="wrapped-stat"><b>${w.miles?distText(w.miles):w.days}</b><span>${w.miles?"run":"days trained"}</span></div>
    </div>
    ${w.topLift?`<div class="wrapped-top">Biggest mover: <b>${w.topLift}</b> · ${w.topVol.toLocaleString()} ${w.unit}</div>`:""}
    <button type="button" class="btn btn-cta btn-block wrapped-share">Share my week</button>
  </div>`;
  document.body.appendChild(host);
  host.onclick=e=>{if(e.target===host)host.remove();};
  host.querySelector(".wrapped-close").onclick=()=>host.remove();
  host.querySelector(".wrapped-share").onclick=async()=>{
    const text=`My week on Hybrid: ${w.sessions} sessions, ${w.sets} sets, ${w.vol.toLocaleString()} ${w.unit} moved${w.topLift?`, biggest mover ${w.topLift}`:""}${w.miles?`, ${distText(w.miles)} run`:""}.`;
    try{if(navigator.share){await navigator.share({text});return;}}catch(e){if(e&&e.name==="AbortError")return;}
    try{await navigator.clipboard.writeText(text);toast("Copied — paste it anywhere.");}catch(e){toast(text);}
  };
}
// ── Progress tab (overhaul phase 4): Coach + clean analytics; legacy dash = Classic ──
let progressSub="overview";
// ── Goal journey: the road to your #1 target, visualized with milestones ──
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
function formatLogPerfSummary(log){
  if(!log)return"";
  if(isRunExerciseName(log.exercise)){
    const min=Number(log.aR)||0,pace=Number(log.aW)||0,mi=plausiblePace(pace)||Number(log.aDist)>0?runMilesOnLog(log):0,n=Number(log.aS)||1;
    return[mi>0?distText(mi*(Number(log.aDist)>0?1:n)):"",min>0?`${n>1?n+"×":""}${Math.round(min*10)/10} min`:"",plausiblePace(pace)?formatRunPaceLabel(pace):""].filter(Boolean).join(" · ");
  }
  if(!(Number(log.aW)>0))return`${log.aS}×${log.aR}`;
  return`${log.aS}×${log.aR} @ ${formatLoadLbText(log.aW)}`;
}
function distText(mi){const km=useMetric(),v=km?mi*KM:mi;return`${Math.round(v*10)/10} ${km?"km":"mi"}`;}
// Body photos stay on this device. Progress → Body weight and measurements shows them.
async function idbPut(store,key,val){const db=await idbOpen();if(!db)return;await new Promise(r=>{const tx=db.transaction(store,"readwrite");const os=tx.objectStore(store);if(os.keyPath)os.put(val);else os.put(val,key);tx.oncomplete=()=>r();tx.onerror=()=>r()});db.close()}
async function idbGet(store,key){const db=await idbOpen();if(!db)return null;const out=await new Promise(r=>{const tx=db.transaction(store,"readonly");const q=tx.objectStore(store).get(key);q.onsuccess=()=>r(q.result||null);q.onerror=()=>r(null)});db.close();return out}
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
  const id=photoId(dateIso);
  await idbPut("photos",id,{id,uid:currentUser?currentUser.uid:"",date:dateIso,iv:enc.iv,ct:enc.ct,type:enc.type,ts:Date.now()});
}
async function getBodyPhoto(dateIso){
  const rec=(await idbGet("photos",photoId(dateIso)))||(await idbGet("photos","photo-"+dateIso));
  if(!rec)return null;
  // An older photo under the shared name may belong to someone else, and won't decrypt.
  return decryptPhoto(rec).catch(()=>null);
}
async function getAllBodyPhotoDates(){
  const all=await idbAll("photos");
  const uid=currentUser?currentUser.uid:"";
  return [...new Set(all.filter(r=>!r.uid||r.uid===uid).map(r=>r.date))].sort();
}
/** Phone photos are huge; 1,400 pixels is plenty to compare. */
async function shrinkPhoto(file){
  const bmp=await createImageBitmap(file),k=Math.min(1,1400/Math.max(bmp.width,bmp.height)),c=document.createElement("canvas");
  c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);c.getContext("2d").drawImage(bmp,0,0,c.width,c.height);
  return new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error("no image")),"image/jpeg",.85));
}
function bodyPhotosProps(){
  return{dates:getAllBodyPhotoDates,label:d=>shortDay(d,{month:"short",day:"numeric",year:"numeric"}),
    url:async d=>{const b=await getBodyPhoto(d);return b?URL.createObjectURL(b):""},
    add:async f=>{const d=iso();await saveBodyPhoto(d,await shrinkPhoto(f));return!!(await getBodyPhoto(d))},
    remove:async d=>{if(!(await showCustomModal("Delete this photo?","It can't be brought back.",{confirmLabel:"Delete"})))return false;await idbDel("photos",photoId(d));await idbDel("photos","photo-"+d);return true}};
}
// ── Progress ────────────────────────────────────────────────────────────
// src/core/progress.ts does the maths; this gathers the log and words the result.
const GOAL_LIFTS=[["squat","Squat","squat1RM"],["bench","Bench press","bench1RM"],["deadlift","Deadlift","dead1RM"]];
const shortDay=(d,o)=>parseIsoNoon(d).toLocaleDateString(undefined,o||{month:"short",day:"numeric"});
/** Lifting that shows strength: deload weeks are light on purpose, so they aren't a dip. */
function trendLogs(){return(S.logs||[]).filter(l=>!isRunExerciseName(l.exercise)&&!(l.date>=S.program.start&&Number(l.week)>0&&isDeloadWeek(Number(l.week))));}
function fiveKTrend(){
  const at={cooper:b=>(b.value>0?720*Math.pow(3.107/b.value,1.06):0),mile:b=>b.value*Math.pow(3.107,1.06),fivek:b=>b.value};
  return((S.running||{}).benchmarks||[]).filter(b=>at[b.kind]).map(b=>({date:b.date,value:Math.round(at[b.kind](b))})).filter(p=>p.value>0);
}
function mainGoal(){
  const g=S.goals||{},prim={"Bench Press":"bench","Squat":"squat","Deadlift":"deadlift","Powerlifting Total":"squat"}[(S.profile.prefs||{}).primaryGoal||""];
  const target=id=>id==="weight"?Number(S.profile.goalWt)||0:Number(g[id])||0;
  const id=[g.main,prim,"squat","bench","deadlift","fiveK","weight"].find(x=>x&&target(x)>0);
  if(!id)return null;
  const today=iso(),mass=massUnitLabel(),show=lb=>Math.round(loadInputDisplayFromLb(lb));
  let points,name,text,unit="",lower=false,cur=0;
  if(id==="fiveK"){points=fiveKTrend();name="5K time";text=mmss;lower=true;cur=est5k(S.profile.run4mi);}
  else if(id==="weight"){points=(S.weightLog||[]).filter(w=>Number(w.wt)>0).map(w=>({date:w.date,value:Number(w.wt)}));name="Body weight";text=v=>`${show(v)} ${mass}`;unit=mass;cur=Number(S.profile.weight)||0;lower=target(id)<(Number(S.profile.startWt)||cur);}
  else{const d=GOAL_LIFTS.find(x=>x[0]===id);points=liftTrend(trendLogs(),[(exById(id)||{}).name]);name=d[1];text=v=>`${show(v)} ${mass}`;unit=mass;cur=Number(S.profile[d[2]])||0;}
  const t=trendOf(points,today);
  // Weight and race times are what they are today; a lift is its best recent day.
  if(points.length&&(id==="weight"||id==="fiveK"))t.now=points[points.length-1].value;
  if(!t.now)t.now=cur;
  return{id,name,points,text,unit,lower,target:target(id),trend:t,fc:forecast(t,target(id),today,lower)};
}
function goalLine(g){
  const to=`Goal ${g.text(g.target)}. `;
  if(g.fc.state==="reached")return`You've reached ${g.text(g.target)}. Time for a new goal.`;
  if(g.fc.state==="date")return`${to}At this rate, around ${shortDay(g.fc.date)}.`;
  if(g.fc.state==="far")return`${to}More than a year away at this rate. A nearer target may help.`;
  if(g.fc.state==="flat")return`${to}Holding steady for now, so there's no date yet.`;
  if(g.fc.state==="away")return`${to}Moving the other way at the moment, so there's no date.`;
  return`${to}${g.id==="fiveK"?"Log a few fitness tests to see a date.":g.id==="weight"?"Log your weight for two weeks to see a date.":"Train it for two weeks to see a date."}`;
}
const PROGRESS_INSIGHTS=/^(plateau|adapt|deload|cal)/;
function buildProgressProps(){
  const today=iso(),coached=coachedModeOn(),mass=massUnitLabel(),logs=(S.logs||[]).filter(l=>l.date&&l.date<=today),tl=trendLogs();
  const show=lb=>Math.round(loadInputDisplayFromLb(lb)),g=mainGoal();
  const byName={};for(const l of tl)if(Number(l.aW)>0&&Number(l.aR)>0)(byName[l.exercise]=byName[l.exercise]||new Set()).add(l.date);
  const mains=GOAL_LIFTS.map(x=>(exById(x[0])||{}).name),goalName=g&&(exById(g.id)||{}).name;
  const rank=n=>(n===goalName?1e6:0)+(mains.includes(n)?1e4:0)+byName[n].size;
  const names=Object.keys(byName).filter(n=>byName[n].size>=2||mains.includes(n)).sort((a,b)=>rank(b)-rank(a));
  const liftOf=name=>{
    const points=liftTrend(tl,[name]),t=trendOf(points,today),mine=logs.filter(l=>l.exercise===name&&Number(l.aW)>0),best=mine.reduce((m,l)=>!m||epley(l.aW,l.aR)>epley(m.aW,m.aR)?l:m,null);
    return{name,trend:t,view:{eid:(EX.find(e=>e.name===name)||{}).id||name,name,now:`${show(t.now)} ${mass}`,change:t.pct==null?`${t.need} more to compare`:t.pct===0?"steady":`${t.pct>0?"up":"down"} ${Math.abs(t.pct)}%`,dir:Math.sign(t.pct||0),
      points:points.slice(-16).map(p=>({label:shortDay(p.date),value:show(p.value),text:`${show(p.value)} ${mass}`})),best:best?`${best.aR} × ${formatLoadLbText(best.aW)}, ${shortDay(best.date)}`:"none yet",
      recent:mine.slice().sort((a,b)=>a.date<b.date?1:-1).slice(0,5).map(l=>({date:shortDay(l.date),text:formatLogPerfSummary(l)}))}};
  };
  const lifts=names.slice(0,coached?5:10).map(liftOf);
  const rw=runWeeks(logs,isRunExerciseName,runMilesOnLog,today),paced=rw.filter(w=>w.pace),paceT=trendOf(paced.map(w=>({date:w.week,value:w.pace})),today),hasRuns=logs.some(l=>isRunExerciseName(l.exercise))||weekDates(iso(),1).some(d=>{try{return(rollingPlanForDate(d).exs||[]).some(x=>isRunExerciseName((exById(x.eid)||{}).name||x.eid))}catch(e){return false}});
  const z=runZones(),bm=latestBenchmark((S.running||{}).benchmarks||[]),bmName=bm&&(bm.from||({cooper:"12-minute test",mile:"mile test",fivek:"5K test"})[bm.kind]);
  const subjects=[];
  if(g&&g.id==="fiveK")subjects.push({name:"Your 5K",trend:g.trend,lowerIsBetter:true});
  lifts.slice(0,5).forEach(l=>subjects.push({name:l.name,trend:l.trend}));
  if(paced.length)subjects.push({name:"Your easy pace",trend:paceT,lowerIsBetter:true});
  const weeks=trainingWeeks(logs,today),vol={};
  for(const l of logs)if(!isRunExerciseName(l.exercise)){const k=weekDates(l.date,1)[0];vol[k]=(vol[k]||0)+(Number(l.aS)||1)*(Number(l.aR)||0)*(Number(l.aW)||0);}
  const wkLabel=(w,i,a)=>i===a.length-1?"This week":`Week of ${shortDay(w)}`;
  const thisWeek=weekDates(today,1),planned=thisWeek.filter(d=>{if(logs.some(l=>l.date===d))return true;if(d<S.program.start)return false;try{return(rollingPlanForDate(d).exs||[]).length>0}catch(e){return false}}).length;
  const days=[...new Set(logs.map(l=>l.date))].sort().reverse();
  return{coached,today,answer:progressAnswer(subjects,days.length),
    goal:g?{name:g.name,value:g.id==="fiveK"?mmss(g.trend.now):String(show(g.trend.now)),unit:g.unit,line:goalLine(g),points:g.points.slice(-16).map(p=>({label:shortDay(p.date),value:p.value,text:g.text(p.value)})),target:{value:g.target,text:`Goal ${g.text(g.target)}`},lowerIsBetter:g.id==="fiveK"}:null,
    lifts:lifts.map(l=>l.view),
    run:hasRuns?{miles:rw.map((w,i,a)=>({label:wkLabel(w.week,i,a),value:w.miles,text:distText(w.miles)})),pace:paced.map(w=>({label:shortDay(w.week),value:w.pace,text:formatRunPaceLabel(w.pace)})),week:distText(rw[rw.length-1].miles),paceNow:paced.length?formatRunPaceLabel(paced[paced.length-1].pace):"",paceChange:paceT.pct==null||paceT.pct===0?"":`${Math.abs(paceT.pct)}% ${paceT.pct<0?"faster":"slower"} over ${paceT.weeks} weeks.`,
      zones:[["Easy",z.easy],["Long",z.long],["Steady",z.steady],["Tempo",z.tempo],["Interval",z.interval]].map(([name,p])=>({name,pace:formatRunPaceLabel(p)})),zoneFrom:bm?`From your ${bmName} on ${shortDay(bm.date)}.`:"Estimated from your profile. A fitness test makes them yours."}:null,
    weeks:weeks.map((w,i,a)=>({label:wkLabel(w.week,i,a),value:w.days,text:`${w.days} day${w.days===1?"":"s"}`})),planned,thisWeek:weeks[weeks.length-1].days,
    volume:weeks.map((w,i,a)=>({label:wkLabel(w.week,i,a),value:show(vol[w.week]||0),text:`${show(vol[w.week]||0).toLocaleString()} ${mass}`})),volumeUnit:mass,
    insights:coachInsights().filter(i=>PROGRESS_INSIGHTS.test(i.k)).slice(0,coached?1:2),
    history:days.map(d=>{const dl=logs.filter(l=>l.date===d),nm=[...new Set(dl.map(l=>l.exercise))],mi=dl.reduce((t,l)=>isRunExerciseName(l.exercise)?t+runMilesOnLog(l):t,0),sets=dl.reduce((t,l)=>isRunExerciseName(l.exercise)?t:t+(Number(l.aS)||1),0),label=shortDay(d,{weekday:"short",month:"short",day:"numeric",...(d.slice(0,4)===today.slice(0,4)?{}:{year:"numeric"})});
      return{date:d,label,what:nm.slice(0,2).join(", ")+(nm.length>2?` +${nm.length-2}`:""),count:[sets?`${sets} set${sets===1?"":"s"}`:"",mi?distText(mi):""].filter(Boolean).join(" · "),find:`${label} ${d} ${nm.join(" ")} ${dl.map(l=>l.note||"").join(" ")}`.toLowerCase()};}),
    repairs:repairList(),
    actions:{repair:applyRepair,setGoal:openGoalSheet,logTest:openTestSheet,openDay:openRecord,insight:h=>{if(h.indexOf("cal:")===0){openMaxCalibration(h.slice(4));return}location.hash=h}}};
}
/** Entries an older version saved wrongly. Nothing changes until you press the button. */
function repairList(){
  return findRepairs((S.logs||[]).filter(l=>!l.partnerSession),iso(),(S.profile.prefs||{}).keptLogs||[]).map(r=>{
    const n=r.ids.length,sets=`${n} ${r.kind==="pace"?"interval":"set"}${n===1?"":"s"}`;
    return r.kind==="pace"
      ?{key:r.key,date:r.date,text:`${dayLabel(r.date)}: ${sets} saved at ${formatRunPaceLabel(Math.min(...r.from))}, too fast to be real. It should be about ${formatRunPaceLabel(Math.min(...r.to))}.`,fix:"Fix the pace"}
      :{key:r.key,date:r.date,text:`${sets} saved for ${dayLabel(r.date)}, before that day came.${r.to===iso()?"":` You entered ${n===1?"it":"them"} on ${dayLabel(r.to)}.`}`,fix:r.to===iso()?"Move to today":`Move to ${shortDay(r.to)}`};
  });
}
async function applyRepair(key,keep){
  const r=findRepairs((S.logs||[]).filter(l=>!l.partnerSession),iso(),(S.profile.prefs||{}).keptLogs||[]).find(x=>x.key===key);if(!r)return;
  const prev=S.events.slice(),prefs=S.profile.prefs;
  if(keep)S.profile.prefs={...prefs,keptLogs:[...(prefs.keptLogs||[]),...r.ids].slice(-500)};
  else for(const id of r.ids){
    const l=S.logs.find(x=>String(x.id)===id);if(!l)continue;
    if(r.kind==="date")editLog(id,{date:r.to,week:getWkForDate(r.to)});
    else editLog(id,{...repairedRep(Number(l.aW),r.repMiles),tW:0,runType:l.runType||"interval"});
  }
  await persist();render();
  toast(keep?"OK, left as it is.":"Fixed.",{undo:async()=>{if(keep)S.profile.prefs=prefs;else revertHistory(prev);await persist();render()},duration:8000});
}
function sheetHost(){const host=document.createElement("div");host.className="sp-host";document.body.appendChild(host);return host;}
function openGoalSheet(){
  const host=sheetHost(),close=()=>host.remove(),mass=massUnitLabel(),g=S.goals,cur=mainGoal(),num=lb=>lb>0?String(Math.round(loadInputDisplayFromLb(lb))):"";
  mountGoalSheet(host,{current:cur?cur.id:"squat",onClose:close,
    options:[...GOAL_LIFTS.map(([id,label])=>({id,label,hint:`One-rep max to reach (${mass})`,value:num(g[id])})),{id:"fiveK",label:"5K time",hint:"Time to beat (minutes:seconds)",value:g.fiveK>0?mmss(g.fiveK):"",clock:true},{id:"weight",label:"Body weight",hint:`Weight to reach (${mass})`,value:num(S.profile.goalWt)}],
    onSave:(id,raw)=>{
      const v=id==="fiveK"?paceSecPerMiFromInput(raw):loadInputToLb(Number(String(raw).replace(",",".")));
      if(!(v>0)||(id==="fiveK"&&(v<720||v>7200))||(id==="weight"&&(v<70||v>600))||(id!=="fiveK"&&v>1500))return id==="fiveK"?"Enter a time like 25:00.":"Enter a weight to aim for.";
      if(id==="weight")S.profile.goalWt=v;else S.goals[id]=v;
      S.goals.main=id;persist();close();render();toast("Goal saved.");return null;
    }});
}
function openTestSheet(){
  const host=sheetHost(),close=()=>host.remove(),u=recordUnits();
  mountTestSheet(host,{distUnit:u.dist,onClose:close,onSave:(kind,raw)=>{
    if(kind==="cooper"){const mi=u.milesFromInput(Number(String(raw).replace(",","."))||0);if(!(mi>=0.5&&mi<=3.2))return"Enter the distance you covered in 12 minutes.";logBenchmark("cooper",Math.round(mi*100)/100);}
    else{const sec=paceSecPerMiFromInput(raw);if(!plausiblePace(sec/(kind==="mile"?1:3.107)))return"Enter a time like "+(kind==="mile"?"8:00.":"25:00.");logBenchmark(kind,sec);}
    close();render();toast("Your training paces are updated.");return null;}});
}
function renderProgressTab(){
  return`<div id="progress-inner"><div id="prog-main"></div>
  <div id="prog-shoes"></div>
  <details class="pg-more"><summary>Body weight and measurements</summary><div id="prog-body"></div><details class="card section" id="prog-log-body"><summary>Add today's numbers</summary><div id="prog-body-log"></div></details><details class="card section" id="prog-photos"><summary>Body photos</summary><div id="prog-photos-in"></div></details></details>
  <details class="pg-more"><summary id="prog-ach-sum">Achievements</summary><div id="prog-ach"></div></details>
  <div id="prog-hist"></div>
  <div class="k-row pg-foot"><button type="button" class="k-btn" id="prog-wrapped">Share your week</button><button type="button" class="k-btn" id="prog-export-pdf">Export report</button></div></div>`;
}
function bindProgressTab(){
  releaseWorkoutWakeLock();
  const el=id=>document.getElementById(id),p=buildProgressProps(),a=buildAchievementsProps();
  mountProgress(el("prog-main"),p);mountHistory(el("prog-hist"),p);
  if(p.run||(S.shoes||[]).length){el("prog-shoes").innerHTML=shoesHtml();bindShoes();}
  mountAchievements(el("prog-ach"),a);el("prog-ach-sum").textContent=`Achievements (${a.earnedCount} of ${a.totalCount})`;
  mountBodyMetrics(el("prog-body"),buildBodyMetricsProps());
  el("prog-body-log").innerHTML=bodyLogInputsHtml();bindBodyLogInputs(el("prog-log-body"));
  const ph=el("prog-photos");ph.addEventListener("toggle",()=>{if(ph.open&&!ph.dataset.on){ph.dataset.on="1";mountBodyPhotos(el("prog-photos-in"),bodyPhotosProps())}});
  el("prog-export-pdf").onclick=()=>generateProgressPdf();
  el("prog-wrapped").onclick=()=>showWeekWrapped();
}
async function finalizeSession(day){
  if(!S.sessionAdaptedByDate)S.sessionAdaptedByDate={};
  if(S.sessionAdaptedByDate[day]){render();showSessionSummary(day);return false}
  const snapAdapt=JSON.parse(JSON.stringify(S.adapt));const snapProfile=JSON.parse(JSON.stringify(S.profile));const snapAdapted=JSON.parse(JSON.stringify(S.sessionAdaptedByDate));
  triggerHaptic("success");
  const n=applyDayAdaptation(day);
  S.sessionAdaptedByDate[day]=true;
  celebrateFinish();save();render();showSessionSummary(day);
  toast(n?"Workout saved. Your next weights are updated.":"Workout saved.",{undo:async()=>{S.adapt=snapAdapt;S.profile=snapProfile;S.sessionAdaptedByDate=snapAdapted;await persist();render()},duration:5000});
  await persist();
  return true;
}
// ── Session Player (overhaul phase 3): full-screen one-exercise-at-a-time flow ──
let sessionPlayerHost=null;
/** Event-sourced single-set log with explicit values (no DOM reads) — the
    player's logging path. Mirrors logSingleSetForExercise semantics. */
/** Sets a row stands for. */
const rowSets=l=>Math.max(1,Number(l.aS)||1);
/** Timed cardio and runs are one thing to finish; lifts are counted in sets. */
function isTimedEx(ex,name){return isRunExerciseName(name)||(repUnitOf(ex)==="min"&&!(Number(ex.target)>0));}
function exProgress(ex,dayIso){
  const e=exById(ex.eid),name=e?e.name:ex.eid,rows=(S.logs||[]).filter(l=>l.date===dayIso&&l.exercise===name);
  const total=isTimedEx(ex,name)?1:Math.max(1,Number(ex.sets)||1);
  return{name,total,done:Math.min(total,rows.reduce((t,l)=>t+rowSets(l),0))};
}
/** Shoe miles and fitness tests follow the log: change or delete a run and they change too. */
function runLogChanged(before,after){
  for(const [l,sign] of [[before,-1],[after,1]]){
    if(!l)continue;
    if(l.shoeId&&runMilesOnLog(l)>0){addMilesToShoe(l.shoeId,sign*runMilesOnLog(l));}
    const id=String(l.id),kind=String(l.runType||"");
    if(kind.startsWith("test:")){
      if(sign<0&&S.running)S.running.benchmarks=(S.running.benchmarks||[]).filter(b=>b.logId!==id);
      if(sign>0)benchmarkFromRun(kind.slice(5),runMilesOnLog(l),(Number(l.aR)||0)*60,l.date,id);
    }
  }
}
/** A test over an odd distance becomes the 5K it predicts (Riegel's formula). */
function benchmarkFromRun(kind,miles,sec,date,logId){
  if(!(miles>0&&sec>0))return;
  if(kind==="cooper")return logBenchmark("cooper",Math.round(miles*100)/100,{date,logId});
  if(kind==="mile"&&Math.abs(miles-1)<0.05)return logBenchmark("mile",Math.round(sec),{date,logId});
  logBenchmark("fivek",Math.round(sec*Math.pow(3.107/miles,1.06)),{date,logId,from:Math.abs(miles-3.107)<0.06?"":`${Math.round(miles*100)/100} mile test`});
}
const TEST_KIND={cooper_test:"cooper",mile_test:"mile",fivek_test:"fivek",test_run:"run"};
async function afterLogging(dayIso){
  if(dayIso===iso()){if(!S.sessionAdaptedByDate)S.sessionAdaptedByDate={};delete S.sessionAdaptedByDate[dayIso];}
  resolveCatchUpQueueAfterLog(dayIso);
  await persist();
}
/** Log one set. dayIso defaults to the real day: only the record of a past day passes another. */
async function playerLogSet(exd,data,dayIso){
  if(!exd||!exd.name)return{ok:false};
  dayIso=dayIso||iso();if(dayIso>iso())return{ok:false};
  const name=exd.name;
  const existing=(S.logs||[]).filter(l=>l.date===dayIso&&l.exercise===name).reduce((t,l)=>t+rowSets(l),0);
  const maxSets=Math.max(1,Number(exd.sets)||1);
  if(existing>=maxSets)return{ok:false};
  const aR=Number(data.reps)||0;const aW=Math.max(0,Number(data.weightLb)||0);
  if(aR<=0)return{ok:false};
  const out=data.outcome==="easy"||data.outcome==="hard"?data.outcome:"ok";
  const log={id:makeLogId(),date:dayIso,week:getWkForDate(dayIso),exercise:name,tS:exd.sets,tR:Number(exd.tReps)||aR,tW:Number(exd.target)||0,aS:1,aR,aW,liftFeel:out,outcome:out,score:1};
  log.score=calcLogScore(log);
  const prev=S.logs.slice();
  recordLoggedSet(log);
  S.lastLiftByEid[exd.eid]=aW;
  await afterLogging(dayIso);
  // The first time you do a lift is a starting point, not a record.
  const isPR=!isRunExerciseName(name)&&aW>0&&prev.some(l=>l.exercise===name&&l.date<dayIso)&&!prev.some(l=>l.exercise===name&&(l.aW||0)>=aW&&(l.aR||0)>=aR);
  triggerHaptic(isPR?"pr":"tick");
  playCue(isPR?"pr":"tick");
  return{ok:true,isPR,id:log.id};
}
/** Log a run or other timed cardio as one row: minutes, miles, and pace per mile. */
async function playerLogRun(exd,d,dayIso){
  dayIso=dayIso||iso();
  const sec=Math.round(Number(d.seconds)||0),run=!!exd.isRun,miles=run?Math.max(0,Number(d.miles)||0):0;
  if(!(sec>0)||dayIso>iso()||(run&&!(miles>0)))return{ok:false};
  const out=d.outcome==="easy"||d.outcome==="hard"?d.outcome:"ok",test=TEST_KIND[exd.eid];
  const even=run&&!test&&exd.runType!=="intervals"&&exd.runType!=="easy";
  const log={id:makeLogId(),date:dayIso,week:getWkForDate(dayIso),exercise:exd.name,tS:1,tR:Number(exd.minutes)||0,tW:even&&plausiblePace(exd.target)?exd.target:0,aS:1,
    aR:Math.round(sec/60*100)/100,aW:miles>0?Math.round(sec/miles):0,liftFeel:out,outcome:out,score:1,runType:test?"test:"+test:exd.runType==="intervals"?"interval":"workout"};
  if(miles>0)log.aDist=Math.round(miles*1000)/1000;
  if(Number(d.hr)>=40&&Number(d.hr)<=230)log.aHR=Math.round(Number(d.hr));
  if(d.shoeId)log.shoeId=d.shoeId;
  if(d.note)log.note=d.note;
  recordLoggedSet(log);runLogChanged(null,log);
  await afterLogging(dayIso);
  const shoe=d.shoeId&&getShoeById(d.shoeId);
  if(shoe&&shoe.miles>=300)toast(`${shoe.name} has done ${distText(shoe.miles)}. Think about a new pair.`);
  else if(test)toast("Your running paces now match this test.");
  triggerHaptic("success");
  return{ok:true,id:log.id};
}
async function playerRateSet(id,outcome){
  if(!editLog(id,{outcome,liftFeel:outcome}))return false;
  await persist();return true;
}
async function playerEditSet(exd,id,v){
  const before=(S.logs||[]).find(l=>String(l.id)===String(id));if(!before)return false;
  const patch={aR:Math.round((Number(v.reps)||0)*100)/100,aW:Math.max(0,Number(v.weightLb)||0)};
  if(!(patch.aR>0))return false;
  if(v.outcome){patch.outcome=v.outcome;patch.liftFeel=v.outcome;}
  if(v.note!=null)patch.note=v.note||undefined;
  if(v.miles>0)patch.aDist=Math.round(v.miles*1000)/1000;
  const wasClosed=(S.sessionAdaptedByDate||{})[before.date],after=editLog(id,patch);
  if(before.date!==iso()&&wasClosed)S.sessionAdaptedByDate[before.date]=true;
  if(isRunExerciseName(before.exercise))runLogChanged(before,after);
  else if(exd&&exd.eid)refreshLastLoad(exd.eid,before.exercise);
  await persist();return true;
}
function refreshLastLoad(eid,name){
  const l=(S.logs||[]).filter(x=>x.exercise===name).sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0).pop();
  if(l)S.lastLiftByEid[eid]=Number(l.aW)||0;else delete S.lastLiftByEid[eid];
}
async function playerRemoveSet(id){
  const l=(S.logs||[]).find(x=>String(x.id)===String(id));if(!l)return false;
  tombstoneLogs(x=>String(x.id)===String(id));
  if(isRunExerciseName(l.exercise))runLogChanged(l,null);
  else{const e=EX.find(x=>x.name===l.exercise);if(e)refreshLastLoad(e.id,l.exercise);}
  reopenCatchUp(l.date);
  await persist();return true;
}
const loggedRow=l=>({id:String(l.id||""),reps:Number(l.aR)||0,weightLb:Number(l.aW)||0,outcome:l.liftFeel||l.outcome,miles:Number(l.aDist)||0,note:l.note||"",count:rowSets(l)});
const KM=1.609344;
function recordUnits(){
  const km=useMetric(),r2=n=>Math.round(n*100)/100;
  return{mass:massUnitLabel(),toInput:lb=>Number(loadInputDisplayFromLb(lb))||0,fromInput:v=>loadInputToLb(v),dist:km?"km":"mi",milesToInput:m=>r2(km?m*KM:m),milesFromInput:v=>km?v/KM:v};
}
/** Everything planned or logged on a day, for the record view. */
function recordFor(dateIso){
  let plan={exs:[]};try{plan=dateIso===iso()&&!trainSessionDate?todayPlanFiltered():rollingPlanForDate(dateIso);}catch(e){}
  const logs=(S.logs||[]).filter(l=>l.date===dateIso),seen=new Set(),out=[];
  const row=(ex,name,eid)=>{seen.add(name);const run=isRunExerciseName(name);
    return{eid,name,rx:ex?plainRx(ex):"",sets:ex?Math.max(1,Number(ex.sets)||1):0,isRun:run,timeOnly:!!ex&&isTimedEx(ex,name),repUnit:ex?repUnitOf(ex):"reps",reps:ex?Number(ex.reps)||1:1,weightLb:ex&&!run?Number(ex.target)||0:0,logged:logs.filter(l=>l.exercise===name).map(loggedRow)};};
  for(const ex of plan.exs||[]){const e=exById(ex.eid),name=e?e.name:ex.eid;if(!seen.has(name))out.push(row(ex,name,ex.eid));}
  for(const l of logs)if(!seen.has(l.exercise)){const e=EX.find(x=>x.name===l.exercise);out.push(row(null,l.exercise,e?e.id:l.exercise));}
  // Logged days show what you did; an empty day shows the plan, ready to fill in.
  return{plan,exs:out};
}
function openRecord(dateIso){
  if(dateIso>iso()){toast("That day hasn't happened yet.");return;}
  const host=document.createElement("div");host.className="sp-host";document.body.appendChild(host);
  const {plan}=recordFor(dateIso),fresh=!(S.logs||[]).some(l=>l.date===dateIso);
  const planEx=e=>(plan.exs||[]).find(x=>x.eid===e.eid)||{};
  const close=async()=>{
    try{host.remove()}catch(e){}
    // A day entered after the fact still teaches the plan, once.
    if(fresh&&dateIso!==iso()&&(S.logs||[]).some(l=>l.date===dateIso)&&!(S.sessionAdaptedByDate||{})[dateIso]){applyDayAdaptation(dateIso);if(!S.sessionAdaptedByDate)S.sessionAdaptedByDate={};S.sessionAdaptedByDate[dateIso]=true;await persist();}
    render();
  };
  mountRecordSheet(host,{watch:watchLines(dateIso),onAddHealth:!fresh&&offerHealth(dateIso)?()=>openHealthImport(()=>{host.remove();openRecord(dateIso)}):undefined,title:parseIsoNoon(dateIso).toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric"}),sub:fresh?"Nothing logged. Add only what you did.":"Tap a set to change it.",dateIso,maxDate:iso(),canMove:!fresh,units:recordUnits(),coached:coachedModeOn(),
    load:()=>recordFor(dateIso).exs,
    actions:{edit:playerEditSet,remove:(e,id)=>playerRemoveSet(id),
      add:async(e,v)=>{const px=planEx(e);
        if(e.isRun||e.timeOnly)return(await playerLogRun({...e,runType:px.runType,target:Number(px.target)||0},{seconds:Math.round(v.reps*60),miles:v.miles||0,outcome:v.outcome,note:v.note},dateIso)).ok;
        const n=e.logged.reduce((t,l)=>t+(l.count||1),0)+1,r=await playerLogSet({...e,sets:Math.max(e.sets,n),tReps:px.reps,target:Number(px.target)||0},{reps:v.reps,weightLb:v.weightLb,outcome:v.outcome},dateIso);
        if(r.ok&&v.note)await playerEditSet(e,r.id,v);return r.ok;},
      moveDay:async to=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(to)||to>iso())return false;const prev=S.events.slice();for(const l of (S.logs||[]).filter(l=>l.date===dateIso))editLog(l.id,{date:to,week:getWkForDate(to)});await persist();toast("Workout moved.",{undo:()=>{revertHistory(prev);persist();render()}});return true;},
      deleteDay:async()=>{const prev=S.events.slice(),gone=(S.logs||[]).filter(l=>l.date===dateIso);tombstoneLogs(l=>l.date===dateIso);gone.filter(l=>isRunExerciseName(l.exercise)).forEach(l=>runLogChanged(l,null));reopenCatchUp(dateIso);await persist();toast("Workout deleted.",{undo:()=>{revertHistory(prev);gone.filter(l=>isRunExerciseName(l.exercise)).forEach(l=>runLogChanged(null,l));persist();render()}});return true;},
      close}});
}
/** Pairs in use, the last one worn first. */
function shoeChoices(){
  const last=[...(S.logs||[])].reverse().find(l=>l.shoeId),live=(S.shoes||[]).filter(x=>!x.retired).map(x=>({id:x.id,name:x.name}));
  return last?live.sort((a,b)=>(b.id===last.shoeId)-(a.id===last.shoeId)):live;
}
function buildSessionPlayerProps(){
  const plan=todayPlanFiltered();const dayIso=activeTrainIso();
  const homeSess=isHomeSessionToday();
  const ladder=homeSess?homeGymLadder():[];
  const zones=runZones();
  const exercises=plan.exs.map(ex=>{
    const e=exById(ex.eid);const name=e?e.name:ex.eid;
    const run=isRunExerciseName(name);
    const barbell=!run&&exerciseNeeds(ex.eid)==="barbell";
    const homeBar=homeSess&&barbell&&ladder.length>0;
    const target=Number(ex.target)||0;
    const lastW=Number((S.lastLiftByEid||{})[ex.eid])||0;
    // Open on today's prescription: it already carries the deload, circuit and
    // readiness adjustments. Mid-exercise, stay on the load being used today.
    const todaySets=(S.logs||[]).filter(l=>l.date===dayIso&&l.exercise===name);
    let openW=(todaySets.length?Number(todaySets[todaySets.length-1].aW)||0:0)||target||lastW;
    if(homeBar&&openW>0)openW=snapToLadder(openW,ladder); // a load this bar+plates can actually build
    let m={};try{m=exMedia(ex.eid)||{};}catch(e2){}
    let plateHtml="";try{plateHtml=run?"":(homeBar?homeGymPlateInlineHtml(openW):(inlinePlateMathHtml({...ex,target:openW})||""));}catch(e3){}
    const timed=isTimedEx(ex,name),timeOnly=!target&&timed;if(timeOnly)openW=0;
    // Sets already done on the exercise this one replaced still count.
    const oe=ex.originalEid&&ex.originalEid!==ex.eid?exById(ex.originalEid):null;
    const before=oe&&!timed?(S.logs||[]).filter(l=>l.date===dayIso&&l.exercise===oe.name).reduce((t,l)=>t+rowSets(l),0):0;
    const mi=Number(ex.miles)||(run&&target>0&&isRunTempoStyle(ex)?Math.round((Number(ex.reps)||0)*600/target)/10:0);
    const runPlan=timed?runPlanFor({eid:ex.eid,runType:ex.runType,sets:Number(ex.sets)||1,reps:Number(ex.reps)||20,target,miles:mi,restSec:ex.restSec!=null?ex.restSec:90,reason:ex.reason,isRun:run},zones):undefined;
    return{timeOnly,eid:ex.eid,origEid:ex.originalEid||ex.eid,name,run:runPlan,runType:ex.runType,minutes:runPlan?Math.round(runPlan.steps.reduce((t,x)=>t+(x.sec||0),0)/60):0,loadable:!run&&!timed&&exerciseNeeds(ex.eid)!=="bodyweight",logged:todaySets.map(loggedRow),sets:Math.max(1,(Number(ex.sets)||1)-before),reps:Number(ex.reps)||(run?20:8),tReps:Number(ex.reps)||0,target:Number(ex.target)||0,weightLb:openW,lastLb:!run&&!todaySets.length&&lastW!==openW?lastW:0,barbell,unit:String(ex.unit||""),stepLb:run?5:Math.max(1,Number(e&&e.increment)||5),restSec:ex.restSec!=null?ex.restSec:(e&&e.rest?parseRestSec(e.rest):90),pair:ex.pair||"",miles:mi,note:ex.repRange||ex.miles||ex.isBenchmark?String(ex.reason||""):"",isRun:run,runTempo:run&&isRunTempoStyle(ex),doneSets:todaySets.reduce((t,l)=>t+rowSets(l),0),cue:(e&&e.howTo&&e.howTo[0])?String(e.howTo[0]).slice(0,120):"",rx:plainRx(ex),howTo:(e&&e.howTo)?e.howTo.slice(0,6).map(String):[],videoUrl:m.video?openVideoUrl(m.video):"",plateHtml,ladder:homeBar?ladder:[],repUnit:repUnitOf(ex),group:ex._abFinisher?"finisher":"main"};
  });
  // A run that starts with its own timed warm-up doesn't need a second one.
  const wuSteps=plan.warmup&&!(exercises[0]&&exercises[0].run&&exercises[0].run.steps.length>1)?warmupStepsFromPlan(plan.warmup):[];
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
    platesFor:(lb,x)=>x.isRun?"":(x.ladder&&x.ladder.length?homeGymPlateInlineHtml(lb):inlinePlateMathHtml({eid:x.eid,unit:x.unit,target:lb})),
    units:recordUnits(),runKey:`hw5-run:${storeUid||"local"}:${dayIso}`,shoes:shoeChoices(),
    actions:{logSet:(x,d)=>playerLogSet(x,d),logRun:(x,d)=>playerLogRun(x,d),rateSet:playerRateSet,editSet:playerEditSet,removeSet:playerRemoveSet,toggleWarmup:warmupToggle,addFinisher:playerAddFinisher,getAlternatives:playerGetAlternatives,swapExercise:playerSwapExercise,cue:playCue,finish:playerFinish,exit:()=>closeSessionPlayer(true)}
  };
}
async function playerAddFinisher(){
  try{applyAbFinisher();await persist();}catch(e){}
  return buildSessionPlayerProps().exercises;
}
/** What to offer depends on why: a busy rack, missing kit, or pain. */
async function playerGetAlternatives(exd,reason){
  try{
    const have=gearFor(activeTrainIso()),need=exerciseNeeds(exd.eid),onPlan=new Set(todayPlanFiltered().exs.map(x=>x.eid));
    const run=isRunExerciseName(exd.name);
    let alts=similarExerciseAlternatives(exd.origEid||exd.eid).filter(x=>x.id!==exd.eid&&!onPlan.has(x.id)).filter(x=>canDo(x.id,have));
    // Pain on a run: offer something that isn't running.
    if(run&&reason==="hurts")alts=EX.filter(x=>(x.tags||[]).includes("cardio")&&!isRunExerciseName(x.name)&&x.level==="beginner"&&canDo(x.id,have));
    // A lift is swapped for a lift, never for a run or a conditioning drill.
    const drill=id=>((exById(id)||{}).tags||[]).some(t=>t==="cardio"||t==="running"||(t==="conditioning"&&!PATTERN[id]));
    if(!drill(exd.eid))alts=alts.filter(x=>!drill(x.id));
    if(reason==="missing"||reason==="taken"){const other=alts.filter(x=>exerciseNeeds(x.id)!==need);if(reason==="missing"||other.length>=2)alts=other;}
    // Lead with the closest match that needs none of what's missing.
    if(reason==="missing"){const left=new Set(have);exerciseGear(exd.eid).forEach(g=>g.split("|").forEach(x=>left.delete(x)));const best=fitEid(exd.eid,left,onPlan),b=best&&exById(best);if(b)alts=[b,...alts.filter(x=>x.id!==best)];}
    const gentle={bodyweight:0,machine:0,bands:0,dumbbell:1,kettlebell:2,barbell:3};
    if(reason==="hurts")alts=[...alts].sort((a,b)=>(gentle[exerciseNeeds(a.id)]??2)-(gentle[exerciseNeeds(b.id)]??2));
    const label={bodyweight:"no equipment",machine:"machine",dumbbell:"dumbbells",barbell:"barbell",kettlebell:"kettlebell",bands:"bands"};
    return alts.slice(0,6).map(x=>({eid:x.id,name:x.name,tag:label[exerciseNeeds(x.id)]||""}));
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
    
  }catch(e){}
  return buildSessionPlayerProps().exercises;
}
// ── Gym or home, and what's at home ─────────────────────────────────────────
const HG_PLATE_SIZES={lb:[45,35,25,10,5,2.5],kg:[25,20,15,10,5,2.5,1.25]};
const HG_DEFAULT_PAIRS={lb:{45:2,25:1,10:1,5:1,2.5:1},kg:{20:2,15:1,10:1,5:1,2.5:1}};
/** Use last time's answer to "gym or home?" so it isn't asked before every workout. */
function rememberPlace(dayIso){
  const place=(S.profile.prefs||{}).trainPlace;
  if(!place||Object.prototype.hasOwnProperty.call(S.homeSessionByDate||{},dayIso)||(place.home&&!homeKit()))return;
  setPlace(dayIso,!!place.home);persist();
}
function setPlace(dayIso,home){
  if(!S.homeSessionByDate)S.homeSessionByDate={};
  S.homeSessionByDate[dayIso]=home;
  // The answer replaces gear set for this day in the week editor.
  const cur=(S.scheduleOverrides||{})[dayIso];
  if(cur&&cur.equip){const rest={...cur};delete rest.equip;if("slot" in rest)S.scheduleOverrides[dayIso]=rest;else delete S.scheduleOverrides[dayIso];}
}
/** First guess for someone who hasn't filled in the list: what setup and the old bar screen told us. */
function guessKit(){
  const k=homeKit();if(k)return k;
  const pr=S.profile.prefs||{},inv=Array.isArray(pr.equipmentInv)&&!pr.equipmentInv.includes("machine")?pr.equipmentInv.filter(x=>x!=="bodyweight"&&x!=="exact"):pr.equipment==="home"?["dumbbell"]:[];
  const have=new Set(inv);if(homeGymCfg())have.add("barbell");
  return have.size?{have:[...have],db:0,kb:0}:null;
}
function barSetup(){
  const c=homeGymCfg(),unit=c&&c.plateUnit==="kg"?"kg":"lb",pairs={lb:{...HG_DEFAULT_PAIRS.lb},kg:{...HG_DEFAULT_PAIRS.kg}};
  if(c){pairs[unit]={};for(const x of c.plates||[])pairs[unit][Number(x.w)]=Math.max(0,Math.floor(Number(x.pairs)||0));}
  return{barLb:c&&Number(c.barLb)||45,unit,pairs,capLb:c&&Number(c.capLb)||0};
}
const barConfig=b=>({enabled:true,barLb:Number(b.barLb)||45,plateUnit:b.unit,plates:HG_PLATE_SIZES[b.unit].map(w=>({w,pairs:b.pairs[b.unit][w]||0})).filter(x=>x.pairs>0),capLb:b.capLb||0});
function saveHomeKit(kit,bar){
  const pr=S.profile.prefs||{};
  S.profile.prefs={...pr,homeKit:{have:kit.have.slice(),db:Number(kit.db)||0,kb:Number(kit.kb)||0},...(kit.have.includes("barbell")?{homeGym:barConfig(bar)}:{})};
}
/** Today's session, or the next one, with a kit that isn't saved yet. */
function previewKit(kit,bar){
  const keep=S.profile.prefs,days=S.homeSessionByDate,ov=S.scheduleOverrides,lad=homeGymLadder(barConfig(bar));
  const loads=lad.length?`Loads from ${formatLoadLbText(lad[0])} to ${formatLoadLbText(lad[lad.length-1])}.`:"";
  try{
    saveHomeKit(kit,bar);
    for(let i=0;i<8;i++){
      const d=addCalendarDaysIso(iso(),i);
      S.homeSessionByDate={...days,[d]:true};if(ov&&ov[d]&&ov[d].equip)S.scheduleOverrides={...ov,[d]:{...ov[d],equip:"home"}};
      const pl=i?rollingPlanForDate(d):todayPlanFiltered();
      if((pl.exs||[]).some(x=>!isRunExerciseName((exById(x.eid)||{}).name||"")))return{title:`${i?dayLabel(d):"Today"} with this`,items:pl.exs.map(x=>exLine(x)),loads};
    }
  }catch(e){}finally{S.profile.prefs=keep;S.homeSessionByDate=days;S.scheduleOverrides=ov;}
  return{title:"",items:[],loads};
}
/** opts.ask: start with "gym or home?". opts.today: the answer is about today's workout. */
function openHomeKit(onDone,opts={}){
  const dayIso=activeTrainIso(),host=document.createElement("div");host.className="sp-host";document.body.appendChild(host);
  const shut=()=>{try{host.remove()}catch(e){}};
  const usual=home=>{S.profile.prefs={...(S.profile.prefs||{}),trainPlace:{home}}};
  mountHomeKit(host,{
    ask:!!opts.ask,saved:homeKit(),guess:guessKit(),bar:barSetup(),metric:useMetric(),sizes:HG_PLATE_SIZES,
    saveLabel:opts.start?"Save and start":"Save",preview:previewKit,onClose:shut,
    onGym:()=>{setPlace(dayIso,false);usual(false);persist();shut();onDone&&onDone()},
    onHome:(kit,bar)=>{saveHomeKit(kit,bar);if(opts.today){setPlace(dayIso,true);usual(true)}persist();shut();onDone&&onDone()}
  });
}
function openSessionPlayer(skipGate){
  // Another day is only ever a preview: training happens (and is saved) today.
  if(trainSessionDate&&trainSessionDate!==iso()){startSessionFromDay(trainSessionDate);return}
  const plan=todayPlanFiltered();
  if(!plan.exs.length){toast("Nothing scheduled today — recovery counts.");return}
  const dayIso=activeTrainIso();
  const decided=Object.prototype.hasOwnProperty.call(S.homeSessionByDate||{},dayIso)&&(!S.homeSessionByDate[dayIso]||!!homeKit());
  const needsGear=plan.exs.some(x=>exerciseGear(x.eid).length);
  if(!skipGate&&!decided&&needsGear){openHomeKit(()=>openSessionPlayer(true),{ask:true,today:true,start:true});return}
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
    if(priorBest>0&&todayBest>priorBest)prs.push({name,detail:formatLoadLbText(todayBest)});
  }
  const volStr=Math.round(loadInputDisplayFromLb(volLb)).toLocaleString();
  const miles=runs.reduce((t,l)=>t+runMilesOnLog(l),0),mins=runs.reduce((t,l)=>t+(Number(l.aS)||1)*(Number(l.aR)||0),0);
  const stats=lifts.length?[{label:sets===1?"Set":"Sets",value:String(sets)},{label:"Reps",value:String(reps)},{label:liftNames.length===1?"Lift":"Lifts",value:String(liftNames.length)}]:[];
  if(runs.length){if(miles>0&&lifts.length)stats.push({label:"Run",value:distText(miles)});if(mins>0)stats.push({label:"Minutes run",value:String(Math.round(mins))});if(miles>0&&mins>0&&plausiblePace(mins*60/miles)&&!lifts.length)stats.push({label:"Pace",value:formatRunPaceLabel(mins*60/miles)});}
  const runLabel=runs.length&&lifts.length?formatLogPerfSummary(runs[0]):"";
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
  return{dateLabel,volume:lifts.length?volStr:miles>0?distText(miles):`${Math.round(mins)} min`,volumeUnit:lifts.length?`${massUnitLabel()} lifted`:"run",stats,prs,feelLabel,runLabel,anatomyHtml,adaptationApplied:!!((S.sessionAdaptedByDate||{})[dayIso])};
}
// ── Apple Health, by way of the Hybrid Health Shortcut ──
const HEALTH_FILE="./shortcuts/Hybrid%20Health.shortcut",HEALTH_RUN="shortcuts://run-shortcut?name=Hybrid%20Health";
const onIphone=()=>/iPhone/.test(navigator.userAgent||"");
const usesAppleHealth=()=>!!((S.profile.prefs||{}).appleHealth);
const offerHealth=dayIso=>(onIphone()||usesAppleHealth())&&dayIso>=addCalendarDaysIso(iso(),-1);
function watchLines(dayIso){
  return (S.watchWorkouts||[]).filter(w=>w.date===dayIso).map(w=>[`${w.rough?"about ":""}${w.min} min`,`${w.avg} bpm average`,`${w.max} highest`,w.cal>0?`${w.cal} active cal`:""].filter(Boolean).join(" · "));
}
/** Reads the copied text and saves it. Doing it again updates the day, never adds to it. */
async function addHealth(text){
  const h=readHealth(text);
  if(!h)return{ok:false,lines:[],notes:["That isn't from the Hybrid Health Shortcut. Run the Shortcut first, then come straight back and add it."]};
  if(Date.now()-h.now>864e5)return{ok:false,lines:[],notes:["That copy is more than a day old. Run the Shortcut again."]};
  const logged={};
  for(const e of S.events||[])if(e.type==="SetLogged"&&!e.rev&&e.ts>=h.now-864e5&&isoOfMs(e.ts)===e.date)(logged[e.date]=logged[e.date]||[]).push(e.ts);
  const found=findWorkouts(h,isoOfMs,logged),today=isoOfMs(h.now),from=parseIsoNoon(today).setHours(0,0,0,0);
  const steps=Math.round(sumBetween(h.steps,from,h.now)),cal=Math.round(sumBetween(h.cal,from,h.now));
  if(!found.length&&!(steps>0)&&!(cal>0))return{ok:false,lines:[],notes:["The Shortcut ran, but it found no readings. In the Health app, tap your picture → Privacy → Apps → Shortcuts, and turn on heart rate, active energy and steps."]};
  S.watchWorkouts=mergeWorkouts(S.watchWorkouts||[],found).slice(-400);
  if(steps>0||cal>0){
    const old=(S.healthLog||[]).find(x=>x.date===today&&x.src==="apple")||{},exMin=S.watchWorkouts.filter(w=>w.date===today).reduce((t,w)=>t+w.min,0);
    S.healthLog=[...(S.healthLog||[]).filter(x=>x!==old),{date:today,src:"apple",steps:steps||old.steps||0,cal:cal||old.cal||0,exMin}].slice(-120);
  }
  S.profile.prefs={...(S.profile.prefs||{}),appleHealth:true};
  await persist();
  const lines=found.map(w=>`${parseIsoNoon(w.date).toLocaleDateString(undefined,{weekday:"long"})}, ${new Date(w.start).toLocaleTimeString(undefined,{hour:"numeric",minute:"2-digit"})}: ${w.rough?"about ":""}${w.min} min, ${w.avg} bpm average, ${w.max} highest${w.cal>0?`, ${w.cal} active cal`:""}`);
  if(steps>0||cal>0)lines.push(`Today so far: ${[steps>0?`${steps.toLocaleString()} steps`:"",cal>0?`${cal.toLocaleString()} active cal`:""].filter(Boolean).join(", ")}`);
  const notes=[],gone=h.missing.map(k=>({hr:"heart rate",cal:"active calories",steps:"steps"}[k]));
  if(found.some(w=>w.rough))notes.push("Your watch wasn't recording a workout, so the time runs from your first logged set to your last. For exact numbers, start a workout on your watch.");
  else if(!found.length)notes.push("No workout found in the last 24 hours. Start one on your watch when you train, and end it when you finish.");
  if(gone.length)notes.push(`Not included: ${gone.join(", ")}. The Shortcut found none, or isn't allowed to read them.`);
  return{ok:true,lines,notes};
}
function openHealthImport(onDone){
  const host=document.createElement("div");host.className="sp-host";document.body.appendChild(host);
  const before={watchWorkouts:S.watchWorkouts||[],healthLog:S.healthLog||[]};let added=false;
  const link=new URL(HEALTH_FILE,location.href).href;
  // Fetched up front: the share sheet only opens straight from a tap.
  const inApp=navigator.standalone===true&&!!navigator.canShare;let file=null;
  if(inApp)fetch(HEALTH_FILE).then(r=>r.ok?r.blob():null).then(b=>{if(b)file=new File([b],"Hybrid Health.shortcut",{type:"application/octet-stream"})}).catch(()=>{});
  mountHealthImport(host,{ready:usesAppleHealth(),
    onShare:inApp?()=>{if(!file||!navigator.canShare({files:[file]}))return toast("That didn't open. Tap Copy link and open it in Safari.");navigator.share({files:[file]}).catch(e=>{if(e&&e.name!=="AbortError")toast("That didn't open. Tap Copy link and open it in Safari.")})}:undefined,
    onIphone:onIphone(),getUrl:HEALTH_FILE,runUrl:HEALTH_RUN,
    readClipboard:()=>navigator.clipboard.readText(),
    add:async t=>{const r=await addHealth(t);if(r.ok)added=true;return r},
    onCopyLink:async()=>{try{await navigator.clipboard.writeText(link);toast("Link copied")}catch{toast(link)}},
    onUndo:()=>{Object.assign(S,before);persist();toast("Removed")},
    onClose:()=>{try{host.remove()}catch(e){}render();if(added&&onDone)onDone()}});
}
function showSessionSummary(dayIso){
  if(!(S.logs||[]).some(l=>l.date===dayIso))return;
  const c=document.createElement("div");c.className="sp-host";
  document.body.appendChild(c);
  const close=()=>{try{c.remove()}catch(e){}};
  mountSessionSummary(c,Object.assign(buildSessionSummaryProps(dayIso),{onClose:close,onViewLog:()=>{close();openRecord(dayIso);},watch:watchLines(dayIso),onAddHealth:offerHealth(dayIso)&&!watchLines(dayIso).length?()=>openHealthImport(()=>{close();showSessionSummary(dayIso)}):undefined}));
  try{hydrateAnatomyTargets(c);}catch(e){}
}
// ── Personal Records board (feature) ──
// ── Strength Progress charts (feature) ──
// ── Training Consistency heatmap (feature) ──
// ── Achievements wall (feature) ──
function buildAchievementsProps(){
  const vol=(typeof calcLifetimeVolume==="function")?calcLifetimeVolume():0;
  const sessions=new Set((S.logs||[]).map(l=>l.date).filter(Boolean)).size;
  const lifts=new Set((S.logs||[]).filter(l=>l&&l.exercise&&!isRunExerciseName(l.exercise)&&(Number(l.aW)||0)>0).map(l=>l.exercise)).size;
  const weeksRow=longestWeekRun((S.logs||[]).filter(l=>l.date));
  const blocks=((S.profile.prefs||{}).completedBlocks||[]).length;
  const unit=massUnitLabel();
  const fmtVol=v=>Math.round(loadInputDisplayFromLb(v)).toLocaleString();
  const mk=(icon,title,desc,cur,target,fmt)=>{const earned=cur>=target;return{icon,title,desc,earned,progressPct:earned?100:Math.max(2,Math.min(99,Math.round(cur/target*100))),progressLabel:earned?"Unlocked":((fmt?fmt(cur):cur)+" / "+(fmt?fmt(target):target))};};
  const badges=[
    ...VOLUME_MILESTONES.map(m=>mk(m.medal,m.label+" "+unit,"Lifetime volume",vol,m.threshold,fmtVol)),
    mk("🔥","4 Weeks","Train every week for a month",weeksRow,4),
    mk("⚡","13 Weeks","Train every week for 13 weeks",weeksRow,13),
    mk("🦾","26 Weeks","Train every week for half a year",weeksRow,26),
    mk("📋","10 Sessions","Log 10 training days",sessions,10),
    mk("🗓️","50 Sessions","Log 50 training days",sessions,50),
    mk("🏛️","Centurion","Log 100 training days",sessions,100),
    mk("🤸","Versatile","Log 10 different lifts",lifts,10),
    mk("🏅","Block Finisher","Finish a training plan",blocks,1)
  ];
  badges.sort((a,b)=>(Number(b.earned)-Number(a.earned))||(b.progressPct-a.progressPct));
  return{earnedCount:badges.filter(b=>b.earned).length,totalCount:badges.length,badges,hasAny:sessions>0};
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
    equipment:[...gearFor(iso())],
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
    const items=(rx||[]).filter(r=>r&&exById(r.eid)).map(r=>({eid:r.eid,sets:Number(r.sets)||1,reps:Number(r.reps)||1,target:Number(r.load)||0,reason:"Shared lift",_joint:true}));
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
function logBenchmark(kind,value,o){
  if(!(value>0))return;
  if(!S.running||typeof S.running!=="object")S.running={benchmarks:[]};
  if(!Array.isArray(S.running.benchmarks))S.running.benchmarks=[];
  S.running.benchmarks.push({kind,value,date:(o&&o.date)||iso(),...(o&&o.logId?{logId:o.logId}:{}),...(o&&o.from?{from:o.from}:{})});
  S.running.benchmarks.sort((a,b)=>String(a.date)<String(b.date)?-1:String(a.date)>String(b.date)?1:0);
  S.running.benchmarks=S.running.benchmarks.slice(-20);
  persist();
}
/** Minutes a prescribed run takes, warm-up and all. */
function runMinutes(ex){
  const z=runZones(),t=runPlanFor({...ex,sets:Number(ex.sets)||1,reps:Number(ex.reps)||1,target:Number(ex.target)||0,isRun:true},z).steps.reduce((m,x)=>m+(x.sec||0),0);
  return Math.max(10,Math.round(t/60));
}
function planHasRun(plan){return (plan.exs||[]).some(e=>{const def=exById(e.eid);return isRunExerciseName(def?def.name:e.eid);});}
// ── Flexible weekly schedule planner ──
function slotLabel(slot){try{if(parseSlot(slot))return String(mkDay(slot,S.program.week||1).focus).replace(/ · lighter week$/,"");return String((mkDay(slot,S.program.week||1)||{}).focus||slot).replace(/\s*\(DELOAD\)/,"").replace(/\s*[·—].*/,"").trim()||slot;}catch(e){return slot;}}
function openSchedulePlanner(weekStartIso){
  const plan=activeProgram();
  const slots=(plan&&plan.slots)||[];
  const wkDates=weekDates(weekStartIso||iso(),1);
  const tpl=S.schedule&&S.schedule.template;const tplActive=!!(tpl&&Object.keys(tpl).length);
  const _pc=activeCfg(),profDow=_pc?profileDowSlots(_pc):null;
  const rolling=defaultPlacement(wkDates,sortedScheduleDays(),slots);
  const baseline=wkDates.map((date,idx)=>({date,dow:dowOf(date),slot:profDow?(profDow[dowOf(date)]||null):tplActive?(tpl[dowOf(date)]??null):(rolling[idx]?rolling[idx].slot:null)}));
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
    const day=iso(); // partner sets happen now, whichever day is on screen
    const id=((typeof crypto!=="undefined"&&crypto.randomUUID)?crypto.randomUUID():("plog_"+Date.now()+"_"+Math.random().toString(36).slice(2,8)));
    const known=exById(ev.eid);if(!known)return;
    const log={id,date:day,exercise:known.name,aS:1,aR:ev.reps,aW:ev.weight,tW:ev.weight,tR:ev.reps,tS:1,outcome:"ok",score:1,partnerSession:true};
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
      onGoToSplit:()=>{exitAll();tab=TAB_TRAIN;render();},
      onStartJoint:(rx)=>{applyPartnerJointPlan(rx);exitAll();trainSessionDate=null;tab=TAB_TRAIN;trainFocusIdx=null;sessionStorage.setItem("hw-scroll","#p-today");render();toast("Shared lifts loaded — train together, then finish your accessories.");},
      onToast:(m)=>toast(m),
      onExit:exitAll
    });
  }catch(e){console.warn("openPartnerSession",e&&e.message);exitAll();toast("Could not open partner session.");}
}
function bindToday(){
  if(!S.lastLiftByEid)S.lastLiftByEid={};
  {const bf=document.getElementById("train-bring-friend");if(bf)bf.onclick=()=>openPartnerSession();}
  {const rs=document.getElementById("train-reschedule");if(rs)rs.onclick=()=>openDaySheet(activeTrainIso(),true);}
  mountReadiness();
  ensureWorkoutWakeLock();
  const tcd=document.getElementById("train-clear-date");
  if(tcd)tcd.onclick=()=>{trainSessionDate=null;render()};
  const tbs=document.getElementById("train-begin-session");
  if(tbs)tbs.onclick=()=>openSessionPlayer();
  {const gg=document.getElementById("greet-settings");if(gg)gg.onclick=()=>{tab=TAB_YOU;youSub="settings";if(location.hash!=="#"+TAB_YOU)location.hash=TAB_YOU;else render();};}
  bindDateStrip();
  {const fs=document.getElementById("today-full");if(fs)fs.onclick=async()=>{ensureScheduleAdjust().fullSessionIso=iso();await persist();render();};}
  {const hg=document.getElementById("today-home-gym");if(hg)hg.onclick=()=>openHomeKit(()=>render(),{ask:true,today:true});}
  hydrateAnatomyTargets(document.getElementById("p-today")||document);
  const teg=document.getElementById("train-ease-go");
  if(teg)teg.onclick=async()=>{
    const snapA={...S.adapt},snapM=Number(S.schedule.sessionMin)||45;
    S.adapt.bench=clamp(S.adapt.bench*.95,.85,1.2);S.adapt.squat=clamp(S.adapt.squat*.95,.85,1.2);S.adapt.dead=clamp(S.adapt.dead*.95,.85,1.2);S.adapt.run=clamp(S.adapt.run*.95,.85,1.2);
    await persist();render();toast("Program eased — check updated targets on your next session.",{undo:()=>{S.adapt=snapA;S.schedule.sessionMin=snapM;persist();render()}});
  };
  bindProgramPauseControls();
  bindPlanCard();
  const ms=document.getElementById("miss-skip"),mo=document.getElementById("miss-more"),cu=document.getElementById("catchup-add-today"),tas=document.getElementById("train-adjust-schedule");
  if(ms)ms.onclick=()=>{const m=oldestUnresolvedMiss();if(m)skipSession(m.date);};
  if(mo)mo.onclick=()=>{const m=oldestUnresolvedMiss();if(m)openDaySheet(m.date,true);};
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
    html+=`<div class="swap-filter-info" style="font-size:12px;color:var(--text3);margin-bottom:10px;line-height:1.45">Showing exercises matching: <b style="color:var(--text)">${origPrimary.join(", ")||"similar muscles"}</b> · ${(S.profile.prefs||{}).equipment==="home"?"Home equipment":"Gym equipment"}</div>`;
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
/** What the Log form shows for a planned exercise: the sets really logged that
    day, or blanks. Never the plan's targets — those are only placeholders. */
/** Save only the rows the user edited. Everything is checked before anything is
    written, so a half-filled row can't cost already-logged sets. */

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
let planSub="week";let planViewWeek=null;
function weekDatesFor(w){
  if(activeCfg()){const from=addCalendarDaysIso(S.program.start,(w-1)*7);return Array.from({length:7},(_,i)=>addCalendarDaysIso(from,i));}
  if(w===S.program.week)return Array.from({length:7},(_,i)=>addCalendarDaysIso(iso(),i));
  return trainingDatesInBlockWeek(w);
}
function wk7DaysHtml(w){
  const today=iso();
  return weekDatesFor(w).map(d=>{
    const dt=parseIsoNoon(d);let p=null;try{p=rollingPlanForDate(d)}catch(e){}
    const has=!!(p&&p.exs&&p.exs.length),isToday=d===today,part=isToday&&todayInProgress(),logged=!part&&(S.logs||[]).some(l=>l.date===d);
    const missed=has&&!logged&&d<today;
    const spine=has?(planHasRun(p)?"spine-run":"spine-lift"):"";
    const meta=[isToday?"Today":"",has?`about ${estimateDayMinutes(p)} min`:"",part?"Started":logged?"Done":missed?"Missed":"",p&&p._rescheduled?"Moved by you":""].filter(Boolean).join(" · ");
    return`<button type="button" class="wk7-day ${spine} ${isToday?"wk7-today":""} ${has?"":"wk7-rest"}" data-d="${d}">
      <span class="wk7-left"><span class="wk7-dow">${DAYS[dt.getDay()].slice(0,3)}</span><span class="wk7-date">${dt.getDate()}</span></span>
      <span class="wk7-main"><span class="wk7-focus">${has?sessionName(p):"Rest day"}</span>${meta?`<span class="wk7-meta">${meta}</span>`:""}</span>
      <span class="wk7-right" aria-hidden="true">${logged?`<span class="wk7-check">✓</span>`:has?"›":""}</span>
    </button>`;
  }).join("");
}
function blockBarHtml(sel){
  const n=programWeeks(),cur=S.program.week;
  return`<div class="bb" role="group" aria-label="Weeks in this plan">${Array.from({length:n},(_,i)=>{const w=i+1;
    return`<button type="button" class="bb-seg ${phaseClass(w)} ${w<cur?"past":""} ${w===sel?"sel":""} ${isDeloadWeek(w)||isTaperWeek(w)?"light":""}" data-w="${w}" aria-pressed="${w===sel}" aria-label="Week ${w}, ${phaseName(w)}${w===cur?", this week":""}"><span>${w}</span></button>`;}).join("")}</div>`;
}
function renderPlanTab(){
  if((sessionStorage.getItem("hw-plan-scroll-wk")||"")!=="")planSub="block";
  autoWeek();
  const n=programWeeks(),cur=S.program.week,prog=activeProgram(),w=planViewWeek&&planViewWeek<=n?planViewWeek:cur,done=isBlockDone();
  const inner=planSub==="block"?`<div id="plan-mount"></div>`:`
  ${planCardHtml()}
  <div class="card section wk7-card">
    <div class="wk7-title">${prog.name}</div>
    <p class="wk7-about">${prog.profile?prog.profile.about:"Your current 13-week block."}</p>
    ${blockBarHtml(w)}
    <div class="wk7-head"><h2 class="wk7-week">${done&&w===cur?"Plan finished":`Week ${w} of ${n}: ${phaseName(w)}`}${w===cur&&!done?` <span class="wk7-now">This week</span>`:""}</h2></div>
    <p class="wk7-about">${weekIntentLine(w)}</p>
    <div class="wk7-days">${wk7DaysHtml(w)}</div>
    <p class="wk7-note">Tap a day to move, swap or skip it.</p>
  </div>
  <div class="plan-actions">
    <button type="button" class="pk-secondary" id="plan-change">Change program</button>
    <button type="button" class="pk-secondary" id="plan-adjust-week">Rearrange a whole week</button>
    <button type="button" class="pk-secondary" id="open-exercise-library">Browse exercises</button>
  </div>${planOptionsHtml()}`;
  return`<div class="page-head"><h1 class="greet">Plan</h1></div><div class="subtab-row" role="tablist" aria-label="Plan views"><button type="button" class="subtab ${planSub==="week"?"on":""} plan-sub" role="tab" aria-selected="${planSub==="week"}" data-s="week">My week</button><button type="button" class="subtab ${planSub==="block"?"on":""} plan-sub" role="tab" aria-selected="${planSub==="block"}" data-s="block">All ${n} weeks</button></div><div id="plan-inner">${inner}</div>`;
}
function bindPlanTab(){
  releaseWorkoutWakeLock();
  document.querySelectorAll(".plan-sub").forEach(b=>b.onclick=()=>{planSub=b.dataset.s;render()});
  if(planSub==="block"){mountPlanTab();return}
  bindPlanCard();bindPlanOptions();
  const pc=document.getElementById("plan-change");if(pc)pc.onclick=()=>openProgramPicker(null);
  const aw=document.getElementById("plan-adjust-week");if(aw)aw.onclick=()=>openSchedulePlanner();
  {const lb=document.getElementById("open-exercise-library");if(lb)lb.onclick=()=>openExerciseLibrary();}
  document.querySelectorAll(".bb-seg").forEach(b=>b.onclick=()=>{planViewWeek=Number(b.dataset.w);render();});
  document.querySelectorAll(".wk7-day").forEach(b=>b.onclick=()=>openDaySheet(b.dataset.d));
}
function buildPlanProps(){
  autoWeek();const cur=S.program.week;if(expandedWeek===null)expandedWeek=cur;
  const compact=planCompactOn(),wSimple=useWomenSoftUi(),slots=planSlotsN();
  const toggleLabel=compact?(wSimple?"Show more detail":"Show all exercises"):"Simpler view";
  const todayIso=iso();
  const timeline=Array.from({length:programWeeks()},(_,i)=>{const w=i+1;return{week:w,phaseClass:phaseClass(w),current:w===cur,complete:weekHasLogs(w),deload:isDeloadWeek(w),phaseName:phaseName(w)};});
  const weeks=Array.from({length:programWeeks()},(_,i)=>{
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
    return{week:w,phaseName:phaseName(w),phaseBadgeClass:phaseClass(w).replace("phase-","badge-"),deload:isDeloadWeek(w),isCurrent:w===cur,isOpen,logLabel:logCount?logCount+" entries":"scheduled",rhythmHtml,days,emptyReason};
  });
  return{compact,womenSimple:wSimple,toggleLabel,context:{week:cur,phaseName:phaseName(cur),slots,slotsPlural:slots!==1},weekCount:programWeeks(),lightWeeks:Array.from({length:programWeeks()},(_,i)=>i+1).filter(isDeloadWeek),heatmap:activeCfg()?null:weeklyExpectedChanges(),women:activeCfg()?null:womenProgramSummary(),anchorSummaryHtml:planAnchorSummaryHtml(wSimple),nextDotsHtml:nextTrainingDotsHtml(8),timeline,weeks,actions:{toggleCompact:planToggleCompact,jumpCurrent:planJumpCurrent,selectWeek:planSelectWeek,toggleWeek:planToggleWeek,reorder:planReorderExercise}};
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
function renderSettings(){
  const remindOn=!!(S.profile.prefs||{}).reminders&&typeof Notification!=="undefined"&&Notification.permission==="granted";
  return`<label class="k-field set-search">Search settings<input type="search" id="s-filter" placeholder="Try units, export or steps" autocomplete="off"></label>
  <h2 class="set-h">You</h2><div id="settings-profile-mount"></div>
  <h2 class="set-h">App</h2><div class="set-group">
  <details class="settings-fold settings-section set-fold" id="settings-reminders" data-k="reminders notifications nudge"><summary class="set-row"><span>Reminders</span><span class="set-val">${remindOn?"On":"Off"}</span><span class="pg-chev" aria-hidden="true">›</span></summary><div class="settings-fold-body">      ${typeof Notification!=="undefined"?`<div style="">
        <label>Training reminders</label>
        ${(S.profile.prefs||{}).reminders&&Notification.permission==="granted"?`<p style="font-size:12px;color:var(--text2);margin:4px 0 8px">On — a nudge on training days you haven't logged. <button type="button" class="btn btn-sm btn-ghost" id="s-reminders-off">Turn off</button></p>`:`<p style="font-size:12px;color:var(--text3);margin:4px 0 8px;line-height:1.45">A gentle nudge on training days you haven't logged yet.</p><button type="button" class="btn btn-secondary-solid btn-block" id="s-reminders-on">Enable reminders</button>`}
      </div>`:""}
</div></details>
  <details class="settings-fold settings-section set-fold" id="settings-watch" data-k="watch wrist log sets apple wear"><summary class="set-row"><span>Watch</span><span class="set-val"></span><span class="pg-chev" aria-hidden="true">›</span></summary><div class="settings-fold-body"><p class="k-sub">Log sets from your wrist. ${currentUser?"":"You need an account first, so your watch can see your plan. "}Open this page in your watch's browser and sign in. On an Apple Watch, send yourself the link in Messages and tap it there.</p><a class="k-btn" href="./watch.html" target="_blank" rel="noopener">Open the watch page</a> <button type="button" class="k-btn" id="s-watch-copy">Copy link</button></div></details>
  <details class="settings-fold settings-section set-fold" id="settings-health" data-k="health steps calories activity minutes log walk apple watch heart rate"><summary class="set-row"><span>Steps and activity</span><span class="set-val">${todaySteps()?todaySteps().toLocaleString()+" today":""}</span><span class="pg-chev" aria-hidden="true">›</span></summary><div class="settings-fold-body"><p class="k-sub">Have an Apple Watch? Bring in your heart rate, workout time, active calories and steps.</p><button type="button" class="k-btn k-btn-main" id="s-apple-health" style="margin-bottom:14px">Add from Apple Health</button><div class="settings-health-panel card" style="padding:14px;margin-bottom:14px;background:var(--surface);border:1px solid var(--border-lit)">
      <div style="font-size:12px;font-weight:600;margin-bottom:10px;color:var(--text)">Daily health log</div>
      <details class="info-accordion" style="margin:-4px 0 10px"><summary class="info-accordion-sum">How is this used?</summary><p style="font-size:12px;color:var(--text3);margin:8px 0 0;line-height:1.45">Optional totals for today. High activity can nudge run conditioning; very low days do the opposite.</p></details>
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
      <div style="font-size:12px;color:var(--text3);margin-top:6px;margin-bottom:10px">Daily goal: <b style="color:var(--text)">${STEP_GOAL.toLocaleString()}</b> steps</div>
    </div>
    <div style="font-size:12px;font-weight:600;margin-bottom:6px">Quick steps</div>
    
    <label>Steps only (fast log)</label>
    <div class="row" style="gap:8px;margin-top:6px;flex-wrap:wrap"><input type="number" id="health-steps-quick" placeholder="e.g. 8420" style="max-width:160px"><button type="button" class="btn btn-sm btn-mint" id="health-steps-save">Save steps</button><button type="button" class="btn btn-sm btn-ghost" id="health-paste-steps">Paste clipboard</button></div>
  </div></details>
  <details class="settings-fold settings-section set-fold" id="settings-account" data-k="account email sign in out sync cloud onboarding start over"><summary class="set-row"><span>Account</span><span class="set-val">${currentUser?"Synced":"This device only"}</span><span class="pg-chev" aria-hidden="true">›</span></summary><div class="settings-fold-body">${currentUser?`<p class="k-sub">${escSearch(currentUser.email||"Signed in")}. Your training is saved to your account.</p><button class="k-btn" id="s-signout">Sign out</button>`:`<p class="k-sub">You're not signed in. Your training is saved on this device only.</p>`}
      <button class="k-btn" id="s-reonboard">Go through setup again</button></div></details>
  <details class="settings-fold settings-section set-fold" id="settings-data" data-k="data backup export import clear logs json csv pdf"><summary class="set-row"><span>Data and backup</span><span class="set-val"></span><span class="pg-chev" aria-hidden="true">›</span></summary><div class="settings-fold-body"><p style="font-size:12px;color:var(--text2);margin-bottom:10px">Export a full backup of your training state, or import a saved JSON file from another device.</p>
    <div class="row settings-data-actions" style="flex-wrap:wrap;gap:8px"><button type="button" class="btn btn-ghost" id="s-clear">Clear logs</button><button type="button" class="btn btn-ghost" id="s-export">Export JSON</button><button type="button" class="btn btn-ghost" id="s-export-csv">Export CSV</button><button type="button" class="btn btn-ghost" id="s-export-pdf">PDF report</button><button type="button" class="btn btn-ghost" id="s-import-btn">Import</button><input type="file" id="s-import-file" accept="application/json" style="display:none"></div>
  </div></details>
  </div>`;
}
/** Program controls. They belong with the plan, not in Settings. */
function planOptionsHtml(){
  return`<details class="pg-more" id="plan-options"${isProgramPaused()?" open":""}><summary>Pause, start date and saved programs</summary><div class="card section">
      <div class="settings-pause-block" style="">
        <label>Going away? Pause your program</label>
        ${isProgramPaused()?`<p style="font-size:12px;color:var(--text2);margin:4px 0 8px;line-height:1.45">Paused until <b style="color:var(--text)">${parseIsoNoon(S.program.pause.until).toLocaleDateString(undefined,{month:"short",day:"numeric"})}</b> — nothing counts as missed.</p><button type="button" class="btn btn-cta btn-block" id="s-pause-resume">Resume now</button>`:`<p style="font-size:12px;color:var(--text3);margin:4px 0 8px;line-height:1.45">Freeze the block for a vacation. Your schedule shifts forward so you pick up exactly where you left off — no missed-day guilt.</p><div class="row" style="gap:8px"><button type="button" class="btn btn-secondary-solid s-pause-go" data-days="7" style="flex:1">1 week</button><button type="button" class="btn btn-secondary-solid s-pause-go" data-days="14" style="flex:1">2 weeks</button><button type="button" class="btn btn-secondary-solid s-pause-go" data-days="21" style="flex:1">3 weeks</button></div>`}
      </div>
      <label class="k-field" style="margin-top:16px">Program start date<input type="date" id="s-pstart" value="${(S.program&&S.program.start)||iso()}"></label>
      <button class="k-btn" id="s-park-program" style="margin-top:16px;width:100%">Save this program for later</button>
      ${(S.parkedPrograms||[]).length?`<div class="parked-programs-section"><div class="parked-programs-header"><span style="font-size:13px;font-weight:700;color:var(--text)">Parked Programs</span><span class="parked-count-badge">${(S.parkedPrograms||[]).length}/5</span></div><p style="font-size:12px;color:var(--text3);margin-bottom:10px;line-height:1.45">Your progress is fully preserved — logs, adaptation, and schedule. Resume anytime without data loss.</p>${(S.parkedPrograms||[]).map(pp=>{const vol=(pp.logs||[]).reduce((a,l)=>{if(isRunExerciseName(l.exercise))return a;return a+(Number(l.aS)||1)*(Number(l.aR)||0)*(Number(l.aW)||0)},0);const volLabel=vol>=1000?Math.round(vol/1000)+"k lb":Math.round(vol)+" lb";return`<div class="parked-program-card"><div class="parked-program-info"><div class="parked-program-name">${pp.label}</div><div class="parked-program-detail">Parked ${pp.parkedAt} · ${(pp.logs||[]).length} logs · ${volLabel} volume</div></div><div class="parked-program-btns"><button type="button" class="btn btn-sm btn-mint parked-resume" data-pid="${pp.id}">Resume</button><button type="button" class="btn btn-sm btn-ghost parked-delete" data-pid="${pp.id}" title="Delete parked program">✕</button></div></div>`}).join("")}</div>`:""} 
  </div></details>`;
}
function shoesHtml(){
  return`<details class="pg-more" id="settings-shoes"><summary>Running shoes</summary><div class="card section">
    <p style="font-size:12px;color:var(--text2);line-height:1.5;margin-bottom:12px">Log which pair you run in and we'll count the distance. Most pairs last ${useMetric()?"500 to 800 km":"300 to 500 miles"}.</p>
    <div class="grid2" style="gap:10px;margin-bottom:10px">
      <div><label>Shoe name</label><input type="text" id="shoe-name" placeholder="Nike Pegasus 41" maxlength="60"></div>
      <div><label>Brand (optional)</label><input type="text" id="shoe-brand" placeholder="Nike" maxlength="40"></div>
    </div>
    <div class="grid2" style="gap:10px;margin-bottom:10px">
      <div><label>Distance so far (${useMetric()?"km":"miles"})</label><input type="number" id="shoe-start-mi" min="0" step="1" value="0" placeholder="0"></div>
      <div style="align-self:end"><button type="button" class="btn btn-mint btn-block" id="shoe-add">Add shoe</button></div>
    </div>
    ${(S.shoes||[]).length?`<div style="margin-top:10px;font-size:12px;font-weight:600;color:var(--text3);margin-bottom:6px">Registered shoes</div>${(S.shoes||[]).map(s=>{const warn=s.miles>=300;return`<div class="shoe-mgmt-row ${warn?"shoe-warn":""}" data-sid="${s.id}"><div><span style="font-size:13px;font-weight:600;color:var(--text)">${escSearch(s.name)}</span>${s.brand?` <span style="font-size:12px;color:var(--text3)">${escSearch(s.brand)}</span>`:""}<div style="font-size:12px;color:${warn?"var(--red)":"var(--text2)"}">${distText(s.miles)}${warn?", time to think about a new pair":""}${s.retired?" (retired)":""}</div></div><div class="row" style="gap:6px">${!s.retired?`<button type="button" class="btn btn-sm btn-ghost shoe-retire" data-sid="${s.id}">Retire</button>`:""}</div></div>`}).join("")}`:""}  </div></details>`;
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
      equipment:trainsAtHome("")===true||(trainsAtHome("")===null&&prefs.equipment==="home")?"home":"gym",style:prefs.style||"balanced",units:prefs.units||"imperial",
      quick:Number(prefs.quickSessionMin)>0?"15":"0",
      light:(prefs.appearance||"dark")==="light",oled:!!prefs.oledMode,uiMode:uiModePref(),accent:accentPref(),
      audioCues:!!prefs.audioCues,altitude:!!prefs.altitudeTraining,biometric:!!localStorage.getItem("hw-webauthn-cred"),shareMaxes:prefs.shareMaxesWithPartners!==false,tabSwipe:prefs.tabSwipe!==false
    },
    homeKit:homeKitSummary(guessKit()),massLabel:massUnitLabel(),isFemale:p.sex==="female",biometricAvailable:typeof window!=="undefined"&&!!window.PublicKeyCredential,
    womenModeOptions:wmOpts,adapt:{bench:S.adapt.bench,squat:S.adapt.squat,dead:S.adapt.dead,run:S.adapt.run},
    actions:{openHomeKit:()=>openHomeKit(()=>{render();toast("Home equipment saved")}),save:applyProfileSettings,applyAppearance:applyProfileAppearance,applyAccent:applyProfileAccent,applyUiMode:applyProfileUiMode,applyUnits:applyProfileUnits,setAudioCues:setProfileAudio,setAltitude:setProfileAltitude,setBiometric:setProfileBiometric,resetAdaptation:resetProfileAdaptation}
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
  const wasHome=buildProfileSettingsProps().initial.equipment==='home';
  if((form.equipment==='home')!==wasHome){_prefs.trainPlace={home:form.equipment==='home'};if(S.homeSessionByDate)delete S.homeSessionByDate[iso()];if(form.equipment==='home'&&!homeKit())setTimeout(()=>openHomeKit(()=>render()),0);}
  _prefs.uiMode=form.uiMode==="coached"?"coached":"pro";
  _prefs.accentTheme=ACCENT_THEMES.includes(form.accent)?form.accent:"ember";
  delete _prefs.womenSimpleUi;
  S.profile.prefs=_prefs;
  const r=parseMM(form.run);if(r>0)S.profile.run4mi=r;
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
  const ah=document.getElementById("s-apple-health");if(ah)ah.onclick=()=>openHealthImport();
  const wc=document.getElementById("s-watch-copy");if(wc)wc.onclick=async()=>{const u=new URL("./watch.html",location.href).href.split("#")[0];try{await navigator.clipboard.writeText(u);toast("Link copied")}catch(e){toast(u)}};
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
  const so=document.getElementById("s-signout");if(so)so.onclick=async()=>{const ok=await showCustomModal("Sign out?","You can sign back in later. Local data on this device stays until you clear it.",{confirmLabel:"Sign out"});if(ok)doSignOut()};
  document.getElementById("s-reonboard").onclick=async()=>{const ok=await showCustomModal("Re-run onboarding?","Your logs stay saved, but you'll step through goals and schedule again.",{confirmLabel:"Re-run"});if(!ok)return;S.profile.onboarded=false;save();showOnboarding()};
  {const ron=document.getElementById("s-reminders-on");if(ron)ron.onclick=async()=>{try{const p=await Notification.requestPermission();if(p==="granted"){S.profile.prefs={...(S.profile.prefs||{}),reminders:true};await persist();render();toast("Reminders on.");maybeTrainingReminder();}else toast("Notifications blocked by the browser.");}catch(e){toast("Notifications unavailable here.");}};}
  {const roff=document.getElementById("s-reminders-off");if(roff)roff.onclick=async()=>{S.profile.prefs={...(S.profile.prefs||{}),reminders:false};await persist();render();toast("Reminders off.");};}
  document.getElementById("s-clear").onclick=async()=>{const ok=await showCustomModal("Clear all data?","Delete all workout logs and weight history? Use undo in the toast or a backup to restore.",{confirmLabel:"Clear everything"});if(!ok)return;const logs=S.logs.slice(),ev=Array.isArray(S.events)?S.events.slice():[],wl=S.weightLog.slice(),ad={...S.adapt};tombstoneLogs(()=>true);S.weightLog=[];S.adapt={bench:1,squat:1,dead:1,run:1,setsBonus:{bench:0,squat:0,dead:0},runRestAdj:0};await persist();render();toast("Logs cleared.",{undo:()=>{revertHistory(ev);S.weightLog=wl;S.adapt=ad;persist();render()},duration:7200})};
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
  document.getElementById("s-import-file").onchange=async ev=>{const f=ev.target.files[0];if(!f)return;try{const raw=JSON.parse(await f.text());const err=validateImportSchema(raw);if(err){toast("Import rejected: "+err);return}const prev=structuredClone(S);const keep=S.events||[];S=merge(structuredClone(DEF),raw);S.events=mergeEvents(eventsOf(raw),keep);reprojectLogs();trimStaleSkipped(S);normalizeProgramStart(S);await persist();render();toast("Imported state — validated.",{undo:()=>{const ev=prev.events||[],added=S.events;S=prev;S.events=added;revertHistory(ev);persist();render()},duration:7200})}catch{toast("Invalid JSON file")}};
}
function bindPlanOptions(){
  {const ps=document.getElementById("s-pstart");if(ps)ps.onchange=async()=>{const v=(ps.value||"").trim();if(!/^\d{4}-\d{2}-\d{2}$/.test(v)||Number.isNaN(parseIsoNoon(v).getTime()))return;S.program.start=v;S.program.weekAnchor={iso:v,week:1};autoWeek();await persist();render();toast("Start date updated.");};}
  const sPark=document.getElementById("s-park-program");
  if(sPark)sPark.onclick=async()=>{const ok=await showCustomModal("Park program?",`Save your current progress (Week ${S.program.week}) and park it. You can resume it later from the parked list.`,{confirmLabel:"Park"});if(!ok)return;parkCurrentProgram();await persist();render();toast("Program parked.")};
  document.querySelectorAll(".parked-resume").forEach(btn=>{btn.onclick=async()=>{const pp=(S.parkedPrograms||[]).find(p=>p.id===btn.dataset.pid);if(!pp)return;const ok=await showCustomModal("Resume program?",`Resume <b>${pp.label}</b>? Your current program will be parked automatically.`,{confirmLabel:"Resume"});if(!ok)return;resumeParkedProgram(pp.id);await persist();render();toast("Program resumed.")}});
  document.querySelectorAll(".parked-delete").forEach(btn=>{btn.onclick=async()=>{const pp=(S.parkedPrograms||[]).find(p=>p.id===btn.dataset.pid);if(!pp)return;const ok=await showCustomModal("Delete parked program?",`Permanently delete <b>${pp.label}</b>? Its place in the plan is lost. Your workouts stay in your history.`,{confirmLabel:"Delete",cancelLabel:"Keep it"});if(!ok)return;S.events=mergeEvents(S.events||[],pp.events||[]);reprojectLogs();S.parkedPrograms=(S.parkedPrograms||[]).filter(p=>p.id!==btn.dataset.pid);await persist();render();toast("Parked program deleted.")}});
  document.querySelectorAll(".s-pause-go").forEach(b=>b.onclick=async()=>{const days=Number(b.dataset.days)||7;const ok=await showCustomModal("Pause program?",`Freeze your block for ${days} days. Your schedule shifts forward — nothing counts as missed, and you resume right where you are now.`,{confirmLabel:"Pause"});if(ok)pauseProgram(days);});
  {const r=document.getElementById("s-pause-resume");if(r)r.onclick=()=>resumeProgramNow();}
}
function bindShoes(){
  const shoeAdd=document.getElementById("shoe-add");
  if(shoeAdd)shoeAdd.onclick=async()=>{
    const name=(document.getElementById("shoe-name")?.value||"").trim();
    if(!name){toast("Enter a shoe name.");return}
    const brand=(document.getElementById("shoe-brand")?.value||"").trim();
    const startMi=Math.max(0,recordUnits().milesFromInput(Number(document.getElementById("shoe-start-mi")?.value)||0));
    if(!Array.isArray(S.shoes))S.shoes=[];
    const id=(typeof crypto!=="undefined"&&crypto.randomUUID)?crypto.randomUUID():("shoe_"+Date.now());
    S.shoes.push({id,name,brand,addedDate:iso(),miles:startMi,retired:false});
    await persist();render();toast(`${name} added`);
  };
  document.querySelectorAll(".shoe-retire").forEach(b=>{b.onclick=async()=>{
    const shoe=(S.shoes||[]).find(s=>s.id===b.dataset.sid);
    if(!shoe)return;
    const ok=await showCustomModal("Retire shoe?",`Retire <b>${escSearch(shoe.name)}</b> (${distText(shoe.miles)})? It won't appear in the run picker anymore.`,{confirmLabel:"Retire"});
    if(!ok)return;
    shoe.retired=true;
    await persist();render();toast(`${shoe.name} retired`);
  }});
}

// ═══════════════════════════════════════════════════════════
//  PDF LOADER
// ═══════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════
//  MASTER RENDER
// ═══════════════════════════════════════════════════════════
let _prevTab=null;const _tabScroll={};
function render(){
  try{
    autoWeek();
    normalizeTabs();
    applyVisualTheme(document.getElementById("obScreen")&&document.getElementById("obScreen").classList.contains("show"));
    renderNav();
    const app=document.getElementById("app");
    const tabChanged=_prevTab!==null&&_prevTab!==tab;
    if(tabChanged)_tabScroll[_prevTab]=window.scrollY||0;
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
    // Each tab keeps its own place; a new one opens at the top.
    if(tabChanged)window.scrollTo({top:_tabScroll[tab]||0,behavior:"instant"});
    const psw=sessionStorage.getItem("hw-plan-scroll-wk");
    if(psw&&tab===TAB_PLAN){sessionStorage.removeItem("hw-plan-scroll-wk");requestAnimationFrame(()=>{document.querySelector(`#p-plan .pw-head[data-w="${psw}"]`)?.scrollIntoView({behavior:"smooth",block:"start"})})}
    const hs=sessionStorage.getItem("hw-scroll");if(hs){sessionStorage.removeItem("hw-scroll");scrollToHashAfterRender(hs)}
    if(sessionStorage.getItem("ease-open")==="1"){sessionStorage.removeItem("ease-open");requestAnimationFrame(()=>document.getElementById("train-ease-wiz")?.classList.add("show"))}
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
  const _pf=q.get("profile");if(_pf&&profileById(_pf))applyProfile({id:_pf,days:Number(q.get("days"))||undefined},{days:DEFAULT_DAYS[Number(q.get("days"))]});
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
const DIALOG_FOCUS='button:not([disabled]),[href],input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled])';
/** Older pop-ups are plain HTML. This gives them what kit.tsx gives the new ones. */
function bindDialogKeys(){
  const shown=el=>el.isConnected&&el.getClientRects().length>0;
  const top=()=>[...document.querySelectorAll('[role="dialog"]')].filter(shown).pop();
  let cur=null,back=null;
  const look=()=>{const d=top();if(d===cur||(d&&cur&&cur.isConnected&&d.contains(cur)))return;if(d){if(!cur)back=document.activeElement;if(!d.contains(document.activeElement)){if(!d.hasAttribute("tabindex"))d.tabIndex=-1;d.focus({preventScroll:true});}}else if(back&&back.isConnected&&(!document.activeElement||document.activeElement===document.body))back.focus({preventScroll:true});cur=d||null;};
  let queued=false;
  new MutationObserver(()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;look()})}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["class","hidden"]});
  document.addEventListener("keydown",e=>{
    if(e.defaultPrevented||(e.key!=="Escape"&&e.key!=="Tab"))return;
    const d=top();if(!d)return;
    if(e.key==="Escape"){const x=d.querySelector('[aria-label="Close"],[data-act="cancel"],[data-act="close"],.lib-detail-close,.cal-cancel,[id$="cancel"]');if(x){e.preventDefault();x.click();}else{const h=d.closest(".sp-host,.pn-overlay");if(h){e.preventDefault();h.remove();}}return;}
    const all=[...d.querySelectorAll(DIALOG_FOCUS)].filter(shown);if(!all.length)return;
    const a=document.activeElement,first=all[0],last=all[all.length-1];
    if(!d.contains(a)||(e.shiftKey&&(a===first||a===d))||(!e.shiftKey&&a===last)){e.preventDefault();(e.shiftKey?last:first).focus();}
  });
}
function initRestBarDock(){/* retired: the session player owns rest timing (phase 7+) */}
export async function bootstrapApp(){
  setTimeout(()=>{try{maybeTrainingReminder()}catch(e){}},4000);
  initRestBarDock();
  bindGlobalSearch();
  bindGlobalFab();
  bindDialogKeys();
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
  if(!location.hash)location.hash=TAB_TRAIN;
  const routeTab=tabFromHash();
  if(routeTab)tab=routeTab;
  window.addEventListener("hashchange",()=>{closeTransientOverlays();const t=tabFromHash();if(t){tab=t;render();}});
  window.addEventListener("online",()=>{
    const ind=document.getElementById("navSyncInd");
    if(ind){ind.className="nav-sync-indicator online";ind.textContent="●";ind.title="Synced"}
    if(currentUser&&isUnsynced()){toast("Back online. Syncing your workouts.");cloudPush()}
    render();
  });
  window.addEventListener("offline",()=>{
    const ind=document.getElementById("navSyncInd");
    if(ind){ind.className="nav-sync-indicator offline";ind.textContent="○";ind.title="Offline"}
    render();
  });
  document.addEventListener("visibilitychange",()=>{if(!document.hidden&&currentUser&&isUnsynced())cloudPush()});
  const cfg=getResolvedFirebaseConfig();
  if(cfg){
    try{if(!openKnownAccount())showAuthLoading();await initFB(cfg);fbAuth.onAuthStateChanged(u=>{if(u)enterApp(u);else if(!currentUser){offlineMode=false;closeEarlyAccount();showAuthLogin()}})}
    catch(err){
      if(!openLocalCopy())showAuthSetup()}
  }
  else{showAuthLogin();showAuthErr("Missing Firebase config. Add window.__HYBRID_FIREBASE_CONFIG__ in index.html.");}
  // iOS keeps a Home Screen app open for days, so look for a new version on return
  // too, and only switch when nothing is open: never in the middle of a workout.
  if("serviceWorker" in navigator && (location.protocol==="https:" || location.hostname==="localhost")){
    const hadOld=!!navigator.serviceWorker.controller;
    let ready=false,lastLook=Date.now();
    const busy=()=>sessionPlayerHost||/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||"")||[...document.querySelectorAll('.sp-host,.pn-overlay,[role="dialog"]')].some(d=>d.getClientRects().length);
    const swap=()=>{if(ready&&!busy()){ready=false;location.reload()}};
    navigator.serviceWorker.register("./sw.js").then((reg)=>{
      reg.update().catch(()=>{});
      document.addEventListener("visibilitychange",()=>{
        if(document.hidden)return;
        swap();
        if(Date.now()-lastLook>30*60e3){lastLook=Date.now();reg.update().catch(()=>{})}
      });
      if(reg.waiting)reg.waiting.postMessage({type:"SKIP_WAITING"});
      reg.addEventListener("updatefound",()=>{
        const nw=reg.installing;
        if(!nw)return;
        nw.addEventListener("statechange",()=>{
          if(nw.state==="installed"&&navigator.serviceWorker.controller)nw.postMessage({type:"SKIP_WAITING"});
        });
      });
      navigator.serviceWorker.addEventListener("controllerchange",()=>{
        if(!hadOld)return; // first visit: this page is already the newest
        ready=true;swap();
      });
    }).catch(()=>{});
  }
  setInterval(()=>{const p=document.getElementById("navPill");if(p){const w=S.program.week;p.textContent=`Week ${w} of ${programWeeks()}`}},6e4);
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
/** Turn a session's effort ratings into a load change. Each set nudges its lift
    (same size as applyFeelToLogAdapt), capped per session. What was applied is
    remembered by date, so finishing a session twice can't count it twice. */
function applySessionEffort(dateStr,byType,isDeload){
  if(!S.adapt.feelByDate)S.adapt.feelByDate={};
  const prev=S.adapt.feelByDate[dateStr]||{},next={};
  for(const type of ["bench","squat","dead","run"]){
    let d=clamp(byType[type]||0,-.04,.025);
    if(isDeload&&d>0)d=0; // a deload is meant to feel easy
    if(d)next[type]=d;
    const change=d-(prev[type]||0);
    if(change)S.adapt[type]=type==="run"?clamp(S.adapt.run+change*.85,.82,1.22):clamp(S.adapt[type]+change,.85,1.28);
  }
  S.adapt.feelByDate[dateStr]=next;
  for(const k of Object.keys(S.adapt.feelByDate).sort().slice(0,-21))delete S.adapt.feelByDate[k];
}
function applyDayAdaptation(dateStr){
  ensureAdaptExtras();
  const wk=getWkForDate(dateStr);
  const plan=dateStr===activeTrainIso()?todayPlanFiltered():rollingPlanForDate(dateStr);
  let touched=0;
  const effort={};
  for(const ex of (plan.exs||[])){
    const e=exById(ex.eid),name=e?e.name:ex.eid;
    const rows=S.logs.filter(l=>l.date===dateStr&&l.exercise===name);
    if(!rows.length)continue;
    const type=inferType(name);
    const feelSum=rows.reduce((t,r)=>t+feelLiftDelta(r.liftFeel||"ok")*Math.max(1,Number(r.aS)||1),0);
    if(type==="run"){
      effort.run=(effort.run||0)+feelSum;
      // Only steady runs have one pace to compare. Intervals, tests and run-walks
      // mix paces, and older versions saved interval times in the pace field.
      if(rows.some(r=>r.runType==="interval"||String(r.runType||"").startsWith("test:"))||!isRunTempoStyle(ex))continue;
      const t=[Number(rows[0].tW)||0,Number(ex.target)||0].find(plausiblePace)||0;
      const samples=rows.map(r=>Number(r.aW)||0).filter(plausiblePace);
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
        effort[type]=(effort[type]||0)+feelSum;
        S.adapt[type]=clamp(S.adapt[type]+tw,.88,1.25);
        if(liftScore>=1.02&&S.adapt.setsBonus[type]>0)S.adapt.setsBonus[type]=Math.max(0,S.adapt.setsBonus[type]-1);
      }
      if(bestEst>S.profile[type==="dead"?"dead1RM":type+"1RM"]*1.01)S.profile[type==="dead"?"dead1RM":type+"1RM"]=Math.round(bestEst);
      touched++;
    }
  }
  applySessionEffort(dateStr,effort,isDeloadWeek(plan.blockWeek!=null?plan.blockWeek:wk));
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
/** Under six months of training and no fitness test on record. */
function newRunner(){return(Number((S.profile.prefs||{}).experienceMonths)||0)<6&&!((S.running||{}).benchmarks||[]).length;}
function runDayPlan(slot,w,opts){
  const z=opts.zones,isDeload=!!opts.isDeload,dn=opts.dn||"",xf=opts.xf||"";
  // New runners never get an all-out test or speed work, and nobody starts more
  // than 10% past the longest run they've logged this month.
  const novice=newRunner(),wi=Math.max(0,(w-1)%13),benchWeek=!novice&&(w===1||w===7||w===13);
  const seen=longestRunBefore(_genDate||iso());
  const safeMi=mi=>{const cap=seen>0?seen*1.1:novice?1+wi*0.1:mi;return Math.max(1,Math.floor(Math.min(mi,cap)*10+1e-6)/10);};
  const core=(sec,reason)=>({eid:"plank",sets:3,reps:sec,target:0,unit:"sec",reason});
  const cont=(eid,rw)=>{const min=rw.totalMin!=null?rw.totalMin:Math.max(8,Math.round((rw.totalMiles||0)*(rw.targetPaceSecPerMi||0)/60));
    return{eid,sets:1,reps:min,target:rw.targetPaceSecPerMi||0,unit:rw.targetPaceSecPerMi?fmtPace(rw.targetPaceSecPerMi):"min",reason:rw.title+" — "+rw.cue,runType:rw.type};};
  // Long run (framework Day 5): push the distance, easy pace.
  if(slot==="LR"){
    const rw=longRun(z,safeMi(progressiveDistance(isDeload?3:5,Math.floor(wi/2),{capMiles:13})));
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
    else if(w%3===0){rw=longRun(z,safeMi(progressiveDistance(4,Math.floor(wi/3),{capMiles:10})));eid="long_run";}
    else{rw=steadyRun(z,safeMi(progressiveDistance(3,Math.floor(wi/2),{capMiles:6})));eid="steady_run";}
    return{focus:rw.title+dn,warmup:"10 min jog → dynamic stretches → strides",
      exs:[cont(eid,rw),core(45,"Core for running economy")],finisher:""};
  }
  // SR — speed work
  if(isDeload){return{focus:"Recovery Jog"+dn,warmup:"easy",exs:[cont("recovery_run",recoveryRun(z,20))],finisher:""};}
  if(novice){const rw=steadyRun(z,safeMi(2));return{focus:"Easy Run"+dn,warmup:"5 min brisk walk",exs:[cont("steady_run",rw),core(45,"Core for running economy")],finisher:""};}
  const mod=w%3;let exs,title;
  if(mod===0){const rw=fartlek(z,{totalMin:30});exs=[cont("fartlek",rw)];title=rw.title;}
  else if(mod===1){const reps=w<=4?6:w<=8?8:10,perRep=Math.round(z.interval*0.25),rec=Math.max(60,90+(S.adapt.runRestAdj||0));
    exs=[{eid:"intervals",sets:reps,reps:1,target:perRep,unit:"sec ("+fmtPace(z.interval)+")",reason:`${reps}×400m @ ${fmtPace(z.interval)} · ${rec}s jog recovery`,runType:"intervals"}];title=`Intervals · ${reps}×400m`;}
  else{const rw=progressionRun(z,{miles:2});exs=[cont("pace_prog",rw)];title=rw.title;}
  exs.push(core(60,"Core for running economy"));
  return{focus:title+dn,warmup:"10 min jog → leg swings → 2×100m strides",exs,finisher:"2-min plank + 2×30s mountain climbers"+xf};
}
function mkDay(slot,w){return fitDayToGear(buildDay(slot,w))}
function buildDay(slot,w){
  ensureAdaptExtras();
  const _pd=profileDay(slot,w);if(_pd)return _pd;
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
    const avail=pool.filter(o=>canDo(o.eid,_eqSet));
    const arr=avail;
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
  const h=(S.healthLog||[]).filter(x=>x.src!=="apple").slice(-1)[0]; // an import may cover only part of a day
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
  if((Number((S.profile.prefs||{}).experienceMonths)||0)<6){out.finisher="";out.exs=(out.exs||[]).filter(x=>x.eid!=="burpee"||(out.exs||[]).length<2);}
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

export { addHealth, watchLines, openHealthImport, todaySteps, enterApp, openKnownAccount, closeEarlyAccount, homeKit, withDayGear, gearFor, weeksInARow, buildSocialProps, showCustomModal, watchPlan, repairList, applyRepair, previewKit, saveHomeKit, barSetup, trainsAtHome, doSignOut, applyRemote, cloudPullOnce, openLocalCopy, editLog, revertHistory, pauseProgram, resumeProgramNow, parkCurrentProgram, resumeParkedProgram, activeCfg, activeProgram, programWeeks, applyProfile, weekDatesFor, moveSessionTo, skipSession, moveTargets, isBlockDone, planCardHtml, renderPlanTab, applyPickerAnswers, previewProfileWeek, pickerInitial, estimateDayMinutes, trainingDatesInBlockWeek, playerLogSet, playerLogRun, playerEditSet, playerRemoveSet, playerRateSet, playerGetAlternatives, openRecord, recordFor, logBenchmark, buildProgressProps, renderProgressTab, renderYou, rememberPlace, formatLogPerfSummary, buildSessionSummaryProps, buildSessionPlayerProps, moveSessionToToday, EX, exById, EX_MEDIA, EX_MEDIA_FEMALE, EX_QUICK_DEMO_VIDEO, EX_MUSCLE_IDS, DEF, S, currentUser, persist, load, save, initFB, cloudPush, mkDay, todayPlanFiltered, applyLog, applyDayAdaptation, rollingPlanForDate, render, renderToday, renderSettings, buildPlanProps, buildAchievementsProps, buildBodyMetricsProps, bindToday, bindAuthUI, recordLoggedSet, tombstoneLogs, reprojectLogs, inferType, isRunExerciseName, libGroupOf, formatPrescribedRx, unitRole };

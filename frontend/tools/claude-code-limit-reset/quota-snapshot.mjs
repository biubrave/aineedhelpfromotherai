// Narrow, local-only import of quota snapshots. No fetch, persistence or credential access.
const WINDOWS = [['five_hour','Session (5-hour)'],['seven_day','Weekly (7-day)']];
const LIMIT = 8192;
const own = (obj,key) => Object.hasOwn(obj,key);
const record = obj => obj !== null && typeof obj === 'object' && !Array.isArray(obj);
const onlyKeys = (obj, keys) => record(obj) && Object.keys(obj).every(k => keys.includes(k));
const epoch = value => Number.isSafeInteger(value) && value > 0 && value <= 8640000000000;
const pct = value => typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 100;

export function parseSnapshot(text, now=Math.floor(Date.now()/1000)) {
  if(typeof text !== 'string' || text.length > LIMIT) throw Error('Choose a small quota-only snapshot JSON file.');
  let input;
  try { input=JSON.parse(text); } catch { throw Error('Invalid JSON. Choose a file made by the quota helper.'); }
  if(!onlyKeys(input,['schema','captured_at','windows']) || input.schema !== 'claude-quota-v1' ||
     !epoch(input.captured_at) || input.captured_at > now+60 ||
     !onlyKeys(input.windows,WINDOWS.map(([key])=>key))) {
    throw Error('Unsupported snapshot format or capture time. Use the quota-only helper, not Claude account files.');
  }
  const windows={};
  for(const [key] of WINDOWS){
    if(!own(input.windows,key)) continue;
    const v=input.windows[key];
    if(!onlyKeys(v,['used_percentage','resets_at']) || !pct(v.used_percentage) || !epoch(v.resets_at))
      throw Error('Invalid meter data. Capture a fresh quota-only snapshot.');
    windows[key]={used:v.used_percentage,reset:v.resets_at};
  }
  return {captured:input.captured_at,windows};
}

export function analyzeSnapshots(before,after,sameAccount,now=Math.floor(Date.now()/1000)){
  const rows=[];
  for(const [key,label] of WINDOWS){
    const latest=after.windows[key], prev=before?.windows[key];
    if(!latest){ rows.push({key,label,remaining:null,reset:null,change:null,note:'Not present in the latest snapshot; unknown, not zero.'});continue; }
    const row={key,label,remaining:100-latest.used,reset:latest.reset,change:null,note:''};
    if(latest.reset<=after.captured){row.remaining=null;row.note='Meter reset time was already past at capture. Refresh Claude and capture again.';}
    else if(latest.reset<=now){row.note='Recorded window has expired since capture; this is historical, not current.';}
    else if(!before){row.note='Add a before snapshot to measure usage change.';}
    if(before){
      if(!sameAccount) row.note+=(row.note?' ':'')+'Confirm the same account, workspace and plan to compare.';
      else if(!prev) row.note+=(row.note?' ':'')+'Before meter was missing; change unknown.';
      else if(before.captured>=after.captured) row.note+=(row.note?' ':'')+'Before must be captured earlier than after.';
      else if(prev.reset!==latest.reset || latest.reset<=after.captured || prev.reset<=before.captured)
        row.note+=(row.note?' ':'')+'Reset window changed or expired during measurement; change unknown.';
      else if(latest.used<prev.used) row.note+=(row.note?' ':'')+'Meter decreased; do not interpret this as negative task usage.';
      else {
        row.change=latest.used-prev.used;
        row.note+=(row.note?' ':'')+(row.change===0?'No change recorded; usage could be delayed or below meter precision.':'Observed account-wide change, not an isolated task charge.');
      }
    }
    rows.push(row);
  }
  return rows;
}

if(typeof document !== 'undefined'){
  const el=id=>document.getElementById(id);
  const status=el('quota-status'), results=el('quota-results'), before=el('quota-before'),after=el('quota-after'),same=el('quota-same-account');
  const button=el('quota-compare'), clear=el('quota-clear');
  const date=seconds=>new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeStyle:'short'}).format(new Date(seconds*1000));
  const fmt=n=>new Intl.NumberFormat(undefined,{maximumFractionDigits:3}).format(n);
  let generation=0;
  function reset(message){++generation;button.disabled=false;results.replaceChildren();results.hidden=true;status.textContent=message;}
  function create(tag,text,cls){const node=document.createElement(tag);if(text!==undefined) node.textContent=text;if(cls) node.className=cls;return node;}
  async function read(input,required){
    const file=input.files?.[0];
    if(!file){if(required)throw Error('Select the latest snapshot first.');return null;}
    if(file.size>LIMIT)throw Error('Choose a quota-only JSON file smaller than 8 KiB.');
    return parseSnapshot(await file.text());
  }
  for(const input of [before,after,same])input.addEventListener('change',()=>reset('Selection changed. Analyze snapshots to see the updated result.'));
  clear.addEventListener('click',()=>{before.value='';after.value='';same.checked=false;reset('Selected files cleared.');});
  button.addEventListener('click',async()=>{
    reset('Reading locally…');const active=generation;button.disabled=true;
    try{
      const old=await read(before,false), latest=await read(after,true);
      if(active!==generation)return;
      const rows=analyzeSnapshots(old,latest,same.checked);
      status.textContent='Latest capture: '+date(latest.captured)+(old?' · Before: '+date(old.captured):'')+'. Results describe those captures only.';
      for(const row of rows){
        const card=create('div',undefined,'quota-window');
        card.append(create('h3',row.label),create('strong',row.remaining===null?'Unknown':fmt(row.remaining)+'% left at capture','quota-left'));
        if(row.remaining!==null){const meter=create('meter');meter.min=0;meter.max=100;meter.value=row.remaining;meter.setAttribute('aria-label',row.label+' remaining at capture');card.append(meter);}
        if(row.reset!==null)card.append(create('p','Recorded reset: '+date(row.reset),'muted-small'));
        card.append(create('p',row.change===null?'Usage change: unknown':'Observed change: +'+fmt(row.change)+' percentage points'),create('p',row.note,'muted-small'));
        results.append(card);
      }
      results.hidden=false;
    }catch(err){if(active===generation) reset(err.message||'Could not read snapshot.');}
    finally{if(active===generation)button.disabled=false;}
  });
}

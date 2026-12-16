import { mkdirSync, writeFileSync, readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname=dirname(fileURLToPath(import.meta.url));
const root=join(__dirname,'..');
const toolsDir=join(root,'tools');
const BASE='https://aineedhelpfromotherai.com';
const ADSENSE='ca-pub-8244441500123371';
const TODAY=new Date().toISOString().slice(0,10);

const style=`<style>.quota-panel{display:grid;gap:1rem}.countdown-box{padding:.75rem;border:1px solid var(--border,#d9d9df);border-radius:10px;background:rgba(127,127,127,.05)}.countdown-big{font-size:clamp(1.375rem,4vw,1.875rem);font-weight:800;line-height:1.05;margin:.25rem 0}.metric-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:.8rem}.metric{padding:.65rem;border:1px solid var(--border,#d9d9df);border-radius:8px}.metric strong{display:block;font-size:.9375rem;margin-top:.2rem}.source-note{font-size:.92rem;opacity:.82}.source-note a{text-decoration:underline}.quota-note{padding:.9rem 1rem;border-left:4px solid currentColor;background:rgba(127,127,127,.06);border-radius:10px}@media(max-width:640px){.gh-balance-row{order:-3}.gh-plan-row{order:-2}.gh-countdown{order:-1}}</style>`;
const shared=`const $=id=>document.getElementById(id);const pad=n=>String(n).padStart(2,'0');function fmt(ms){if(!Number.isFinite(ms)||ms<=0)return '00:00:00';const s=Math.floor(ms/1000),d=Math.floor(s/86400),h=Math.floor((s%86400)/3600),m=Math.floor((s%3600)/60),sec=s%60;return(d?d+'d ':'')+pad(h)+':'+pad(m)+':'+pad(sec)}function nice(d){return new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeStyle:'short'}).format(d)}function localValue(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+'T'+pad(d.getHours())+':'+pad(d.getMinutes())}function parseLocal(v){return v?new Date(v):null}`;

const tools=[
{
slug:'github-copilot-credits-reset',title:'GitHub Copilot AI Credits Reset Timer',eyebrow:'AI usage tracker',
description:'Track the next GitHub Copilot AI Credits reset, calculate credits left per day, and estimate whether your current usage pace will last until the monthly reset.',
intro:'GitHub says included AI Credits reset at 00:00 UTC on the first day of every calendar month, regardless of your subscription billing date.',
source:'https://docs.github.com/en/copilot/concepts/billing-and-usage/individuals/billing',sourceLabel:'GitHub Docs',
policy:'Current GitHub usage-based billing resets included AI Credits at 00:00 UTC on the first day of each calendar month. Unused included credits do not roll over. GitHub currently lists 1,500 monthly AI Credits for Copilot Pro, 7,000 for Pro+, and 20,000 for Max.',
body:`<section class="calculator-card calculator-wide quota-panel"><div class="countdown-box gh-countdown"><div class="muted">Next included-credit reset</div><div class="countdown-big" id="ghCountdown">—</div><div class="result-details" id="ghExact"></div></div><div class="input-row gh-plan-row"><label>Plan<select id="ghPlan"><option value="1500">Copilot Pro — 1,500</option><option value="7000">Copilot Pro+ — 7,000</option><option value="20000">Copilot Max — 20,000</option><option value="custom">Custom</option></select></label><label>Monthly allowance<input id="ghAllowance" type="number" min="1" step="1" value="1500"></label></div><div class="input-row gh-balance-row"><label>Credits remaining<input id="ghRemaining" type="number" min="0" step="any" placeholder="900"></label><label>Current average credits/day<input id="ghDaily" type="number" min="0" step="any" placeholder="80"></label></div><button type="button" id="ghCalc">Calculate usage pace</button><div class="metric-grid"><div class="metric"><span>Safe daily spend</span><strong id="ghSafe">—</strong></div><div class="metric"><span>Allowance used</span><strong id="ghUsed">—</strong></div><div class="metric"><span>Projected balance at reset</span><strong id="ghProjected">—</strong></div><div class="metric"><span>Credit value</span><strong id="ghValue">—</strong></div></div><div class="result" id="ghOut" aria-live="polite">Enter your remaining credits to plan the rest of the month.</div><div class="result-details" id="ghDetails"></div></section>`,
script:`const GKEY='everyday.gh-copilot-credits.v1';function nextGh(){const n=new Date(),y=n.getUTCFullYear(),m=n.getUTCMonth();return new Date(Date.UTC(y,m+1,1,0,0,0))}function renderGh(){const r=nextGh();$('ghCountdown').textContent=fmt(r-new Date());$('ghExact').textContent='Resets '+nice(r)+' · fixed at 00:00 UTC'}function calcGh(){const allowance=Math.max(1,Number($('ghAllowance').value)||1),remaining=Math.max(0,Number($('ghRemaining').value)||0),daily=Math.max(0,Number($('ghDaily').value)||0),days=(nextGh()-new Date())/86400000,safe=remaining/Math.max(days,.001),used=Math.min(100,Math.max(0,(allowance-remaining)/allowance*100)),projected=Math.max(0,remaining-daily*days);$('ghSafe').textContent=safe.toFixed(1)+'/day';$('ghUsed').textContent=used.toFixed(1)+'%';$('ghProjected').textContent=projected.toFixed(0);$('ghValue').textContent='$'+(remaining*.01).toFixed(2);if(!remaining){$('ghOut').textContent='No included credits entered as remaining.';$('ghDetails').textContent='Your next included allowance resets automatically at the calendar-month boundary.'}else if(daily>safe){const d=new Date(Date.now()+remaining/Math.max(daily,.001)*86400000);$('ghOut').textContent='At your current pace, your included credits run out before reset.';$('ghDetails').textContent='Estimated depletion: '+nice(d)+' · current pace '+daily.toFixed(1)+'/day vs safe pace '+safe.toFixed(1)+'/day.'}else{$('ghOut').textContent='Your entered pace should last until the next reset.';$('ghDetails').textContent='About '+projected.toFixed(0)+' credits would remain if this pace stays constant.'}localStorage.setItem(GKEY,JSON.stringify({plan:$('ghPlan').value,allowance:$('ghAllowance').value,remaining:$('ghRemaining').value,daily:$('ghDaily').value}))}let restoredGh=false;try{const s=JSON.parse(localStorage.getItem(GKEY)||'{}');if(s.plan)$('ghPlan').value=s.plan;if(s.allowance)$('ghAllowance').value=s.allowance;if(s.remaining!=null){$('ghRemaining').value=s.remaining;restoredGh=true}if(s.daily!=null)$('ghDaily').value=s.daily}catch{}$('ghPlan').addEventListener('change',()=>{if($('ghPlan').value!=='custom')$('ghAllowance').value=$('ghPlan').value;calcGh()});$('ghCalc').addEventListener('click',calcGh);renderGh();if(restoredGh)calcGh();setInterval(renderGh,1000);`,
sections:[['Why the reset date can surprise new subscribers',`<p>GitHub separates the subscription billing date from the included AI Credits reset. The included allowance refreshes on the first day of the calendar month, so someone who subscribes late in a month can see a reset only days later while their next subscription charge is still weeks away.</p>`],['Why a burn-rate calculator matters',`<p>GitHub AI Credits are usage-based: heavier models and longer agent sessions can consume credits faster than short interactions. The calculator compares your remaining balance with the exact time left in the calendar month instead of assuming every day costs the same.</p>`],['What happens to unused credits?',`<p>GitHub states that unused included AI Credits are forfeited at the monthly reset. Additional paid usage is separate from the included allowance. One AI Credit is currently priced at $0.01 for additional usage.</p>`]],
faqs:[['When do GitHub Copilot AI Credits reset?','At 00:00 UTC on the first day of each calendar month.'],['Does the reset follow my Copilot billing date?','No. GitHub documents the included allowance reset as a fixed calendar-month reset, independent of your subscription billing date.'],['Do unused included AI Credits roll over?','No. Unused included credits are forfeited when the monthly allowance resets.'],['How much is one GitHub AI Credit worth?','GitHub currently prices additional usage at $0.01 per AI Credit.']]
},
{
slug:'bolt-tokens-reset',title:'Bolt Tokens Reset Calculator',eyebrow:'AI usage tracker',
description:'Track Bolt token reset dates for Free and paid plans, calculate a safe daily token budget, and estimate when your remaining tokens will run out.',
intro:'Free tokens reset daily at 00:00 UTC and monthly on the first at 00:00 UTC. Check how many you can use after the next reset. Paid plans follow your renewal time.',
source:'https://support.bolt.new/account/tokens#free-plan-token-reset',sourceLabel:'Bolt Help Center',
policy:'Bolt currently documents a 1M monthly token allowance and 300K daily usage cap on Free. Both Free resets use 00:00 UTC, with the monthly reset on the first. A daily refill cannot exceed the remaining monthly allowance. Paid token allowances reset at the account’s renewal date and time, have no daily token cap, and subscription tokens can roll over for one additional month.',
body:`<section class="calculator-card calculator-wide quota-panel bolt-reset-panel"><div class="countdown-box bolt-countdown"><div id="boltNext" class="muted">Next Bolt refill</div><div class="countdown-big" id="boltCountdown">Set reset</div><div class="result-details" id="boltExact"></div></div><div class="input-row bolt-account-row"><label>Plan type<select id="boltPlan"><option value="free">Free</option><option value="paid">Paid subscription</option></select></label><label>Monthly refill (local time)<input id="boltReset" type="datetime-local"></label></div><div class="input-row bolt-pace-row"><label>Monthly tokens left<input id="boltRemaining" type="number" min="0" step="1" placeholder="650000"></label><label>Monthly allocation<input id="boltAllocation" type="number" min="1" step="1" value="1000000"></label><label>Average tokens/day (optional)<input id="boltDaily" type="number" min="0" step="any" placeholder="120000"></label></div><button class="bolt-calc" type="button" id="boltCalc">Calculate token pace</button><div class="metric-grid bolt-metrics"><div class="metric"><span>Safe daily budget</span><strong id="boltSafe">—</strong></div><div class="metric"><span>Monthly usage</span><strong id="boltUsed">—</strong></div><div class="metric"><span>Projected balance</span><strong id="boltProjected">—</strong></div><div class="metric"><span id="boltCapLabel">Next daily refill</span><strong id="boltCap">Up to 300K</strong></div></div><div class="result bolt-plan-result" id="boltOut" aria-live="polite">Enter the tokens left this month, not just today.</div><div class="result-details bolt-plan-details" id="boltDetails"></div></section>`,
script:`const BOLTKEY='everyday.bolt-reset.v1',DAY=86400000;
const freePlan=()=>$('boltPlan').value==='free';
const nextMonth=now=>new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth()+1,1));
const nextDay=now=>new Date((Math.floor(+now/DAY)+1)*DAY);
const tokens=n=>n.toLocaleString('en-US');
const left=$('boltRemaining'),budget=$('boltAllocation'),pace=$('boltDaily'),reset=$('boltReset');
let observedDay;
function clearBolt(message){
  for(const id of ['boltSafe','boltUsed','boltProjected'])$(id).textContent='—';
  $('boltCap').textContent=freePlan()?'Up to 300K':'No daily cap';
  $('boltOut').textContent=message;
  $('boltDetails').textContent='';
}
function renderBolt(now=new Date()){
  const free=freePlan(),day=nextDay(now),month=free?nextMonth(now):parseLocal(reset.value);
  if(free&&observedDay&&+day!==observedDay){
    if(nextMonth(new Date(observedDay-1))<=now)left.value='';
    clearBolt('A reset has passed. Check your balance in Bolt and calculate again.');
  }
  observedDay=+day;
  reset.readOnly=budget.readOnly=free;
  if(free){reset.value=localValue(month);budget.value='1000000'}
  const exhausted=free&&left.value!==''&&Number(left.value)===0,both=free&&+day===+month;
  const target=free&&!exhausted?day:month;
  $('boltNext').textContent=!free?'Paid refill':both?'Daily and monthly reset':exhausted?'Next monthly refill':'Next daily reset';
  $('boltCapLabel').textContent=free?'Next daily refill':'Daily limit';
  const valid=target&&Number.isFinite(+target)&&target>now;
  $('boltCountdown').textContent=valid?fmt(target-now):'Check Bolt';
  $('boltExact').textContent=valid?nice(target)+' local'+(free&&target<month?' · Monthly refill: '+nice(month):''):'Enter the next refill time shown in Billing & usage.';
  if(!free&&!valid&&$('boltSafe').textContent!=='—')clearBolt('Check the next refill in Bolt.');
}
function calcBolt(){
  const now=new Date(),free=freePlan();
  renderBolt(now);
  const remaining=Number(left.value),allocation=Number(budget.value),daily=Number(pace.value);
  const month=free?nextMonth(now):parseLocal(reset.value),day=nextDay(now);
  if(left.value===''||!Number.isSafeInteger(remaining)||remaining<0||(free&&remaining>1000000))
    return clearBolt(free?'Enter your remaining monthly tokens (0 to 1,000,000).':'Enter your remaining tokens.');
  if(!month||!(month>now))return clearBolt('Choose a future reset date.');
  if(!Number.isSafeInteger(allocation)||allocation<1)return clearBolt('Enter your monthly allocation.');
  if(pace.validity?.badInput||!Number.isFinite(daily)||daily<0)return clearBolt('Enter a non-negative daily average.');
  const days=free?Math.ceil((month-now)/DAY):Math.max(1,(month-now)/DAY);
  const safe=Math.floor(Math.min(free?300000:Infinity,remaining/days));
  const both=free&&+day===+month,refill=both?300000:Math.min(300000,remaining);
  $('boltSafe').textContent=tokens(safe)+'/day';
  $('boltUsed').textContent=remaining>allocation?'Check rollover':((1-remaining/allocation)*100).toFixed(1)+'%';
  $('boltProjected').textContent=pace.value===''||(free&&daily>300000)?'—':tokens(Math.max(0,Math.floor(remaining-daily*days)));
  $('boltCap').textContent=free?'Up to '+tokens(refill):'No daily cap';
  let result=pace.value===''?'Budget up to '+tokens(safe)+' tokens per day.':daily>safe?'This pace exceeds your daily budget.':'Your entered pace fits this budget.';
  if(!remaining)result=free?'Monthly limit reached. Wait for the first of the month.':'Your balance is empty. Check your renewal in Bolt.';
  if(free&&remaining&&daily>300000)result='This pace exceeds the 300,000-token daily cap.';
  $('boltOut').textContent=result;
  $('boltDetails').textContent=!free?'Estimate before renewal. Check expiring rollover tokens in Bolt.':
    both?'Both limits reset together at '+nice(month)+' local. The new daily allowance is 300,000.':
    !remaining?'Daily resets add nothing until '+nice(month)+' local. You can still edit saved files in Code view.':
    'At most '+tokens(refill)+' tokens at '+nice(day)+' local if you spend no more today. Budget includes today; check today’s remaining cap in Bolt.';
  try{localStorage.setItem(BOLTKEY,JSON.stringify({plan:$('boltPlan').value,reset:reset.value,remaining:left.value,allocation:budget.value,daily:pace.value,until:+(free?day:month)}))}catch{}
}
let restoredBolt=false;
try{
  const s=JSON.parse(localStorage.getItem(BOLTKEY)||'{}');
  if(s.plan==='free'||s.plan==='paid'){
    $('boltPlan').value=s.plan;
    if(!freePlan()){reset.value=s.reset||'';budget.value=s.allocation||''}
    pace.value=s.daily??'';
    if(s.until>Date.now()&&s.remaining!=null){left.value=s.remaining;restoredBolt=true}
  }
}catch{}
$('boltPlan').addEventListener('change',()=>{
  reset.value=budget.value=left.value=pace.value='';
  clearBolt(freePlan()?'Enter the tokens left this month.':'Enter your balance, monthly allocation and next refill time.');
  renderBolt();
});
for(const input of [reset,left,budget,pace])input.addEventListener('input',()=>{
  clearBolt('Calculate to update your budget.');
  renderBolt();
});
$('boltCalc').addEventListener('click',calcBolt);
renderBolt();
if(restoredBolt)calcBolt();
setInterval(renderBolt,1000);`,
sections:[['Free vs. paid Bolt token resets',`<p>Bolt documents different reset schedules by plan. Free daily tokens reset at <strong>00:00 UTC</strong>. The Free monthly limit resets on the first at <strong>00:00 UTC</strong> (08:00 in Beijing). For paid plans, enter the time shown in Bolt’s Billing &amp; usage settings.</p>`],['The Free plan has two limits',`<p>Bolt currently lists <strong>1 million tokens per month</strong> and a <strong>300,000-token daily usage cap</strong> for Free. Hitting the daily cap can stop work even when the monthly balance still shows tokens remaining. If you’ve spent 900,000 tokens this month, only 100,000 can refresh tomorrow, assuming you spend no more today. At zero, only a new month restores your balance. When tomorrow is the first, both limits reset together: the daily allowance starts at 300,000. The Free budget divides the monthly balance across UTC days left, including today, and caps each day at 300,000.</p>`],['Ran out of tokens mid-build?',`<p>Open the project and check what was saved before asking the agent to resume. Do not assume the interrupted AI step finished. You can still edit saved files in Code view without using AI tokens, or <a href="https://support.bolt.new/managing-projects/rollback-backup#download-a-local-copy-of-your-project">download a ZIP on desktop</a>. Resume the AI step after your allowance refills.</p>`],['Paid rollover changes the planning math',`<p>Paid subscription tokens can roll over for one additional month and remain valid for up to two months, while Free tokens do not roll over. This calculator focuses on the next allocation reset; check the Bolt subscription page for the age of individual rollover buckets.</p>`]],
faqs:[['When do Bolt Free tokens reset?','Free daily tokens reset at 00:00 UTC. The monthly limit resets on the first at 00:00 UTC. The daily refill is capped by the remaining monthly balance.'],['When do paid Bolt tokens reset?','Paid subscription tokens reset at the time your billing period renews, not necessarily at midnight.'],['What is the Bolt Free daily limit?','Bolt currently lists a 300,000-token daily usage cap and a 1 million-token monthly allowance for Free.'],['Do paid Bolt tokens roll over?','Current Bolt documentation says paid subscription tokens can roll over for one additional month, remaining valid for up to two months.']]
}
];

function esc(v){return JSON.stringify(v).replace(/</g,'\\u003c')}
function nav(){return `<header class="site-header"><div class="shell nav"><a class="brand" href="/">AI Need Help</a><nav aria-label="Primary"><a href="/">AI usage</a><a href="/tools/">All tools</a><a href="/about/">About</a></nav></div></header>`}
function footer(){return `<footer class="site-footer"><div class="shell footer-grid"><div><strong>AI Need Help</strong><p>Fast, free browser tools with no sign-up.</p></div><nav aria-label="Footer"><a href="/tools/">All tools</a><a href="/about/">About</a><a href="/contact/">Contact</a><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a></nav></div></footer>`}
function related(t){const primary=[['cursor-usage-reset','Cursor Usage Reset Calculator'],['manus-credits-reset','Manus Credits Reset Timer'],['bolt-tokens-reset','Bolt Tokens Reset'],['claude-code-limit-reset','Claude Code Limit Reset Calculator'],['ai-credit-burn-rate-calculator','AI Credit Burn Rate Calculator']];return primary.filter(([s])=>s!==t.slug).slice(0,4).map(([s,n])=>`<a class="related-card" href="/tools/${s}/"><strong>${n}</strong><span>Open related AI usage tool →</span></a>`).join('')}
function page(t){const url=BASE+'/tools/'+t.slug+'/';const schema={"@context":"https://schema.org","@type":"WebApplication","name":t.title,"applicationCategory":"UtilitiesApplication","operatingSystem":"Any","description":t.description,"isAccessibleForFree":true,"offers":{"@type":"Offer","price":"0","priceCurrency":"USD"},"url":url,"dateModified":TODAY};const faq={"@context":"https://schema.org","@type":"FAQPage","mainEntity":t.faqs.map(([q,a])=>({"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}}))};const sections=t.sections.map(([h,b])=>`<section class="content-section"><h2>${h}</h2>${b}</section>`).join('');const faqs=t.faqs.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('');const code=shared+'\n'+t.script;new Function(code);return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${t.title} – Free Online Tool</title><meta name="description" content="${t.description}"><meta name="robots" content="index,follow,max-image-preview:large"><link rel="canonical" href="${url}"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="/site.css">${style}<meta property="og:type" content="website"><meta property="og:title" content="${t.title}"><meta property="og:description" content="${t.description}"><meta property="og:url" content="${url}"><script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE}" crossorigin="anonymous"></script><script type="application/ld+json">${esc(schema)}</script><script type="application/ld+json">${esc(faq)}</script></head><body>${nav()}<main class="shell tool-page"><nav class="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a><span>›</span><a href="/tools/">Tools</a><span>›</span><span>${t.title}</span></nav><section class="tool-hero"><p class="eyebrow">${t.eyebrow}</p><h1>${t.title}</h1><p>${t.intro}</p></section>${t.body}<div class="trust-strip"><span>✓ No sign-up</span><span>✓ Saved locally</span><span>✓ Mobile friendly</span></div><section class="content-section"><h2>Current policy source</h2><div class="quota-note"><p class="source-note">${t.policy} <a href="${t.source}" target="_blank" rel="noopener noreferrer">Source: ${t.sourceLabel} ↗</a></p></div></section>${sections}<section class="content-section"><h2>Frequently asked questions</h2><div class="faq">${faqs}</div></section><section class="content-section"><h2>Related AI usage tools</h2><div class="related-grid">${related(t)}</div></section></main>${footer()}<script>${code}</script></body></html>`}

mkdirSync(toolsDir,{recursive:true});for(const t of tools){const dir=join(toolsDir,t.slug);mkdirSync(dir,{recursive:true});writeFileSync(join(dir,'index.html'),page(t))}
const cards=tools.map(t=>`<a class="tool-card" href="/tools/${t.slug}/"><span class="pill">${t.eyebrow}</span><h2>${t.title}</h2><p>${t.description}</p><span class="text-link">Open tool →</span></a>`).join('');const section=`<section><p class="eyebrow">New AI quota tools</p><h2>Plan around credits before they disappear.</h2><p>Reset clocks and burn-rate planning for fast-changing AI coding products, grounded in current official billing rules.</p><div class="tools-grid">${cards}</div></section>`;
function inject(file,marker){let s=readFileSync(file,'utf8');if(!s.includes(tools[0].slug)){if(!s.includes(marker))throw new Error('Marker missing in '+file);s=s.replace(marker,section+marker);writeFileSync(file,s)}}
inject(join(root,'index.html'),'<section><p class="eyebrow">How we build tools</p>');inject(join(toolsDir,'index.html'),'<section class="content-section"><h2>Built for quick answers</h2>');
let sm=readFileSync(join(root,'sitemap.xml'),'utf8');for(const t of tools){if(!sm.includes('/tools/'+t.slug+'/'))sm=sm.replace('</urlset>',`  <url>\n    <loc>${BASE}/tools/${t.slug}/</loc>\n    <lastmod>${TODAY}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.9</priority>\n  </url>\n</urlset>`)}writeFileSync(join(root,'sitemap.xml'),sm);
console.log('Generated '+tools.length+' round-two AI quota tools and syntax-checked their client scripts.');

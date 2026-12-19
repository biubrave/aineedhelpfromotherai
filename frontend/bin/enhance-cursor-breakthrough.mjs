import { readFileSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const page = join(__dirname, '..', 'tools', 'cursor-usage-reset', 'index.html');
let html = readFileSync(page, 'utf8');

function mustReplace(from, to, label) {
  if (!html.includes(from)) throw new Error(`Cursor enhancement anchor missing: ${label}`);
  html = html.replace(from, to);
}

mustReplace('<title>Cursor (Grok Build) Usage Reset Calculator – Free Online Tool</title>', '<title>Cursor (Grok Build) Usage Reset Calculator: Weekly or Monthly?</title>', 'seo title');

const cursorStyle = `<style>
.cursor-reset-panel .cursor-values{display:grid;grid-template-columns:1.25fr 1fr 1fr;gap:14px}.cursor-values label,.cursor-values input{min-width:0;max-width:100%}#cursorTaskHelp{margin:0}.cursor-runway{padding:1rem 1.15rem;border:1px solid var(--line);border-radius:14px;background:var(--soft);line-height:1.45;overflow-wrap:anywhere}.cursor-runway strong{font-size:clamp(1.25rem,3vw,1.7rem);letter-spacing:-.035em}.cursor-runway progress{width:100%;height:.8rem;accent-color:#09856e}.cursor-runway progress:not([hidden]){display:block;margin:.65rem 0}.cursor-runway small:not(:empty){display:block;margin-top:.5rem;font-weight:650}@media(max-width:740px){.cursor-reset-panel .cursor-values{grid-template-columns:1fr 1fr}.cursor-values label:first-child{grid-column:1/-1}.cursor-values input{width:100%;font-size:16px}.cursor-values label{font-size:14px}.cursor-values label:first-child input{display:block;min-width:0}}
.cursor-tool-hero{padding:22px 0 14px}.cursor-tool-hero h1{font-size:clamp(1.5rem,2.6vw,1.875rem);max-width:760px}.cursor-actions{align-items:center}.cursor-actions button{margin-top:0}.cursor-actions .cursor-secondary{background:var(--panel);color:var(--ink);border:1px solid var(--line)}
html[data-theme="dark"] .cursor-actions .cursor-secondary{background:var(--panel);color:var(--ink);border-color:var(--line)}
@media(max-width:760px){.cursor-tool-hero{padding:28px 0 18px}.cursor-tool-hero h1{font-size:1.5rem}.cursor-actions button{flex:1 1 100%}}
</style>`;
mustReplace('<link rel="stylesheet" href="/site.css">', '<link rel="stylesheet" href="/site.css">'+cursorStyle, 'Cursor layout style');

mustReplace('<section class="tool-hero">', '<section class="tool-hero cursor-tool-hero">', 'hero');
mustReplace('<section class="calculator-card calculator-wide reset-panel">', '<section class="calculator-card calculator-wide reset-panel cursor-reset-panel">', 'calculator class');

const buttons = `<div class="quick-row"><button type="button" id="cursorSave">Track this reset</button><button type="button" id="cursorCalendar">Add to calendar</button><button type="button" id="cursorClear">Clear saved data</button></div>`;
const buttonsEnhanced = `<div class="quick-row cursor-actions"><button type="button" id="cursorSave" class="cursor-primary">Track this reset</button><button type="button" id="cursorCalendar" class="cursor-secondary">Add to calendar</button><button type="button" id="cursorCopy" class="cursor-secondary">Copy reset summary</button><button type="button" id="cursorClear" class="cursor-secondary">Clear saved data</button></div><p class="muted-small">The reset date and optional usage percentage stay in this browser. The task estimate is not saved. Copy includes your estimate if entered.</p>`;
mustReplace(buttons, buttonsEnhanced, 'calculator actions');

const clearHandler = `$('cursorClear').addEventListener('click',()=>{localStorage.removeItem(CKEY);$('cursorReset').value='';$('cursorUsed').value='';$('cursorOut').textContent='Saved data cleared.';$('cursorDetails').textContent='';renderCursor()});`;
mustReplace("<div class=\"input-row\"><label>Next reset date and time<input id=\"cursorReset\" type=\"datetime-local\"></label><label>Included usage used (%)<input id=\"cursorUsed\" type=\"number\" min=\"0\" max=\"100\" step=\"1\" placeholder=\"70\"></label></div>", `<div class="input-row cursor-values"><label>Next reset · local time<input id="cursorReset" type="datetime-local"></label><label>Already used (%)<input id="cursorUsed" type="number" min="0" max="100" step="0.01" inputmode="decimal" placeholder="e.g. 70"></label><label>Points per task · optional<input id="cursorTaskCost" type="number" min="0.01" max="100" step="0.01" inputmode="decimal" placeholder="e.g. 8" aria-describedby="cursorTaskHelp"></label></div>
<p class="muted-small" id="cursorTaskHelp">Use one meter. If it went from 62% to 70%, enter 70 and 8. At that rate, 3 similar tasks fit with 6 points left.</p>
<div class="cursor-runway" aria-live="polite" aria-atomic="true"><strong id="cursorOut">Enter your reset and usage to see what fits.</strong><progress id="cursorBalance" max="100" hidden aria-label="Percentage of allowance remaining"></progress><div id="cursorDetails"></div><small id="cursorFeedback"></small></div>`, 'Cursor window and optional task size');
mustReplace("<div class=\"result\" id=\"cursorOut\" aria-live=\"polite\">No reset anchored yet.</div><div class=\"result-details\" id=\"cursorDetails\"></div>", '', 'move the existing result above the buttons');
mustReplace("function calcCursor(){renderCursor();const d=parseLocal($('cursorReset').value),used=Math.min(100,Math.max(0,Number($('cursorUsed').value)||0));if(!d||d<=new Date()){$('cursorOut').textContent='Set a future reset time first.';$('cursorDetails').textContent='';return}const days=(d-new Date())/86400000,remaining=100-used,budget=remaining/Math.max(days,.01);$('cursorOut').textContent=remaining.toFixed(0)+'% of your entered included usage remains.';$('cursorDetails').textContent='Even-pace budget: about '+budget.toFixed(1)+' percentage points per day for the next '+days.toFixed(1)+' days. Cursor remains the source of truth for your actual usage.';saveCursor()}", `function cursorPlan(){
  const target=parseLocal($('cursorReset').value), leftMs=target-Date.now();
  if(!target || !(leftMs>0)) return {error:'Enter a future reset time from your dashboard.'};
  const used=$('cursorUsed'), cost=$('cursorTaskCost');
  if(!used.validity.valid) return {error:'Enter 0–100% used, with up to two decimals.'};
  if(!cost.validity.valid) return {error:'Use 0.01–100 percentage points per task, or leave it blank.'};
  if(!used.value) return {target, title:'Reset tracked. Enter usage to calculate a pace.', detail:''};
  // Hundredths of a percentage point avoid off-by-one errors (e.g. 0.3 / 0.1).
  const units=10000-Math.round(used.valueAsNumber*100);
  const days=leftMs/86400000, remaining=units/100, budget=remaining/Math.max(days,.01);
  const title=remaining+'% left until reset';
  const detail=[];
  if(!units) detail.push('No allowance left in this pool. Check Cursor before starting another task.');
  else if(days<=1) detail.push(remaining+' percentage points total for this window, not a daily refill.');
  else detail.push('Even pace: '+(budget<.1?'under 0.1':(Math.floor(budget*10)/10).toFixed(1))+' percentage points per 24 hours.');
  if(units && cost.value){
    const each=Math.round(cost.valueAsNumber*100), n=Math.floor(units/each);
    detail.push('At '+(each/100)+' points each: '+n+' similar '+(n===1?'task fits':'tasks fit')+' the budget, with '+((units%each)/100)+' points left. Actual usage and time may vary.');
  }
  return {target, title, detail:detail.join(' '), hasBalance:true};
}
function showCursorPlan(plan){
  $('cursorOut').textContent=plan.error || plan.title;
  $('cursorDetails').textContent=plan.detail || '';
  $('cursorFeedback').textContent='';
  $('cursorBalance').hidden=!plan.hasBalance;
  if(plan.hasBalance) $('cursorBalance').value=100-$('cursorUsed').valueAsNumber;
}
function calcCursor(){
  renderCursor();
  const plan=cursorPlan();
  showCursorPlan(plan);
  if(!plan.error) saveCursor();
}
for(const field of ['cursorReset','cursorUsed','cursorTaskCost']){
  $(field).addEventListener('input',()=>{
    renderCursor();
    showCursorPlan(cursorPlan());
  });
}
setInterval(()=>{
  if(!$('cursorBalance').hidden && !$('cursorExactPanel').hidden) showCursorPlan(cursorPlan());
},60000);`, 'exact-window task estimate');
mustReplace(clearHandler, `$('cursorCopy').addEventListener('click',async()=>{
  const plan=cursorPlan();
  showCursorPlan(plan);
  if(plan.error) return;
  if(!plan.hasBalance){$('cursorFeedback').textContent='Enter usage before copying a pacing summary.';return;}
  const text=['Cursor reset: '+niceDate(plan.target),plan.title,plan.detail,'https://aineedhelpfromotherai.com/tools/cursor-usage-reset/'].join(' · ');
  try{await navigator.clipboard.writeText(text);$('cursorFeedback').textContent='Reset summary copied.'}
  catch{$('cursorFeedback').textContent='Copy unavailable. Select the result above to copy it.'}
});
$('cursorClear').addEventListener('click',()=>{
  localStorage.removeItem(CKEY);
  for(const id of ['cursorReset','cursorUsed','cursorTaskCost']) $(id).value='';
  showCursorPlan({title:'Saved data cleared.'});
  renderCursor();
});`, 'copy the displayed result, not the 24-hour equivalent');

// The generator owns the plan rules, FAQ schema and visible guidance together.
if (!html.includes('Reset tracked. Enter usage') || !html.includes('Grok Models') || !html.includes('Other Models')) throw new Error('Cursor update missing');
html = html.replace('</main>', '<section class="content-section"><h2>More AI usage tools</h2><p><a href="/tools/manus-credits-reset/">Manus credits reset</a> · <a href="/tools/ai-credit-burn-rate-calculator/">AI credit burn rate</a></p></section></main>');

writeFileSync(page, html);
console.log('Enhanced Cursor usage reset page with verified guidance and copyable reset summary.');

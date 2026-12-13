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

mustReplace('<title>Cursor Usage Reset Calculator – Free Online Tool</title>', '<title>When Does Cursor Usage Reset? Monthly Reset Calculator</title>', 'seo title');
mustReplace('<meta name="description" content="Track when Cursor monthly included usage resets, save the next billing-cycle reset locally, and calculate a safe remaining usage pace.">', '<meta name="description" content="Cursor usage resets monthly with your billing cycle, not daily. Find your exact reset date in Cursor, then track the countdown and pace remaining usage.">', 'meta description');

const cursorStyle = `<style>
.cursor-reset-panel .cursor-values{display:grid;grid-template-columns:1.25fr 1fr 1fr;gap:14px}.cursor-values label,.cursor-values input{min-width:0;max-width:100%}#cursorTaskHelp{margin:0}.cursor-runway{padding:1rem 1.15rem;border:1px solid var(--line);border-radius:14px;background:var(--soft);line-height:1.45;overflow-wrap:anywhere}.cursor-runway strong{font-size:clamp(1.25rem,3vw,1.7rem);letter-spacing:-.035em}.cursor-runway progress{width:100%;height:.8rem;accent-color:#09856e}.cursor-runway progress:not([hidden]){display:block;margin:.65rem 0}.cursor-runway small:not(:empty){display:block;margin-top:.5rem;font-weight:650}@media(max-width:740px){.cursor-reset-panel .cursor-values{grid-template-columns:1fr 1fr}.cursor-values label:first-child{grid-column:1/-1}.cursor-values input{width:100%;font-size:16px}.cursor-values label{font-size:14px}.cursor-values label:first-child input{display:block;min-width:0}}
.cursor-tool-hero{padding:22px 0 14px}.cursor-tool-hero h1{font-size:clamp(1.5rem,2.6vw,1.875rem);max-width:760px}.cursor-actions{align-items:center}.cursor-actions button{margin-top:0}.cursor-actions .cursor-secondary{background:var(--panel);color:var(--ink);border:1px solid var(--line)}.cursor-quick-answer{margin-top:28px}
html[data-theme="dark"] .cursor-actions .cursor-secondary{background:var(--panel);color:var(--ink);border-color:var(--line)}
@media(max-width:760px){.cursor-tool-hero{padding:28px 0 18px}.cursor-tool-hero h1{font-size:1.5rem}.cursor-actions button{flex:1 1 100%}}
</style>`;
mustReplace('<link rel="stylesheet" href="/site.css">', '<link rel="stylesheet" href="/site.css">'+cursorStyle, 'Cursor layout style');

const hero = `<section class="tool-hero"><p class="eyebrow">AI usage tracker</p><h1>Cursor Usage Reset Calculator</h1><p>Cursor says included usage resets monthly with your billing cycle. Copy the reset date from Cursor’s Spending tab and this page keeps the countdown for you.</p></section>`;
const heroEnhanced = `<section class="tool-hero cursor-tool-hero"><p class="eyebrow">AI usage tracker</p><h1>Cursor Usage Reset Calculator</h1><p>Track your exact Cursor usage reset date, see how long is left in the billing cycle, and pace the included usage you still have. No Cursor login or account connection is required.</p></section>`;
mustReplace(hero, heroEnhanced, 'hero');
mustReplace('<section class="calculator-card calculator-wide reset-panel">', '<section class="calculator-card calculator-wide reset-panel cursor-reset-panel">', 'calculator class');

const buttons = `<div class="quick-row"><button type="button" id="cursorSave">Track this reset</button><button type="button" id="cursorCalendar">Add to calendar</button><button type="button" id="cursorClear">Clear saved data</button></div>`;
const buttonsEnhanced = `<div class="quick-row cursor-actions"><button type="button" id="cursorSave" class="cursor-primary">Track this reset</button><button type="button" id="cursorCalendar" class="cursor-secondary">Add to calendar</button><button type="button" id="cursorCopy" class="cursor-secondary">Copy reset summary</button><button type="button" id="cursorClear" class="cursor-secondary">Clear saved data</button></div><p class="muted-small">The reset date and optional usage percentage stay in this browser. The task estimate is not saved. Copy includes your estimate if entered.</p>`;
mustReplace(buttons, buttonsEnhanced, 'calculator actions');

const calculatorEnd = `<div class="result" id="cursorOut" aria-live="polite">No reset anchored yet.</div><div class="result-details" id="cursorDetails"></div>
</section>`;
const quickAnswer = `<section class="content-section cursor-quick-answer"><h2>Quick answer: when does Cursor usage reset?</h2><p><strong>Cursor included usage resets with your billing cycle.</strong> Individual plans reset monthly. Team members reset together based on the team billing cycle. Unused included usage does not roll over, and Cursor shows your account’s exact reset date in the Spending tab.</p><div class="metric-grid"><div class="metric"><span>Individual plans</span><strong>Monthly billing cycle</strong></div><div class="metric"><span>Teams</span><strong>Shared team reset</strong></div><div class="metric"><span>Unused usage</span><strong>Does not roll over</strong></div><div class="metric"><span>Exact reset date</span><strong>Cursor Spending tab</strong></div></div></section>`;
mustReplace(calculatorEnd, calculatorEnd+quickAnswer, 'Quick answer placement');

const policy = `<section class="content-section"><h2>Current policy source</h2><div class="reset-note"><p class="source-note">Official docs checked Sep 13, 2026: included usage resets monthly with the billing cycle, unused included usage does not roll over, and the reset date is shown in the Spending tab. <a href="https://prod.cursor.com/help/models-and-usage/usage-limits" target="_blank" rel="noopener noreferrer">Source: Cursor Docs ↗</a></p></div></section>`;
const policyEnhanced = `<section class="content-section"><h2>Verified against current Cursor documentation</h2><div class="reset-note"><p class="source-note"><strong>Last verified Sep 13, 2026.</strong> Cursor’s official documentation says included usage resets with the billing cycle, unused included usage does not roll over, and the exact reset date is shown in the Spending tab. Cursor’s billing documentation separately confirms that individual included usage resets monthly and team usage follows the team billing cycle.</p><p class="source-note"><a href="https://prod.cursor.com/help/models-and-usage/usage-limits" target="_blank" rel="noopener noreferrer">Cursor: Usage and limits ↗</a> · <a href="https://prod.cursor.com/help/account-and-billing/billing" target="_blank" rel="noopener noreferrer">Cursor: Billing and payments ↗</a> · <a href="https://prod.cursor.com/docs/models-and-pricing" target="_blank" rel="noopener noreferrer">Cursor: Models &amp; pricing ↗</a></p></div></section>`;
mustReplace(policy, policyEnhanced, 'policy source');

const beforeFaq = `<section class="content-section"><h2>Frequently asked questions</h2>`;
const expandedSections = `<section class="content-section"><h2>How to find your exact Cursor reset date</h2><ol><li>Open the Cursor dashboard for the account or team you actually use.</li><li>Open <strong>Spending</strong> and locate the reset date shown for the current billing cycle.</li><li>Enter that date above. This calculator stores it locally and turns it into a live countdown and daily pacing estimate.</li></ol><p>Using the date from your own Cursor account is more reliable than assuming everyone resets on the first day of the month. Cursor’s billing cycle begins from the subscription date for individual plans, while teams use the team billing cycle.</p></section><section class="content-section"><h2>Cursor usage limits now use separate monthly pools</h2><p>Cursor currently documents two included usage pools on supported plans: <strong>Cursor Models</strong> and <strong>Other Models</strong>. Both reset with the monthly billing cycle. This matters because one pool can be depleted faster than the other depending on which models you use.</p><p>The calculator above intentionally asks for a percentage instead of hard-coding a request count or dollar amount. Cursor can change plan allowances and model pricing, while your account dashboard remains the source of truth for the balance you actually have.</p></section><section class="content-section"><h2>What happens when Cursor included usage runs out?</h2><p>If included usage is exhausted, what happens next depends on your plan and settings. Cursor documents optional on-demand usage for supported plans; if it is enabled, additional requests can be billed at the applicable rates. If on-demand usage is disabled or a spend limit is reached, AI usage can stop until the next billing cycle or until settings change.</p><p>That is why the pacing estimate is useful: it converts “percent left” and “days until reset” into a simple daily budget without pretending to know private account data.</p></section><section class="content-section"><h2>Individual vs. Teams reset behavior</h2><p>For individual subscriptions, Cursor says the billing cycle starts on the subscription date and renews monthly or yearly depending on the plan; included usage resets monthly. For Teams, members’ usage resets together according to the team billing cycle. Adding or removing a member does not create a separate personal reset schedule for that member.</p></section>${beforeFaq}`;
mustReplace(beforeFaq, expandedSections, 'FAQ insertion point');

const lastFaq = `<details><summary>Can this calculator see my Cursor usage?</summary><p>No. It only uses the reset date and optional usage percentage you enter locally.</p></details>`;
const moreFaqs = `${lastFaq}<details><summary>Does Cursor Pro usage reset on the first of the month?</summary><p>Not necessarily. Cursor ties included usage to the billing cycle, so an individual account can reset on its own monthly billing date rather than on the first day of the calendar month.</p></details><details><summary>Do Cursor Models and Other Models reset at different times?</summary><p>Cursor currently says both usage pools reset with the monthly billing cycle. They are tracked separately, but the reset cycle is the same.</p></details><details><summary>What happens if I hit a Cursor spend limit?</summary><p>Cursor says usage can stop when a configured spend limit is reached. Usage resumes when the next billing cycle starts, or earlier if an authorized user changes the limit or usage settings.</p></details>`;
mustReplace(lastFaq, moreFaqs, 'FAQ expansion');

const clearHandler = `$('cursorClear').addEventListener('click',()=>{localStorage.removeItem(CKEY);$('cursorReset').value='';$('cursorUsed').value='';$('cursorOut').textContent='Saved data cleared.';$('cursorDetails').textContent='';renderCursor()});`;
mustReplace("<div class=\"input-row\"><label>Next reset date and time<input id=\"cursorReset\" type=\"datetime-local\"></label><label>Included usage used (%)<input id=\"cursorUsed\" type=\"number\" min=\"0\" max=\"100\" step=\"1\" placeholder=\"70\"></label></div>", `<div class="input-row cursor-values"><label>Next reset · local time<input id="cursorReset" type="datetime-local"></label><label>Already used (%)<input id="cursorUsed" type="number" min="0" max="100" step="0.01" inputmode="decimal" placeholder="e.g. 70"></label><label>Points per task · optional<input id="cursorTaskCost" type="number" min="0.01" max="100" step="0.01" inputmode="decimal" placeholder="e.g. 8" aria-describedby="cursorTaskHelp"></label></div>
<p class="muted-small" id="cursorTaskHelp">Use one Cursor pool. If a similar task moved usage from 62% to 70%, enter 8 points.</p>
<div class="cursor-runway" aria-live="polite" aria-atomic="true"><strong id="cursorOut">Enter your reset and usage to see what fits.</strong><progress id="cursorBalance" max="100" hidden aria-label="Percentage of allowance remaining"></progress><div id="cursorDetails"></div><small id="cursorFeedback"></small></div>`, 'Cursor window and optional task size');
mustReplace("<div class=\"result\" id=\"cursorOut\" aria-live=\"polite\">No reset anchored yet.</div><div class=\"result-details\" id=\"cursorDetails\"></div>", '', 'move the existing result above the buttons');
mustReplace("function calcCursor(){renderCursor();const d=parseLocal($('cursorReset').value),used=Math.min(100,Math.max(0,Number($('cursorUsed').value)||0));if(!d||d<=new Date()){$('cursorOut').textContent='Set a future reset time first.';$('cursorDetails').textContent='';return}const days=(d-new Date())/86400000,remaining=100-used,budget=remaining/Math.max(days,.01);$('cursorOut').textContent=remaining.toFixed(0)+'% of your entered included usage remains.';$('cursorDetails').textContent='Even-pace budget: about '+budget.toFixed(1)+' percentage points per day for the next '+days.toFixed(1)+' days. Cursor remains the source of truth for your actual usage.';saveCursor()}", `function cursorPlan(){
  const target=parseLocal($('cursorReset').value), leftMs=target-Date.now();
  if(!target || !(leftMs>0)) return {error:'Enter a future reset time from Cursor.'};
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


// Current plan distinctions supersede the old all-monthly copy.
html = html.replace(/<title>[^<]*<\/title>/, '<title>When Does Cursor Usage Reset? Weekly or Monthly Calculator</title>');
html = html.replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="Check whether your Cursor usage resets weekly or monthly, enter the reset shown in your account, and plan your remaining usage.">');
html = html.replace(/<section class="content-section cursor-quick-answer">[\s\S]*?<\/section>/, '<section class="content-section cursor-quick-answer"><h2>When does Cursor usage reset?</h2><p>There is no universal reset time: legacy Cursor subscriptions use a monthly billing cycle; the newer X Subscription documents weekly included-usage limits. Check the limit and reset date shown for your own plan. The calculator works for either window without guessing a reset timestamp.</p></section>');
html = html.replace(/<section class="content-section"><h2>Verified against current Cursor documentation<\/h2>[\s\S]*?<\/section>/, '<section class="content-section"><h2>Official policy sources</h2><p>Check the plan comparison and your account’s current Usage view. The X Subscription weekly reset is account-specific; do not assume midnight.</p><p><a href="https://cursor.com/docs/models-and-pricing">Cursor models &amp; pricing</a> · <a href="https://cursor.com/docs/account/pricing/legacy-cursor-plans">Legacy Cursor plans</a> · <a href="https://forum.cursor.com/t/weekly-usage-not-reset/175717/9">Cursor support: weekly reset timing</a> · <a href="https://cursor.com/dashboard">Cursor dashboard</a></p></section>');
html = html.replace(/<section class="content-section"><h2>Cursor usage limits now use separate monthly pools<\/h2>[\s\S]*?<\/section>/, '<section class="content-section"><h2>Track the limit that actually stopped you</h2><p>Different model pools and plans can have different limits. Enter the reset and usage percentage for the affected limit, not the billing date of an unrelated pool. The estimate does not read your private account.</p></section>');
html = html.replace(/<section class="content-section"><h2>Individual vs\. Teams reset behavior<\/h2>[\s\S]*?<\/section>/, '<section class="content-section"><h2>Individual and team accounts</h2><p>Confirm the exact reset shown for the account or team you use. Do not calculate from a teammate’s personal billing date.</p></section>');
html = html.replace(/<section class="content-section"><h2>When does Cursor usage reset\?<\/h2>[\s\S]*?<\/section>/, '');
html = html.replace(/<details><summary>Does Cursor usage reset daily\?<\/summary>[\s\S]*?<\/details>/, '<details><summary>Does Cursor usage reset daily?</summary><p>Included usage depends on your plan and limit. Legacy plans use monthly cycles; newer plans can use weekly windows. Check the reset shown in your account.</p></details>');
html = html.replace(/<details><summary>Do Cursor Models and Other Models reset at different times\?<\/summary>[\s\S]*?<\/details>/, '');
html = html.replace(/<details><summary>Does Cursor Pro usage reset on the first of the month\?<\/summary>[\s\S]*?<\/details>/, '<details><summary>Does every Cursor account reset on the first of the month?</summary><p>No. Use your account’s displayed limit reset.</p></details>');
html = html.replaceAll('Cursor Spending', 'Cursor Usage or Spending').replaceAll('Cursor’s Spending tab','Cursor’s Usage or Spending view').replaceAll('the next billing cycle or until settings change','the applicable reset or until settings change').replaceAll('when the next billing cycle starts','when the affected limit resets').replaceAll('billing-cycle reset','usage-window reset').replaceAll('Cursor included usage resets with the billing cycle. Confirm the live date in Cursor Usage or Spending.','Confirm the actual limit reset in Cursor Usage or Spending.');
html = html.replaceAll('see how long is left in the billing cycle', 'see how long is left in the reset window');
html = html.replaceAll('for the current billing cycle', 'for the affected usage limit');
html = html.replaceAll('to the next billing cycle', 'to the next reset window');
html = html.replaceAll('the next billing cycle', 'the next reset window');
html = html.replaceAll('Open <strong>Spending</strong> and locate the reset date shown for the affected usage limit.', 'Open <strong>Usage</strong> or <strong>Spending</strong> and locate the next reset date shown for the affected limit.');
html = html.replaceAll('Cursor’s billing cycle begins from the subscription date for individual plans, while teams use the team billing cycle.', 'For legacy individual plans, the monthly billing cycle begins from the subscription date. Newer plans can use weekly usage windows. Teams should use the reset shown for the relevant team limit.');
html = html.replaceAll('Cursor says unused included usage does not roll over to the next billing cycle.', 'Unused included usage does not roll over to the next reset window.');
html = html.replaceAll('No. Cursor says unused included usage does not roll over to the next billing cycle.', 'No. Unused included usage does not roll over to the next reset window.');
html = html.replace('Copy the date shown in Cursor Usage or Spending.', 'Copy the date shown in Cursor Usage or Spending.');
if(!html.includes('Reset tracked. Enter usage')||!html.includes('weekly included-usage limits')) throw new Error('Cursor update missing');
mustReplace(
  'There is no universal reset time: legacy Cursor subscriptions use a monthly billing cycle; the newer X Subscription documents weekly included-usage limits. Check the limit and reset date shown for your own plan. The calculator works for either window without guessing a reset timestamp.',
  'Cursor reset timing depends on your subscription family. The X Subscription has one weekly Cursor-model pool shared with Grok. Legacy Cursor plans keep two monthly pools: Cursor Models and Other Models. Check your Usage page and enter the reset date for the specific limit you are tracking.',
  'plan-family quick answer'
);
mustReplace(
  '<section class="content-section"><h2>Track the limit that actually stopped you</h2><p>Different model pools and plans can have different limits. Enter the reset and usage percentage for the affected limit, not the billing date of an unrelated pool. The estimate does not read your private account.</p></section>',
  '<section class="content-section"><h2>Track the limit that actually stopped you</h2><p>The X Subscription includes one weekly Cursor-model pool shared with Grok. Third-party models are not included in that pool; on eligible tiers they are billed at API list price from prepaid credit. Legacy Cursor plans keep two monthly pools: Cursor Models and Other Models.</p><p>This calculator tracks one balance and reset at a time. Choose the exact pool or limit shown in your account; do not combine balances. The estimate uses only values you enter and does not read your private account.</p></section>',
  'plan-family pool details'
);
mustReplace(
  'If included usage is exhausted, what happens next depends on your plan and settings. Cursor documents optional on-demand usage for supported plans; if it is enabled, additional requests can be billed at the applicable rates. If on-demand usage is disabled or a spend limit is reached, AI usage can stop until the applicable reset or until settings change.',
  'If the X Subscription weekly pool is exhausted, wait for its account-specific reset or use prepaid top-ups. Third-party model usage on eligible tiers is billed separately from prepaid credit. Legacy Cursor plans may offer on-demand usage, depending on the plan and account settings. Confirm which subscription family you have before estimating the next reset.',
  'plan-family exhaustion guidance'
);
mustReplace(
  '<details><summary>Does Cursor usage reset daily?</summary><p>Included usage depends on your plan and limit. Legacy plans use monthly cycles; newer plans can use weekly windows. Check the reset shown in your account.</p></details>',
  '<details><summary>Does Cursor usage reset daily?</summary><p>No. The X Subscription uses a weekly pool; legacy Cursor plans use monthly pools. Check the reset shown for your subscription.</p></details><details><summary>Does the X Subscription reset at midnight?</summary><p>No shared midnight applies. The weekly window is account-specific and rolling; Cursor support says the Usage page shows the reset date in your local timezone, and the reset can occur later that day. Do not assume midnight if your account does not show an exact time.</p></details><details><summary>Are third-party models included in the X Subscription pool?</summary><p>No. On eligible tiers, third-party models are billed separately at API list price from prepaid credit. The weekly included pool is for Cursor models shared with Grok.</p></details>',
  'plan-family FAQs'
);
mustReplace(
  '<details><summary>What happens if I hit a Cursor spend limit?</summary><p>Cursor says usage can stop when a configured spend limit is reached. Usage resumes when the affected limit resets, or earlier if an authorized user changes the limit or usage settings.</p></details>',
  '<details><summary>What happens if I hit a Cursor usage or spend limit?</summary><p>On legacy Cursor plans, on-demand spend limits can stop additional usage until the monthly pool resets or an authorized user changes the setting. On The X Subscription, exhausting the weekly included pool means waiting for the account-specific reset or using prepaid top-ups. Third-party models on eligible X tiers are billed separately from prepaid credit.</p></details>',
  'plan-family spend guidance'
);
html = html.replace('</main>', '<section class="content-section"><h2>More AI usage tools</h2><p><a href="/tools/manus-credits-reset/">Manus credits reset</a> · <a href="/tools/ai-credit-burn-rate-calculator/">AI credit burn rate</a></p></section></main>');

writeFileSync(page, html);
console.log('Enhanced Cursor usage reset page with verified guidance and copyable reset summary.');

import { readFileSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const page = join(__dirname, '..', 'tools', 'manus-credits-reset', 'index.html');
let html = readFileSync(page, 'utf8');

function mustReplace(from, to, label) {
  if (!html.includes(from)) throw new Error(`Manus enhancement anchor missing: ${label}`);
  html = html.replace(from, to);
}

const manusStyle = `<style>
.manus-reset-panel>.manus-countdown{order:1}.manus-reset-panel>.manus-policy-metrics{order:2}.manus-reset-panel>.manus-planner-inputs{order:3}.manus-reset-panel>.manus-planner-actions{order:4}.manus-reset-panel>.manus-plan-result{order:5}.manus-reset-panel>.manus-plan-details{order:6}
@media(max-width:640px){.manus-reset-panel{gap:.65rem}.manus-reset-panel>.manus-countdown{padding:.75rem}.manus-reset-panel>.manus-planner-inputs{order:2}.manus-reset-panel>.manus-policy-metrics{order:3}}
</style>`;
mustReplace('<link rel="stylesheet" href="/site.css">', '<link rel="stylesheet" href="/site.css">'+manusStyle, 'layout style');
mustReplace('<section class="calculator-card calculator-wide reset-panel">', '<section class="calculator-card calculator-wide reset-panel manus-reset-panel">', 'calculator class');
mustReplace('<div class="countdown-box"><div class="countdown-label">Next Manus daily refresh</div>', '<div class="countdown-box manus-countdown"><div class="countdown-label">Next Manus daily refresh</div>', 'countdown class');
mustReplace('<div class="metric-grid"><div class="metric"><span>Reset rule</span>', '<div class="metric-grid manus-policy-metrics"><div class="metric"><span>Reset rule</span>', 'policy metrics class');
mustReplace('<div class="input-row"><label>Daily credits left', '<div class="input-row manus-planner-inputs"><label>Daily credits left', 'planner inputs class');
mustReplace('<div class="quick-row"><button type="button" id="manusCalc">', '<div class="quick-row manus-planner-actions"><button type="button" id="manusCalc">', 'planner actions class');
mustReplace('<div class="result" id="manusOut"', '<div class="result manus-plan-result" id="manusOut"', 'result class');
mustReplace('<div class="result-details" id="manusDetails"></div>', '<div class="result-details manus-plan-details" id="manusDetails"></div>', 'details class');

const oldPolicy = 'Official policy checked Sep 13, 2026: 300 daily refresh credits, reset at 00:00 UTC, unused daily credits do not roll over. Free users also have a 1,500-credit monthly cap on daily refresh credits.';
const newPolicy = 'Policy checked 10 Dec 2026: the daily window resets at 00:00 UTC. Sign in to claim up to 300 credits for Manus 2.0 Lite; unused daily credits do not carry over. The Free monthly cap is separate.';
mustReplace(oldPolicy, newPolicy, 'policy wording');
const oldCap = '<p>Manus also documents a monthly cap of 1,500 credits from the daily refresh pool for Free users. Hitting that monthly cap can stop daily refresh credits from appearing even though the daily timer itself has reached the next 00:00 UTC reset.</p>';
const newCap = '<p>Manus also documents a monthly cap of 1,500 credits from the daily refresh pool for Free users. Hitting that monthly cap can stop daily refresh credits from appearing even though the daily timer itself has reached the next 00:00 UTC reset. <a href="https://help.manus.im/en/articles/11711097-what-are-the-rules-for-credits-consumption-and-how-can-i-obtain-them" target="_blank" rel="noopener noreferrer">Source: Manus credit rules ↗</a></p>';
mustReplace(oldCap, newCap, 'monthly cap source');


// Model eligibility and the monthly free cap are separate from the UTC clock.
html = html.replace(/<title>[^<]*<\/title>/, '<title>When Do Manus Credits Reset? Daily Timer &amp; Monthly Cap</title>');
html = html.replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="Check the next Manus daily credit reset in your timezone, understand the Free monthly cap and plan remaining credits.">');
html = html.replace('<div class="result" id="manusOut"', '<div class="result" id="manusOut"');
html = html.replace('300 credits available before the next reset.', 'Enter your actual daily credit balance.');
html = html.replace('id="manusLeft" type="number" min="0" max="300" step="1" value="300"', 'id="manusLeft" type="number" min="0" max="300" step="1" placeholder="Enter actual balance"');
html = html.replace('const left=Math.max(0,Number($(\'manusLeft\').value)||0),plan=', "if($('manusLeft').value.trim()===''){$('manusOut').textContent='Enter your actual daily balance; a timer does not guarantee credits.';$('manusDetails').textContent='';return}const left=Math.min(300,Math.max(0,Number($('manusLeft').value)||0)),plan=");
html = html.replace('</main>', '<section class="content-section"><h2>Why did Manus daily credits not refresh?</h2><p>Check that you signed in today and selected <strong>Manus 2.0 Lite</strong>. Standard and Max modes do not use the daily pool. A task may already have spent today’s credits. If your Free account has used 1,500 daily credits this month, the next daily reset will not unlock more: the cap resets on the first of the month at 00:00 UTC. A paid subscription’s monthly credits follow its billing date instead.</p><p><a href="https://help.manus.im/en/articles/11711097-what-are-the-rules-for-credits-consumption-and-how-can-i-obtain-them">Official credit consumption and refresh rules</a> · <a href="https://help.manus.im/en/articles/11985189-what-should-i-do-if-my-daily-refresh-credits-have-not-refreshed">Official refresh troubleshooting</a></p><div class="usage-cap-check"><h2>Free monthly cap check</h2><label>Daily refresh credits already consumed this calendar month (UTC) <input id="manusMonthUsed" type="number" min="0" max="1500" step="1" placeholder="Optional"></label><p id="manusCapResult" aria-live="polite">Enter the number from your account. This is not an account connection.</p></div><script>document.getElementById("manusMonthUsed").addEventListener("input",function(){const result=document.getElementById("manusCapResult");if(this.value.trim()===""){result.textContent="Enter your actual monthly consumption.";return}const used=Number(this.value);if(!Number.isFinite(used)||used<0||used>1500){result.textContent="Enter a number from 0 to 1500.";return}const left=1500-used;result.textContent="Estimated monthly daily-credit allowance left: "+left+". Next eligible daily grant cannot exceed "+Math.min(300,left)+" credits; actual account eligibility may differ."});</script><p><a href="/tools/cursor-usage-reset/">Cursor usage reset</a> · <a href="/tools/ai-credit-burn-rate-calculator/">AI credit burn rate</a></p></section></main>');
if(!html.includes('manusMonthUsed')||!html.includes('timer does not guarantee credits')||!html.includes('Manus 2.0 Lite')||!html.includes('first of the month at 00:00 UTC')) throw new Error('Manus update missing');

writeFileSync(page, html);
console.log('Enhanced Manus reset page with mobile-first planner order and direct cap source.');

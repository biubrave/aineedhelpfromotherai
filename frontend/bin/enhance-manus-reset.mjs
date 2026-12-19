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
.manus-reset-panel{gap:.75rem}
.manus-reset-panel #manusHint,.manus-reset-panel #manusDetails,.manus-reset-panel #manusOut{margin:0}
.manus-reset-panel #manusCalendar:disabled{opacity:.5;cursor:not-allowed}
@media(max-width:640px){.manus-reset-panel .input-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}.manus-reset-panel .input-row label:last-child{grid-column:1/-1}.manus-reset-panel>.metric-grid{font-size:.875rem}}
</style>`;
mustReplace('<link rel="stylesheet" href="/site.css">', '<link rel="stylesheet" href="/site.css">'+manusStyle, 'layout style');
mustReplace('<section class="calculator-card calculator-wide reset-panel">', '<section class="calculator-card calculator-wide reset-panel manus-reset-panel">', 'calculator class');
const oldPolicy = 'Official policy checked Sep 13, 2026: 300 daily refresh credits, reset at 00:00 UTC, unused daily credits do not roll over. Free users also have a 1,500-credit monthly cap on daily refresh credits.';
const newPolicy = 'Policy checked 14 Dec 2026: the daily window resets at 00:00 UTC. Sign in to claim up to 300 credits for Manus 2.0 Lite; unused daily credits do not carry over. The Free monthly cap is separate.';
mustReplace(oldPolicy, newPolicy, 'policy wording');
const oldCap = '<p>Manus also documents a monthly cap of 1,500 credits from the daily refresh pool for Free users. Hitting that monthly cap can stop daily refresh credits from appearing even though the daily timer itself has reached the next 00:00 UTC reset.</p>';
const newCap = '<p>Manus also documents a monthly cap of 1,500 credits from the daily refresh pool for Free users. Hitting that monthly cap can stop daily refresh credits from appearing even though the daily timer itself has reached the next 00:00 UTC reset. <a href="https://help.manus.im/en/articles/11711097-what-are-the-rules-for-credits-consumption-and-how-can-i-obtain-them" target="_blank" rel="noopener noreferrer">Source: Manus credit rules ↗</a></p>';
mustReplace(oldCap, newCap, 'monthly cap source');


// Model eligibility and the monthly free cap are separate from the UTC clock.
html = html.replace(/<title>[^<]*<\/title>/, '<title>When Do Manus Credits Reset? Daily Timer &amp; Monthly Cap</title>');
html = html.replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="Check when Manus credits reset in your timezone and whether your next task fits today’s daily balance and the Free monthly cap.">');
html = html.replace('</main>', '<section class="content-section"><h2>Why did Manus daily credits not refresh?</h2><p>Check that you signed in today and selected <strong>Manus 2.0 Lite</strong>. Standard and Max modes do not use the daily pool. A task may already have spent today’s credits. If your Free account has used 1,500 daily credits this month, the daily clock alone will not unlock more: the cap resets on the first of the month at 00:00 UTC. A paid subscription’s monthly credits follow its billing date instead.</p><p><a href="https://help.manus.im/en/articles/11711097-what-are-the-rules-for-credits-consumption-and-how-can-i-obtain-them">Official credit consumption and refresh rules</a> · <a href="https://help.manus.im/en/articles/11985189-what-should-i-do-if-my-daily-refresh-credits-have-not-refreshed">Official refresh troubleshooting</a></p><p>Daily credits may not appear in your usage details. If you do not know your monthly total, leave that field blank. Saved estimates only apply until 00:00 UTC. This page does not read your account.</p><p><a href="/tools/cursor-usage-reset/">Cursor usage reset</a> · <a href="/tools/ai-credit-burn-rate-calculator/">AI credit burn rate</a></p></section></main>');
if(!html.includes('manusMonthUsed')||!html.includes('manusCapResult')||!html.includes('Manus 2.0 Lite')||!html.includes('first of the month at 00:00 UTC')) throw new Error('Manus update missing');

writeFileSync(page, html);
console.log('Enhanced Manus reset page with mobile-first planner order and direct cap source.');

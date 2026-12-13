import { readFileSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const page = join(__dirname, '..', 'tools', 'ai-credit-burn-rate-calculator', 'index.html');
let html = readFileSync(page, 'utf8');

function mustReplace(from, to, label) {
  if (!html.includes(from)) throw new Error(`AI credit burn enhancement anchor missing: ${label}`);
  html = html.replace(from, to);
}

const burnStyle = `<style>
@media(max-width:640px){.burn-reset-panel{gap:.55rem;padding:16px}.burn-reset-panel>.burn-balance-row,.burn-reset-panel>.burn-pace-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.5rem}.burn-reset-panel .input-row label{min-width:0}.burn-reset-panel .input-row input{min-width:0;padding:10px 9px}.burn-reset-panel>.burn-expiry{margin-top:0;font-size:.88rem}.burn-reset-panel>.burn-calc{margin-top:0}.burn-reset-panel>.burn-result{order:5;margin-top:.2rem;font-size:1.125rem}.burn-reset-panel>.burn-details{order:6}.burn-reset-panel>.burn-metrics{order:7;grid-template-columns:repeat(2,minmax(0,1fr));gap:.5rem}.burn-reset-panel>.burn-metrics .metric{padding:.65rem}}@media(max-width:360px){.burn-tool-hero{padding:14px 0 8px}.burn-tool-hero h1{font-size:1.5rem;margin:.12em 0 .28em}.burn-tool-hero p{font-size:.9rem;line-height:1.3;margin:.35rem 0}.burn-reset-panel{padding:14px;gap:.45rem}.burn-reset-panel .input-row input{padding:8px}.burn-reset-panel>.burn-calc{padding:10px 12px}.burn-reset-panel>.burn-result{font-size:1.125rem}.burn-reset-panel>.burn-metrics .metric{padding:.55rem}}
#claude-billing{scroll-margin-top:80px;background:var(--soft);border:1px solid var(--line);border-radius:10px;margin:0 0 14px;font-size:.9375rem;overflow-wrap:anywhere}
#claude-billing summary{display:flex;align-items:center;gap:10px;padding:13px 16px;font-weight:700;color:var(--accent);list-style:none;line-height:1.35;cursor:pointer}
#claude-billing summary::-webkit-details-marker{display:none}
#claude-billing svg{flex:none}
#claude-billing summary:after{content:"";flex:none;width:8px;height:8px;margin:-4px 3px 0 auto;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg)}
#claude-billing[open] summary:after{transform:rotate(225deg);margin-top:4px}
#claude-billing :focus-visible{outline:2px solid var(--accent);outline-offset:2px}
#claude-billing .cb-body{display:grid;gap:12px;padding:0 16px 14px}
#claude-billing p{margin:0}
#claude-billing .cb-grid:not([hidden]){display:grid;gap:12px;grid-template-columns:repeat(2,minmax(0,1fr));align-items:end}
#claude-billing label{display:grid;gap:5px;min-width:0;font-weight:600;font-size:.85rem}
#claude-billing select{font-weight:400;font-size:1rem;padding:9px 8px;min-height:44px;min-width:0;border-radius:7px}
#claude-billing .cb-verdict{padding:12px 14px;border-radius:7px;background:var(--panel);border-left:3px solid var(--accent2)}
#claude-billing .cb-verdict strong{font-size:1.0625rem;color:var(--accent2)}
#claude-billing .cb-verdict p{margin:4px 0 6px}
#claude-billing a{text-decoration:underline;text-underline-offset:3px}
#claude-billing .cb-refs{font-size:.8125rem}
@media(max-width:680px){#claude-billing .cb-grid:not([hidden]){grid-template-columns:minmax(0,1fr)}#claude-billing .cb-body{padding:0 12px 12px}#claude-billing summary{padding:12px;gap:8px}}
</style>`;
mustReplace('<link rel="stylesheet" href="/site.css">', '<link rel="stylesheet" href="/site.css">'+burnStyle, 'layout style');
mustReplace('<section class="tool-hero"><p class="eyebrow">AI cost calculator</p><h1>AI Credit Burn Rate Calculator</h1>', '<section class="tool-hero burn-tool-hero"><p class="eyebrow">AI cost calculator</p><h1>AI Credit Burn Rate Calculator</h1>', 'hero class');
mustReplace('<section class="calculator-card calculator-wide reset-panel">\n  <div class="input-row"><label>Credits remaining', '<section class="calculator-card calculator-wide reset-panel burn-reset-panel">\n  <div class="input-row burn-balance-row"><label>Credits remaining', 'calculator and balance row classes');
mustReplace('<div class="input-row"><label>Your current average credits/day', '<div class="input-row burn-pace-row"><label>Your current average credits/day', 'pace row class');
mustReplace('<label class="check"><input id="burnExpires"', '<label class="check burn-expiry"><input id="burnExpires"', 'expiry class');
mustReplace('<button type="button" id="burnCalc">', '<button class="burn-calc" type="button" id="burnCalc">', 'calculate class');
mustReplace('<div class="metric-grid"><div class="metric"><span>Safe daily budget</span>', '<div class="metric-grid burn-metrics"><div class="metric"><span>Safe daily budget</span>', 'metrics class');
mustReplace('<div class="result" id="burnOut"', '<div class="result burn-result" id="burnOut"', 'result class');
mustReplace('<div class="result-details" id="burnDetails"></div>', '<div class="result-details burn-details" id="burnDetails"></div>', 'details class');

// Keep this inside the page-specific build step: generate-ai-reset-tools recreates the HTML on every build.
const billingPanel = `<details id="claude-billing">
  <summary>
    <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m6 9 3 3-3 3m6 0h5"/></svg>
    Claude Code: plan or API credits?
  </summary>
  <div class="cb-body">
    <p>A plan login uses plan limits. Running <code>claude -p</code> yourself with a linked Console key can use monthly API credits. Never share your key.</p>
    <div class="cb-grid">
      <label>How did you launch it?
        <select id="cb-run" autocomplete="off">
          <option value="">Choose a run type</option>
          <option value="interactive">Interactive terminal</option>
          <option value="self">I ran claude -p</option>
          <option value="sdk">I ran the Agent SDK</option>
          <option value="app">IDE or desktop app</option>
          <option value="action">GitHub Action</option>
        </select>
      </label>
      <label>Active authentication
        <select id="cb-auth" autocomplete="off">
          <option value="">Not sure</option>
          <option value="plan">Claude plan sign-in</option>
          <option value="key">Console API key</option>
          <option value="cloud">Cloud provider</option>
        </select>
      </label>
    </div>
    <div class="cb-grid" id="cb-org" hidden>
      <label>Your Claude plan
        <select id="cb-plan" autocomplete="off">
          <option value="">Not sure</option>
          <option value="personal">Max or Ultra</option>
          <option value="team">Team</option>
          <option value="other">Free, Pro or Enterprise</option>
        </select>
      </label>
      <label>Monthly API credits left in this key’s org?
        <select id="cb-grant" autocomplete="off">
          <option value="">Not checked</option>
          <option value="yes">Yes, shown in Billing</option>
          <option value="no">No active balance</option>
        </select>
      </label>
    </div>
    <div class="cb-verdict" role="status" aria-atomic="true">
      <strong id="cb-title">Check the sign-in first</strong>
      <p id="cb-reason">In an interactive terminal, run /status. For a script, check how it authenticates. Do not share a key.</p>
      <a id="cb-next" href="https://code.claude.com/docs/en/authentication" rel="noreferrer">How to check authentication</a>
    </div>
    <div class="cb-refs">Anthropic: <a id="cb-policy" href="https://support.claude.com/en/articles/17154008-monthly-api-credits-for-max-ultra-and-team-plans" rel="noreferrer">Monthly credits</a> · <a href="https://support.claude.com/en/articles/12304248-manage-api-key-environment-variables-in-claude-code" rel="noreferrer">Key priority</a> · <a href="https://support.claude.com/en/articles/8977456-how-do-i-pay-for-my-claude-api-usage" rel="noreferrer">API billing</a></div>
  </div>
</details>
<script>
(() => {
  const panel = document.getElementById('claude-billing');
  const field = name => panel.querySelector('#cb-' + name);
  const authGuide = ['How to check authentication', 'https://code.claude.com/docs/en/authentication'];
  const consoleBilling = ['Open Console Billing', 'https://platform.claude.com/settings/billing'];
  const claimGuide = ['Check how to claim credits', field('policy').href];
  function show(title, reason, [label, url]) {
    field('title').textContent = title;
    field('reason').textContent = reason;
    field('next').textContent = label;
    field('next').href = url;
  }
  function update() {
    const run = field('run').value;
    const auth = field('auth').value;
    const standalone = run === 'self' || run === 'sdk';
    field('org').hidden = !standalone || auth !== 'key';

    if (!run) return show('Choose how you launched the run',
      'An editor launching Claude Code is different from running claude -p yourself. A plan name alone cannot tell you who pays.', authGuide);
    if (auth === 'cloud') return show('Check the cloud provider',
      'Bedrock, Vertex AI and Microsoft Foundry use separate billing. Do not budget an Anthropic monthly API credit for this run.', authGuide);
    if (!auth) return show('Check the sign-in first',
      run === 'self' ? 'For claude -p, ANTHROPIC_API_KEY can take priority over a plan sign-in. Check the script’s environment without sharing secret values.'
      : run === 'interactive' ? 'Run /status in this session. A configured API key may have been accepted or declined. Check the active method, not just the subscription.'
      : 'Check the credentials configured for this run, not the sign-in in another terminal. Do not paste a key here.', authGuide);
    if (auth === 'plan') return show('Claude plan limits apply',
      'This sign-in uses your plan allowance, not monthly API credits. Extra usage, if enabled, is separate. Use the reset time shown by Claude.',
      ['Track a Claude Code reset', '/tools/claude-code-limit-reset/']);
    if (!standalone) return show('Console billing, not monthly API credits',
      (run === 'interactive' ? 'Interactive sessions are excluded.' : 'Runs started by the IDE, desktop app or Claude Code GitHub Action are excluded even with -p.') +
      ' Check purchased credits or invoicing, not your subscription limit.', consoleBilling);

    // The current grant belongs to the key’s organization, not necessarily to the person running the command.
    const plan = field('plan').value;
    const grant = field('grant').value;
    if (grant === 'yes') return show('Monthly API credits can apply',
      'Monthly credits come before purchased credits. ' +
      (plan === 'team' ? 'The Team balance is shared. ' : 'Others in the organization can spend them too. ') +
      'Enter the remaining grant and its expiry below. Paid usage may follow.', consoleBilling);
    if (grant === 'no') return show('No monthly credits to budget',
      'This key still uses Console billing. Purchased credits, auto-reload or invoicing may cover the run. Without funding it can stop, not switch to your plan.', consoleBilling);
    const hint = {
      personal: 'After seven days on an eligible plan, link a Console organization to claim credits. Check that the key belongs to that organization.',
      team: 'After seven days on Team, an owner can claim shared credits for one linked organization. Check that the key belongs to it and that credits remain.',
      other: 'This plan does not grant new monthly API credits. A previous grant or a shared organization may still have a usable balance.'
    }[plan];
    return show('Console billing · monthly balance unknown',
      hint || 'A Console key does not prove a grant is active. Check the monthly balance and expiry for this key’s organization before using the calculator.',
      plan === 'personal' || plan === 'team' ? claimGuide : consoleBilling);
  }
  panel.addEventListener('change', event => {
    if (event.target === field('auth')) field('grant').value = '';
    update();
  });
  function openFromLink() {
    if (location.hash === '#claude-billing') panel.open = true;
  }
  window.addEventListener('hashchange', openFromLink);
  openFromLink();
  update();
})();
</script>`;
const card = '<section class="calculator-card calculator-wide reset-panel burn-reset-panel">';
mustReplace(card, billingPanel + '\n' + card, 'Claude Code billing check');

writeFileSync(page, html);
console.log('Enhanced AI credit burn calculator layout and Claude Code billing check.');

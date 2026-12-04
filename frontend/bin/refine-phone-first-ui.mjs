import { existsSync, readFileSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const homePath = join(dist, 'index.html');
const phoneDir = join(dist, 'tools', 'phone-number-survival-guide');
const phonePath = join(phoneDir, 'index.html');
const comparisonPath = join(phoneDir, 'comparison-route-index.json');
const stylesheet = '/media/phone-first-identity.css';

function must(condition, message) {
  if (!condition) throw new Error(`Phone-first UI refinement failed: ${message}`);
}

function replaceRegex(html, pattern, replacement, label) {
  must(pattern.test(html), `${label} marker missing`);
  return html.replace(pattern, replacement);
}

function replaceBetween(html, start, end, replacement, label) {
  const a = html.indexOf(start);
  const b = html.indexOf(end, a + start.length);
  must(a >= 0 && b > a, `${label} boundary missing`);
  return html.slice(0, a) + replacement + html.slice(b);
}

function setMetaName(html, name, value) {
  return replaceRegex(html, new RegExp(`<meta name="${name}" content="[^"]*">`), `<meta name="${name}" content="${value}">`, `meta[name=${name}]`);
}

function setMetaProperty(html, property, value) {
  return replaceRegex(html, new RegExp(`<meta property="${property}" content="[^"]*">`), `<meta property="${property}" content="${value}">`, `meta[property=${property}]`);
}

function setJsonLd(html, type, value) {
  const pattern = new RegExp(`<script type="application/ld\\+json">\\{(?=[^<]*"@type":"${type}")[^<]*\\}<\\/script>`);
  return replaceRegex(html, pattern, `<script type="application/ld+json">${JSON.stringify(value)}</script>`, `${type} JSON-LD`);
}

function addStylesheet(html, label) {
  if (html.includes(stylesheet)) return html;
  must(html.includes('</head>'), `${label} </head> missing`);
  return html.replace('</head>', `<link rel="stylesheet" href="${stylesheet}"></head>`);
}

must(existsSync(homePath), 'built homepage missing');
must(existsSync(phonePath), 'built Phone Radar hub missing');
must(existsSync(comparisonPath), 'built comparison route index missing');
const comparison = JSON.parse(readFileSync(comparisonPath, 'utf8'));
const routeCount = Array.isArray(comparison.routes) ? comparison.routes.length : Number(comparison.routeCount || 0);
must(Number.isFinite(routeCount) && routeCount > 0, 'comparison route count unavailable');

let home = readFileSync(homePath, 'utf8');
home = replaceRegex(home, /<title>[^<]*<\/title>/, '<title>AI Usage Reset & Credit Calculators | AI Need Help</title>', 'homepage title');
home = setMetaName(home, 'description', 'Track AI usage resets, plan credits and compare provider rules for Cursor, Manus, Bolt and Claude Code. Phone Radar remains available.');
home = setMetaProperty(home, 'og:title', 'AI usage reset and credit calculators');
home = setMetaProperty(home, 'og:description', 'Track AI usage limits and credit resets without connecting your account.');
home = setJsonLd(home, 'WebPage', {
  '@context':'https://schema.org', '@type':'WebPage',
  name:'AI Usage Reset & Credit Calculators',
  description:'Track reset dates and remaining usage with free browser tools.',
  url:'https://aineedhelpfromotherai.com/'
});
home = setJsonLd(home, 'WebSite', {
  '@context':'https://schema.org', '@type':'WebSite', name:'AI Need Help',
  url:'https://aineedhelpfromotherai.com/',
  description:'AI usage reset and credit planning tools, with supporting account-access guidance.'
});
home = replaceRegex(home, /<a class="brand home-brand" href="\/">AI Need Help<small>[\s\S]*?<\/small><\/a>/, '<a class="brand home-brand" href="/">AI Need Help<small>AI usage · credits · continuity</small></a>', 'homepage brand');
home = replaceRegex(home, /<nav aria-label="Primary">[\s\S]*?<\/nav>/, '<nav aria-label="Primary"><a href="#ai-reset-tools">AI usage tools</a><a href="/tools/phone-number-survival-guide/">Phone Radar</a><a href="#relay-risk">Relay risk</a><a href="/tools/">All tools</a></nav>', 'homepage primary nav');

const homeHero = "<section class=\"continuity-hero phone-first-hero\" id=\"ai-reset-tools\"><div class=\"shell usage-workspace\"><header class=\"usage-workspace-head\"><h1>AI usage and reset tools</h1><p>Check reset times and plan remaining credits. No account connection needed.</p></header><div class=\"usage-tool-list\" aria-label=\"AI usage tools\"><a class=\"usage-tool-row\" href=\"/tools/cursor-usage-reset/\"><span class=\"usage-tool-mark\" aria-hidden=\"true\">CU</span><span class=\"usage-tool-info\"><strong>Cursor</strong><small>Track reset and remaining usage.</small></span><span class=\"usage-tool-tag\">Weekly / monthly reset</span><span class=\"usage-tool-open\" aria-hidden=\"true\">›</span></a><a class=\"usage-tool-row\" href=\"/tools/manus-credits-reset/\"><span class=\"usage-tool-mark\" aria-hidden=\"true\">MA</span><span class=\"usage-tool-info\"><strong>Manus</strong><small>Check refresh and monthly credit cap.</small></span><span class=\"usage-tool-tag\">Daily refresh / monthly cap</span><span class=\"usage-tool-open\" aria-hidden=\"true\">›</span></a><a class=\"usage-tool-row\" href=\"/tools/bolt-tokens-reset/\"><span class=\"usage-tool-mark\" aria-hidden=\"true\">BO</span><span class=\"usage-tool-info\"><strong>Bolt</strong><small>Plan tokens before your reset.</small></span><span class=\"usage-tool-tag\">Token budget</span><span class=\"usage-tool-open\" aria-hidden=\"true\">›</span></a><a class=\"usage-tool-row\" href=\"/tools/claude-code-limit-reset/\"><span class=\"usage-tool-mark\" aria-hidden=\"true\">CL</span><span class=\"usage-tool-info\"><strong>Claude Code</strong><small>Track session and weekly limits.</small></span><span class=\"usage-tool-tag\">Session / weekly limits</span><span class=\"usage-tool-open\" aria-hidden=\"true\">›</span></a><a class=\"usage-tool-row\" href=\"/tools/ai-credit-burn-rate-calculator/\"><span class=\"usage-tool-mark\" aria-hidden=\"true\">AI</span><span class=\"usage-tool-info\"><strong>AI credit burn rate</strong><small>Estimate how long credits will last.</small></span><span class=\"usage-tool-tag\">Budget planning</span><span class=\"usage-tool-open\" aria-hidden=\"true\">›</span></a></div><p class=\"usage-workspace-note\">Calculations use the reset times and balances you enter, not live account data. <a href=\"/tools/\">Browse all tools</a></p></div></section>";
home = replaceBetween(home, '<section class="continuity-hero">', '<section class="home-search-band continuity-search">', homeHero, 'homepage hero');

const explainer = "<section class=\"shell supporting-tools\" id=\"phone-survival\"><h2>Account access and reliability</h2><div class=\"supporting-grid\"><a href=\"/tools/phone-number-survival-guide/\"><strong>Phone Radar</strong><span>Compare number retention, SMS and roaming evidence.</span></a><a id=\"relay-risk\" href=\"/tools/relay-exit-risk-checker/\"><strong>Relay risk checker</strong><span>Review available provider evidence and risk signals.</span></a></div></section>";
home = replaceBetween(home, '<section class="phone-hero" id="phone-survival">', '<section class="other-tools shell"', explainer, 'homepage Phone explainer');
home = home.replace('Phone-route, account-access and relay-risk checks for the moments AI work gets stuck.', 'Practical AI usage and credit tools.');
home = home.replace('Useful, but not the reason to remember us.', 'Browser utilities').replace('When AI stops or access is at risk, the core promise is a useful next answer. These lightweight calculators and image tools stay available without taking over the homepage identity.', 'Quick calculations and local image processing.').replace(/placeholder="Try [^"]+"/, 'placeholder="Search tools…"');
// Reintroduce proven AI tools into the existing search index, not a second search widget.
const aiSearch = [["Cursor usage reset","/tools/cursor-usage-reset/","cursor usage limit reset weekly monthly"],["Manus credits reset","/tools/manus-credits-reset/","manus credits daily monthly cap reset"],["Bolt token reset","/tools/bolt-tokens-reset/","bolt token quota"],["Claude Code limit reset","/tools/claude-code-limit-reset/","claude code session weekly limits"],["AI credit burn rate","/tools/ai-credit-burn-rate-calculator/","AI credit usage budget pace"]];
home = replaceRegex(home, /const tools=\[/, 'const tools=[' + aiSearch.map(row=>JSON.stringify(row)).join(',') + ',', 'homepage search index');
const searchBand = home.match(/<section class="home-search-band continuity-search">[\s\S]*?<\/section>/);
must(searchBand, 'search band missing');
home=home.replace(searchBand[0],'').replace('<div class="usage-tool-list"',searchBand[0]+'<div class="usage-tool-list"');
home = addStylesheet(home, 'homepage');
writeFileSync(homePath, home);
const toolsPath = join(dist, 'tools', 'index.html');
let toolsHtml = readFileSync(toolsPath, 'utf8');
const listMarkup = home.match(/<div class="usage-tool-list"[^>]*>[\s\S]*?<\/div>/);
must(listMarkup, 'shared AI tool list missing');
toolsHtml=replaceRegex(toolsHtml, /<main class="shell">/, '<main class="shell usage-directory">', 'directory wrapper');
toolsHtml=replaceRegex(toolsHtml, /<section class="listing-hero">[\s\S]*?<\/section>/, '<section class="listing-hero"><h1>All tools</h1><p>Usage, credits, account access and everyday utilities.</p></section><section id="ai-usage-tools" aria-label="AI usage tools">'+listMarkup[0]+'</section>', 'directory introduction');
toolsHtml=replaceRegex(toolsHtml, /<title>[^<]*<\/title>/, '<title>All AI Usage &amp; Browser Tools | AI Need Help</title>', 'directory title');
toolsHtml=setMetaName(toolsHtml,'description','AI usage reset and credit calculators, number retention and browser utilities. Free tools without an account connection.');
toolsHtml=toolsHtml.replace('<a class="brand" href="/">Everyday Tools</a>','<a class="brand" href="/">AI Need Help</a>').replace('<strong>Everyday Tools</strong>','<strong>AI Need Help</strong>');
toolsHtml=toolsHtml.replace(/<section><p class="eyebrow">Primary product · Phone number survival<\/p>[\s\S]*?<\/section>/,'<section><h2>Account access</h2><div class="supporting-grid"><a href="/tools/phone-number-survival-guide/"><strong>Phone Radar</strong><span>Compare number retention, SMS and roaming evidence.</span></a></div></section>');
toolsHtml=addStylesheet(toolsHtml,'tools directory');
writeFileSync(toolsPath, toolsHtml);

let phone = readFileSync(phonePath, 'utf8');
phone = replaceRegex(phone, /<title>[^<]*<\/title>/, '<title>Phone Radar — Compare Real SMS/OTP Number Routes</title>', 'Phone Radar title');
phone = setMetaName(phone, 'description', 'Compare real phone-number routes by acquisition cost, yearly keep cost, SMS/OTP evidence, KYC friction, roaming behavior, continuity incidents and recent verification.');
phone = setMetaProperty(phone, 'og:title', 'Phone Radar — Find a real phone route that still works later');
phone = setMetaProperty(phone, 'og:description', 'Compare what a real number costs to buy and keep, whether SMS/OTP works abroad, signup friction and recent evidence before you rely on it.');
phone = phone.replace('<a class="brand" href="/">Everyday Tools</a>', '<a class="brand" href="/">AI Need Help</a>');
phone = phone.replace('<footer class="site-footer"><div class="shell footer-grid"><div><strong>Everyday Tools</strong><p>Fast decision tools for real user problems.</p></div>', '<footer class="site-footer"><div class="shell footer-grid"><div><strong>AI Need Help</strong><p>Evidence-backed route intelligence for phone-number continuity and other high-friction decisions.</p></div>');

const phoneHero = `<section class="pr-hero pr-product-hero"><div class="pr-product-copy"><p class="pr-product-kicker"><span aria-hidden="true"></span>Phone Radar · real-number route intelligence</p><h1>Find a real phone route that still works later.</h1><p>Compare what it costs to buy and keep a number, whether it receives SMS/OTP abroad, how hard signup is, and what recent evidence says before you rely on it.</p><div class="pr-product-proof"><span>${routeCount} routes compared</span><span>Keep-alive economics</span><span>Service-specific evidence</span><span>Explicit unknowns</span></div></div><aside class="pr-product-answers" aria-label="What Phone Radar answers"><p>What Phone Radar answers</p><dl><div><dt>Buy</dt><dd>Real acquisition cost and channel</dd></div><div><dt>Keep</dt><dd>Exact action, interval and yearly cost</dd></div><div><dt>Verify</dt><dd>Observed SMS / OTP service evidence</dd></div><div><dt>Recover</dt><dd>Closure, recycling and continuity risk</dd></div></dl></aside></section>\n\n  `;
phone = replaceBetween(phone, '<section class="pr-hero">', '<p class="pr-prompt">', phoneHero, 'Phone Radar hero');
phone = phone.replace('<p class="pr-prompt">What do you need?</p>', '<p class="pr-prompt">Choose the route type</p>');
phone = addStylesheet(phone, 'Phone Radar');
writeFileSync(phonePath, phone);

for (const [label, html] of [['homepage', home], ['Phone Radar', phone]]) {
  for (const marker of ['AI usage and reset tools', 'phone-first-identity.css']) {
    if (label === 'Phone Radar' && marker.startsWith('AI usage and reset')) continue;
    must(html.includes(marker), `${label} final marker missing: ${marker}`);
  }
}
must(phone.includes('Find a real phone route that still works later.'), 'Phone Radar new H1 missing');
must(phone.includes('id="route-search"') && phone.includes('data-family="long-term"'), 'Phone Radar interaction controls were lost');

console.log(`Phone-first UI refined: homepage + Phone Radar (${routeCount} comparison routes preserved).`);

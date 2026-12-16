import { readFileSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const page = join(__dirname, '..', 'tools', 'bolt-tokens-reset', 'index.html');
let html = readFileSync(page, 'utf8');

function mustReplace(from, to, label) {
  if (!html.includes(from)) throw new Error(`Bolt enhancement anchor missing: ${label}`);
  html = html.replace(from, to);
}

const boltStyle = `<style>
@media(max-width:640px){.bolt-tool-hero{padding:22px 0 12px}.bolt-tool-hero h1{font-size:1.5rem;margin:.12em 0 .28em}.bolt-tool-hero p{font-size:.95rem;line-height:1.4;margin:.35rem 0}.bolt-reset-panel{gap:.55rem;padding:16px}.bolt-reset-panel>.bolt-account-row{order:1;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.5rem}.bolt-reset-panel>.bolt-pace-row{order:2;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.5rem}.bolt-reset-panel>.bolt-pace-row label:last-child{grid-column:1/-1}.bolt-reset-panel .input-row label{min-width:0}.bolt-reset-panel .input-row input,.bolt-reset-panel .input-row select{min-width:0;padding:10px 9px}.bolt-reset-panel>.bolt-calc{order:3;margin-top:0}.bolt-reset-panel>.bolt-plan-result{order:4;margin-top:.25rem;font-size:1.125rem}.bolt-reset-panel>.bolt-plan-details{order:5}.bolt-reset-panel>.bolt-countdown{order:6;padding:.65rem}.bolt-reset-panel>.bolt-metrics{order:7}}@media(max-width:360px){.bolt-tool-hero{padding:14px 0 8px}.bolt-tool-hero h1{font-size:1.5rem}.bolt-tool-hero p{font-size:.9rem;line-height:1.3}.bolt-reset-panel{padding:14px;gap:.45rem}.bolt-reset-panel .input-row input,.bolt-reset-panel .input-row select{padding:8px}.bolt-reset-panel>.bolt-calc{padding:10px 12px}.bolt-reset-panel>.bolt-plan-result{font-size:1.125rem}}
</style>`;
mustReplace('<link rel="stylesheet" href="/site.css">', '<link rel="stylesheet" href="/site.css">'+boltStyle, 'layout style');
mustReplace('<section class="tool-hero">', '<section class="tool-hero bolt-tool-hero">', 'hero class');

writeFileSync(page, html);
console.log('Applied mobile styles to the Bolt reset planner.');

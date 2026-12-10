/**
 * Keep calendar dates and exact timestamps separate. The reset time belongs to
 * the account; an honest date-only estimate must not silently pick midnight.
 */
export function renderCursorDay(root, now = new Date()) {
  const get = id => root.getElementById(id);
  const input = get('cursorDay'), pct = get('cursorDayUsed'), out = get('cursorDayResult');
  const plan = get('cursorDayPlan'), zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  get('cursorDayZone').textContent = 'This browser uses ' + (zone || 'its local time zone') + '. Enter the date from a dashboard using the same time zone.';
  plan.textContent = '';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(input.value);
  if (!match) { out.textContent = 'Enter the date shown in your account. No reset time is assumed.'; return; }
  const [year, month, day] = match.slice(1).map(Number);
  const start = new Date(year, month - 1, day);
  const end = new Date(year, month - 1, day + 1); // next *local date*, not start + 24h
  if (year < 1000 || start.getFullYear() !== year || start.getMonth() !== month - 1 || start.getDate() !== day) {
    out.textContent = 'Choose a valid local calendar date.'; return;
  }
  const label = start.toLocaleDateString(undefined, {month:'short', day:'numeric', year:'numeric'});
  if (now >= end) {
    out.textContent = label + ' has passed. Check the current balance in Cursor; the date alone cannot confirm a refresh.';
    return;
  }
  const hours = ms => (ms / 3600000).toFixed(1);
  if (now < start) {
    out.textContent = label + ': the listed day starts in about ' + hours(start-now) + ' hours and ends in about ' + hours(end-now) + ' hours. The exact reset time is unknown.';
  } else {
    out.textContent = 'The listed reset date is today. Your pool may already have refreshed or may refresh later; check Cursor before starting work. About ' + hours(end-now) + ' hours remain in this local day.';
  }
  if (pct.value === '') return;
  const used = Number(pct.value);
  if (!Number.isFinite(used) || used < 0 || used > 100 || pct.validity.badInput) {
    plan.textContent = 'Enter the percentage used from 0 to 100.'; return;
  }
  const left = 100 - used;
  if (left === 0) {plan.textContent = 'Your entered balance has no headroom. Wait for the account to show a refresh.';return;}
  // Floor rather than round up so the suggested pace never exceeds available quota.
  const rate = Math.floor(10 * left * 86400000 / (end-now)) / 10;
  const labelRate = rate === 0 ? 'under 0.1' : rate.toFixed(1);
  plan.textContent = 'If this pool has not refreshed, ' + left + '% remains. To stretch it to the end of the listed day, budget '
    + (end-now <= 86400000 ? 'no more than the remaining ' + left + ' percentage points in total.' : 'about ' + labelRate + ' percentage points per 24 hours.')
    + ' This plans for the late end of the date; it does not predict the reset time.';
}

export function enableCursorDay(root, render) {
  const exact = root.getElementById('cursorExactPanel'), date = root.getElementById('cursorDayPanel');
  const mode = root.getElementById('cursorPrecision');
  const update = () => {
    const day = mode.value === 'day';
    exact.hidden = day; date.hidden = !day;
    if(day) render(root);
  };
  mode.addEventListener('change', update);
  for (const id of ['cursorDay','cursorDayUsed']) root.getElementById(id).addEventListener('input', () => render(root));
  // Date-only entries never become exact saved resets or timed calendar events.
  update();
  setInterval(() => { if (!date.hidden) render(root); }, 60000);
}

export function addDateMode(html) {
  const anchor = '<section class="calculator-card calculator-wide reset-panel cursor-reset-panel">';
  if (html.split(anchor).length !== 2) throw new Error('Could not identify the existing Cursor calculator panel');
  return html.replace(anchor, `<style>#cursorDayPanel[hidden],#cursorExactPanel[hidden]{display:none}#cursorPrecision{max-width:100%}.cursor-precision{margin:0 0 1rem}.cursor-precision label{display:block;font-weight:650}.cursor-precision select{margin-top:.3rem;padding:.5rem;font:inherit;color:inherit;background:var(--panel);border:1px solid var(--line);border-radius:.5rem}</style>
<div class="cursor-precision"><label for="cursorPrecision">What does Cursor show for this reset?</label><select id="cursorPrecision"><option value="exact">A date and exact time</option><option value="day">Only a date, no time</option></select></div>
<section class="calculator-card calculator-wide reset-panel" id="cursorDayPanel" hidden aria-labelledby="cursorDayHeading">
<h2 id="cursorDayHeading">Plan for a day, not a guessed time</h2>
<p id="cursorDayZone"></p><div class="input-row"><label>Reset date shown in Cursor<input id="cursorDay" type="date" aria-describedby="cursorDayZone"></label><label>Usage already used in this pool (%) · optional<input id="cursorDayUsed" type="number" min="0" max="100" step="any" inputmode="decimal" placeholder="e.g. 70"></label></div>
<div id="cursorDayResult" class="result" aria-live="polite"></div><p id="cursorDayPlan" class="result-details" aria-live="polite"></p>
<p class="source-note">The <a href="https://forum.cursor.com/t/weekly-usage-not-reset/175717/9">Cursor support explanation</a> distinguishes the local date shown from the account-specific hour. Only use the exact-time tracker if your own account shows that time.</p>
</section><section class="calculator-card calculator-wide reset-panel cursor-reset-panel" id="cursorExactPanel">`)
    .replace('</main>', `<script>const renderCursorDay = ${renderCursorDay};(${enableCursorDay})(document, renderCursorDay);</script></main>`);
}

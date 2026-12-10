import assert from 'node:assert/strict';
import test from 'node:test';
import { renderCursorDay } from '../frontend/bin/cursor-date-window.mjs';
const initialTZ = process.env.TZ;
function run(input, balance, now) {
  const el = {cursorDay:{value:input},cursorDayUsed:{value:balance,validity:{badInput:false}},cursorDayResult:{},cursorDayPlan:{},cursorDayZone:{}};
  renderCursorDay({getElementById:id=>el[id]}, new Date(now));
  return [el.cursorDayResult.textContent, el.cursorDayPlan.textContent];
}
test('a date-only reset does not invent an instant, a balance, or a uniform 24-hour day',() => {
  process.env.TZ='America/New_York';
  try {
    const [start,plan]=run('2027-03-14','70','2027-03-13T00:00:00-05:00');
    assert.match(start,/24\.0 hours and ends in about 47\.0 hours/);
    assert.match(plan,/15\.3 percentage points per 24 hours/);
    assert.match(run('2027-11-07','','2027-11-06T00:00:00-04:00')[0],/24\.0 hours and ends in about 49\.0 hours/);
    assert.equal(run('2027-03-14','','2027-03-13T00:00:00-05:00')[1],'');
    assert.match(run('2027-03-14','70','2027-03-14T12:00:00-04:00')[0],/may already have refreshed/);
    assert.match(run('2027-03-14','70','2027-03-15T00:00:00-04:00')[0],/cannot confirm/);
    assert.match(run('2027-03-14','100','2027-03-13T00:00:00-05:00')[1],/no headroom/);
  } finally {if(initialTZ===undefined)delete process.env.TZ;else process.env.TZ=initialTZ;}
});

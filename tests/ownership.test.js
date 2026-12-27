const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const window = {};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','ownership.js'),'utf8'), {window});
const check = window.ownershipFor;
const incoming = body => ({body, outgoing:false});
const built = {body:'I built the intake automation for the pilot.', outgoing:true};

test('highlights the exact incoming support request', () => {
  const question = 'Can you take over monitoring failed runs and be on call after launch?';
  const result = check([incoming('You built the intake automation for the pilot. '+question)]);
  assert.equal(result.role,'Production support');
  assert.equal(result.trigger,question);
  assert.match(result.next,/support owner/);
});
test('context can span sources and duties remain specific', () => {
  for (const [body,expected] of [
    ['Can you own data quality going forward?', 'Data quality'],
    ['Please take over security sign-off.', 'Security review'],
    ['Could you run training every Monday?', 'Training'],
    ['Can you monitor model drift weekly?', 'Model evaluation']
  ]) assert.equal(check([built,incoming(body)]).role, expected);
});
test('rejects stale, quoted, negated, outgoing, unrelated and one-off work', () => {
  const ask = incoming('Can you take over monitoring failures?');
  for (const rows of [
    [], [ask], [built,ask,incoming('Thanks.')], [built,{...ask,outgoing:true}],
    [built,incoming('Please review failed runs today.')],
    [built,incoming('You are not responsible for daily monitoring.')],
    [built,incoming('FYI\n> Can you take over monitoring failures?')],
    [built,incoming('Can you take over monitoring failures? Never mind.')],
    [built,incoming('Jules will take over monitoring failures.')],
    [built,incoming('Can you take over payment approval?')]
  ]) assert.equal(check(rows), null);
});

test('builder handoffs for onboarding and supplier data', () => {
  assert.equal(check([incoming('You built the receiving assistant. Can you train every new hire on it from now on?')]).role,'Training');
  assert.equal(check([incoming('You built the PO matching workflow. Can you own data quality for the supplier feed every week?')]).role,'Data quality');
});

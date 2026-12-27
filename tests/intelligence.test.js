const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const script = fs.readFileSync(path.join(__dirname, '..', 'intelligence.js'), 'utf8');
function load(fetch = () => { throw new Error('Network unavailable'); }) {
  const window = {fetch};
  vm.runInNewContext(script, {window, AbortController, setTimeout, clearTimeout});
  return window;
}
const msg = (body, outgoing = false) => ({source: 'Gmail', sender: 'Sam', body, outgoing});
test('default analysis is offline, deterministic and does not mutate inputs', () => {
  let calls = 0;
  const {analyzeThread} = load(() => calls++);
  const input = Object.freeze([Object.freeze(msg('Can you approve this by noon?'))]);
  const r = analyzeThread(input);
  assert.deepEqual(r, analyzeThread(input));
  assert.equal(r.priority, 'High');
  assert.equal(r.waiting, false);
  assert.match(r.draft, /before I can confirm/);
  assert.equal(calls, 0);
});
test('the latest reply clears a stale request and ignores quoted content', () => {
  const {analyzeThread} = load();
  const pending = [msg('Please review today.', true)];
  assert.equal(analyzeThread(pending).waiting, true);
  const reply = analyzeThread([...pending, msg('All set.\nOn Friday Sam wrote:\n> Urgent approval?')]);
  assert.equal(reply.waiting, false);
  assert.equal(reply.priority, 'Low');
  assert.equal(reply.draft, '');
});
test('ordinary replies and no-rush notices have no manufactured urgency', () => {
  const {analyzeThread} = load();
  assert.equal(analyzeThread([msg('Thanks!', true)]).waiting, false);
  assert.equal(analyzeThread([msg('Not urgent. Can we talk?')]).priority, 'Normal');
  assert.equal(analyzeThread([msg('Weekly digest')]).priority, 'Low');
  assert.equal(analyzeThread([msg('Production stopped')]).priority, 'High');
  assert.equal(analyzeThread([]).draft, '');
});
test('local model sees only recent content with no credentials or redirects', async () => {
  let calls = 0;
  const {analyzeLocal} = load(async (url, opts) => {
    calls++;
    assert.equal(url, 'http://127.0.0.1:11434/api/chat');
    assert.equal(opts.credentials, 'omit');
    assert.equal(opts.redirect, 'error');
    assert.ok(!opts.body.includes('older text'));
    return {ok: true, json: async () => ({message:{content: JSON.stringify({
      priority:'High', summary:'Needs review.', action:'Check.', draft:'Checking.', waiting:true
    })}})};
  });
  const r = await analyzeLocal([msg('older text'), ...Array(10).fill(msg('Newest'))]);
  assert.equal(r.waiting, false);
  assert.equal(r.summary,'Needs review.');
  assert.equal(calls, 1);
});
test('invalid model data fails without including message content', async () => {
  const {analyzeLocal} = load(async () => ({ok:true, json:async () => ({message:{content:'PRIVATE'}})}));
  await assert.rejects(analyzeLocal([msg('PRIVATE')]), e => /Ollama/.test(e.message) && !e.message.includes('PRIVATE'));
});

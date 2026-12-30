// [SYNTHETIC] Run with node --test demo.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync(__dirname + '/docs/index.html', 'utf8');
function start() {
  const nodes = Object.fromEntries([...html.matchAll(/id="([a-z]+)"/g)].map(([,id]) =>
    [id, {style:{}, focus(){}, setAttribute(){}}]));
  nodes.price.value = 2000;
  nodes.haul.checked = false;
  const context = {document:{getElementById:id => nodes[id]}};
  vm.runInNewContext(html.match(/<script>([\s\S]+?)<\/script>/)[1], context);
  return {...nodes, review:context.review};
}
test('Missing scope blocks approval at every price', () => {
  const ui = start();
  assert.equal(ui.margin.textContent, '27.50%');
  for (let price=1800; price<=2600; price+=25) {
    assert.equal(ui.review(price,false).ready,false);
    assert.equal(ui.review(price,true).ready,price>=2125);
  }
  ui.approve.onclick();
  assert.ok(ui.draft.hidden);
});
test('Full costs and threshold, approval, invalidation and reset', () => {
  const ui = start();
  ui.haul.checked = true;
  ui.haul.oninput();
  assert.equal(ui.cost.textContent,'$1,700');
  assert.equal(ui.margin.textContent,'15.00%');
  assert.ok(ui.approve.disabled);
  ui.target.onclick();
  assert.equal(ui.amount.textContent,'$2,125');
  assert.equal(ui.profit.textContent,'$425');
  assert.equal(ui.margin.textContent,'20.00%');
  assert.ok(ui.draft.hidden && !ui.approve.disabled);
  ui.approve.onclick();
  assert.match(ui.draft.textContent,/2,125/);
  ui.price.value = 2300;
  ui.price.oninput();
  assert.equal(ui.draft.textContent,'');
  ui.approve.onclick();
  assert.match(ui.draft.textContent,/2,300/);
  ui.haul.checked = false;
  ui.haul.oninput();
  assert.ok(ui.approve.disabled && ui.draft.hidden);
  ui.reset.onclick();
  assert.equal(ui.amount.textContent,'$2,000');
  assert.equal(ui.haul.checked,false);
});
test('Standalone document with no remote resources or submission', () => {
  assert.doesNotMatch(html, /https?:|\bfetch\(|XMLHttpRequest|sendBeacon|<form\b|localStorage|sessionStorage|<input[^>]+type="file"/i);
  assert.match(html,/default-src 'none'/);
});

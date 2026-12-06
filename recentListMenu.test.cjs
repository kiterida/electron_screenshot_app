const { test } = require('node:test');
const assert = require('node:assert/strict');
const { buildRecentListMenu } = require('./recentListMenu');

test('session selections appear newest first, without duplicates, across menus', () => {
  const lists = [{ id: 1, name: 'Action' }, { id: 2, name: 'Comedy' }];
  const selected = [];
  const menu = () => buildRecentListMenu(lists, (list) => selected.push(list.id));
  assert.deepEqual(menu().map((entry) => entry.label), ['Recent', 'All']);
  assert.equal(menu()[0].submenu[0].enabled, false);
  menu()[1].submenu[0].click();
  assert.equal(menu()[0].submenu[0].label, 'Action (0)');
  menu()[1].submenu[1].click();
  menu()[0].submenu[1].click();
  assert.deepEqual(menu()[0].submenu.map((entry) => entry.label), ['Action (0)', 'Comedy (0)']);
  assert.deepEqual(selected, [1, 2, 1]);

  // Deleted lists and the current move source are absent from eligible targets.
  const filtered = buildRecentListMenu([{ id: 2, name: 'Renamed', item_count: 3 }], () => {});
  assert.deepEqual(filtered[0].submenu.map((entry) => entry.label), ['Renamed (3)']);
  const disabled = buildRecentListMenu(lists, () => {}, 'Select a list view first');
  assert.ok(disabled.every((entry) => entry.submenu[0].enabled === false));

  // Reloading the module simulates a new application session.
  delete require.cache[require.resolve('./recentListMenu')];
  const fresh = require('./recentListMenu').buildRecentListMenu(lists, () => {});
  assert.equal(fresh[0].submenu[0].label, 'No recent lists');
});

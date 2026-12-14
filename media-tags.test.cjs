const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const Database = require('better-sqlite3');

function fixture() {
  const db = new Database(':memory:');
  db.exec('CREATE TABLE media_items (id INTEGER PRIMARY KEY, name TEXT, file_name TEXT, tags TEXT)');
  const insert = db.prepare('INSERT INTO media_items VALUES (?, ?, ?, ?)');
  insert.run(1, 'Holiday', 'C:/videos/beach_100%.mkv', null);
  insert.run(2, 'Concert', 'C:/videos/stage.mp4', 'music, live');
  insert.run(3, 'Other', 'C:/videos/beachX1000.mkv', null);
  const source = fs.readFileSync(path.join(__dirname, 'main.js'), 'utf8');
  const context = vm.createContext({ db });
  vm.runInContext(source.slice(source.indexOf('function parseMediaTags('), source.indexOf("ipcMain.handle('search-media-items'")), context);
  return { db, context };
}

test('multiple tags persist, deduplicate, and can all be removed', () => {
  const { db, context } = fixture();
  try {
    const saved = context.saveMediaTags(1, [' Beach ', 'beach', '', 'Family holiday', 'Travel']);
    assert.deepEqual(JSON.parse(saved.tags), ['beach', 'Family holiday', 'Travel']);
    assert.deepEqual(JSON.parse(db.prepare('SELECT tags FROM media_items WHERE id = 1').get().tags), JSON.parse(saved.tags));
    assert.deepEqual(JSON.parse(context.saveMediaTags(1, []).tags), []);
    assert.throws(() => context.saveMediaTags(999, ['tag']), /no longer exists/);
    assert.throws(() => context.saveMediaTags(1, [42]), /list of tags/);
    assert.throws(() => context.saveMediaTags(1, ['a'.repeat(81)]), /80 characters/);
  } finally { db.close(); }
});

test('search matches filename or tags with selectable scopes and literal wildcard characters', () => {
  const { db, context } = fixture();
  try {
    context.saveMediaTags(1, ['Family holiday', 'Travel']);
    const ids = (query, mode = 'all') => Array.from(context.searchMediaItems({ query, mode }), (item) => item.id);
    assert.deepEqual(ids('FAMILY', 'tags'), [1]);
    assert.deepEqual(ids('family', 'filename'), []);
    assert.deepEqual(ids('stage', 'filename'), [2]);
    assert.deepEqual(ids('live', 'tags'), [2]);
    assert.deepEqual(ids('Travel'), [1]);
    assert.deepEqual(ids('beach_100%'), [1]);
    assert.deepEqual(ids('missing'), []);
    assert.deepEqual(ids('  '), []);
    assert.deepEqual(context.searchMediaItems('Concert').map((item) => item.id), [2]);
  } finally { db.close(); }
});

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const Database = require('better-sqlite3');

test('editing and relinking update the existing record without touching files or related data', () => {
  const db = new Database(':memory:');
  try {
    db.exec(`CREATE TABLE media_items (id INTEGER PRIMARY KEY, name TEXT, file_name TEXT, tags TEXT, image_list TEXT);
      CREATE TABLE screenshots (id INTEGER PRIMARY KEY, media_item_id INTEGER);
      INSERT INTO screenshots VALUES (10, 1);`);
    db.prepare('INSERT INTO media_items VALUES (1, ?, ?, ?, ?)').run('old.mp4', 'C:/videos/old.mp4', '["Travel"]', '[10]');
    const source = fs.readFileSync(path.join(__dirname, 'main.js'), 'utf8');
    const context = vm.createContext({ db, path, normalizeFilePath: (value) => path.resolve(value).replace(/\\/g, '/') });
    vm.runInContext(source.slice(source.indexOf('function editMediaItem('), source.indexOf('function updateMediaItemDriveLetters(')), context);
    const renamed = context.editMediaItem({ mediaItemId: 1, linkedPath: 'C:/videos/old.mp4', name: 'My holiday: beach / family', expectedPath: 'C:/videos/old.mp4' });
    assert.equal(renamed.file_name, 'C:/videos/old.mp4');
    assert.equal(renamed.name, 'My holiday: beach / family');
    const relinked = context.editMediaItem({ mediaItemId: 1, linkedPath: 'D:/archive/replacement.mkv', name: renamed.name, expectedPath: renamed.file_name });
    assert.equal(relinked.file_name, 'D:/archive/replacement.mkv');
    assert.equal(relinked.id, 1);
    assert.equal(relinked.name, renamed.name);
    assert.equal(relinked.tags, '["Travel"]');
    assert.equal(relinked.image_list, '[10]');
    assert.equal(db.prepare('SELECT media_item_id FROM screenshots WHERE id = 10').get().media_item_id, 1);
    assert.equal(db.prepare('SELECT COUNT(*) AS count FROM media_items').get().count, 1);
    assert.throws(() => context.editMediaItem({ mediaItemId: 1, linkedPath: relinked.file_name, name: '  ', expectedPath: relinked.file_name }), /Enter a name/);
    assert.throws(() => context.editMediaItem({ mediaItemId: 1, linkedPath: relinked.file_name, name: 'new.mp4', expectedPath: renamed.file_name }), /linked file changed/);
  } finally { db.close(); }
});

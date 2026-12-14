const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync(require('node:path').join(__dirname, 'main.js'), 'utf8');
function fixture(response = 1, failure) {
  const deleted = [];
  const queries = [];
  const handlers = {};
  const details = {
    item: { id: 1, file_name: 'original.mp4' },
    screenshots: [{ id: 2, file_path: 'screenshot.jpg' }],
    videos: [{ id: 3, file_path: 'clip.mp4' }],
    sequences: [{ id: 4, file_path: 'sequence.mp4' }],
  };
  let options;
  const context = vm.createContext({
    fs: { unlinkSync(file) { if (failure) throw Object.assign(new Error('Locked'), { code: failure }); deleted.push(file); } },
    db: { prepare(sql) { return { run(id) { queries.push([sql, id]); } }; }, transaction(fn) { return fn; } },
    getMediaItemDeletionDetails: () => details,
    BrowserWindow: { fromWebContents: () => null },
    dialog: { async showMessageBox(value) { options = value; return { response }; } },
    ipcMain: { handle(name, fn) { handlers[name] = fn; } },
    console: { error() {} },
  });
  vm.runInContext(source.slice(source.indexOf('function deleteMediaItem('), source.indexOf('function deleteUnselectedScreenshotsForMediaItem(')), context);
  vm.runInContext(source.slice(source.indexOf("ipcMain.handle('delete-media-item'"), source.indexOf("ipcMain.on('open-screenshot-folder'")), context);
  return { deleted, queries, details, options: () => options, run: () => handlers['delete-media-item']({ sender: {} }, 1) };
}

test('cancel leaves all files and records untouched and shows deletion counts', async () => {
  const f = fixture(0);
  assert.equal((await f.run()).canceled, true);
  assert.equal(f.deleted.length, 0);
  assert.equal(f.queries.length, 0);
  assert.match(f.options().detail, /original.mp4\n1 screenshot\n1 video export\n1 sequence export/);
  assert.equal(f.options().defaultId, 0);
});

test('confirmation deletes all derived files and sequence links but preserves original media', async () => {
  const f = fixture();
  const result = await f.run();
  assert.deepEqual(f.deleted, ['screenshot.jpg', 'clip.mp4', 'sequence.mp4']);
  assert.equal(result.deletedSequenceExportCount, 1);
  assert.ok(f.queries.some(([sql, id]) => sql.includes('DELETE FROM exported_sequence_media_items') && id === 4));
  assert.ok(f.queries.some(([sql]) => sql.includes('DELETE FROM exported_videos')));
  assert.ok(f.queries.some(([sql]) => sql.includes('DELETE FROM media_items')));
});

test('file errors retain database records for retry', async () => {
  const f = fixture(1, 'EPERM');
  await assert.rejects(f.run(), /Database records were kept/);
  assert.equal(f.queries.length, 0);
});

test('already missing files do not prevent deleting database records', async () => {
  const f = fixture(1, 'ENOENT');
  assert.equal((await f.run()).deletedMediaItemId, 1);
  assert.ok(f.queries.length > 0);
});

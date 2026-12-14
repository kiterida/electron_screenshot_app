const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, 'main.js'), 'utf8');

function fixture(response = 1) {
  const removed = [];
  const queries = [];
  let prompt;
  const context = vm.createContext({
    path,
    fs: { promises: { async unlink(file) {
      if (file.endsWith('locked.mp4')) throw Object.assign(new Error('Locked'), { code: 'EPERM' });
      if (file.endsWith('missing.mp4')) throw Object.assign(new Error('Missing'), { code: 'ENOENT' });
      removed.push(file);
    } } },
    db: { transaction: (fn) => fn, prepare: (sql) => ({ run: (file) => queries.push({ sql, file }) }) },
    BrowserWindow: { fromWebContents: () => null },
    dialog: { async showMessageBox(options) { prompt = options; return { response }; } },
  });
  const start = source.indexOf('async function deleteListedVideoExports(');
  const end = source.indexOf('\nfunction ', start);
  vm.runInContext(source.slice(start, end), context);
  return { removed, queries, prompt: () => prompt,
    run: (names) => context.deleteListedVideoExports({ sender: {} }, names.map((name) => ({ file_path: path.join(__dirname, name) }))) };
}

test('cancel shows the unique video count and deletes nothing', async () => {
  const f = fixture(0);
  assert.equal((await f.run(['clip.mp4', 'clip.mp4'])).canceled, true);
  assert.equal(f.prompt().message, 'Delete 1 exported video?');
  assert.equal(f.prompt().buttons[1], 'Confirm Deletion');
  assert.equal(f.removed.length, 0);
  assert.equal(f.queries.length, 0);
});

test('deletes listed files, removes records for missing files, and retains failed items', async () => {
  const f = fixture();
  const result = await f.run(['clip.mp4', 'missing.mp4', 'locked.mp4', 'clip.mp4']);
  assert.equal(result.deletedPaths.length, 2);
  assert.equal(result.failures.length, 1);
  assert.equal(f.removed.length, 1);
  assert.equal(f.queries.length, 4);
  assert.ok(f.queries.every(({ file }) => !file.endsWith('locked.mp4')));
  assert.ok(f.queries.some(({ sql }) => sql.includes('DELETE FROM video_export_sequence_items')));
  assert.ok(f.queries.some(({ sql }) => sql.includes('DELETE FROM exported_videos')));
});

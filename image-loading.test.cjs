const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, 'main.js'), 'utf8');

test('indexed screenshot reads do not rescan the image directory', async () => {
  let handler;
  const context = vm.createContext({
    ipcMain: { handle: (_name, callback) => { handler = callback; } },
    getScreenshotsForMediaItem: (id, limit) => ({ id, limit }),
    syncScreenshotsFromFolder: () => { throw new Error('Unexpected folder scan'); },
    console,
  });
  const start = source.indexOf("ipcMain.handle('get-screenshots-for-media-item'");
  vm.runInContext(source.slice(start, source.indexOf('\n});', start) + 4), context);
  const result = await handler({}, 42, 4);
  assert.equal(result.id, 42);
  assert.equal(result.limit, 4);
});

test('random selection limits database results and resets an exhausted pool', () => {
  for (const exhausted of [false, true]) {
    let selections = 0;
    let resets = 0;
    const context = vm.createContext({
      db: { prepare: (sql) => ({
        get: () => ({ count: 100000 }),
        all: (limit) => {
          assert.match(sql, /ORDER BY RANDOM\(\)\s+LIMIT \?/);
          assert.equal(limit, 4);
          selections += 1;
          return exhausted && selections === 1 ? [] : [{ id: 7 }, { id: 9 }];
        },
        run: () => { resets += 1; },
      }) },
    });
    const start = source.indexOf('function getRandomUnseenScreenshotIds(');
    vm.runInContext(source.slice(start, source.indexOf('function getRandomUnseenScreenshots(', start)), context);
    assert.deepEqual(Array.from(context.getRandomUnseenScreenshotIds(4)), [7, 9]);
    assert.equal(resets, exhausted ? 1 : 0);
  }
});

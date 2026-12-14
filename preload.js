// preload.js

const { contextBridge, ipcRenderer } = require('electron');


contextBridge.exposeInMainWorld('electronAPI', {
  selectScreenshotFolder: () => ipcRenderer.invoke('select-screenshot-folder'),
  getScreenshotFolder: (videoPath) => ipcRenderer.invoke('get-screenshot-folder', videoPath),
  openVideoDialog: () => ipcRenderer.send('open-video-dialog'),
  getMediaFileSize: (filePath) => ipcRenderer.invoke('get-media-file-size', filePath),
  onVideoSelected: (callback) => ipcRenderer.on('video-selected', (event, path) => callback(path)),
  saveScreenshot: (filePath, buffer) => ipcRenderer.invoke('save-screenshot', { filePath, buffer }),
  addMediaItem: (item) => ipcRenderer.invoke('add-media-item', item),
  getOrCreateMediaItem: (filePath) => ipcRenderer.invoke('get-or-create-media-item', filePath),
  getMediaItemByFilePath: (filePath) => ipcRenderer.invoke('get-media-item-by-file-path', filePath),
  insertScreenshot: (payload) => ipcRenderer.invoke('insert-screenshot', payload),
  getMediaItems: (limit, offset) => ipcRenderer.invoke('get-media-items', limit, offset),
  getListsForMediaItem: (mediaItemId) => ipcRenderer.invoke('get-lists-for-media-item', mediaItemId),
  getScreenshotsForMediaItem: (mediaItemId, limit) => ipcRenderer.invoke('get-screenshots-for-media-item', mediaItemId, limit),
  getExportedVideosForMediaItem: (mediaItemId) => ipcRenderer.invoke('get-exported-videos-for-media-item', mediaItemId),
  deleteListedVideoExports: (clips) => ipcRenderer.invoke('delete-listed-video-exports', clips),
  getVideoExportSequences: () => ipcRenderer.invoke('get-video-export-sequences'),
  getVideoExportSequenceById: (sequenceId) => ipcRenderer.invoke('get-video-export-sequence-by-id', sequenceId),
  saveVideoExportSequence: (payload) => ipcRenderer.invoke('save-video-export-sequence', payload),
  deleteVideoExportSequence: (sequenceId) => ipcRenderer.invoke('delete-video-export-sequence', sequenceId),
  getRandomUnseenScreenshots: (limit) => ipcRenderer.invoke('get-random-unseen-screenshots', limit),
  startRandomScreenshotStream: (payload) => ipcRenderer.send('start-random-screenshot-stream', payload),
  cancelRandomScreenshotStream: (requestId) => ipcRenderer.send('cancel-random-screenshot-stream', requestId),
  onRandomScreenshotStreamItem: (callback) => {
    const listener = (event, data) => callback(data);
    ipcRenderer.on('random-screenshot-stream-item', listener);
    return () => ipcRenderer.removeListener('random-screenshot-stream-item', listener);
  },
  onRandomScreenshotStreamComplete: (callback) => {
    const listener = (event, data) => callback(data);
    ipcRenderer.on('random-screenshot-stream-complete', listener);
    return () => ipcRenderer.removeListener('random-screenshot-stream-complete', listener);
  },
  onRandomScreenshotStreamError: (callback) => {
    const listener = (event, data) => callback(data);
    ipcRenderer.on('random-screenshot-stream-error', listener);
    return () => ipcRenderer.removeListener('random-screenshot-stream-error', listener);
  },
  getIgnoredScreenshots: () => ipcRenderer.invoke('get-ignored-screenshots'),
  migrateScreenshotsFromFolder: () => ipcRenderer.invoke('migrate-screenshots-from-folder'),
  markScreenshotDisplayed: (screenshotIds) => ipcRenderer.invoke('mark-screenshot-displayed', screenshotIds),
  ignoreScreenshot: (screenshotId, ignored = 1) => ipcRenderer.invoke('ignore-screenshot', screenshotId, ignored),
  getMediaItemForScreenshot: (screenshotId) => ipcRenderer.invoke('get-media-item-for-screenshot', screenshotId),
  readScreenshots: (folder, name, imageCount) => ipcRenderer.invoke('read-screenshots', folder, name, imageCount),
  showContextMenu: (payload) => ipcRenderer.send('show-context-menu', payload),
  onContextCommand: (callback) => ipcRenderer.on('context-menu-command', (event, data) => callback(data)),
  onOpenMediaTable: (callback) => ipcRenderer.on('open-media-table', callback),
  deleteMediaItem: (id) => ipcRenderer.invoke('delete-media-item', id),
  openSettingsWindow: () => ipcRenderer.send('open-settings-window'),
  setVideoPlayerVisibility: (isVisible) => ipcRenderer.send('set-video-player-visibility', isVisible),
  onVideoPlayerVisibilityChanged: (callback) => ipcRenderer.on('video-player-visibility-changed', (event, isVisible) => callback(isVisible)),
  exportVideoRange: (payload) => ipcRenderer.invoke('export-video-range', payload),
  onRangeExportProgress: (callback) => {
    const listener = (_event, progress) => callback(progress);
    ipcRenderer.on('range-export-progress', listener);
    return () => ipcRenderer.removeListener('range-export-progress', listener);
  },
  exportVideoSequence: (payload) => ipcRenderer.invoke('export-video-sequence', payload),
  onSequenceExportProgress: (callback) => {
    const listener = (_event, progress) => callback(progress);
    ipcRenderer.on('sequence-export-progress', listener);
    return () => ipcRenderer.removeListener('sequence-export-progress', listener);
  },
  getExportedSequencesForMediaItem: (mediaItemId) => ipcRenderer.invoke('get-exported-sequences-for-media-item', mediaItemId),
  deleteExportedSequence: (payload) => ipcRenderer.invoke('delete-exported-sequence', payload),
  openMediaTable: () => ipcRenderer.send('open-media-table'),
   getAppSettings: () => ipcRenderer.invoke('get-app-settings'),
  updateAppSetting: (key, value) => ipcRenderer.send('update-app-setting', { key, value }),
  getDatabasePath: () => ipcRenderer.invoke('get-database-path'),
  selectExistingDatabaseFile: () => ipcRenderer.invoke('select-existing-database-file'),
  createDatabaseFile: () => ipcRenderer.invoke('create-database-file'),
  openScreenshotFolder: (filePath) => ipcRenderer.send('open-screenshot-folder', filePath),
  openFileLocation: (filePath) => ipcRenderer.send('open-file-location', filePath),
  searchMediaItems: (query) => ipcRenderer.invoke('search-media-items', query),
  saveMediaTags: (id, tags) => ipcRenderer.invoke('save-media-tags', { id, tags }),
  getMediaTags: () => ipcRenderer.invoke('get-media-tags'),
  getMediaItemByName: (name) => ipcRenderer.invoke('get-media-item-by-name', name),
  getMediaItemByExactName: (name) => ipcRenderer.invoke('get-media-item-by-exact-name', name),
  getMediaItemById: (mediaItemId) => ipcRenderer.invoke('get-media-item-by-id', mediaItemId),
  updateMediaItemFilePath: (payload) => ipcRenderer.invoke('update-media-item-file-path', payload),
  browseMediaItemFile: (mediaItemId) => ipcRenderer.invoke('browse-media-item-file', mediaItemId),
  editMediaItem: (payload) => ipcRenderer.invoke('edit-media-item', payload),
  updateMediaItemDriveLetters: (payload) => ipcRenderer.invoke('update-media-item-drive-letters', payload),
  createMediaSection: (mediaItemId) => ipcRenderer.invoke('create-media-section', mediaItemId),
  updateMediaItemImageList: (payload) => ipcRenderer.invoke('update-media-item-image-list', payload),
  deleteUnselectedScreenshotsForMediaItem: (payload) => ipcRenderer.invoke('delete-unselected-screenshots-for-media-item', payload),
  getAllMediaItems: () => ipcRenderer.invoke('get-all-media-items'),
  getMediaLists: () => ipcRenderer.invoke('get-media-lists'),
  createMediaList: (name) => ipcRenderer.invoke('create-media-list', name),
  deleteMediaList: (listId) => ipcRenderer.invoke('delete-media-list', listId),
  addMediaItemToList: (payload) => ipcRenderer.invoke('add-media-item-to-list', payload),
  removeMediaItemFromList: (payload) => ipcRenderer.invoke('remove-media-item-from-list', payload),
  getMediaItemsForList: (listId, limit, offset) => ipcRenderer.invoke('get-media-items-for-list', listId, limit, offset),
  getDisplayedScreenshotPaths: () => ipcRenderer.invoke('get-displayed-screenshot-paths'),
  markDisplayedScreenshots: (paths) => ipcRenderer.invoke('mark-displayed-screenshots', paths),
  clearDisplayedScreenshots: () => ipcRenderer.invoke('clear-displayed-screenshots'),
  getIgnoredRandomScreenshotPaths: () => ipcRenderer.invoke('get-ignored-random-screenshot-paths'),
  ignoreRandomScreenshot: (path) => ipcRenderer.invoke('ignore-random-screenshot', path),

});

import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import MediaTags from './MediaTags';

test('edits multiple tags and saves pending input', async () => {
  const onSaved = jest.fn();
  window.electronAPI = {
    getMediaItemById: jest.fn().mockResolvedValue({ id: 1, tags: '["Travel"]' }),
    getMediaTags: jest.fn().mockResolvedValue(['Travel', 'Family']),
    saveMediaTags: jest.fn().mockResolvedValue({ id: 1, tags: '["Travel","Beach","Holiday"]' }),
  };
  render(<MediaTags mediaItemId={1} initialTags={'["Travel"]'} onSaved={onSaved} />);
  fireEvent.click(screen.getByRole('button', { name: 'Edit tags' }));
  const input = await screen.findByRole('combobox');
  await waitFor(() => expect(input.disabled).toBe(false));
  fireEvent.change(input, { target: { value: 'Beach' } });
  fireEvent.keyDown(input, { key: 'Enter' });
  fireEvent.change(input, { target: { value: 'Holiday' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save tags' }));
  await waitFor(() => expect(window.electronAPI.saveMediaTags).toHaveBeenCalledWith(1, ['Travel', 'Beach', 'Holiday']));
  await waitFor(() => expect(onSaved).toHaveBeenCalled());
});

test('cancel discards edits without saving', async () => {
  window.electronAPI = {
    getMediaItemById: jest.fn().mockResolvedValue({ id: 1, tags: '[]' }),
    getMediaTags: jest.fn().mockResolvedValue([]),
    saveMediaTags: jest.fn(),
  };
  render(<MediaTags mediaItemId={1} initialTags="[]" onSaved={jest.fn()} />);
  fireEvent.click(screen.getByRole('button', { name: 'Add tags' }));
  fireEvent.change(await screen.findByRole('combobox'), { target: { value: 'Discard me' } });
  fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
  expect(window.electronAPI.saveMediaTags).not.toHaveBeenCalled();
});

test('context menu mode opens the editor without showing inline tags or buttons', async () => {
  const onClose = jest.fn();
  window.electronAPI = {
    getMediaItemById: jest.fn().mockResolvedValue({ id: 2, tags: '["Travel"]' }),
    getMediaTags: jest.fn().mockResolvedValue(['Travel']),
    saveMediaTags: jest.fn(),
  };
  render(<MediaTags mediaItemId={2} dialogOnly onSaved={jest.fn()} onClose={onClose} />);
  await waitFor(() => expect(screen.getByRole('combobox').disabled).toBe(false));
  expect(screen.queryByRole('button', { name: 'Edit tags' })).toBeNull();
  expect(screen.queryByRole('button', { name: 'Add tags' })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
  expect(onClose).toHaveBeenCalledTimes(1);
});

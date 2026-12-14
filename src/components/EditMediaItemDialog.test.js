import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import EditMediaItemDialog from './EditMediaItemDialog';

test('shows existing link, browses to replacement and saves the existing media item', async () => {
  const onSaved = jest.fn();
  const onClose = jest.fn();
  window.electronAPI = {
    getMediaItemById: jest.fn().mockResolvedValue({ id: 7, name: 'old.mp4', file_name: 'C:/old.mp4' }),
    browseMediaItemFile: jest.fn().mockResolvedValue('D:/renamed.mkv'),
    editMediaItem: jest.fn().mockResolvedValue({ id: 7, name: 'old.mp4', file_name: 'D:/renamed.mkv' }),
  };
  render(<EditMediaItemDialog mediaItemId={7} onSaved={onSaved} onClose={onClose} />);
  await waitFor(() => expect(screen.getByLabelText('Currently linked file').value).toBe('C:/old.mp4'));
  fireEvent.click(screen.getByRole('button', { name: 'Browse for file' }));
  await waitFor(() => expect(screen.getByLabelText('File to link after saving').value).toBe('D:/renamed.mkv'));
  expect(screen.getByLabelText('Name').value).toBe('old.mp4');
  expect(screen.getByLabelText('Currently linked file').value).toBe('C:/old.mp4');
  fireEvent.click(screen.getByRole('button', { name: 'Save' }));
  await waitFor(() => expect(window.electronAPI.editMediaItem).toHaveBeenCalledWith({ mediaItemId: 7, linkedPath: 'D:/renamed.mkv', name: 'old.mp4', expectedPath: 'C:/old.mp4' }));
  expect(onSaved).toHaveBeenCalled();
  expect(onClose).toHaveBeenCalled();
});

test('typing a name preserves the file link and cancel does not save', async () => {
  const onClose = jest.fn();
  window.electronAPI = {
    getMediaItemById: jest.fn().mockResolvedValue({ id: 7, file_name: 'C:/old.mp4' }),
    editMediaItem: jest.fn(),
  };
  render(<EditMediaItemDialog mediaItemId={7} onSaved={jest.fn()} onClose={onClose} />);
  await waitFor(() => expect(screen.getByLabelText('Name').disabled).toBe(false));
  fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'new.mp4' } });
  expect(screen.getByLabelText('File to link after saving').value).toBe('C:/old.mp4');
  fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
  expect(window.electronAPI.editMediaItem).not.toHaveBeenCalled();
  expect(onClose).toHaveBeenCalled();
});

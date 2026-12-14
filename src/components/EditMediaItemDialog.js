import { useEffect, useState } from 'react';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField, Typography } from '@mui/material';

export default function EditMediaItemDialog({ mediaItemId, onClose, onSaved }) {
  const [item, setItem] = useState(null);
  const [linkedPath, setLinkedPath] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    window.electronAPI.getMediaItemById(mediaItemId).then((record) => {
      if (!active) return;
      if (!record) throw new Error('This media item no longer exists.');
      setItem(record);
      setLinkedPath(record.file_name || '');
      setName(record.name || '');
    }).catch((err) => { if (active) setError(err.message || 'Could not load this media item.'); });
    return () => { active = false; };
  }, [mediaItemId]);
  const browse = async () => {
    setBusy(true);
    setError('');
    try {
      const selected = await window.electronAPI.browseMediaItemFile(mediaItemId);
      if (selected) {
        setLinkedPath(selected);
      }
    } catch (err) { setError(err.message || 'Could not browse for a file.'); }
    finally { setBusy(false); }
  };
  const save = async () => {
    setBusy(true);
    setError('');
    try {
      const updated = await window.electronAPI.editMediaItem({ mediaItemId, linkedPath, name, expectedPath: item.file_name });
      onSaved(updated);
      onClose();
    } catch (err) { setError(err.message || 'Could not update this media item.'); }
    finally { setBusy(false); }
  };
  return (
    <Dialog open onClose={busy ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>Edit media item</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          {error && <Alert severity="error">{error}</Alert>}
          {!item && !error && <Typography>Loading media item…</Typography>}
          <TextField label="Currently linked file" value={item?.file_name || ''} multiline fullWidth slotProps={{ input: { readOnly: true } }} />
          <TextField label="Name" value={name} disabled={!item || busy} onChange={(event) => setName(event.target.value)} helperText="The name displayed for this media item. Changing it does not change the linked file." fullWidth />
          <TextField label="File to link after saving" value={linkedPath} multiline fullWidth slotProps={{ input: { readOnly: true } }} />
          <Button variant="outlined" disabled={!item || busy} onClick={browse}>Browse for file</Button>
          <Typography variant="body2" color="text.secondary">Your tags, screenshots, and exports stay attached to this media item.</Typography>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button disabled={busy} onClick={onClose}>Cancel</Button>
        <Button variant="contained" disabled={!item || busy || !name.trim() || !linkedPath} onClick={save}>{busy ? 'Please wait…' : 'Save'}</Button>
      </DialogActions>
    </Dialog>
  );
}

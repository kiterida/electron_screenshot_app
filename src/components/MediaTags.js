import { useCallback, useEffect, useState } from 'react';
import { Alert, Autocomplete, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField } from '@mui/material';

export function parseTags(value) {
  if (Array.isArray(value)) return value;
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) return parsed.filter((tag) => typeof tag === 'string');
  } catch {}
  return String(value).split(',').map((tag) => tag.trim()).filter(Boolean);
}

export default function MediaTags({ mediaItemId, initialTags, onSaved, dialogOnly = false, onClose }) {
  const [tags, setTags] = useState([]);
  const [draft, setDraft] = useState([]);
  const [input, setInput] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    setTags([]);
    if (initialTags !== undefined) setTags(parseTags(initialTags));
    else if (mediaItemId && !dialogOnly) {
      window.electronAPI.getMediaItemById(mediaItemId).then((item) => {
        if (active) setTags(parseTags(item?.tags));
      }).catch(() => { if (active) setError('Could not load tags.'); });
    }
    return () => { active = false; };
  }, [mediaItemId, initialTags, dialogOnly]);

  const edit = useCallback(async () => {
    setError('');
    setOpen(true);
    setLoading(true);
    setLoaded(false);
    try {
      const [item, options] = await Promise.all([
        window.electronAPI.getMediaItemById(mediaItemId), window.electronAPI.getMediaTags(),
      ]);
      if (!item) throw new Error('This media item no longer exists.');
      setTags(parseTags(item.tags));
      setDraft(parseTags(item.tags));
      setSuggestions(options);
      setInput('');
      setLoaded(true);
    } catch (err) { setError(err.message || 'Could not load tags.'); }
    finally { setLoading(false); }
  }, [mediaItemId]);
  useEffect(() => {
    if (dialogOnly) edit();
  }, [dialogOnly, edit]);
  const close = () => {
    setOpen(false);
    onClose?.();
  };
  const save = async () => {
    setSaving(true);
    setError('');
    try {
      const item = await window.electronAPI.saveMediaTags(mediaItemId, [...draft, input]);
      setTags(parseTags(item.tags));
      onSaved(item);
      close();
    } catch (err) { setError(err.message || 'Could not save tags.'); }
    finally { setSaving(false); }
  };
  if (!mediaItemId) return null;
  return (
    <Box sx={{ py: dialogOnly ? 0 : 0.5 }} onContextMenu={(event) => event.stopPropagation()}>
      {!dialogOnly && <Stack direction="row" spacing={0.5} useFlexGap sx={{ flexWrap: 'wrap', alignItems: 'center' }}>
        {tags.map((tag) => <Chip key={tag} size="small" label={tag} variant="outlined" />)}
        <Button size="small" onClick={edit}>{tags.length ? 'Edit tags' : 'Add tags'}</Button>
      </Stack>}
      {error && !open && <Alert severity="error">{error}</Alert>}
      <Dialog open={open} onClose={() => { if (!saving) close(); }} fullWidth maxWidth="sm">
        <DialogTitle>Edit tags</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 1 }}>{error}</Alert>}
          <Autocomplete
            multiple freeSolo filterSelectedOptions disabled={saving || loading}
            options={suggestions} value={draft} inputValue={input}
            onChange={(_event, value) => setDraft(value)}
            onInputChange={(_event, value) => setInput(value)}
            renderInput={(params) => <TextField {...params} autoFocus label="Tags" margin="normal" helperText="Type a tag and press Enter, or choose an existing tag. Use × to remove a tag." />}
          />
        </DialogContent>
        <DialogActions>
          <Button disabled={saving} onClick={close}>Cancel</Button>
          <Button variant="contained" disabled={saving || loading || !loaded} onClick={save}>{saving ? 'Saving…' : 'Save tags'}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

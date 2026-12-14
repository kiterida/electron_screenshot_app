// SearchDialog.js
import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Alert,
  MenuItem,
  InputAdornment,
  TextField
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';

export default function SearchDialog({ open, onClose, onSearchResults }) {
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState('all');
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');

  const search = async () => {
    if (!query.trim() || searching) return;
    setSearching(true);
    setError('');
    try {
      const results = await window.electronAPI.searchMediaItems({ query, mode });
      await onSearchResults(results);
      onClose();
    } catch (err) { setError(err.message || 'Search failed. Please try again.'); }
    finally { setSearching(false); }
  };

  useEffect(() => {
    if (open) {
      setQuery('');
      setError('');
    }
  }, [open]);

  return (
    <Dialog open={open} onClose={searching ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>Search Media Items</DialogTitle>
      <DialogContent>
        {error && <Alert severity="error">{error}</Alert>}
        <TextField select fullWidth label="Search in" value={mode} disabled={searching} onChange={(event) => setMode(event.target.value)} margin="normal">
          <MenuItem value="all">Filename or tags</MenuItem>
          <MenuItem value="filename">Filename</MenuItem>
          <MenuItem value="tags">Tags</MenuItem>
        </TextField>
        <TextField
          autoFocus
          fullWidth
          label={mode === 'tags' ? 'Tag' : mode === 'filename' ? 'Filename' : 'Filename or tag'}
          placeholder="Type to search…"
          helperText="Matches any part of the text. Press Enter to search."
          disabled={searching}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(event) => { if (event.key === 'Enter') search(); }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            )
          }}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={searching}>Cancel</Button>
        <Button variant="contained" onClick={search} disabled={searching || !query.trim()}>{searching ? 'Searching…' : 'Search'}</Button>
      </DialogActions>
    </Dialog>
  );
}

import React, { useRef, useState } from 'react';
import { Tooltip } from '@mui/material';

export default function MediaListTooltip({ mediaItemId, children }) {
  const [title, setTitle] = useState('Loading lists…');
  const request = useRef(0);

  const loadLists = async () => {
    const current = ++request.current;
    setTitle('Loading lists…');
    try {
      const lists = await window.electronAPI.getListsForMediaItem(mediaItemId);
      if (current !== request.current) return;
      setTitle(lists.length ? (
        <div>
          <strong>Lists</strong>
          {lists.map((list) => <div key={list.id}>{list.name}</div>)}
        </div>
      ) : 'Not in any lists');
    } catch (error) {
      if (current === request.current) setTitle('Unable to load lists');
    }
  };

  return (
    <Tooltip
      title={mediaItemId ? title : 'No media item linked'}
      onOpen={() => { if (mediaItemId) loadLists(); }}
      onClose={() => { request.current += 1; }}
      enterDelay={250}
      arrow
    >
      {children}
    </Tooltip>
  );
}

export function MediaImage({ mediaItemId, ...props }) {
  return <MediaListTooltip mediaItemId={mediaItemId}><img alt="" {...props} /></MediaListTooltip>;
}

import React from 'react';
import { NoteSummary } from '../../presenter/NotesView';
import { NoteID } from '../../model/types';

interface NoteCardProps {
  note: NoteSummary;
  onSelect: (id: NoteID) => void;
  onTogglePin: (id: NoteID) => void;
}

export const NoteCard: React.FC<NoteCardProps> = ({ note, onSelect, onTogglePin }) => {
  const cardStyle = {
    backgroundColor: note.color || '#fff',
  };

  const handlePinClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card selection when pinning
    onTogglePin(note.id);
  };

  return (
    <div className={`note-card ${note.pinned ? 'pinned' : ''}`} style={cardStyle} onClick={() => onSelect(note.id)}>
      <h3>{note.title}</h3>
      <p>{note.preview}</p>
      <div className="note-card-footer">
        <span>{note.updatedAt}</span>
        {/* A simple pin button for now. Could be an icon. */}
        <button onClick={handlePinClick} style={{ float: 'right' }}>
          {note.pinned ? 'Unpin' : 'Pin'}
        </button>
      </div>
    </div>
  );
};

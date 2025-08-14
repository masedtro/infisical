import React from 'react';
import { NoteSummary } from '../../presenter/NotesView';
import { NoteID } from '../../model/types';
import { NoteCard } from './NoteCard';

interface NotesListProps {
  notes: NoteSummary[];
  onSelectNote: (id: NoteID) => void;
  onTogglePin: (id: NoteID) => void;
}

export const NotesList: React.FC<NotesListProps> = ({ notes, onSelectNote, onTogglePin }) => {
  if (notes.length === 0) {
    return <div className="notes-list-container"><p>No notes yet. Why not create one?</p></div>;
  }

  return (
    <div className="notes-list-container">
      <div className="notes-list">
        {notes.map((note) => (
          <NoteCard
            key={note.id}
            note={note}
            onSelect={onSelectNote}
            onTogglePin={onTogglePin}
          />
        ))}
      </div>
    </div>
  );
};

import React from 'react';
import { Note } from '../model/types';

interface EditorViewProps {
  // The note currently being edited. It's controlled by the parent.
  activeNote: Note;
  // Callback to inform the parent of any changes.
  onNoteChange: (updatedNote: Note) => void;
  onSave: () => void;
  onClose: () => void;
}

export const EditorView: React.FC<EditorViewProps> = ({ activeNote, onNoteChange, onSave, onClose }) => {

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    onNoteChange({
      ...activeNote,
      [name]: value,
    });
  };

  return (
    <div className="editor-column">
      <div className="editor-view">
        <input
          type="text"
          name="title"
          className="title-input"
          placeholder="Title"
          value={activeNote.title}
          onChange={handleChange}
        />
        <textarea
          name="content"
          className="content-editor"
          placeholder="Start writing..."
          value={activeNote.content}
          onChange={handleChange}
        />
        <div className="editor-actions">
          <button className="button primary" onClick={onSave}>Save</button>
          <button className="button secondary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
};

export const EditorPlaceholder: React.FC = () => {
    return (
        <div className="editor-column" style={{justifyContent: 'center', alignItems: 'center', color: '#6b7280'}}>
            <p>Select a note to edit, or create a new one.</p>
        </div>
    )
}

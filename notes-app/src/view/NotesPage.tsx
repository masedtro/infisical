import React, { useState, useEffect, useRef, useCallback } from 'react';
import { NotesPresenter } from '../presenter/NotesPresenter';
import { NotesView, NoteSummary } from '../presenter/NotesView';
import { MockNotesRepository } from '../repository/MockNotesRepository';
import { Note, NoteID } from '../model/types';
import { NotesList } from './components/NotesList';
import { EditorView, EditorPlaceholder } from './EditorView';
import './styles.css';

// The main component that acts as the View in the MVP pattern.
export const NotesPage: React.FC = () => {
  const [notes, setNotes] = useState<NoteSummary[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 'null' when no note is open, otherwise holds the state of the note in the editor
  const [activeNote, setActiveNote] = useState<Note | null>(null);

  // Use a ref to hold the presenter instance to keep it stable across re-renders.
  const presenterRef = useRef<NotesPresenter | null>(null);

  // This effect runs once on mount to initialize the presenter and bind the view.
  useEffect(() => {
    // The View implementation that the Presenter will interact with.
    const view: NotesView = {
      showNotesList: (summaries) => {
        setNotes(summaries);
      },
      openNoteEditor: (note) => {
        setActiveNote(note);
      },
      closeNoteEditor: () => {
        setActiveNote(null);
      },
      showLoading: (loading) => {
        setIsLoading(loading);
      },
      showError: (message) => {
        setError(message);
        // Auto-hide error after 5 seconds
        setTimeout(() => setError(null), 5000);
      },
      getEditorContent: () => {
        return activeNote;
      },
      // Binding methods are called by the presenter to register its handlers.
      bindCreateNote: (handler) => (document.getElementById('create-note-btn')!.onclick = handler),
      bindSelectNote: (handler) => (window.handleSelectNote = handler),
      bindDeleteNote: (handler) => (window.handleDeleteNote = handler),
      bindSaveNote: (handler) => (window.handleSaveNote = handler),
      bindSearch: (handler) => {
          const searchInput = document.getElementById('search-input') as HTMLInputElement;
          if(searchInput) searchInput.oninput = (e) => handler((e.target as HTMLInputElement).value);
      },
      bindTogglePin: (handler) => (window.handleTogglePin = handler),
    };

    // Instantiate the repository and presenter
    const repository = new MockNotesRepository();
    const presenter = new NotesPresenter(view, repository);
    presenter.initialize();

    presenterRef.current = presenter;

    // Define handlers on the window object so child components can call them.
    // This is a simplification. In a larger app, context or prop drilling would be used.
    window.handleSaveNote = () => presenter.handleSaveNote(); // Manually create handler for presenter

  }, [activeNote]); // Re-bind if activeNote changes to ensure getEditorContent is fresh

  // Callbacks for the React components to use.
  const handleSelectNote = useCallback((id: NoteID) => {
    // This is a bit of a hack for this MVP structure.
    // The presenter's handler is not directly available here.
    // We trigger the logic via the bound event handler.
    if (window.handleSelectNote) window.handleSelectNote(id);
  }, []);

  const handleTogglePin = useCallback((id: NoteID) => {
    if (window.handleTogglePin) window.handleTogglePin(id);
  }, []);

  const handleNoteChange = useCallback((updatedNote: Note) => {
      setActiveNote(updatedNote);
  }, []);

  const handleCloseEditor = useCallback(() => {
      setActiveNote(null);
  }, []);

  return (
    <div className="app-container">
      {isLoading && <div className="loading-overlay">Loading...</div>}
      {error && <div className="error-toast">{error}</div>}

      <div className="sidebar">
        <h2>Notes</h2>
        <button id="create-note-btn" className="button primary">New Note</button>
        <input id="search-input" type="search" placeholder="Search notes..." className="search-bar" style={{marginTop: '16px'}} />
      </div>

      <div className="main-content">
        <NotesList
            notes={notes}
            onSelectNote={handleSelectNote}
            onTogglePin={handleTogglePin}
        />
      </div>

      {activeNote ? (
        <EditorView
            activeNote={activeNote}
            onNoteChange={handleNoteChange}
            onSave={() => { if (window.handleSaveNote) window.handleSaveNote() }}
            onClose={handleCloseEditor}
        />
      ) : (
        <EditorPlaceholder />
      )}
    </div>
  );
};

// Extend the window type to avoid TypeScript errors for our global handlers
declare global {
  interface Window {
    handleSelectNote: (id: NoteID) => void;
    handleDeleteNote: (id: NoteID) => void;
    handleSaveNote: () => void;
    handleTogglePin: (id: NoteID) => void;
  }
}

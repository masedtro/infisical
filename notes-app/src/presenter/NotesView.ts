import { Note, NoteID } from '../model/types';

/**
 * A summary of a note, for display in the notes list.
 * This is a "ViewModel" tailored for the list view.
 */
export interface NoteSummary {
  id: NoteID;
  title: string;
  preview: string; // A short snippet of the content
  updatedAt: string; // Human-readable format (e.g., "2 hours ago")
  color?: string;
  pinned?: boolean;
}

/**
 * The interface the View (e.g., a React component) must implement
 * so the Presenter can interact with it.
 */
export interface NotesView {
  // Methods for the Presenter to update the View
  showNotesList(notes: NoteSummary[]): void;
  openNoteEditor(note: Note): void;
  closeNoteEditor(): void;
  showLoading(loading: boolean): void;
  showError(message: string): void;

  // Method for the Presenter to get data from the View
  getEditorContent(): Note | null;

  // Methods for the Presenter to subscribe to View events
  bindCreateNote(handler: () => void): void;
  bindSelectNote(handler: (id: NoteID) => void): void;
  bindDeleteNote(handler: (id: NoteID) => void): void;
  bindSaveNote(handler: () => void): void;
  bindSearch(handler: (query: string) => void): void;
  bindTogglePin(handler: (id: NoteID) => void): void;
}

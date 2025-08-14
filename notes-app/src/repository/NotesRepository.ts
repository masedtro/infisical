import { Note, NoteID } from '../model/types';

/**
 * A filter for querying notes. All fields are optional.
 */
export interface NotesFilter {
  query?: string;
  tags?: string[];
  pinned?: boolean;
  archived?: boolean;
}

/**
 * The result of a sync operation.
 */
export interface SyncResult {
  success: boolean;
  newNotes: Note[];
  updatedNotes: Note[];
  conflicts: NoteID[]; // IDs of notes with conflicts
}

/**
 * The interface that any note storage system must implement.
 * This decouples the Presenter from the concrete implementation of the data source.
 */
export interface NotesRepository {
  listNotes(filter?: NotesFilter): Promise<Note[]>;
  getNote(id: NoteID): Promise<Note | null>;
  saveNote(note: Note): Promise<Note>;
  deleteNote(id: NoteID): Promise<void>;
  sync(): Promise<SyncResult>;
}

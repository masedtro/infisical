import { Note, NoteID } from '../model/types';
import { NotesRepository, NotesFilter, SyncResult } from './NotesRepository';

const initialNotes: Note[] = [
  {
    id: '1',
    title: 'Welcome to Your Notes App!',
    content: 'This is a sleek, Samsung-Notes-inspired application built with a clean MVP architecture. You can edit this note, create new ones, and organize your thoughts effortlessly.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    tags: ['welcome', 'getting-started'],
    pinned: true,
    color: '#e0e7ff', // light indigo
  },
  {
    id: '2',
    title: 'Project Phoenix - Q3 Planning',
    content: '<ul><li>Finalize UI mockups for the new dashboard.</li><li>Review backend performance metrics.</li><li>Coordinate with marketing for the launch announcement.</li></ul>',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    tags: ['work', 'planning', 'project-phoenix'],
    color: '#FFF4C2', // Soft yellow
  },
  {
    id: '3',
    title: 'Grocery List',
    content: 'Milk, Artisan Bread, Aged Cheddar, Fresh Pasta, Olive Oil, Balsamic Vinegar.',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    tags: ['personal', 'shopping'],
  },
  {
    id: '4',
    title: 'Ideas for Novel',
    content: 'A story about a cartographer who discovers a hidden city on an ancient map. The city is powered by a mysterious energy source, but it comes at a great cost.',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
    tags: ['creative', 'writing'],
    archived: true,
  },
];

/**
 * A mock implementation of the NotesRepository that works in-memory.
 * Useful for development and testing without a real backend.
 */
export class MockNotesRepository implements NotesRepository {
  private notes: Map<NoteID, Note> = new Map(
    initialNotes.map((note) => [note.id, note])
  );
  private nextId = initialNotes.length + 1;

  private delay(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async listNotes(filter?: NotesFilter): Promise<Note[]> {
    await this.delay(50); // Simulate network latency
    let notes = Array.from(this.notes.values()).filter(n => !n.archived);

    if (filter?.query) {
      const query = filter.query.toLowerCase();
      notes = notes.filter(
        (n) =>
          n.title.toLowerCase().includes(query) ||
          n.content.toLowerCase().includes(query) ||
          n.tags?.some(t => t.toLowerCase().includes(query))
      );
    }

    if (filter?.pinned) {
        notes = notes.filter((n) => n.pinned);
    }

    // Pinned notes always come first
    notes.sort((a, b) => {
        if (a.pinned && !b.pinned) return -1;
        if (!a.pinned && b.pinned) return 1;
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    });

    console.log('MockRepo: Listing notes with filter', filter);
    return notes;
  }

  async getNote(id: NoteID): Promise<Note | null> {
    await this.delay(20);
    console.log('MockRepo: Getting note', id);
    return this.notes.get(id) || null;
  }

  async saveNote(note: Note): Promise<Note> {
    await this.delay(30);
    const now = new Date().toISOString();
    if (!note.id || !this.notes.has(note.id)) {
      // Create new note
      const newNote = {
        ...note,
        id: (this.nextId++).toString(),
        createdAt: now,
        updatedAt: now,
      };
      this.notes.set(newNote.id, newNote);
      console.log('MockRepo: Saved new note', newNote);
      return newNote;
    } else {
      // Update existing note
      const existingNote = this.notes.get(note.id)!;
      const updatedNote = { ...existingNote, ...note, updatedAt: now };
      this.notes.set(updatedNote.id, updatedNote);
      console.log('MockRepo: Updated note', updatedNote);
      return updatedNote;
    }
  }

  async deleteNote(id: NoteID): Promise<void> {
    await this.delay(30);
    this.notes.delete(id);
    console.log('MockRepo: Deleted note', id);
  }

  async sync(): Promise<SyncResult> {
    console.log('MockRepo: Syncing...');
    await this.delay(1000); // Simulate network delay
    const result: SyncResult = {
      success: true,
      newNotes: [],
      updatedNotes: [],
      conflicts: [],
    };
    console.log('MockRepo: Sync complete');
    return result;
  }
}

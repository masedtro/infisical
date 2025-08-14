import { NotesRepository } from '../repository/NotesRepository';
import { Note, NoteID } from '../model/types';
import { NotesView, NoteSummary } from './NotesView';
import { debounce } from '../view/utils';

// Helper function to create a summary from a full note
function summarize(note: Note): NoteSummary {
  // A more robust preview would strip HTML and handle empty content
  const preview = note.content.replace(/<[^>]+>/g, '').substring(0, 120) + '...';

  // In a real app, this would use a date formatting library like date-fns
  const updatedAt = new Date(note.updatedAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return {
    id: note.id,
    title: note.title || 'Untitled Note',
    preview: preview,
    updatedAt: updatedAt,
    color: note.color,
    pinned: note.pinned,
  };
}

export class NotesPresenter {
  private debouncedSearch: (query: string) => void;

  constructor(private view: NotesView, private repo: NotesRepository) {
    // Debounce the search handler to avoid excessive calls while typing
    this.debouncedSearch = debounce(this.handleSearch, 300);
  }

  // This method connects the Presenter to the View's events
  public initialize(): void {
    this.view.bindCreateNote(this.handleCreateNote);
    this.view.bindSelectNote(this.handleSelectNote);
    this.view.bindSaveNote(this.handleSaveNote);
    this.view.bindDeleteNote(this.handleDeleteNote);
    this.view.bindSearch(this.debouncedSearch);
    this.view.bindTogglePin(this.handleTogglePin);

    this.loadNotes();
  }

  private async loadNotes(filter?: { query: string }) {
    this.view.showLoading(true);
    try {
      const notes = await this.repo.listNotes(filter);
      const summaries = notes.map(summarize);
      this.view.showNotesList(summaries);
    } catch (e) {
      this.view.showError('Could not load notes.');
      console.error(e);
    } finally {
      this.view.showLoading(false);
    }
  }

  private handleCreateNote = (): void => {
    console.log("Presenter: Handling create note");
    const newNote: Note = {
      id: '', // ID will be assigned by the repository on save
      title: '',
      content: '',
      createdAt: '',
      updatedAt: '',
    };
    this.view.openNoteEditor(newNote);
  };

  private handleSelectNote = async (id: NoteID): Promise<void> => {
    console.log("Presenter: Handling select note", id);
    this.view.showLoading(true);
    try {
        const note = await this.repo.getNote(id);
        if (note) {
            this.view.openNoteEditor(note);
        } else {
            this.view.showError('Note not found.');
        }
    } catch(e) {
        this.view.showError('Failed to load note.');
    } finally {
        this.view.showLoading(false);
    }
  };

  private handleSaveNote = async (): Promise<void> => {
    console.log("Presenter: Handling save note");
    const noteToSave = this.view.getEditorContent();
    if (!noteToSave) {
      this.view.showError('Nothing to save.');
      return;
    }

    if (!noteToSave.title && !noteToSave.content) {
        this.view.showError("Cannot save an empty note.");
        return;
    }

    this.view.showLoading(true);
    try {
      await this.repo.saveNote(noteToSave);
      this.view.closeNoteEditor();
      await this.loadNotes(); // Refresh the list
    } catch (e) {
      this.view.showError('Failed to save note.');
      console.error(e);
    } finally {
      this.view.showLoading(false);
    }
  };

  private handleDeleteNote = async (id: NoteID): Promise<void> => {
      console.log("Presenter: Handling delete note", id);
      // In a real app, the View would show a confirmation dialog first
      this.view.showLoading(true);
      try {
          await this.repo.deleteNote(id);
          await this.loadNotes(); // Refresh list
      } catch (e) {
          this.view.showError('Failed to delete note.');
      } finally {
          this.view.showLoading(false);
      }
  };

  private handleSearch = (query: string): void => {
    console.log("Presenter: Handling search", query);
    this.loadNotes({ query });
  };

  private handleTogglePin = async (id: NoteID): Promise<void> => {
    console.log("Presenter: Handling toggle pin", id);
    this.view.showLoading(true);
    try {
        const note = await this.repo.getNote(id);
        if (note) {
            note.pinned = !note.pinned;
            await this.repo.saveNote(note);
            await this.loadNotes(); // Refresh list to show reordering
        }
    } catch (e) {
        this.view.showError('Failed to toggle pin.');
    } finally {
        this.view.showLoading(false);
    }
  };
}

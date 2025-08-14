export type NoteID = string;

export interface Attachment {
  id: string;
  type: 'image' | 'audio' | 'file';
  url: string;
  mime: string;
}

export interface Note {
  id: NoteID;
  title: string;
  content: string;         // rich text (HTML/Delta) or Markdown depending on chosen editor
  createdAt: string;       // ISO
  updatedAt: string;       // ISO
  tags?: string[];
  pinned?: boolean;
  archived?: boolean;
  color?: string;          // background color
  attachments?: Attachment[];
}

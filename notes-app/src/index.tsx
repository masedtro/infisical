import React from 'react';
import ReactDOM from 'react-dom/client';
import { NotesPage } from './view/NotesPage';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Fatal: Could not find the root element to mount the application.');
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <NotesPage />
  </React.StrictMode>
);

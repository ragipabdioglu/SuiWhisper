import { useState, useEffect } from 'react';
import { HomePage } from './pages/HomePage';
import { CreateNotePage } from './pages/CreateNotePage';
import { SuccessPage } from './pages/SuccessPage';
import { ViewNotePage } from './pages/ViewNotePage';

type Screen = 'home' | 'create' | 'success' | 'view';

function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [noteId, setNoteId] = useState<string>('');
  const [shareUrl, setShareUrl] = useState<string>('');

  useEffect(() => {
    const path = window.location.pathname;
    // Match Sui object IDs (0x followed by hex characters)
    const noteIdMatch = path.match(/^\/note\/(0x[a-fA-F0-9]+)$/);

    if (noteIdMatch) {
      setNoteId(noteIdMatch[1]);
      setScreen('view');
    }
  }, []);

  const handleCreateNote = () => {
    setScreen('create');
    window.history.pushState({}, '', '/');
  };

  const handleNoteCreated = (id: string, url: string) => {
    setNoteId(id);
    setShareUrl(url);
    setScreen('success');
    window.history.pushState({}, '', '/');
  };

  const handleCreateAnother = () => {
    setNoteId('');
    setScreen('create');
  };

  const handleGoHome = () => {
    setNoteId('');
    setScreen('home');
    window.history.pushState({}, '', '/');
  };

  const handleBack = () => {
    setScreen('home');
  };

  if (screen === 'view' && noteId) {
    return <ViewNotePage noteId={noteId} onGoHome={handleGoHome} />;
  }

  if (screen === 'success' && noteId) {
    return <SuccessPage noteId={noteId} shareUrl={shareUrl} onCreateAnother={handleCreateAnother} />;
  }

  if (screen === 'create') {
    return <CreateNotePage onBack={handleBack} onNoteCreated={handleNoteCreated} />;
  }

  return (
    <HomePage
      onCreateNote={handleCreateNote}
    />
  );
}

export default App;

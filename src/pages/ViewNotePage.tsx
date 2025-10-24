import React, { useState, useEffect } from 'react';
import { Lock, XCircle, Eye } from 'lucide-react';
import { Button } from '../components/Button';
import { useWallet } from '../hooks/useWallet';

interface ViewNotePageProps {
  noteId: string;
  onGoHome: () => void;
}

type ViewState = 'loading' | 'ready' | 'revealed' | 'not-found' | 'error';

export const ViewNotePage: React.FC<ViewNotePageProps> = ({
  noteId,
  onGoHome
}) => {
  const [viewState, setViewState] = useState<ViewState>('loading');
  const [content, setContent] = useState('');
  const [encryptionKey, setEncryptionKey] = useState('');
  const [iv, setIv] = useState('');
  
  const { isConnected, signAndExecuteTransactionBlock } = useWallet();

  useEffect(() => {
    // Get encryption key and IV from URL
    const params = new URLSearchParams(window.location.search);
    const key = params.get('key');
    const ivParam = params.get('iv');
    
    if (key && ivParam) {
      setEncryptionKey(key);
      setIv(ivParam);
      checkNoteExists();
    } else {
      setViewState('error');
    }
  }, [noteId]);

  const checkNoteExists = async () => {
    try {
      const { checkNoteExists } = await import('../lib/api');
      const exists = await checkNoteExists(noteId);

      if (exists) {
        setViewState('ready');
      } else {
        setViewState('not-found');
      }
    } catch (err) {
      console.error('Error checking note:', err);
      setViewState('error');
    }
  };

  const handleRevealNote = async () => {
    if (!isConnected) {
      setViewState('error');
      return;
    }

    if (!encryptionKey || !iv) {
      setViewState('error');
      return;
    }

    setViewState('loading');

    try {
      const { revealNote } = await import('../lib/api');
      const data = await revealNote(
        noteId, 
        encryptionKey, 
        iv,
        signAndExecuteTransactionBlock
      );

      if (!data) {
        setViewState('not-found');
        return;
      }

      setContent(data.content);
      setViewState('revealed');
    } catch (err) {
      console.error('Error revealing note:', err);
      setViewState('error');
    }
  };

  if (viewState === 'loading') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-blue-900 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="mb-4 flex justify-center">
            <svg className="animate-spin h-12 w-12 text-purple-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          </div>
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (viewState === 'ready') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-blue-900 flex flex-col">
        <main className="flex-1 flex items-center justify-center px-4">
          <div className="w-full max-w-2xl text-center">
            <div className="mb-6 flex justify-center">
              <div className="p-4 bg-purple-600/20 rounded-full border border-purple-500/30">
                <Eye className="w-16 h-16 text-purple-400" />
              </div>
            </div>

            <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Secret Note Waiting
            </h1>

            <p className="text-gray-400 mb-8 max-w-lg mx-auto">
              This note can only be viewed once. After you reveal it, the note will be permanently deleted.
            </p>

            <div className="bg-red-900/20 border border-red-600/30 rounded-lg p-5 mb-8">
              <div className="flex items-start gap-3">
                <Lock className="w-6 h-6 text-red-400 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-red-200 text-left">
                  <p className="font-semibold mb-2">Warning: One-Time View Only</p>
                  <ul className="space-y-1 text-red-200/80">
                    <li>• Once revealed, this note will be immediately destroyed</li>
                    <li>• You will not be able to view it again</li>
                    <li>• Make sure you're ready before proceeding</li>
                  </ul>
                </div>
              </div>
            </div>

            <Button
              variant="primary"
              onClick={handleRevealNote}
              className="text-lg px-8 py-4"
            >
              Reveal Secret Note
            </Button>
          </div>
        </main>

        <footer className="py-6 text-center text-gray-500 text-sm">
          Built on Sui Network 🔒
        </footer>
      </div>
    );
  }

  if (viewState === 'revealed') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-blue-900 flex flex-col">
        <main className="flex-1 flex items-center justify-center px-4 py-12">
          <div className="w-full max-w-3xl">
            <div className="text-center mb-8">
              <div className="mb-4 flex justify-center">
                <div className="p-4 bg-green-600/20 rounded-full border border-green-500/30">
                  <Lock className="w-12 h-12 text-green-400" />
                </div>
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
                Secret Note
              </h1>
            </div>

            <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 mb-6">
              <div className="prose prose-invert max-w-none">
                <pre className="whitespace-pre-wrap text-gray-200 text-base leading-relaxed font-sans">
                  {content}
                </pre>
              </div>
            </div>

            <div className="bg-yellow-900/20 border border-yellow-600/30 rounded-lg p-5 mb-6">
              <div className="flex items-start gap-3">
                <XCircle className="w-6 h-6 text-yellow-500 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-yellow-200">
                  <p className="font-semibold mb-1">Note Destroyed</p>
                  <p className="text-yellow-200/80">
                    This note has been permanently deleted and can no longer be accessed.
                  </p>
                </div>
              </div>
            </div>

            <Button
              variant="primary"
              onClick={onGoHome}
              className="w-full text-lg py-4"
            >
              Create Your Own Secret Note
            </Button>
          </div>
        </main>

        <footer className="py-6 text-center text-gray-500 text-sm">
          Built on Sui Network 🔒
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-blue-900 flex flex-col">
      <main className="flex-1 flex items-center justify-center px-4">
        <div className="w-full max-w-2xl text-center">
          <div className="mb-6 flex justify-center">
            <div className="p-4 bg-red-600/20 rounded-full border border-red-500/30">
              <XCircle className="w-16 h-16 text-red-400" />
            </div>
          </div>

          <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Note Not Available
          </h1>

          <p className="text-gray-400 mb-8 max-w-lg mx-auto">
            This note doesn't exist, has already been viewed, or has expired.
          </p>

          <Button
            variant="primary"
            onClick={onGoHome}
            className="text-lg px-8 py-4"
          >
            Create Your Own Secret Note
          </Button>
        </div>
      </main>

      <footer className="py-6 text-center text-gray-500 text-sm">
        Built on Sui Network 🔒
      </footer>
    </div>
  );
};

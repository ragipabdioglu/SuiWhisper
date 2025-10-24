import React, { useState } from 'react';
import { ArrowLeft, Lock, Wallet } from 'lucide-react';
import { Button } from '../components/Button';
import { Textarea } from '../components/Textarea';
import { Select } from '../components/Select';
import { useWallet } from '../hooks/useWallet';
import { isPackageConfigured } from '../lib/sui-client';

interface CreateNotePageProps {
  onBack: () => void;
  onNoteCreated: (noteId: string, shareUrl: string) => void;
}

const expirationOptions = [
  { value: '10', label: '10 minutes' },
  { value: '60', label: '1 hour' },
  { value: '1440', label: '1 day' }
];

export const CreateNotePage: React.FC<CreateNotePageProps> = ({
  onBack,
  onNoteCreated
}) => {
  const [content, setContent] = useState('');
  const [expirationMinutes, setExpirationMinutes] = useState('60');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [shareUrl, setShareUrl] = useState('');
  
  const { isConnected, signAndExecuteTransactionBlock } = useWallet();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Check wallet connection
    if (!isConnected) {
      setError('Please connect your wallet first');
      return;
    }

    // Check if package is configured
    if (!isPackageConfigured()) {
      setError('Smart contract not configured. Please deploy the contract and update .env file.');
      return;
    }

    if (!content.trim()) {
      setError('Please enter your secret note');
      return;
    }

    if (content.length > 10000) {
      setError('Note is too long. Maximum 10,000 characters.');
      return;
    }

    setIsLoading(true);

    try {
      const expiresAt = new Date();
      expiresAt.setMinutes(expiresAt.getMinutes() + parseInt(expirationMinutes));

      const { createNote } = await import('../lib/api');
      const result = await createNote(
        content.trim(), 
        expiresAt.toISOString(),
        signAndExecuteTransactionBlock
      );
      
      // Create share URL with encryption key and IV
      const url = `${window.location.origin}/note/${result.noteId}?key=${result.encryptionKey}&iv=${result.iv}`;
      setShareUrl(url);
      
      onNoteCreated(result.noteId, url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create note. Please try again.');
      console.error('Error creating note:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-blue-900 flex flex-col">
      <header className="p-6">
        <Button
          variant="ghost"
          onClick={onBack}
          className="text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </Button>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 pb-20">
        <div className="w-full max-w-2xl">
          <div className="text-center mb-8">
            <div className="mb-4 flex justify-center">
              <div className="p-4 bg-gradient-to-br from-purple-600/20 to-blue-600/20 rounded-full border border-purple-500/30">
                <Lock className="w-10 h-10 text-purple-400" />
              </div>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
              Create Secret Note
            </h1>
            <p className="text-gray-400">
              Your note will be encrypted and can only be viewed once
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <Textarea
              placeholder="Write your secret note here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={10}
              error={error}
              className="text-lg"
            />

            <Select
              label="Expiration Time"
              options={expirationOptions}
              value={expirationMinutes}
              onChange={(e) => setExpirationMinutes(e.target.value)}
            />

            <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <Lock className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-gray-300">
                  <p className="font-medium mb-1">Important:</p>
                  <ul className="space-y-1 text-gray-400">
                    <li>• This note can only be viewed once</li>
                    <li>• After viewing, it will be permanently deleted</li>
                    <li>• The note will expire after the selected time</li>
                  </ul>
                </div>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              isLoading={isLoading}
              className="w-full text-lg py-4"
            >
              Create Note
            </Button>
          </form>
        </div>
      </main>

      <footer className="py-6 text-center text-gray-500 text-sm">
        Built on Sui Network 🔒
      </footer>
    </div>
  );
};

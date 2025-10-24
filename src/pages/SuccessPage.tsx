import React, { useState } from 'react';
import { CheckCircle, Copy, Check, AlertTriangle } from 'lucide-react';
import { Button } from '../components/Button';

interface SuccessPageProps {
  noteId: string;
  shareUrl: string;
  onCreateAnother: () => void;
}

export const SuccessPage: React.FC<SuccessPageProps> = ({
  noteId,
  shareUrl,
  onCreateAnother
}) => {
  const [copied, setCopied] = useState(false);
  const noteUrl = shareUrl || `${window.location.origin}/note/${noteId}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(noteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-blue-900 flex flex-col">
      <main className="flex-1 flex items-center justify-center px-4">
        <div className="w-full max-w-2xl">
          <div className="text-center mb-8">
            <div className="mb-6 flex justify-center">
              <div className="p-4 bg-green-600/20 rounded-full border border-green-500/30">
                <CheckCircle className="w-16 h-16 text-green-400" />
              </div>
            </div>

            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
              Secret Note Created!
            </h1>
            <p className="text-gray-400">
              Share this link with your recipient
            </p>
          </div>

          <div className="space-y-6">
            <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
              <label className="block text-sm font-medium text-gray-400 mb-3">
                Your Secret Link
              </label>
              <div className="flex gap-3">
                <input
                  type="text"
                  readOnly
                  value={noteUrl}
                  className="flex-1 px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white font-mono text-sm"
                  onClick={(e) => e.currentTarget.select()}
                />
                <Button
                  variant="secondary"
                  onClick={handleCopy}
                  className="px-4"
                >
                  {copied ? (
                    <>
                      <Check className="w-5 h-5" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-5 h-5" />
                      Copy
                    </>
                  )}
                </Button>
              </div>
            </div>

            <div className="bg-yellow-900/20 border border-yellow-600/30 rounded-lg p-5">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-6 h-6 text-yellow-500 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-yellow-200">
                  <p className="font-semibold mb-2">Important Security Notice</p>
                  <ul className="space-y-1 text-yellow-200/80">
                    <li>• This link can only be viewed <strong>once</strong></li>
                    <li>• After viewing, the note will be permanently deleted</li>
                    <li>• Make sure to send it through a secure channel</li>
                    <li>• The note will expire after the selected time period</li>
                  </ul>
                </div>
              </div>
            </div>

            <Button
              variant="primary"
              onClick={onCreateAnother}
              className="w-full text-lg py-4"
            >
              Create Another Note
            </Button>
          </div>
        </div>
      </main>

      <footer className="py-6 text-center text-gray-500 text-sm">
        Built on Sui Network 🔒
      </footer>
    </div>
  );
};

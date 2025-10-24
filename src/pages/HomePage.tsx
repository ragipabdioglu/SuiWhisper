import React from 'react';
import { Lock, Wallet } from 'lucide-react';
import { ConnectButton } from '@mysten/dapp-kit';
import { Button } from '../components/Button';
import { useWallet } from '../hooks/useWallet';
import { formatAddress } from '../lib/sui-client';

interface HomePageProps {
  onCreateNote: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  onCreateNote,
}) => {
  const { isConnected, address } = useWallet();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-blue-900 flex flex-col">
      <header className="absolute top-0 right-0 p-6 flex items-center gap-3">
        {isConnected && address && (
          <div className="text-sm text-gray-400 flex items-center gap-2">
            <Wallet className="w-4 h-4" />
            <span>{formatAddress(address)}</span>
          </div>
        )}
        <ConnectButton />
      </header>

      <main className="flex-1 flex items-center justify-center px-4">
        <div className="text-center max-w-2xl">
          <div className="mb-8 flex justify-center">
            <div className="p-6 bg-gradient-to-br from-purple-600/20 to-blue-600/20 rounded-full border border-purple-500/30">
              <Lock className="w-16 h-16 text-purple-400" />
            </div>
          </div>

          <h1 className="text-5xl md:text-6xl font-bold text-white mb-4">
            Secret Notes
          </h1>

          <p className="text-xl text-gray-400 mb-12 max-w-lg mx-auto">
            Share sensitive information securely. Your note can only be viewed once before it's permanently deleted.
          </p>

          <Button
            variant="primary"
            onClick={onCreateNote}
            className="text-lg px-8 py-4"
          >
            Create New Secret Note
          </Button>

          <div className="mt-16 flex items-center justify-center gap-2 text-gray-500">
            <Lock className="w-4 h-4" />
            <p className="text-sm">End-to-end encrypted and self-destructing</p>
          </div>
        </div>
      </main>

      <footer className="py-6 text-center text-gray-500 text-sm">
        Built on Sui Network 🔒
      </footer>
    </div>
  );
};

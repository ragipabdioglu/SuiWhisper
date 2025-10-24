import { SuiClient, getFullnodeUrl } from '@mysten/sui/client';

// Network configuration
export const NETWORK = (import.meta.env.VITE_SUI_NETWORK as 'testnet' | 'mainnet' | 'devnet') || 'testnet';

// Smart contract configuration
export const PACKAGE_ID = import.meta.env.VITE_SUI_PACKAGE_ID || '';
export const MODULE_NAME = import.meta.env.VITE_SUI_MODULE_NAME || 'secret_note';

// Validate configuration
if (!PACKAGE_ID && import.meta.env.MODE === 'production') {
  console.warn('⚠️ VITE_SUI_PACKAGE_ID is not set. Please deploy your smart contract and update .env file.');
}

// Create Sui client instance
export const suiClient = new SuiClient({ 
  url: getFullnodeUrl(NETWORK) 
});

// Helper function to get explorer URL
export const getExplorerUrl = (type: 'object' | 'txblock' | 'address', id: string): string => {
  const baseUrl = NETWORK === 'mainnet' 
    ? 'https://suiexplorer.com'
    : `https://suiexplorer.com/?network=${NETWORK}`;
  return `${baseUrl}/${type}/${id}`;
};

// Helper function to format address
export const formatAddress = (address: string, length: number = 6): string => {
  if (!address) return '';
  return `${address.slice(0, length)}...${address.slice(-4)}`;
};

// Helper function to check if package is configured
export const isPackageConfigured = (): boolean => {
  return !!PACKAGE_ID && PACKAGE_ID !== 'YOUR_PACKAGE_ID_HERE';
};

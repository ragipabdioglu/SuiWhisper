import { 
  useCurrentAccount, 
  useSignAndExecuteTransaction,
  useDisconnectWallet,
  useSuiClient,
} from '@mysten/dapp-kit';

/**
 * Custom hook for Sui wallet interactions
 * Provides wallet connection status, address, and transaction signing
 */
export const useWallet = () => {
  const currentAccount = useCurrentAccount();
  const { mutateAsync: signAndExecuteTransactionBlock } = useSignAndExecuteTransaction();
  const { mutate: disconnect } = useDisconnectWallet();
  const suiClient = useSuiClient();

  return {
    // Wallet connection status
    isConnected: !!currentAccount,
    
    // Current wallet address
    address: currentAccount?.address,
    
    // Account label (if available)
    label: currentAccount?.label,
    
    // Sign and execute transaction (keeping the same name for compatibility)
    signAndExecuteTransactionBlock,
    
    // Disconnect wallet
    disconnect,
    
    // Sui client instance
    suiClient,
    
    // Full account object
    account: currentAccount,
  };
};

export default useWallet;

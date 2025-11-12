'use client';
import { useEffect, useState } from 'react';
import { ethers } from 'ethers';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { Wallet } from 'lucide-react';

// Function to get MetaMask provider specifically
function getMetaMaskProvider() {
  if (typeof window === 'undefined') return null;
  
  const ethereum = (window as any).ethereum;
  if (!ethereum) return null;

  // Check if MetaMask is available
  if (ethereum.isMetaMask) {
    return ethereum;
  }

  // If multiple providers, find MetaMask
  if (ethereum.providers && Array.isArray(ethereum.providers)) {
    const metaMaskProvider = ethereum.providers.find((p: any) => p.isMetaMask);
    if (metaMaskProvider) return metaMaskProvider;
  }

  // Fallback to first provider if MetaMask not found
  return ethereum;
}

export default function WalletConnectButton({ onConnected }: { onConnected?: (addr: string) => void }) {
  const [address, setAddress] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  async function connect() {
    const metaMaskProvider = getMetaMaskProvider();
    
    if (!metaMaskProvider) {
      toast({
        title: "MetaMask Not Found",
        description: "Please install MetaMask extension to continue",
        variant: "destructive",
      });
      return;
    }

    // Check if it's actually MetaMask
    if (!metaMaskProvider.isMetaMask && !metaMaskProvider.providers) {
      toast({
        title: "MetaMask Required",
        description: "Please use MetaMask wallet. Other wallets are not supported.",
        variant: "destructive",
      });
      return;
    }

    try {
      setLoading(true);
      const provider = new ethers.BrowserProvider(metaMaskProvider);
      const accounts = await provider.send('eth_requestAccounts', []);
      setAddress(accounts[0]);
      onConnected?.(accounts[0]);
      toast({
        title: "MetaMask Connected",
        description: `Connected to ${accounts[0].slice(0, 6)}...${accounts[0].slice(-4)}`,
      });
    } catch (error: any) {
      toast({
        title: "Connection Failed",
        description: error.message || "Failed to connect MetaMask",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const metaMaskProvider = getMetaMaskProvider();
    if (metaMaskProvider) {
      metaMaskProvider.on('accountsChanged', (accounts: string[]) => {
        setAddress(accounts[0] || null);
        if (accounts[0]) {
          onConnected?.(accounts[0]);
        }
      });
      // Reload UI when the user switches networks (e.g., Mainnet -> Hardhat)
      const handleChainChanged = () => {
        // Force a full reload so env/provider and effects re-run against the new chain
        if (typeof window !== 'undefined') {
          window.location.reload();
        }
      };
      metaMaskProvider.on('chainChanged', handleChainChanged);

      return () => {
        try {
          metaMaskProvider.removeListener?.('accountsChanged', () => {});
          metaMaskProvider.removeListener?.('chainChanged', handleChainChanged);
        } catch {
          // ignore
        }
      };
    }
  }, [onConnected]);

  useEffect(() => {
    async function checkConnection() {
      const metaMaskProvider = getMetaMaskProvider();
      if (metaMaskProvider) {
        try {
          const provider = new ethers.BrowserProvider(metaMaskProvider);
          const accounts = await provider.listAccounts();
          if (accounts.length > 0) {
            setAddress(accounts[0].address);
          }
        } catch (error) {
          // Ignore errors
        }
      }
    }
    checkConnection();
  }, []);

  return (
    <Button
      onClick={connect}
      variant={address ? "outline" : "default"}
      disabled={loading}
      className="gap-2"
    >
      <Wallet className="h-4 w-4" />
      {loading
        ? 'Connecting...'
        : address
        ? `${address.slice(0, 6)}...${address.slice(-4)}`
        : 'Connect MetaMask'}
    </Button>
  );
}

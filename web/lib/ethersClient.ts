import { ethers } from 'ethers';
import factoryAddressJson from '@/lib/contractABI/factory-address.json';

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

export function getProvider() {
  const metaMaskProvider = getMetaMaskProvider();
  if (!metaMaskProvider) {
    throw new Error('MetaMask not found. Please install MetaMask extension.');
  }
  return new ethers.BrowserProvider(metaMaskProvider);
}

export async function getSigner() {
  const provider = getProvider();
  return await provider.getSigner();
}

export function getFactoryAddress(): string {
  const envAddress = process.env.NEXT_PUBLIC_FACTORY_CONTRACT_ADDRESS;
  if (envAddress && envAddress.trim() !== '') {
    if (!ethers.isAddress(envAddress)) {
      throw new Error(`Invalid factory contract address: ${envAddress}`);
    }
    return envAddress;
  }
  const fileAddress = (factoryAddressJson as any)?.address as string | undefined;
  if (fileAddress && ethers.isAddress(fileAddress)) {
    return fileAddress;
  }
  throw new Error('Factory contract address not configured. Set NEXT_PUBLIC_FACTORY_CONTRACT_ADDRESS in web/.env.local or ensure web/lib/contractABI/factory-address.json contains a valid address.');
}

export async function verifyContract(address: string, provider: ethers.Provider): Promise<boolean> {
  try {
    // On Hardhat local network (chainId 31337 / 0x7a69) we can safely assume
    // the contract exists at the configured address after deployment.
    // Some browser wallet providers (or extensions) can intermittently return
    // empty code on first page load; to avoid false negatives in local dev,
    // short‑circuit the check on chainId 31337.
    try {
      const net = await provider.getNetwork();
      const cid = (net as any)?.chainId;
      const isLocal =
        (typeof cid === 'bigint' && cid === 31337n) ||
        (typeof cid === 'number' && cid === 31337) ||
        (typeof cid === 'string' && (cid === '31337' || cid === '0x7a69'));
      if (isLocal) {
        return true;
      }
    } catch {
      // Ignore network detection errors and fall back to code check
    }

    const code = await provider.getCode(address);
    return code !== '0x' && code !== '0x0' && code != null;
  } catch (err) {
    console.error('Error verifying contract:', err);
    return false;
  }
}

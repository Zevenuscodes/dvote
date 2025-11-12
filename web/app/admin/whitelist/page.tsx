'use client';
import { useEffect, useMemo, useState } from 'react';
import Sidebar from '@/components/Sidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/components/ui/use-toast';
import { getProvider, getSigner, getFactoryAddress, verifyContract } from '@/lib/ethersClient';
import factoryAbi from '@/lib/contractABI/ElectionFactory.json';
import electionAbi from '@/lib/contractABI/Election.json';
import { ethers } from 'ethers';
import { auth, db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';

type ElectionLite = {
  address: string;
  title: string;
};

export default function WhitelistAdmin() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loadingElections, setLoadingElections] = useState(true);
  const [elections, setElections] = useState<ElectionLite[]>([]);
  const [selectedElection, setSelectedElection] = useState<string>('');
  const [addressesInput, setAddressesInput] = useState<string>('');
  const [checkAddress, setCheckAddress] = useState<string>('');
  const [checkResult, setCheckResult] = useState<null | boolean>(null);
  const [submitting, setSubmitting] = useState<'add' | 'remove' | null>(null);
  const [whitelistSupported, setWhitelistSupported] = useState<boolean>(true);
  const [ownerAddress, setOwnerAddress] = useState<string>('');
  const [connectedAccount, setConnectedAccount] = useState<string>('');
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    const unsub = auth.onAuthStateChanged(async (user) => {
      try {
        if (!user) {
          router.replace('/admin/login');
          return;
        }
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        const ok = userDoc.exists() && userDoc.data()?.role === 'admin';
        if (!ok) {
          router.replace('/admin/login');
          return;
        }
        setIsAdmin(true);
      } catch {
        router.replace('/admin/login');
      } finally {
        setCheckingAuth(false);
      }
    });
    return () => unsub();
  }, [router]);

  useEffect(() => {
    if (!isAdmin) return;
    loadElections();
  }, [isAdmin]);

  async function loadElections() {
    try {
      setLoadingElections(true);
      const factoryAddress = getFactoryAddress();
      const provider = getProvider();

      const exists = await verifyContract(factoryAddress, provider);
      if (!exists) {
        toast({
          title: 'Contract Not Found',
          description: `No contract found at ${factoryAddress}. Please deploy the contract first.`,
          variant: 'destructive',
        });
        setElections([]);
        return;
      }

      const factory = new ethers.Contract(factoryAddress, factoryAbi as any, provider);
      const addresses: string[] = await factory.getElections();

      const list: ElectionLite[] = await Promise.all(
        addresses.map(async (addr) => {
          const election = new ethers.Contract(addr, electionAbi as any, provider);
          const title = await election.title();
          return { address: addr, title };
        })
      );
      setElections(list);
      if (list.length && !selectedElection) {
        setSelectedElection(list[0].address);
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to load elections',
        variant: 'destructive',
      });
    } finally {
      setLoadingElections(false);
    }
  }

  // Detect whether the selected election supports the whitelist methods
  useEffect(() => {
    (async () => {
      if (!selectedElection) {
        setWhitelistSupported(false);
        return;
      }
      try {
        const provider = getProvider();
        const election = new ethers.Contract(selectedElection, electionAbi as any, provider);
        // Try a harmless view call; if it fails, whitelist is not supported.
        // Use zero address to avoid accidental state relevance.
        const zero = ethers.ZeroAddress;
        const res = await election.whitelist(zero);
        setWhitelistSupported(typeof res === 'boolean' || res === true || res === false);
      } catch {
        setWhitelistSupported(false);
      }
    })();
  }, [selectedElection]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const ethereum = (window as any)?.ethereum;
    if (!ethereum || typeof ethereum.on !== 'function') return;
    const handler = (accounts: string[]) => {
      if (Array.isArray(accounts) && accounts.length > 0) {
        try {
          setConnectedAccount(ethers.getAddress(accounts[0]));
        } catch {
          setConnectedAccount('');
        }
      } else {
        setConnectedAccount('');
      }
    };
    ethereum.on('accountsChanged', handler);
    return () => {
      if (typeof ethereum.removeListener === 'function') {
        ethereum.removeListener('accountsChanged', handler);
      }
    };
  }, []);

  // Fetch owner for selected election and currently connected wallet account (if any)
  useEffect(() => {
    (async () => {
      if (!selectedElection) {
        setOwnerAddress('');
        return;
      }
      try {
        const provider = getProvider();
        const election = new ethers.Contract(selectedElection, electionAbi as any, provider);
        if (typeof election.owner === 'function') {
          const owner = await election.owner();
          if (owner && ethers.isAddress(owner)) {
            setOwnerAddress(owner);
          } else {
            setOwnerAddress('');
          }
        } else {
          setOwnerAddress('');
        }
        // Detect connected wallet without prompting MetaMask if already authorized
        try {
          const accounts = await provider.send('eth_accounts', []);
          if (Array.isArray(accounts) && accounts.length > 0) {
            setConnectedAccount(ethers.getAddress(accounts[0]));
          } else {
            setConnectedAccount('');
          }
        } catch {
          setConnectedAccount('');
        }
      } catch {
        setOwnerAddress('');
        setConnectedAccount('');
      }
    })();
  }, [selectedElection]);

  function parseAddresses(input: string): string[] {
    const raw = input.split(/[\n,;\s]+/).map(s => s.trim()).filter(Boolean);
    const unique = Array.from(new Set(raw));
    const valid: string[] = [];
    for (const a of unique) {
      try {
        valid.push(ethers.getAddress(a));
      } catch {
        // ignore invalid
      }
    }
    return valid;
  }

  async function submit(action: 'add' | 'remove') {
    if (!selectedElection) return;
    const addrs = parseAddresses(addressesInput);
    if (addrs.length === 0) {
      toast({ title: 'No valid addresses', description: 'Paste one or more wallet addresses (comma/newline separated).', variant: 'destructive' });
      return;
    }
    if (!whitelistSupported) {
      toast({ title: 'Not supported', description: 'This election does not support whitelisting. Create a new election with the updated contract.', variant: 'destructive' });
      return;
    }
    try {
      setSubmitting(action);
      const signer = await getSigner();
      const election = new ethers.Contract(selectedElection, electionAbi as any, signer);
      let signerAddress: string | undefined;
      try {
        signerAddress = await signer.getAddress();
        setConnectedAccount(ethers.getAddress(signerAddress));
      } catch {
        signerAddress = undefined;
      }
      let owner: string | undefined;
      try {
        owner = await election.owner();
      } catch {
        owner = undefined;
      }
      if (owner && signerAddress && owner.toLowerCase() !== signerAddress.toLowerCase()) {
        toast({
          title: 'Not election owner',
          description: `Whitelist updates must be submitted from the election owner wallet (${owner}). Connected wallet: ${signerAddress}.`,
          variant: 'destructive',
        });
        return;
      }
      // Avoid extracting the method reference to preserve binding; use getFunction for v6
      const tx = action === 'add'
        ? await election.getFunction('addWhitelisted')(addrs)
        : await election.getFunction('removeWhitelisted')(addrs);
      toast({ title: 'Transaction submitted', description: `${action === 'add' ? 'Adding' : 'Removing'} ${addrs.length} addresses...` });
      await tx.wait();
      toast({ title: 'Success', description: `Whitelist ${action === 'add' ? 'updated' : 'modified'} for ${addrs.length} address(es).` });
    } catch (e: any) {
      const details = e?.info?.error?.message || e?.shortMessage || e?.message || 'Transaction failed';
      toast({ title: 'Error', description: details, variant: 'destructive' });
    } finally {
      setSubmitting(null);
    }
  }

  async function check() {
    try {
      const provider = getProvider();
      const election = new ethers.Contract(selectedElection, electionAbi as any, provider);
      const a = ethers.getAddress(checkAddress);
      const res = await election.whitelist(a);
      setCheckResult(Boolean(res));
    } catch (e: any) {
      setCheckResult(null);
      toast({ title: 'Error', description: e?.message || 'Failed to check', variant: 'destructive' });
    }
  }

  const selected = useMemo(() => elections.find((e) => e.address === selectedElection), [elections, selectedElection]);
  const ownerMismatch =
    Boolean(ownerAddress) &&
    Boolean(connectedAccount) &&
    ownerAddress.toLowerCase() !== connectedAccount.toLowerCase();

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen">
        <Sidebar />
        <main className="flex-1 ml-64 pt-16 p-8 bg-background">
          <Skeleton className="h-8 w-48" />
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 ml-64 pt-16 p-8 bg-background">
        <div className="max-w-7xl mx-auto space-y-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Whitelist</h1>
            <p className="text-muted-foreground">Bind verified identities to wallets off-chain, then whitelist wallets here per election.</p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Select Election</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {loadingElections ? (
                <Skeleton className="h-10 w-80" />
              ) : elections.length === 0 ? (
                <div className="text-sm text-muted-foreground">No elections found.</div>
              ) : (
                <div className="flex items-center gap-3">
                  <select
                    className="border border-input bg-background rounded-md px-3 py-2 text-sm"
                    value={selectedElection}
                    onChange={(e) => setSelectedElection(e.target.value)}
                  >
                    {elections.map((e) => (
                      <option key={e.address} value={e.address}>
                        {e.title} ({e.address.slice(0, 6)}...{e.address.slice(-4)})
                      </option>
                    ))}
                  </select>
                </div>
              )}
              {selected && (
                <div className="text-xs text-muted-foreground">
                  Owner: {ownerAddress ? `${ownerAddress}` : 'Unknown'}
                  {connectedAccount && ownerAddress
                    ? ownerAddress.toLowerCase() === connectedAccount.toLowerCase()
                      ? ' (you are connected as the owner)'
                      : ` (connect wallet ${ownerAddress} to manage whitelist)`
                    : ''}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Bulk Whitelist</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {!whitelistSupported && selected && (
                <div className="text-yellow-500 text-sm">
                  This election was created with an older contract that does not support on-chain whitelisting. Please create a new election to use this feature.
                </div>
              )}
              <textarea
                className="border border-input bg-background rounded-md px-3 py-2 text-sm min-h-[140px]"
                placeholder="Paste wallet addresses, separated by commas or new lines"
                value={addressesInput}
                onChange={(e) => setAddressesInput(e.target.value)}
              />
              {ownerMismatch && (
                <div className="text-xs text-red-500">
                  Connect wallet {ownerAddress} (election owner) to update the whitelist.
                </div>
              )}
              <div className="flex items-center gap-2">
                <Button onClick={() => submit('add')} disabled={!selectedElection || submitting !== null || !whitelistSupported || ownerMismatch}>
                  {submitting === 'add' ? 'Adding...' : 'Add to whitelist'}
                </Button>
                <Button variant="outline" onClick={() => submit('remove')} disabled={!selectedElection || submitting !== null || !whitelistSupported || ownerMismatch}>
                  {submitting === 'remove' ? 'Removing...' : 'Remove from whitelist'}
                </Button>
              </div>
              <div className="text-xs text-muted-foreground">
                Tip: Validate identities off-chain (email, ID, etc.), then paste the corresponding wallet addresses here.
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Check Whitelist</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <input
                  className="border border-input bg-background rounded-md px-3 py-2 text-sm w-[420px]"
                  placeholder="0xWalletAddress"
                  value={checkAddress}
                  onChange={(e) => setCheckAddress(e.target.value)}
                />
                <Button onClick={check} disabled={!selectedElection || !checkAddress}>Check</Button>
              </div>
              {checkResult !== null && (
                <div className="text-sm">
                  Result: <span className={checkResult ? 'text-green-500' : 'text-red-500'}>{checkResult ? 'Whitelisted' : 'Not whitelisted'}</span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}



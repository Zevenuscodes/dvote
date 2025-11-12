'use client';
import { useEffect, useMemo, useState } from 'react';
import Sidebar from '@/components/Sidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/components/ui/use-toast';
import { getProvider, getFactoryAddress, verifyContract } from '@/lib/ethersClient';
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

type VoteLog = {
  txHash: string;
  blockNumber: number;
  timestamp?: number;
};

export default function VoteHistory() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loadingElections, setLoadingElections] = useState(true);
  const [elections, setElections] = useState<ElectionLite[]>([]);
  const [selectedElection, setSelectedElection] = useState<string>('');
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [logs, setLogs] = useState<VoteLog[]>([]);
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
      } catch (err: any) {
        console.error(err);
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

      // Fetch basic titles concurrently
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
      console.error(error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to load elections',
        variant: 'destructive',
      });
    } finally {
      setLoadingElections(false);
    }
  }

  async function loadLogs(electionAddress: string) {
    try {
      setLoadingLogs(true);
      setLogs([]);
      const provider = getProvider();

      // Ethers v6: build topic for event signature directly
      // event Voted(address indexed voter, uint256 indexed candidateId)
      const topic0 = ethers.id('Voted(address,uint256)');
      const rawLogs = await provider.getLogs({
        address: electionAddress,
        topics: [topic0],
        fromBlock: 0n,
      });

      const mapped: VoteLog[] = rawLogs.map((log: any) => ({
        txHash: log.transactionHash as string,
        blockNumber: Number(log.blockNumber),
      }));

      // Fetch timestamps in parallel (dedupe block numbers)
      const uniqueBlocks = Array.from(new Set(mapped.map((m) => m.blockNumber)));
      const blockMap = new Map<number, number>();
      await Promise.all(
        uniqueBlocks.map(async (bn) => {
          const block = await provider.getBlock(bn);
          if (block) blockMap.set(bn, Number(block.timestamp));
        })
      );

      setLogs(
        mapped
          .map((m) => ({ ...m, timestamp: blockMap.get(m.blockNumber) }))
          .sort((a, b) => (b.blockNumber - a.blockNumber))
      );
    } catch (error: any) {
      console.error(error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to load vote history',
        variant: 'destructive',
      });
    } finally {
      setLoadingLogs(false);
    }
  }

  useEffect(() => {
    if (selectedElection) {
      loadLogs(selectedElection);
    }
  }, [selectedElection]);

  const selected = useMemo(
    () => elections.find((e) => e.address === selectedElection),
    [elections, selectedElection]
  );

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
            <h1 className="text-3xl font-bold mb-2">Vote History</h1>
            <p className="text-muted-foreground">View anonymous vote transaction IDs. Admin-only.</p>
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
                  <Button variant="outline" onClick={() => selectedElection && loadLogs(selectedElection)} disabled={loadingLogs}>
                    Refresh
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>
                {selected ? `Transactions for: ${selected.title}` : 'Transactions'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loadingLogs ? (
                <div className="space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
              ) : logs.length === 0 ? (
                <div className="text-sm text-muted-foreground">No votes recorded yet.</div>
              ) : (
                <div className="space-y-3">
                  {logs.map((log, idx) => (
                    <div
                      key={`${log.txHash}-${idx}`}
                      className="flex items-center justify-between border border-border rounded-md p-3"
                    >
                      <div className="flex flex-col">
                        <span className="font-mono text-sm break-all">{log.txHash}</span>
                        <span className="text-xs text-muted-foreground">
                          Block #{log.blockNumber}
                          {log.timestamp ? ` • ${new Date(log.timestamp * 1000).toLocaleString()}` : ''}
                        </span>
                      </div>
                      <Button
                        variant="ghost"
                        onClick={() => {
                          navigator.clipboard.writeText(log.txHash);
                          toast({ title: 'Copied', description: 'Transaction hash copied' });
                        }}
                      >
                        Copy
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}



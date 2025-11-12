'use client';
import Sidebar from '@/components/Sidebar';
import { useEffect, useState } from 'react';
import { getProvider, getSigner, getFactoryAddress, verifyContract } from '@/lib/ethersClient';
import factoryAbi from '@/lib/contractABI/ElectionFactory.json';
import electionAbi from '@/lib/contractABI/Election.json';
import { ethers } from 'ethers';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, ExternalLink, XCircle } from 'lucide-react';

type ElectionData = {
  address: string;
  title: string;
  description: string;
  startTime: bigint;
  endTime: bigint;
  status: 'Upcoming' | 'Live' | 'Ended';
  owner: string;
};

export default function Manage() {
  const [elections, setElections] = useState<ElectionData[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentAccount, setCurrentAccount] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    loadElections();
    // get currently connected account (if any) to check ownership
    (async () => {
      try {
        const signer = await getSigner();
        const addr = await signer.getAddress();
        setCurrentAccount(addr.toLowerCase());
      } catch {
        // ignore if no wallet connected yet
      }
    })();
  }, []);

  async function loadElections() {
    try {
      setLoading(true);
      const factoryAddress = getFactoryAddress();
      const provider = getProvider();
      
      // Verify contract exists
      const contractExists = await verifyContract(factoryAddress, provider);
      if (!contractExists) {
        toast({
          title: "Contract Not Found",
          description: `No contract found at ${factoryAddress}. Please deploy the contract first.`,
          variant: "destructive",
        });
        setLoading(false);
        return;
      }

      const factory = new ethers.Contract(
        factoryAddress,
        factoryAbi as any,
        provider
      );

      const addresses: string[] = await factory.getElections();
      const now = BigInt(Math.floor(Date.now() / 1000));

      const electionData = await Promise.all(
        addresses.map(async (addr) => {
          const election = new ethers.Contract(addr, electionAbi as any, provider);
          const [title, description, startTime, endTime, owner] = await Promise.all([
            election.title(),
            election.description(),
            election.startTime(),
            election.endTime(),
            election.owner(),
          ]);

          let status: 'Upcoming' | 'Live' | 'Ended' = 'Ended';
          if (now < startTime) {
            status = 'Upcoming';
          } else if (now >= startTime && now <= endTime) {
            status = 'Live';
          }

          return {
            address: addr,
            title,
            description,
            startTime,
            endTime,
            status,
            owner: (owner as string).toLowerCase(),
          };
        })
      );

      setElections(electionData);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to load elections",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  async function endElection(address: string) {
    try {
      toast({
        title: "Ending election...",
        description: "Please confirm the transaction",
      });

      const signer = await getSigner();
      const election = new ethers.Contract(address, electionAbi as any, signer);
      const tx = await election.endElection();
      
      toast({
        title: "Transaction submitted",
        description: "Waiting for confirmation...",
      });

      await tx.wait();
      
      toast({
        title: "Success",
        description: "Election ended successfully",
      });

      await loadElections();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to end election",
        variant: "destructive",
      });
    }
  }

  function getStatusBadge(status: string) {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      Live: "default",
      Upcoming: "secondary",
      Ended: "destructive",
    };

    return (
      <Badge variant={variants[status] || "outline"}>
        {status}
      </Badge>
    );
  }

  function formatTimestamp(timestamp: bigint) {
    return new Date(Number(timestamp) * 1000).toLocaleString();
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 ml-64 pt-16 p-8 bg-background">
        <div className="max-w-7xl mx-auto space-y-6">
          <div>
            <h1 className="text-3xl font-bold mb-2">Manage Elections</h1>
            <p className="text-muted-foreground">View and manage all elections</p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Elections</CardTitle>
              <CardDescription>
                All elections created on the platform
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-20 w-full" />
                  ))}
                </div>
              ) : elections.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No elections found. Create your first election!
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-4">Title</th>
                        <th className="text-left p-4">Status</th>
                        <th className="text-left p-4">Start Time</th>
                        <th className="text-left p-4">End Time</th>
                        <th className="text-left p-4">Contract Address</th>
                        <th className="text-left p-4">Owner</th>
                        <th className="text-left p-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {elections.map((election) => (
                        <tr key={election.address} className="border-b hover:bg-muted/50">
                          <td className="p-4">
                            <div className="font-medium">{election.title}</div>
                            <div className="text-sm text-muted-foreground">
                              {election.description}
                            </div>
                          </td>
                          <td className="p-4">
                            {getStatusBadge(election.status)}
                          </td>
                          <td className="p-4 text-sm">
                            {formatTimestamp(election.startTime)}
                          </td>
                          <td className="p-4 text-sm">
                            {formatTimestamp(election.endTime)}
                          </td>
                          <td className="p-4">
                            <a
                              href={`https://sepolia.etherscan.io/address/${election.address}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary hover:underline flex items-center gap-1 text-sm"
                            >
                              {election.address.slice(0, 6)}...{election.address.slice(-4)}
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          </td>
                          <td className="p-4 text-sm">
                            <code className="text-muted-foreground">
                              {election.owner.slice(0, 6)}...{election.owner.slice(-4)}
                              {currentAccount && election.owner === currentAccount ? " (you)" : ""}
                            </code>
                          </td>
                          <td className="p-4">
                            {election.status === 'Live' ? (
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => endElection(election.address)}
                                title="End this election now"
                              >
                                <XCircle className="h-4 w-4 mr-1" />
                                End Election
                              </Button>
                            ) : null}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

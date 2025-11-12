'use client';
import { useEffect, useState } from 'react';
import { ethers } from 'ethers';
import electionAbi from '@/lib/contractABI/Election.json';
import factoryAbi from '@/lib/contractABI/ElectionFactory.json';
import { getProvider, getSigner, getFactoryAddress, verifyContract } from '@/lib/ethersClient';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/components/ui/use-toast';
import { Vote, Loader2, BarChart3, Clock, CheckCircle2 } from 'lucide-react';
import Navbar from '@/components/Navbar';
import WalletConnectButton from '@/components/WalletConnectButton';
import { Alert, AlertDescription } from '@/components/ui/alert';

type Candidate = { name: string; voteCount: bigint };

type ElectionInfo = {
  address: string;
  title: string;
  description: string;
  startTime: bigint;
  endTime: bigint;
  status: 'Upcoming' | 'Live' | 'Ended';
};

export default function VoterDashboard() {
  const [elections, setElections] = useState<ElectionInfo[]>([]);
  const [selectedElection, setSelectedElection] = useState<ElectionInfo | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState<string | null>(null);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [alreadyVoted, setAlreadyVoted] = useState<boolean>(false);
  const [isWhitelisted, setIsWhitelisted] = useState<boolean>(false);
  const { toast } = useToast();

  useEffect(() => {
    loadElections();
    checkWallet();
  }, []);

  async function checkWallet() {
    if (typeof window !== 'undefined' && (window as any).ethereum) {
      const provider = getProvider();
      const accounts = await provider.listAccounts();
      if (accounts.length > 0) {
        setWalletAddress(accounts[0].address);
      }
    }
  }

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
          const [title, description, startTime, endTime] = await Promise.all([
            election.title(),
            election.description(),
            election.startTime(),
            election.endTime(),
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

  async function loadCandidates(election: ElectionInfo) {
    try {
      setSelectedElection(election);
      const provider = getProvider();
      const electionContract = new ethers.Contract(
        election.address,
        electionAbi as any,
        provider
      );
      const list = await electionContract.getCandidates();
      setCandidates(
        list.map((c: any) => ({
          name: c.name,
          voteCount: c.voteCount,
        }))
      );
      // Update already voted status for this election if a wallet is connected
      if (walletAddress) {
        try {
          const has = await electionContract.hasVoted(walletAddress);
          setAlreadyVoted(Boolean(has));
          try {
            const wh = await electionContract.whitelist(walletAddress);
            setIsWhitelisted(Boolean(wh));
          } catch {
            setIsWhitelisted(false);
          }
        } catch {
          setAlreadyVoted(false);
          setIsWhitelisted(false);
        }
      } else {
        setAlreadyVoted(false);
        setIsWhitelisted(false);
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to load candidates",
        variant: "destructive",
      });
    }
  }

  async function vote(electionAddress: string, candidateIndex: number) {
    if (!walletAddress) {
      toast({
        title: "Wallet Required",
        description: "Please connect your MetaMask wallet",
        variant: "destructive",
      });
      return;
    }

    try {
      setVoting(electionAddress);
      toast({
        title: "Sending transaction...",
        description: "Please confirm the transaction in MetaMask",
      });

      const signer = await getSigner();
      const election = new ethers.Contract(
        electionAddress,
        electionAbi as any,
        signer
      );

      const tx = await election.vote(candidateIndex);
      toast({
        title: "Transaction submitted",
        description: "Waiting for confirmation...",
      });

      const receipt = await tx.wait();
      
      toast({
        title: "Success!",
        description: `Vote cast! Transaction: ${receipt.hash.slice(0, 10)}...`,
      });

      await loadCandidates(selectedElection!);
      await loadElections();
    } catch (error: any) {
      const message: string = error?.reason || error?.shortMessage || error?.message || "";
      if (message.toLowerCase().includes("already voted")) {
        setAlreadyVoted(true);
        toast({
          title: "Already voted",
          description: "You have already cast your vote for this election.",
        });
      } else {
        toast({
          title: "Error",
          description: message || "Failed to vote",
          variant: "destructive",
        });
      }
    } finally {
      setVoting(null);
    }
  }

  function getTotalVotes() {
    return candidates.reduce((sum, c) => sum + Number(c.voteCount), 0);
  }

  function getStatusIcon(status: string) {
    switch (status) {
      case 'Live':
        return <Clock className="h-4 w-4 text-primary" />;
      case 'Ended':
        return <CheckCircle2 className="h-4 w-4 text-green-400" />;
      default:
        return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="pt-16 p-8">
        <div className="container mx-auto max-w-7xl space-y-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Voter Dashboard</h1>
            <p className="text-muted-foreground">
              Participate in decentralized elections
            </p>
          </div>

          {loading ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-48" />
              ))}
            </div>
          ) : elections.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">
                  No elections available. Check back later!
                </p>
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {elections.map((election) => (
                  <Card
                    key={election.address}
                    className="hover:shadow-lg transition-shadow cursor-pointer"
                    onClick={() => loadCandidates(election)}
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <CardTitle className="text-lg">{election.title}</CardTitle>
                        <Badge
                          variant={
                            election.status === 'Live'
                              ? 'default'
                              : election.status === 'Ended'
                              ? 'destructive'
                              : 'secondary'
                          }
                        >
                          {election.status}
                        </Badge>
                      </div>
                      <CardDescription className="line-clamp-2">
                        {election.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Button
                        className="w-full"
                        variant={election.status === 'Live' ? 'default' : 'outline'}
                        onClick={(e) => {
                          e.stopPropagation();
                          loadCandidates(election);
                        }}
                      >
                        {election.status === 'Live' ? (
                          <>
                            <Vote className="h-4 w-4 mr-2" />
                            Vote Now
                          </>
                        ) : (
                          <>
                            <BarChart3 className="h-4 w-4 mr-2" />
                            View Results
                          </>
                        )}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {selectedElection && (
                <Card className="mt-8">
                  <CardHeader>
                    <CardTitle>{selectedElection.title}</CardTitle>
                    <CardDescription>{selectedElection.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {alreadyVoted && (
                      <Alert>
                        <AlertDescription>
                          You have already voted in this election. You can still view the live results below.
                        </AlertDescription>
                      </Alert>
                    )}
                    {!alreadyVoted && walletAddress && !isWhitelisted && (
                      <Alert>
                        <AlertDescription>
                          Your wallet is not registered for this election. Please complete off-chain verification and ask the admin to whitelist your address.
                        </AlertDescription>
                      </Alert>
                    )}
                    {selectedElection && (
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">Whitelisted:</span>
                          <Badge variant={isWhitelisted ? 'default' : 'destructive'}>
                            {isWhitelisted ? 'Yes' : 'No'}
                          </Badge>
                        </div>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      {getStatusIcon(selectedElection.status)}
                      <Badge
                        variant={
                          selectedElection.status === 'Live'
                            ? 'default'
                            : selectedElection.status === 'Ended'
                            ? 'destructive'
                            : 'secondary'
                        }
                      >
                        {selectedElection.status}
                      </Badge>
                    </div>

                    <div className="space-y-3">
                      <h3 className="font-semibold">Candidates</h3>
                      {candidates.map((candidate, index) => {
                        const totalVotes = getTotalVotes();
                        const percentage =
                          totalVotes > 0
                            ? (Number(candidate.voteCount) / totalVotes) * 100
                            : 0;

                        return (
                          <div key={index} className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="font-medium">{candidate.name}</span>
                              <span className="text-sm text-muted-foreground">
                                {candidate.voteCount.toString()} votes ({percentage.toFixed(1)}%)
                              </span>
                            </div>
                            <div className="w-full bg-secondary rounded-full h-2">
                              <div
                                className="bg-primary h-2 rounded-full transition-all"
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                            {selectedElection.status === 'Live' && walletAddress && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => vote(selectedElection.address, index)}
                                disabled={
                                  alreadyVoted ||
                                  voting === selectedElection.address ||
                                  !isWhitelisted
                                }
                                className="w-full"
                              >
                                {voting === selectedElection.address ? (
                                  <>
                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                    Voting...
                                  </>
                                ) : (
                                  <>
                                    <Vote className="h-4 w-4 mr-2" />
                                    {alreadyVoted
                                      ? "Already voted"
                                      : isWhitelisted
                                      ? `Vote for ${candidate.name}`
                                      : "Not whitelisted"}
                                  </>
                                )}
                              </Button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}

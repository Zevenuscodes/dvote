'use client';
import Sidebar from '@/components/Sidebar';
import { useState } from 'react';
import { getSigner, getFactoryAddress } from '@/lib/ethersClient';
import factoryAbi from '@/lib/contractABI/ElectionFactory.json';
import { ethers } from 'ethers';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Loader2 } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

export default function CreateElection() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [candidates, setCandidates] = useState<string[]>(['', '']);
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  function updateCandidate(i: number, val: string) {
    const arr = [...candidates];
    arr[i] = val;
    setCandidates(arr);
  }

  function addCandidate() {
    setCandidates([...candidates, '']);
  }

  function removeCandidate(index: number) {
    if (candidates.length > 2) {
      setCandidates(candidates.filter((_, i) => i !== index));
    }
  }

  async function create() {
    if (!title || !description || candidates.filter(Boolean).length < 2) {
      toast({
        title: "Validation Error",
        description: "Please fill all fields and add at least 2 candidates",
        variant: "destructive",
      });
      return;
    }

    try {
      setLoading(true);
      toast({
        title: "Connecting wallet...",
        description: "Please approve the connection",
      });

      const signer = await getSigner();
      const factoryAddress = getFactoryAddress();
      const factory = new ethers.Contract(
        factoryAddress,
        factoryAbi as any,
        signer
      );

      const startTs = Math.floor(new Date(start).getTime() / 1000);
      const endTs = Math.floor(new Date(end).getTime() / 1000);

      if (endTs <= startTs) {
        toast({
          title: "Validation Error",
          description: "End time must be after start time",
          variant: "destructive",
        });
        setLoading(false);
        return;
      }

      toast({
        title: "Sending transaction...",
        description: "Please confirm the transaction in MetaMask",
      });

      const tx = await factory.createElection(
        title,
        description,
        candidates.filter(Boolean),
        startTs,
        endTs
      );

      toast({
        title: "Transaction submitted",
        description: "Waiting for confirmation...",
      });

      const receipt = await tx.wait();

      toast({
        title: "Success!",
        description: `Election created! Transaction: ${receipt.hash.slice(0, 10)}...`,
      });

      // Reset form
      setTitle('');
      setDescription('');
      setCandidates(['', '']);
      setStart('');
      setEnd('');
    } catch (e: any) {
      console.error(e);
      toast({
        title: "Error",
        description: e.message || "Failed to create election",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 ml-64 pt-16 p-8 bg-background">
        <div className="max-w-3xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Create Election</CardTitle>
              <CardDescription>
                Create a new decentralized voting election on the blockchain
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  placeholder="Election Title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <textarea
                  id="description"
                  className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  placeholder="Election description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label>Candidates</Label>
                {candidates.map((c, i) => (
                  <div key={i} className="flex gap-2">
                    <Input
                      placeholder={`Candidate ${i + 1}`}
                      value={c}
                      onChange={(e) => updateCandidate(i, e.target.value)}
                    />
                    {candidates.length > 2 && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => removeCandidate(i)}
                      >
                        Remove
                      </Button>
                    )}
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  onClick={addCandidate}
                  className="w-full"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Candidate
                </Button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="start">Start Time</Label>
                  <Input
                    id="start"
                    type="datetime-local"
                    value={start}
                    onChange={(e) => setStart(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="end">End Time</Label>
                  <Input
                    id="end"
                    type="datetime-local"
                    value={end}
                    onChange={(e) => setEnd(e.target.value)}
                  />
                </div>
              </div>

              <Button
                onClick={create}
                className="w-full"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  'Create Election'
                )}
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

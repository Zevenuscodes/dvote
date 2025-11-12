'use client';
import Sidebar from '@/components/Sidebar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3, Clock, CheckCircle2, Vote } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getProvider, getFactoryAddress, verifyContract } from '@/lib/ethersClient';
import factoryAbi from '@/lib/contractABI/ElectionFactory.json';
import electionAbi from '@/lib/contractABI/Election.json';
import { ethers } from 'ethers';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/components/ui/use-toast';

export default function Dashboard() {
  const [stats, setStats] = useState({
    total: 0,
    live: 0,
    closed: 0,
  });
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    async function loadStats() {
      try {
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
        
        let total = addresses.length;
        let live = 0;
        let closed = 0;

        await Promise.all(
          addresses.map(async (addr) => {
            const election = new ethers.Contract(addr, electionAbi as any, provider);
            const [startTime, endTime] = await Promise.all([
              election.startTime(),
              election.endTime(),
            ]);
            
            if (now >= startTime && now <= endTime) {
              live++;
            } else if (now > endTime) {
              closed++;
            }
          })
        );

        setStats({ total, live, closed });
      } catch (error: any) {
        console.error('Error loading stats:', error);
        toast({
          title: "Error",
          description: error.message || "Failed to load statistics. Make sure the contract is deployed.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    }

    loadStats();
  }, [toast]);

  const statCards = [
    {
      title: 'Total Elections',
      value: stats.total,
      icon: Vote,
      description: 'All elections created',
      color: 'text-primary',
    },
    {
      title: 'Live Elections',
      value: stats.live,
      icon: Clock,
      description: 'Currently active',
      color: 'text-blue-400',
    },
    {
      title: 'Closed Elections',
      value: stats.closed,
      icon: CheckCircle2,
      description: 'Completed',
      color: 'text-green-400',
    },
  ];

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 ml-64 pt-16 p-8 bg-background">
        <div className="max-w-7xl mx-auto space-y-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
            <p className="text-muted-foreground">Overview of your voting platform</p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {statCards.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <Card key={index} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                      {stat.title}
                    </CardTitle>
                    <Icon className={`h-4 w-4 ${stat.color}`} />
                  </CardHeader>
                  <CardContent>
                    {loading ? (
                      <Skeleton className="h-8 w-20" />
                    ) : (
                      <div className="text-2xl font-bold">{stat.value}</div>
                    )}
                    <p className="text-xs text-muted-foreground mt-1">
                      {stat.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Use the sidebar to create new elections or manage existing ones.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

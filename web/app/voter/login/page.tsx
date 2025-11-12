'use client';
import { auth, googleProvider, db } from '@/lib/firebase';
import { signInWithPopup } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Chrome } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import Link from 'next/link';
import WalletConnectButton from '@/components/WalletConnectButton';
import Navbar from '@/components/Navbar';

export default function VoterLogin() {
  const router = useRouter();
  const { toast } = useToast();

  async function loginGoogle() {
    try {
      const userCredential = await signInWithPopup(auth, googleProvider);
      const user = userCredential.user;

      // Check if user exists, if not create voter user
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (!userDoc.exists()) {
        await setDoc(doc(db, 'users', user.uid), {
          email: user.email,
          role: 'voter',
          createdAt: new Date().toISOString(),
        });
      }

      toast({
        title: "Success",
        description: "Logged in successfully",
      });

      router.push('/voter/dashboard');
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message || "Failed to login with Google",
        variant: "destructive",
      });
    }
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="min-h-screen pt-16 flex items-center justify-center bg-gradient-to-br from-background via-background to-primary/5 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold">Voter Login</CardTitle>
          <CardDescription>
            Sign in with Google to participate in elections
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button
            onClick={loginGoogle}
            className="w-full gap-2"
            size="lg"
          >
            <Chrome className="h-5 w-5" />
            Sign in with Google
          </Button>

          <div className="pt-4 border-t">
            <p className="text-sm text-muted-foreground mb-2">
              Connect your MetaMask wallet to vote
            </p>
            <WalletConnectButton />
          </div>

          <div className="text-center text-sm">
            <Link href="/" className="text-primary hover:underline">
              Back to home
            </Link>
          </div>
        </CardContent>
      </Card>
      </main>
    </div>
  );
}

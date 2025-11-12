'use client';
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Shield, Users, ArrowRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import BackgroundCubes from "@/components/BackgroundCubes";
import Aurora from "@/components/Aurora";
import GridBackground from "@/components/GridBackground";
import LiquidEther from "@/components/LiquidEther";

export default function Page() {
  return (
    <div className="min-h-screen relative">
      <Navbar />
      {/* Full-page LiquidEther background */}
      <div className="absolute inset-0 -z-10">
        <LiquidEther
          colors={['#00E5FF', '#7C4DFF', '#FF6BD6']}
          mouseForce={54}
          cursorSize={220}
          isViscous={false}
          viscous={30}
          iterationsViscous={32}
          iterationsPoisson={32}
          resolution={0.5}
          isBounce={false}
          autoDemo={true}
          autoSpeed={0.5}
          autoIntensity={2.2}
          takeoverDuration={0.25}
          autoResumeDelay={3000}
          autoRampDuration={0.6}
        />        
      </div>
      {/* Darkening overlay above backgrounds, below content */}
      <div className="absolute inset-0 z-0 pointer-events-none bg-black/5" />
      <Aurora />
      <GridBackground />
      <BackgroundCubes />
      <main className="relative z-10 min-h-screen pt-16 bg-gradient-to-br from-background via-background to-primary/10">
      <div className="container mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-emerald-400 via-cyan-400 to-violet-400 bg-clip-text text-transparent drop-shadow-[0_0_20px_rgba(16,185,129,0.25)]">
              DVote
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto">
              Transparent. Secure. Blockchain-powered elections.
            </p>
          </div>

          <Card className="mt-12 backdrop-blur-md bg-card/80 border-primary/20 shadow-2xl">
            <CardHeader>
              <CardTitle className="text-2xl">Get Started</CardTitle>
              <CardDescription>
                Choose your role to access the voting platform
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Link href="/admin/login" className="block">
                <Button size="lg" variant="gradient" className="w-full md:w-auto gap-2 group">
                  <Shield className="h-5 w-5" />
                  Admin Login
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link href="/voter/login" className="block">
                <Button size="lg" variant="outline" className="w-full md:w-auto gap-2 group">
                  <Users className="h-5 w-5" />
                  Voter Login
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
        </div>
      </main>
    </div>
  );
}

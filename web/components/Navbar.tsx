'use client';
import Link from "next/link";
import WalletConnectButton from "@/components/WalletConnectButton";
import { Vote } from "lucide-react";
import GooeyNav from "@/components/GooeyNav";

export default function Navbar() {
  const navItems = [
    { label: "Home", href: "/" },
    { label: "Voter", href: "/voter/dashboard" },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 h-20 flex items-center gap-6">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl hover:text-primary transition-colors whitespace-nowrap">
          <Vote className="h-6 w-6 text-primary" />
          <span>DVoting</span>
        </Link>
        <div className="flex flex-1 justify-center">
          <GooeyNav
            items={navItems}
            particleCount={14}
            particleDistances={[70, 12]}
            particleR={90}
            animationTime={550}
            timeVariance={260}
            colors={[1, 2, 3, 4, 2, 3, 1, 4]}
          />
        </div>
        <div className="flex items-center gap-4">
          <WalletConnectButton />
        </div>
      </div>
    </nav>
  );
}

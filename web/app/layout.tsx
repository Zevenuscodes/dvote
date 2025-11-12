import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "../styles/globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ClientErrorBoundary } from "@/components/ClientErrorBoundary";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "DVoting - Decentralized Voting Platform",
  description: "Transparent. Secure. Blockchain-powered elections.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body className="min-h-screen font-sans antialiased" suppressHydrationWarning>
        <ClientErrorBoundary>
          {children}
          <Toaster />
        </ClientErrorBoundary>
      </body>
    </html>
  );
}

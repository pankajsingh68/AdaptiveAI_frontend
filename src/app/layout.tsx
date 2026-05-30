import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { HumanStateProvider } from "@/contexts/HumanStateContext";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "PulseCompanion - Adaptive AI Intelligence Layer",
  description: "Human-state-aware adaptive AI orchestration system",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <HumanStateProvider>
          {children}
        </HumanStateProvider>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Inter, Geist } from "next/font/google";
import localFont from "next/font/local";
import { cn } from "@/lib/utils";
import { Suspense } from "react";
import ShellLayout from "@/components/ShellLayout";
import "./globals.css";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const monaSans = localFont({
  src: "./Mona-Sans.woff2",
  variable: "--font-mona-sans",
  display: "swap",
  weight: "200 900",
});

const inter = Inter({ subsets: ["latin"], weight: ["300", "400", "500", "600", "700", "800"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Studio Intelligence — Audience Intelligence Platform",
  description: "Creator Pro Dashboard — Real-time audience sentiment and trend tracking.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html className={cn("dark", "font-sans", geist.variable)} lang="en" suppressHydrationWarning>
      <body className={cn(
        "h-screen overflow-hidden selection:bg-primary-container selection:text-on-primary-container antialiased font-body",
        inter.variable,
        monaSans.variable
      )}>
        <Suspense fallback={null}>
          <ShellLayout>{children}</ShellLayout>
        </Suspense>
      </body>
    </html>
  );
}

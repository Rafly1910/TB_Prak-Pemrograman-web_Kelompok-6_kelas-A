import type { Metadata } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Providers from "@/components/providers";
import Navbar from "@/components/navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Seminar Hub",
  description: "Platform manajemen event dan tiket seminar",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Providers>
          <Suspense
            fallback={
              <div className="h-14 border-b bg-background/90 backdrop-blur" />
            }
          >
            <Navbar />
          </Suspense>
          <div className="flex flex-1 flex-col">{children}</div>
          <footer className="border-t py-6 text-center text-xs text-muted-foreground">
            Seminar Hub — Tugas Besar Pemrograman Web, Kelompok 6 Kelas A
          </footer>
        </Providers>
      </body>
    </html>
  );
}

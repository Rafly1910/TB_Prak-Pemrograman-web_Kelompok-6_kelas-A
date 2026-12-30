"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { CalendarDays, LogIn, Ticket, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/events", label: "Katalog Event" },
  { href: "/my-tickets", label: "Tiket Saya" },
];

export default function Navbar() {
  const { data: session, status } = useSession();
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-4 px-4">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <CalendarDays className="size-5" />
          <span>Seminar Hub</span>
        </Link>

        <nav className="flex items-center gap-1 text-sm">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-md px-2.5 py-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                pathname === item.href && "bg-muted text-foreground",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {status === "loading" ? (
            <span className="text-sm text-muted-foreground">Memuat…</span>
          ) : session?.user ? (
            <>
              <span className="hidden text-sm text-muted-foreground sm:inline">
                Hai, {session.user.name}
              </span>
              <Button variant="outline" size="sm" asChild>
                <Link href="/my-tickets">
                  <Ticket data-icon="inline-start" />
                  Tiket
                </Link>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => signOut({ callbackUrl: "/" })}
              >
                Keluar
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/auth/login">
                  <LogIn data-icon="inline-start" />
                  Masuk
                </Link>
              </Button>
              <Button size="sm" asChild>
                <Link href="/auth/register">
                  <UserPlus data-icon="inline-start" />
                  Daftar
                </Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

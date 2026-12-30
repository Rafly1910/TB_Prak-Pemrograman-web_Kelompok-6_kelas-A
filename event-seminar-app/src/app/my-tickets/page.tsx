import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { CalendarDays, Ticket } from "lucide-react";
import ETicket from "@/components/e-ticket";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getMyTickets } from "@/lib/queries/registration";
import { requireUser } from "@/lib/session";

async function TicketList() {
  // Wajib: baca sesi hanya saat request, bukan ketika halaman di-prerender.
  await connection();

  const user = await requireUser();
  const tickets = await getMyTickets(user.id);

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Tiket Saya</CardTitle>
          <CardDescription>
            Semua e-ticket dari seminar yang Anda ikuti, diurutkan dari jadwal
            terdekat.
          </CardDescription>
        </CardHeader>
      </Card>

      {tickets.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-14 text-center">
            <Ticket className="size-8 text-muted-foreground" />
            <div className="flex flex-col gap-1">
              <p className="text-sm font-medium">Belum ada tiket</p>
              <p className="max-w-sm text-sm text-muted-foreground">
                Tiket akan muncul di sini setelah Anda mendaftar ke sebuah
                seminar.
              </p>
            </div>
            <Button asChild className="mt-1">
              <Link href="/events">
                <CalendarDays data-icon="inline-start" />
                Jelajahi Katalog Event
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {tickets.map((ticket) => (
            <div key={ticket.id} className="flex flex-col gap-2">
              <ETicket
                ticketCode={ticket.ticketCode}
                peserta={user.name ?? "Peserta"}
                eventTitle={ticket.event.title}
                speaker={ticket.event.speaker}
                location={ticket.event.location}
                startsAt={ticket.event.startsAt}
                endsAt={ticket.event.endsAt}
                status={ticket.status}
                compact
              />
              <Button variant="ghost" size="sm" asChild>
                <Link href={`/events/${ticket.event.slug}`}>
                  Lihat detail seminar
                </Link>
              </Button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

function TicketListSkeleton() {
  return (
    <>
      <Card>
        <CardHeader>
          <div className="h-6 w-40 animate-pulse rounded bg-muted" />
          <div className="h-3 w-2/3 animate-pulse rounded bg-muted" />
        </CardHeader>
      </Card>
      <div className="grid gap-4 md:grid-cols-2">
        {Array.from({ length: 2 }).map((_, index) => (
          <Card key={index}>
            <CardContent className="flex flex-col gap-3 py-6">
              <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
              <div className="h-16 w-full animate-pulse rounded bg-muted" />
              <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
              <div className="h-3 w-2/3 animate-pulse rounded bg-muted" />
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}

export default function MyTicketsPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-8">
      <Suspense fallback={<TicketListSkeleton />}>
        <TicketList />
      </Suspense>
    </main>
  );
}

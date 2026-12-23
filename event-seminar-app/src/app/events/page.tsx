import { Suspense } from "react";
import EventCard from "@/components/event-card";
import { Card, CardContent } from "@/components/ui/card";
import { getEvents } from "@/lib/queries/event";

async function EventGrid() {
  const events = await getEvents();

  if (events.length === 0) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-sm text-muted-foreground">
          Belum ada event yang tersedia saat ini.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {events.map((event) => (
        <EventCard key={event.id} event={event} />
      ))}
    </div>
  );
}

function EventGridSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <Card key={index}>
          <CardContent className="flex flex-col gap-3 py-6">
            <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
            <div className="h-3 w-full animate-pulse rounded bg-muted" />
            <div className="h-3 w-2/3 animate-pulse rounded bg-muted" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function EventsPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-8">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Katalog Event</h1>
        <p className="text-sm text-muted-foreground">
          Pilih seminar yang ingin Anda ikuti, lalu daftar untuk mendapatkan
          e-ticket.
        </p>
      </header>

      <Suspense fallback={<EventGridSkeleton />}>
        <EventGrid />
      </Suspense>
    </main>
  );
}

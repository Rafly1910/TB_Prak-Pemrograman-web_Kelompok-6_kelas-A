import { Suspense } from "react";
import EventCard from "@/components/event-card";
import EventFilters from "@/components/event-filters";
import { Card, CardContent } from "@/components/ui/card";
import { getEvents, parseEventFilters } from "@/lib/queries/event";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

async function EventGrid({ searchParams }: { searchParams: SearchParams }) {
  const filters = parseEventFilters(await searchParams);
  const events = await getEvents(filters);

  if (events.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-2 py-12 text-center">
          <p className="text-sm font-medium">Tidak ada event yang cocok</p>
          <p className="max-w-sm text-sm text-muted-foreground">
            {filters.q || filters.status
              ? "Coba ubah kata kunci pencarian atau pilih status acara yang lain."
              : "Belum ada event yang tersedia saat ini."}
          </p>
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
            <div className="h-8 w-full animate-pulse rounded bg-muted" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function EventsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-8">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Katalog Event</h1>
        <p className="text-sm text-muted-foreground">
          Cari seminar berdasarkan judul, narasumber, atau status acara.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="h-[86px] animate-pulse rounded-xl bg-muted" />
        }
      >
        <EventFilters />
      </Suspense>

      <Suspense fallback={<EventGridSkeleton />}>
        <EventGrid searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

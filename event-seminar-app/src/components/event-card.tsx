import Link from "next/link";
import { CalendarClock, MapPin, Ticket, User } from "lucide-react";
import EventStatusBadge from "@/components/event-status-badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatJam, formatRupiah, formatTanggalSingkat } from "@/lib/format";
import type { EventListItem } from "@/lib/queries/event";
import { cn } from "@/lib/utils";

export default function EventCard({ event }: { event: EventListItem }) {
  const habis = event.sisaKuota === 0;
  const persenTerisi = Math.min(
    Math.round((event.terdaftar / Math.max(event.capacity, 1)) * 100),
    100,
  );

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <CardTitle className="line-clamp-2">{event.title}</CardTitle>
          <EventStatusBadge status={event.status} />
        </div>
        <CardDescription className="line-clamp-2">
          {event.description}
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-2 text-sm text-muted-foreground">
        <p className="flex items-center gap-2">
          <User className="size-4 shrink-0" />
          <span className="truncate">{event.speaker}</span>
        </p>
        <p className="flex items-center gap-2">
          <CalendarClock className="size-4 shrink-0" />
          <span>
            {formatTanggalSingkat(event.startsAt)} · {formatJam(event.startsAt)}–
            {formatJam(event.endsAt)}
          </span>
        </p>
        <p className="flex items-center gap-2">
          <MapPin className="size-4 shrink-0" />
          <span className="truncate">{event.location}</span>
        </p>

        <div className="mt-2 flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className={cn(habis && "font-medium text-destructive")}>
              {habis ? "Kuota penuh" : `Sisa ${event.sisaKuota} kuota`}
            </span>
            <span>{persenTerisi}% terisi</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className={cn(
                "h-full rounded-full transition-all",
                habis ? "bg-destructive" : "bg-primary",
              )}
              style={{ width: `${persenTerisi}%` }}
            />
          </div>
        </div>
      </CardContent>

      <CardFooter className="justify-between gap-2">
        <span className="text-sm font-medium">
          {formatRupiah(event.price)}
        </span>
        <Button size="sm" asChild>
          <Link href={`/events/${event.slug}`}>
            <Ticket data-icon="inline-start" />
            Lihat Detail
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}

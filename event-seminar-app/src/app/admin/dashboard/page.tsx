import Link from "next/link";
import { connection } from "next/server";
import { CalendarDays, ImageIcon, Pencil, Plus, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatJam, formatTanggalSingkat } from "@/lib/format";
import EventStatusBadge from "@/components/event-status-badge";
import DeleteEventButton from "@/components/admin/DeleteEventButton";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default async function AdminDashboardPage() {
  await connection();

  const [events, upcomingEvents] = await Promise.all([
    prisma.event.findMany({
      orderBy: { startsAt: "desc" },
      include: {
        _count: {
          select: { registrations: { where: { status: "CONFIRMED" } } },
        },
      },
    }),
    prisma.event.count({
      where: {
        status: "UPCOMING",
        startsAt: { gt: new Date() },
      },
    }),
  ]);

  const totalEvents = events.length;
  const totalRegistrations = events.reduce(
    (sum, event) => sum + event._count.registrations,
    0,
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Dashboard Panitia
          </h1>
          <p className="text-sm text-muted-foreground">
            Kelola event seminar, poster, kuota, dan pantau jumlah pendaftar.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/events/new">
            <Plus data-icon="inline-start" />
            Tambah Event
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <CalendarDays className="size-4" />
              Total Event
            </CardDescription>
            <CardTitle className="text-3xl">{totalEvents}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <Users className="size-4" />
              Total Pendaftar Aktif
            </CardDescription>
            <CardTitle className="text-3xl">{totalRegistrations}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <CalendarDays className="size-4" />
              Event Akan Datang
            </CardDescription>
            <CardTitle className="text-3xl">{upcomingEvents}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Daftar Event</CardTitle>
          <CardDescription>
            Menampilkan seluruh seminar yang tersimpan di sistem.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {events.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-10 text-center text-sm text-muted-foreground">
              <p>Belum ada event yang dibuat.</p>
              <Button size="sm" asChild>
                <Link href="/admin/events/new">
                  <Plus data-icon="inline-start" />
                  Buat Event Pertama
                </Link>
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">Poster</TableHead>
                  <TableHead>Judul</TableHead>
                  <TableHead>Tanggal</TableHead>
                  <TableHead>Lokasi</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Terdaftar / Kuota</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {events.map((event) => (
                  <TableRow key={event.id}>
                    <TableCell>
                      {event.posterUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={event.posterUrl}
                          alt={`Poster ${event.title}`}
                          className="h-10 w-10 rounded object-cover"
                        />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded bg-muted text-muted-foreground">
                          <ImageIcon className="size-4" />
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{event.title}</div>
                      <div className="text-xs text-muted-foreground">
                        {event.speaker}
                      </div>
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-sm">
                      <div>{formatTanggalSingkat(event.startsAt)}</div>
                      <div className="text-xs text-muted-foreground">
                        {formatJam(event.startsAt)}–{formatJam(event.endsAt)} WIB
                      </div>
                    </TableCell>
                    <TableCell className="max-w-[180px] truncate text-sm">
                      {event.location}
                    </TableCell>
                    <TableCell>
                      <EventStatusBadge status={event.status} />
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {event._count.registrations} / {event.capacity}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/admin/events/${event.id}/edit`}>
                            <Pencil data-icon="inline-start" />
                            Edit
                          </Link>
                        </Button>
                        <DeleteEventButton id={event.id} title={event.title} />
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

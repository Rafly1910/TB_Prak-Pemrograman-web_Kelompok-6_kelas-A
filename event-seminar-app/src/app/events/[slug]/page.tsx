import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarClock, MapPin, User, Users } from "lucide-react";
import DaftarButton from "@/components/daftar-button";
import ETicket from "@/components/e-ticket";
import EventStatusBadge from "@/components/event-status-badge";
import QuotaBar from "@/components/quota-bar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  formatJam,
  formatRupiah,
  formatTanggal,
  formatTanggalSingkat,
} from "@/lib/format";
import { getEventBySlug } from "@/lib/queries/event";
import { getRegistrationForUser } from "@/lib/queries/registration";
import { getCurrentUser } from "@/lib/session";

type Params = Promise<{ slug: string }>;

async function EventDetail({ slug }: { slug: string }) {
  const event = await getEventBySlug(slug);

  if (!event) notFound();

  const user = await getCurrentUser();
  const pendaftaran = user
    ? await getRegistrationForUser(user.id, event.id)
    : null;
  const sudahTerdaftar = Boolean(pendaftaran);

  const alasanTutup =
    event.status === "CANCELLED"
      ? "Event ini dibatalkan."
      : event.status === "COMPLETED"
        ? "Event ini sudah selesai."
        : event.sisaKuota === 0
          ? "Kuota event ini sudah penuh."
          : event.startsAt.getTime() <= Date.now()
            ? "Pendaftaran sudah ditutup karena acara sudah dimulai."
            : null;

  return (
    <div className="flex flex-col gap-6">
      <Button variant="ghost" size="sm" asChild className="-ml-2 self-start">
        <Link href="/events">
          <ArrowLeft data-icon="inline-start" />
          Kembali ke katalog
        </Link>
      </Button>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <CardTitle className="text-xl">{event.title}</CardTitle>
              <EventStatusBadge status={event.status} />
            </div>
            <CardDescription>Narasumber: {event.speaker}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
              {event.description}
            </p>

            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div className="flex items-start gap-2">
                <CalendarClock className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div>
                  <dt className="text-muted-foreground">Jadwal</dt>
                  <dd>
                    {formatTanggal(event.startsAt)}
                    <br />
                    {formatJam(event.startsAt)}–{formatJam(event.endsAt)} WIB
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div>
                  <dt className="text-muted-foreground">Lokasi</dt>
                  <dd>{event.location}</dd>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <User className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div>
                  <dt className="text-muted-foreground">Narasumber</dt>
                  <dd>{event.speaker}</dd>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Users className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div>
                  <dt className="text-muted-foreground">Peserta terdaftar</dt>
                  <dd>
                    {event.terdaftar} dari {event.capacity} peserta
                  </dd>
                </div>
              </div>
            </dl>
          </CardContent>
        </Card>

        <div className="flex h-fit flex-col gap-4">
          {pendaftaran ? (
            <div className="flex flex-col gap-2">
              <h2 className="text-base font-semibold">Tiket Anda</h2>
              <ETicket
                ticketCode={pendaftaran.ticketCode}
                peserta={user?.name ?? "Peserta"}
                eventTitle={event.title}
                eventSlug={event.slug}
                speaker={event.speaker}
                location={event.location}
                startsAt={event.startsAt}
                endsAt={event.endsAt}
                status={pendaftaran.status}
              />
              <Button variant="outline" size="sm" asChild>
                <Link href="/my-tickets">Lihat semua tiket saya</Link>
              </Button>
            </div>
          ) : null}

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Pendaftaran</CardTitle>
              <CardDescription>
                Daftar sekarang untuk mengamankan kursi Anda.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex items-baseline justify-between">
                <span className="text-sm text-muted-foreground">Biaya</span>
                <span className="text-lg font-semibold">
                  {formatRupiah(event.price)}
                </span>
              </div>

              <QuotaBar
                terdaftar={event.terdaftar}
                capacity={event.capacity}
                sisaKuota={event.sisaKuota}
              />

              <p className="text-xs text-muted-foreground">
                Ditutup pada {formatTanggalSingkat(event.startsAt)}
              </p>
            </CardContent>
            <CardFooter className="flex-col items-stretch gap-2">
              <DaftarButton
                eventId={event.id}
                slug={event.slug}
                isLoggedIn={Boolean(user)}
                sudahTerdaftar={sudahTerdaftar}
                ditutup={event.ditutup}
              />
              {alasanTutup ? (
                <p className="text-center text-xs text-muted-foreground">
                  {alasanTutup}
                </p>
              ) : null}
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
      <Card>
        <CardContent className="flex flex-col gap-3 py-6">
          <div className="h-6 w-2/3 animate-pulse rounded bg-muted" />
          <div className="h-3 w-full animate-pulse rounded bg-muted" />
          <div className="h-3 w-5/6 animate-pulse rounded bg-muted" />
          <div className="h-3 w-4/6 animate-pulse rounded bg-muted" />
        </CardContent>
      </Card>
      <Card>
        <CardContent className="flex flex-col gap-3 py-6">
          <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
          <div className="h-8 w-full animate-pulse rounded bg-muted" />
          <div className="h-8 w-full animate-pulse rounded bg-muted" />
        </CardContent>
      </Card>
    </div>
  );
}

async function EventDetailRoute({ params }: { params: Params }) {
  const { slug } = await params;
  return <EventDetail slug={slug} />;
}

export default function EventDetailPage({ params }: { params: Params }) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-8">
      <Suspense fallback={<DetailSkeleton />}>
        <EventDetailRoute params={params} />
      </Suspense>
    </main>
  );
}

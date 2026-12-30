import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-6 px-4 py-24 text-center">
      <span className="inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
        <CalendarDays className="size-3.5" />
        Platform Seminar & E-Ticket
      </span>

      <h1 className="max-w-xl text-4xl font-semibold tracking-tight">
        Temukan seminar, daftar sekali, dapatkan e-ticket Anda
      </h1>

      <p className="max-w-lg text-muted-foreground">
        Seminar Hub memudahkan peserta menelusuri katalog event, melihat sisa
        kuota secara langsung, mendaftar dengan validasi otomatis, dan menyimpan
        tiket digital yang siap ditunjukkan di lokasi acara.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button size="lg" asChild>
          <Link href="/events">Lihat Katalog Event</Link>
        </Button>
        <Button size="lg" variant="outline" asChild>
          <Link href="/auth/register">Buat Akun Peserta</Link>
        </Button>
      </div>
    </main>
  );
}

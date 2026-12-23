import Link from "next/link";
import { CalendarX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function EventNotFound() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 items-center justify-center px-4 py-16">
      <Card className="w-full">
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <CalendarX className="size-10 text-muted-foreground" />
          <h1 className="text-lg font-semibold">Event tidak ditemukan</h1>
          <p className="max-w-sm text-sm text-muted-foreground">
            Seminar yang Anda cari mungkin sudah dihapus atau tautannya salah.
          </p>
          <Button asChild className="mt-2">
            <Link href="/events">Kembali ke Katalog</Link>
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}

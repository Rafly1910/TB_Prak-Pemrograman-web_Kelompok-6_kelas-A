"use client";

import { useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Ticket } from "lucide-react";
import { toast } from "sonner";
import { daftarEvent } from "@/actions/event";
import { Button } from "@/components/ui/button";

export default function DaftarButton({
  eventId,
  slug,
  isLoggedIn,
  sudahTerdaftar,
  ditutup,
}: {
  eventId: string;
  slug: string;
  isLoggedIn: boolean;
  sudahTerdaftar: boolean;
  ditutup: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  if (!isLoggedIn) {
    return (
      <Button asChild className="w-full">
        <Link href={`/auth/login?callbackUrl=/events/${slug}`}>
          <Ticket data-icon="inline-start" />
          Masuk untuk Mendaftar
        </Link>
      </Button>
    );
  }

  if (sudahTerdaftar) {
    return (
      <div className="flex flex-col gap-1.5">
        <Button disabled className="w-full">
          <CheckCircle2 data-icon="inline-start" />
          Anda sudah terdaftar
        </Button>
        <Link
          href="/my-tickets"
          className="text-center text-xs font-medium text-foreground underline-offset-4 hover:underline"
        >
          Lihat tiket saya
        </Link>
      </div>
    );
  }

  function onClick() {
    startTransition(async () => {
      const result = await daftarEvent(eventId);

      if (result.ok) {
        toast.success("Pendaftaran berhasil", {
          description: result.message,
        });
        router.refresh();
        return;
      }

      toast.error("Pendaftaran gagal", { description: result.message });
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-1.5">
      <Button
        onClick={onClick}
        disabled={isPending || ditutup}
        className="w-full"
      >
        <Ticket data-icon="inline-start" />
        {isPending ? "Memproses…" : "Daftar Sekarang"}
      </Button>
      {ditutup ? (
        <p className="text-center text-xs text-muted-foreground">
          Pendaftaran untuk event ini sudah ditutup.
        </p>
      ) : null}
    </div>
  );
}

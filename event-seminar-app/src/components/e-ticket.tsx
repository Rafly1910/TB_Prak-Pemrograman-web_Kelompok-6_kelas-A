"use client";

import { useState } from "react";
import { Check, Copy, Ticket } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { formatJam, formatTanggalSingkat } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function ETicket({
  ticketCode,
  peserta,
  eventTitle,
  eventSlug,
  speaker,
  location,
  startsAt,
  endsAt,
  status = "CONFIRMED",
  compact = false,
}: {
  ticketCode: string;
  peserta: string;
  eventTitle: string;
  eventSlug?: string;
  speaker: string;
  location: string;
  startsAt: Date;
  endsAt: Date;
  status?: "CONFIRMED" | "CANCELLED" | "ATTENDED";
  compact?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(ticketCode);
      setCopied(true);
      toast.success("Kode tiket disalin");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Gagal menyalin", {
        description: "Salin kode secara manual.",
      });
    }
  }

  const statusLabel =
    status === "CANCELLED"
      ? "Dibatalkan"
      : status === "ATTENDED"
        ? "Sudah hadir"
        : "Terkonfirmasi";

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl border bg-card",
        status === "CANCELLED" && "opacity-70",
      )}
    >
      <div className="flex flex-col gap-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Ticket className="size-3.5" />
              E-Ticket
            </span>
            <h3 className="truncate text-base font-semibold">{eventTitle}</h3>
          </div>
          <span
            className={cn(
              "shrink-0 rounded-full px-2 py-0.5 text-xs font-medium",
              status === "CANCELLED"
                ? "bg-destructive/10 text-destructive"
                : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
            )}
          >
            {statusLabel}
          </span>
        </div>

        <div className="rounded-lg border border-dashed bg-muted/40 px-4 py-3">
          <p className="text-xs text-muted-foreground">Kode tiket</p>
          <div className="mt-1 flex items-center justify-between gap-2">
            <code className="text-xl font-bold tracking-[0.18em] tabular-nums sm:text-2xl">
              {ticketCode}
            </code>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={onCopy}
              aria-label="Salin kode tiket"
            >
              {copied ? (
                <Check data-icon="inline-start" />
              ) : (
                <Copy data-icon="inline-start" />
              )}
              {copied ? "Tersalin" : "Salin"}
            </Button>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
          <div className="col-span-2">
            <dt className="text-xs text-muted-foreground">Peserta</dt>
            <dd className="font-medium">{peserta}</dd>
          </div>
          {!compact ? (
            <div className="col-span-2">
              <dt className="text-xs text-muted-foreground">Narasumber</dt>
              <dd>{speaker}</dd>
            </div>
          ) : null}
          <div>
            <dt className="text-xs text-muted-foreground">Tanggal</dt>
            <dd>{formatTanggalSingkat(startsAt)}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Waktu</dt>
            <dd>
              {formatJam(startsAt)}–{formatJam(endsAt)} WIB
            </dd>
          </div>
          <div className="col-span-2">
            <dt className="text-xs text-muted-foreground">Lokasi</dt>
            <dd className="truncate">{location}</dd>
          </div>
        </dl>
      </div>

      {eventSlug ? (
        <div className="border-t bg-muted/30 px-5 py-2 text-center text-xs text-muted-foreground">
          Tunjukkan kode ini di meja registrasi acara.
        </div>
      ) : null}
    </div>
  );
}

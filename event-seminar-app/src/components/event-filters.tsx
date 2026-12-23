"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { eventStatusLabel } from "@/lib/format";

const statusOptions = [
  { value: "UPCOMING", label: eventStatusLabel.UPCOMING },
  { value: "ONGOING", label: eventStatusLabel.ONGOING },
  { value: "COMPLETED", label: eventStatusLabel.COMPLETED },
  { value: "CANCELLED", label: eventStatusLabel.CANCELLED },
];

export default function EventFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const currentQ = searchParams.get("q") ?? "";
  const currentStatus = searchParams.get("status") ?? "";
  const [q, setQ] = useState(currentQ);
  const [status, setStatus] = useState(currentStatus);

  useEffect(() => {
    setQ(currentQ);
    setStatus(currentStatus);
  }, [currentQ, currentStatus]);

  function applyFilters(nextQ: string, nextStatus: string) {
    const params = new URLSearchParams();
    if (nextQ.trim()) params.set("q", nextQ.trim());
    if (nextStatus) params.set("status", nextStatus);

    const query = params.toString();
    startTransition(() => {
      router.replace(query ? `/events?${query}` : "/events", { scroll: false });
    });
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    applyFilters(q, status);
  }

  function onReset() {
    setQ("");
    setStatus("");
    applyFilters("", "");
  }

  const hasFilter = Boolean(currentQ || currentStatus);

  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-col gap-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10 sm:flex-row sm:items-end"
    >
      <div className="flex flex-1 flex-col gap-1.5">
        <Label htmlFor="q">Cari seminar</Label>
        <Input
          id="q"
          name="q"
          value={q}
          onChange={(event) => setQ(event.target.value)}
          placeholder="Judul atau nama narasumber…"
        />
      </div>

      <div className="flex flex-col gap-1.5 sm:w-48">
        <Label htmlFor="status">Status acara</Label>
        <select
          id="status"
          name="status"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
        >
          <option value="">Semua status</option>
          {statusOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-2">
        <Button type="submit" disabled={isPending}>
          <Search data-icon="inline-start" />
          {isPending ? "Mencari…" : "Cari"}
        </Button>
        {hasFilter ? (
          <Button type="button" variant="outline" onClick={onReset}>
            <X data-icon="inline-start" />
            Reset
          </Button>
        ) : null}
      </div>
    </form>
  );
}

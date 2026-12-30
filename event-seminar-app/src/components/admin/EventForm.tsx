"use client";

import { useActionState, useEffect } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  createEvent,
  updateEvent,
  type EventState,
} from "@/actions/event";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export type EventFormData = {
  id: string;
  title: string;
  description: string;
  speaker: string;
  location: string;
  startsAt: Date;
  endsAt: Date;
  capacity: number;
  price: number;
  status: "UPCOMING" | "ONGOING" | "COMPLETED" | "CANCELLED";
  posterUrl: string | null;
};

function toLocalDateTimeInput(date: Date) {
  const offsetMs = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
}

const initialState: EventState = {};

export default function EventForm({ event }: { event?: EventFormData }) {
  const isEdit = Boolean(event);
  const action = event ? updateEvent.bind(null, event.id) : createEvent;
  const [state, formAction, isPending] = useActionState(action, initialState);

  useEffect(() => {
    if (state.message) {
      toast.error(state.message);
    }
  }, [state]);

  return (
    <Card className="mx-auto w-full max-w-2xl">
      <CardHeader>
        <CardTitle>{isEdit ? "Edit Event" : "Tambah Event Baru"}</CardTitle>
        <CardDescription>
          {isEdit
            ? "Perbarui informasi seminar. Kosongkan poster jika tidak ingin mengganti."
            : "Lengkapi detail seminar yang akan dibuka untuk pendaftaran peserta."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          action={formAction}
          encType="multipart/form-data"
          className="flex flex-col gap-4"
        >
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="title">Judul Event</Label>
            <Input
              id="title"
              name="title"
              defaultValue={event?.title ?? ""}
              placeholder="Contoh: Seminar AI untuk Mahasiswa"
              required
            />
            <FieldError errors={state.errors?.title} />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="description">Deskripsi</Label>
            <Textarea
              id="description"
              name="description"
              rows={5}
              defaultValue={event?.description ?? ""}
              placeholder="Jelaskan materi, tujuan, dan sasaran peserta seminar..."
              required
            />
            <FieldError errors={state.errors?.description} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="speaker">Narasumber</Label>
              <Input
                id="speaker"
                name="speaker"
                defaultValue={event?.speaker ?? ""}
                placeholder="Dr. Andi Prasetyo"
                required
              />
              <FieldError errors={state.errors?.speaker} />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="location">Lokasi / Tautan</Label>
              <Input
                id="location"
                name="location"
                defaultValue={event?.location ?? ""}
                placeholder="Aula Gedung A / Zoom"
                required
              />
              <FieldError errors={state.errors?.location} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="startsAt">Waktu Mulai</Label>
              <Input
                id="startsAt"
                name="startsAt"
                type="datetime-local"
                defaultValue={
                  event ? toLocalDateTimeInput(new Date(event.startsAt)) : ""
                }
                required
              />
              <FieldError errors={state.errors?.startsAt} />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="endsAt">Waktu Selesai</Label>
              <Input
                id="endsAt"
                name="endsAt"
                type="datetime-local"
                defaultValue={
                  event ? toLocalDateTimeInput(new Date(event.endsAt)) : ""
                }
                required
              />
              <FieldError errors={state.errors?.endsAt} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="capacity">Kuota Peserta</Label>
              <Input
                id="capacity"
                name="capacity"
                type="number"
                min={1}
                max={10000}
                defaultValue={event?.capacity ?? 50}
                required
              />
              <FieldError errors={state.errors?.capacity} />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="price">Biaya (Rp)</Label>
              <Input
                id="price"
                name="price"
                type="number"
                min={0}
                defaultValue={event?.price ?? 0}
                required
              />
              <FieldError errors={state.errors?.price} />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="status">Status</Label>
              <select
                id="status"
                name="status"
                defaultValue={event?.status ?? "UPCOMING"}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="UPCOMING">Akan Datang</option>
                <option value="ONGOING">Berlangsung</option>
                <option value="COMPLETED">Selesai</option>
                <option value="CANCELLED">Dibatalkan</option>
              </select>
              <FieldError errors={state.errors?.status} />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="poster">Poster Event (opsional)</Label>
            {event?.posterUrl ? (
              <div className="mb-1 flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={event.posterUrl}
                  alt={`Poster ${event.title}`}
                  className="h-20 w-20 rounded-md border object-cover"
                />
                <p className="text-xs text-muted-foreground">
                  Poster saat ini. Unggah file baru untuk menggantinya.
                </p>
              </div>
            ) : null}
            <Input
              id="poster"
              name="poster"
              type="file"
              accept="image/jpeg,image/png,image/webp"
            />
            <p className="text-xs text-muted-foreground">
              Format JPG, PNG, atau WEBP. Maksimal 2 MB.
            </p>
            <FieldError errors={state.errors?.poster} />
          </div>

          {state.message ? (
            <p className="text-sm text-destructive" role="alert">
              {state.message}
            </p>
          ) : null}

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button type="button" variant="outline" asChild>
              <Link href="/admin/dashboard">Batal</Link>
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending
                ? "Menyimpan…"
                : isEdit
                  ? "Simpan Perubahan"
                  : "Buat Event"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function FieldError({ errors }: { errors?: string[] }) {
  if (!errors?.length) return null;
  return <p className="text-xs text-destructive">{errors[0]}</p>;
}

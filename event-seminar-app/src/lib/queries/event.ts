import { connection } from "next/server";
import { prisma } from "@/lib/prisma";

export type EventStatusKey = "UPCOMING" | "ONGOING" | "COMPLETED" | "CANCELLED";

export type EventListItem = {
  id: string;
  slug: string;
  title: string;
  description: string;
  speaker: string;
  location: string;
  startsAt: Date;
  endsAt: Date;
  capacity: number;
  price: number;
  status: EventStatusKey;
  terdaftar: number;
  sisaKuota: number;
};

/**
 * Daftar event untuk halaman katalog, lengkap dengan jumlah pendaftar
 * dan sisa kuota. Tidak memakai cache karena kuota harus selalu segar.
 */
export async function getEvents(): Promise<EventListItem[]> {
  await connection();

  const events = await prisma.event.findMany({
    orderBy: [{ startsAt: "asc" }],
    include: {
      _count: {
        select: { registrations: { where: { status: "CONFIRMED" } } },
      },
    },
  });

  return events.map((event) => ({
    id: event.id,
    slug: event.slug,
    title: event.title,
    description: event.description,
    speaker: event.speaker,
    location: event.location,
    startsAt: event.startsAt,
    endsAt: event.endsAt,
    capacity: event.capacity,
    price: event.price,
    status: event.status,
    terdaftar: event._count.registrations,
    sisaKuota: Math.max(event.capacity - event._count.registrations, 0),
  }));
}

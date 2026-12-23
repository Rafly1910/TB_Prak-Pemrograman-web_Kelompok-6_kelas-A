import { connection } from "next/server";
import { prisma } from "@/lib/prisma";

export type EventStatusKey = "UPCOMING" | "ONGOING" | "COMPLETED" | "CANCELLED";

export const eventStatusKeys: EventStatusKey[] = [
  "UPCOMING",
  "ONGOING",
  "COMPLETED",
  "CANCELLED",
];

export type EventFilters = {
  q?: string;
  status?: EventStatusKey | "";
};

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

export function parseEventFilters(input: {
  q?: string | string[];
  status?: string | string[];
}): EventFilters {
  const q = typeof input.q === "string" ? input.q.trim() : "";
  const rawStatus = typeof input.status === "string" ? input.status : "";
  const status = eventStatusKeys.includes(rawStatus as EventStatusKey)
    ? (rawStatus as EventStatusKey)
    : "";

  return { q, status };
}

/**
 * Daftar event untuk halaman katalog, lengkap dengan jumlah pendaftar
 * dan sisa kuota. Mendukung pencarian judul/narasumber serta filter status.
 * Tidak memakai cache karena kuota harus selalu segar.
 */
export async function getEvents(
  filters: EventFilters = {},
): Promise<EventListItem[]> {
  await connection();

  const { q, status } = filters;

  const events = await prisma.event.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(q
        ? {
            OR: [{ title: { contains: q } }, { speaker: { contains: q } }],
          }
        : {}),
    },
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

export type EventDetail = {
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
  ditutup: boolean;
};

/**
 * Detail satu event berdasarkan slug. Mengembalikan null bila slug
 * tidak ditemukan sehingga halaman bisa memanggil notFound().
 */
export async function getEventBySlug(slug: string): Promise<EventDetail | null> {
  await connection();

  const event = await prisma.event.findUnique({
    where: { slug },
    include: {
      _count: {
        select: { registrations: { where: { status: "CONFIRMED" } } },
      },
    },
  });

  if (!event) return null;

  const terdaftar = event._count.registrations;
  const sisaKuota = Math.max(event.capacity - terdaftar, 0);
  const sudahMulai = event.startsAt.getTime() <= Date.now();

  return {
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
    terdaftar,
    sisaKuota,
    ditutup:
      event.status === "CANCELLED" ||
      event.status === "COMPLETED" ||
      sudahMulai ||
      sisaKuota === 0,
  };
}

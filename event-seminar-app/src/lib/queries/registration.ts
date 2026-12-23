import { prisma } from "@/lib/prisma";

/**
 * Status pendaftaran seorang user pada satu event.
 * Dipakai halaman detail untuk menampilkan tombol yang tepat.
 */
export async function getRegistrationForUser(userId: string, eventId: string) {
  return prisma.registration.findUnique({
    where: { userId_eventId: { userId, eventId } },
    select: {
      id: true,
      ticketCode: true,
      status: true,
      registeredAt: true,
    },
  });
}

export type MyTicket = {
  id: string;
  ticketCode: string;
  status: "CONFIRMED" | "CANCELLED" | "ATTENDED";
  registeredAt: Date;
  event: {
    id: string;
    slug: string;
    title: string;
    speaker: string;
    location: string;
    startsAt: Date;
    endsAt: Date;
    status: "UPCOMING" | "ONGOING" | "COMPLETED" | "CANCELLED";
  };
};

/**
 * Semua tiket milik satu peserta, diurutkan dari seminar terdekat.
 * Pendaftaran yang dibatalkan tetap ditampilkan agar statusnya jelas.
 */
export async function getMyTickets(userId: string): Promise<MyTicket[]> {
  const rows = await prisma.registration.findMany({
    where: { userId },
    orderBy: [{ event: { startsAt: "asc" } }],
    select: {
      id: true,
      ticketCode: true,
      status: true,
      registeredAt: true,
      event: {
        select: {
          id: true,
          slug: true,
          title: true,
          speaker: true,
          location: true,
          startsAt: true,
          endsAt: true,
          status: true,
        },
      },
    },
  });

  return rows;
}

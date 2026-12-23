import { prisma } from "@/lib/prisma";

/**
 * Status pendaftaran seorang user pada satu event.
 * Dipakai halaman detail untuk menampilkan tombol yang tepat.
 */
export async function getRegistrationForUser(userId: string, eventId: string) {
  return prisma.registration.findUnique({
    where: { userId_eventId: { userId, eventId } },
    select: { id: true, status: true, registeredAt: true },
  });
}

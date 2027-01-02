
"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";

export type CheckInResult = {
  ok: boolean;
  message: string;
  participant?: string;
};

export async function checkInParticipant(
  ticketCode: string,
): Promise<CheckInResult> {
  await requireAdmin();

  const code = ticketCode.trim();

  if (!code) {
    return { ok: false, message: "Kode tiket harus diisi." };
  }

  const registration = await prisma.registration.findUnique({
    where: { ticketCode: code },
    include: { user: true },
  });

  if (!registration) {
    return { ok: false, message: "Kode tiket tidak ditemukan." };
  }

  if (registration.status === "CANCELLED") {
    return { ok: false, message: "Tiket sudah dibatalkan." };
  }

  if (registration.status === "ATTENDED") {
    return { ok: false, message: "Peserta sudah melakukan check-in." };
  }

  await prisma.registration.update({
    where: { id: registration.id },
    data: {
      status: "ATTENDED",
      attendedAt: new Date(),
    },
  });

  revalidatePath("/admin/check-in");

  return {
    ok: true,
    message: "Check-in berhasil!",
    participant: registration.user.name,
  };
}

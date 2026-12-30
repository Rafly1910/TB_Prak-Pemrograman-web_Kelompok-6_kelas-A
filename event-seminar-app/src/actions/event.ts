"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { generateTicketCode } from "@/lib/ticket";

export type DaftarResult = {
  ok: boolean;
  message: string;
  ticketCode?: string;
};

const MAX_TICKET_ATTEMPTS = 5;

export async function daftarEvent(eventId: string): Promise<DaftarResult> {
  const user = await getCurrentUser();

  if (!user) {
    return {
      ok: false,
      message: "Silakan masuk terlebih dahulu untuk mendaftar.",
    };
  }

  if (!eventId) {
    return { ok: false, message: "Event tidak valid." };
  }

  try {
    const ticketCode = await prisma.$transaction(async (tx) => {
      const event = await tx.event.findUnique({
        where: { id: eventId },
        select: {
          id: true,
          status: true,
          startsAt: true,
          capacity: true,
        },
      });

      if (!event) {
        throw new Error("NOT_FOUND");
      }

      if (event.status === "CANCELLED") {
        throw new Error("CANCELLED");
      }

      if (event.status === "COMPLETED") {
        throw new Error("COMPLETED");
      }

      if (event.startsAt.getTime() <= Date.now()) {
        throw new Error("STARTED");
      }

      const existing = await tx.registration.findUnique({
        where: { userId_eventId: { userId: user.id, eventId: event.id } },
        select: { id: true },
      });

      if (existing) {
        throw new Error("ALREADY_REGISTERED");
      }

      const terdaftar = await tx.registration.count({
        where: { eventId: event.id, status: "CONFIRMED" },
      });

      if (terdaftar >= event.capacity) {
        throw new Error("FULL");
      }

      // Kode tiket unik: ulangi bila terjadi tabrakan (P2002).
      for (let attempt = 0; attempt < MAX_TICKET_ATTEMPTS; attempt += 1) {
        const code = generateTicketCode();

        try {
          await tx.registration.create({
            data: {
              userId: user.id,
              eventId: event.id,
              ticketCode: code,
              status: "CONFIRMED",
            },
          });
          return code;
        } catch (error) {
          if (!isUniqueViolation(error)) throw error;
        }
      }

      throw new Error("TICKET_CODE_EXHAUSTED");
    });

    revalidatePath("/events");
    revalidatePath("/my-tickets");

    return {
      ok: true,
      message: "Pendaftaran berhasil. Tiket Anda sudah dibuat.",
      ticketCode,
    };
  } catch (error) {
    const code = error instanceof Error ? error.message : "";

    switch (code) {
      case "NOT_FOUND":
        return { ok: false, message: "Event tidak ditemukan." };
      case "CANCELLED":
        return { ok: false, message: "Event ini sudah dibatalkan." };
      case "COMPLETED":
        return { ok: false, message: "Event ini sudah selesai." };
      case "STARTED":
        return {
          ok: false,
          message: "Pendaftaran sudah ditutup karena acara sudah dimulai.",
        };
      case "ALREADY_REGISTERED":
        return { ok: false, message: "Anda sudah terdaftar di event ini." };
      case "FULL":
        return { ok: false, message: "Kuota event ini sudah penuh." };
      case "TICKET_CODE_EXHAUSTED":
        return {
          ok: false,
          message: "Gagal membuat kode tiket, silakan coba lagi.",
        };
      default:
        // Tangani pelanggaran unique (P2002) dari balapan dua request.
        if (isUniqueViolation(error)) {
          return { ok: false, message: "Anda sudah terdaftar di event ini." };
        }
        return {
          ok: false,
          message: "Terjadi kesalahan saat mendaftar. Coba lagi sebentar.",
        };
    }
  }
}

function isUniqueViolation(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "P2002"
  );
}

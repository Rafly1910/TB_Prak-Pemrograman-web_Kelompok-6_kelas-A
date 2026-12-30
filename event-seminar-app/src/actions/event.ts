"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, requireAdmin } from "@/lib/session";
import { generateTicketCode } from "@/lib/ticket";
import { slugify } from "@/lib/format";
import { eventSchema, validatePoster } from "@/lib/validations/event";
import { deletePoster, savePoster } from "@/lib/upload";

export type EventState = {
  message?: string;
  errors?: Record<string, string[] | undefined>;
};

function parseEventForm(formData: FormData) {
  const { poster, ...rest } = Object.fromEntries(formData);
  return {
    fields: rest,
    poster: poster instanceof File ? poster : null,
  };
}

async function generateUniqueSlug(title: string, excludeId?: string) {
  const base = slugify(title) || "event";
  const existing = await prisma.event.findUnique({
    where: { slug: base },
    select: { id: true },
  });
  if (!existing || existing.id === excludeId) return base;
  return `${base}-${randomBytes(2).toString("hex")}`;
}

export async function createEvent(
  _prev: EventState,
  formData: FormData,
): Promise<EventState> {
  const admin = await requireAdmin();
  const { fields, poster } = parseEventForm(formData);

  const parsed = eventSchema.safeParse(fields);
  const errors: Record<string, string[] | undefined> = parsed.success
    ? {}
    : parsed.error.flatten().fieldErrors;

  if (parsed.success && parsed.data.startsAt.getTime() <= Date.now()) {
    errors.startsAt = ["Tanggal event harus di masa depan"];
  }

  const posterError = validatePoster(poster);
  if (posterError) {
    errors.poster = [posterError];
  }

  if (Object.keys(errors).length > 0 || !parsed.success) {
    return {
      message: "Periksa kembali data event yang diisi.",
      errors,
    };
  }

  const slug = await generateUniqueSlug(parsed.data.title);
  const posterUrl = poster && poster.size > 0 ? await savePoster(poster) : null;

  await prisma.event.create({
    data: {
      ...parsed.data,
      slug,
      posterUrl,
      createdBy: admin.id,
    },
  });

  revalidatePath("/admin/dashboard");
  revalidatePath("/events");
  redirect("/admin/dashboard");
}

export async function updateEvent(
  id: string,
  _prev: EventState,
  formData: FormData,
): Promise<EventState> {
  await requireAdmin();
  const { fields, poster } = parseEventForm(formData);

  const existing = await prisma.event.findUnique({
    where: { id },
    include: {
      _count: {
        select: { registrations: { where: { status: "CONFIRMED" } } },
      },
    },
  });

  if (!existing) {
    return { message: "Event tidak ditemukan" };
  }

  const parsed = eventSchema.safeParse(fields);
  const errors: Record<string, string[] | undefined> = parsed.success
    ? {}
    : parsed.error.flatten().fieldErrors;

  if (parsed.success && parsed.data.capacity < existing._count.registrations) {
    errors.capacity = [
      `Kuota tidak boleh kurang dari jumlah pendaftar (${existing._count.registrations})`,
    ];
  }

  const posterError = validatePoster(poster);
  if (posterError) {
    errors.poster = [posterError];
  }

  if (Object.keys(errors).length > 0 || !parsed.success) {
    return {
      message: "Periksa kembali data event yang diisi.",
      errors,
    };
  }

  let posterUrl = existing.posterUrl;
  if (poster && poster.size > 0) {
    posterUrl = await savePoster(poster);
    await deletePoster(existing.posterUrl);
  }

  const slug =
    parsed.data.title !== existing.title
      ? await generateUniqueSlug(parsed.data.title, existing.id)
      : existing.slug;

  await prisma.event.update({
    where: { id },
    data: {
      ...parsed.data,
      slug,
      posterUrl,
    },
  });

  revalidatePath("/admin/dashboard");
  revalidatePath("/events");
  revalidatePath(`/events/${existing.slug}`);
  revalidatePath(`/events/${slug}`);
  redirect("/admin/dashboard");
}

export async function deleteEvent(id: string) {
  await requireAdmin();
  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) return { ok: false, message: "Event tidak ditemukan." };

  await prisma.event.delete({ where: { id } });
  await deletePoster(event.posterUrl);

  revalidatePath("/admin/dashboard");
  revalidatePath("/events");
  return { ok: true, message: "Event berhasil dihapus." };
}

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

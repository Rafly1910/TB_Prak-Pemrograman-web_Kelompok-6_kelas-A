import { z } from "zod";

export const MAX_POSTER_SIZE = 2 * 1024 * 1024; // 2 MB
export const ALLOWED_POSTER_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export const eventSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(5, "Judul minimal 5 karakter")
      .max(190, "Judul maksimal 190 karakter"),
    description: z
      .string()
      .trim()
      .min(20, "Deskripsi minimal 20 karakter")
      .max(5000, "Deskripsi maksimal 5000 karakter"),
    speaker: z
      .string()
      .trim()
      .min(3, "Nama narasumber minimal 3 karakter")
      .max(120, "Nama narasumber maksimal 120 karakter"),
    startsAt: z.coerce.date({ message: "Tanggal & jam mulai tidak valid" }),
    endsAt: z.coerce.date({ message: "Tanggal & jam selesai tidak valid" }),
    location: z
      .string()
      .trim()
      .min(3, "Lokasi/tautan wajib diisi")
      .max(190, "Lokasi maksimal 190 karakter"),
    capacity: z.coerce
      .number({ message: "Kuota harus berupa angka" })
      .int("Kuota harus bilangan bulat")
      .min(1, "Kuota minimal 1")
      .max(10000, "Kuota maksimal 10.000"),
    price: z.coerce
      .number({ message: "Biaya harus berupa angka" })
      .int("Biaya harus bilangan bulat")
      .min(0, "Biaya tidak boleh negatif")
      .default(0),
    status: z
      .enum(["UPCOMING", "ONGOING", "COMPLETED", "CANCELLED"])
      .default("UPCOMING"),
  })
  .refine((data) => data.endsAt.getTime() > data.startsAt.getTime(), {
    message: "Waktu selesai harus setelah waktu mulai",
    path: ["endsAt"],
  });

export function validatePoster(file: File | null) {
  if (!file || file.size === 0) return null; // opsional
  if (!ALLOWED_POSTER_TYPES.includes(file.type)) {
    return "Poster harus berformat JPG, PNG, atau WEBP";
  }
  if (file.size > MAX_POSTER_SIZE) {
    return "Ukuran poster maksimal 2 MB";
  }
  return null;
}

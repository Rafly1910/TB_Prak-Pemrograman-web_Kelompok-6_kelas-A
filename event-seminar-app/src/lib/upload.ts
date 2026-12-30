import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

const DIR = path.join(process.cwd(), "public", "uploads", "posters");
const EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function savePoster(file: File): Promise<string> {
  await mkdir(DIR, { recursive: true });
  const ext = EXT[file.type];
  if (!ext) {
    throw new Error("Format file poster tidak didukung");
  }
  const filename = `${randomUUID()}.${ext}`;
  await writeFile(
    path.join(DIR, filename),
    Buffer.from(await file.arrayBuffer()),
  );
  return `/uploads/posters/${filename}`;
}

export async function deletePoster(url?: string | null) {
  if (!url) return;
  if (!url.startsWith("/uploads/posters/")) return;
  const filename = path.basename(url);
  try {
    await unlink(path.join(DIR, filename));
  } catch {
    // Abaikan jika file sudah tidak ada
  }
}

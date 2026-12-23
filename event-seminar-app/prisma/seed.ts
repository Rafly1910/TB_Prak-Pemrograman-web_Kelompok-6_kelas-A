import { PrismaClient, Prisma } from "../src/generated/prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

function daysFromNow(days: number, hour = 9, minute = 0) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, minute, 0, 0);
  return date;
}

const events: Prisma.EventCreateInput[] = [
  {
    slug: "ai-untuk-pemula",
    title: "AI untuk Pemula: Dari Konsep ke Praktik",
    description:
      "Pengenalan kecerdasan buatan secara menyeluruh, mulai dari konsep dasar machine learning, jenis-jenis model, hingga praktik langsung membuat model sederhana menggunakan Python. Cocok untuk mahasiswa dan profesional yang baru memulai perjalanan di bidang AI.",
    speaker: "Dr. Andi Prasetyo",
    location: "Aula Gedung A, Lantai 3",
    startsAt: daysFromNow(7, 9),
    endsAt: daysFromNow(7, 12),
    capacity: 100,
    price: 0,
    status: "UPCOMING",
  },
  {
    slug: "web-development-modern",
    title: "Web Development Modern dengan React & Next.js",
    description:
      "Membahas arsitektur aplikasi web modern menggunakan React Server Components, App Router, dan strategi rendering. Peserta akan membangun aplikasi CRUD lengkap dengan autentikasi selama sesi berlangsung.",
    speaker: "Rina Kusuma, M.Kom.",
    location: "Lab Komputer 2",
    startsAt: daysFromNow(14, 13),
    endsAt: daysFromNow(14, 16),
    capacity: 40,
    price: 50000,
    status: "UPCOMING",
  },
  {
    slug: "keamanan-siber-dasar",
    title: "Keamanan Siber: Melindungi Data di Era Digital",
    description:
      "Materi mencakup dasar-dasar keamanan informasi, jenis serangan umum seperti phishing dan SQL injection, serta langkah mitigasi yang dapat langsung diterapkan pada aplikasi dan perangkat pribadi.",
    speaker: "Bayu Setiawan, CISSP",
    location: "Ruang Seminar B",
    startsAt: daysFromNow(21, 10),
    endsAt: daysFromNow(21, 13),
    capacity: 80,
    price: 25000,
    status: "UPCOMING",
  },
  {
    slug: "ui-ux-design-thinking",
    title: "UI/UX Design Thinking untuk Produk Digital",
    description:
      "Workshop intensif tentang proses design thinking: empathize, define, ideate, prototype, dan test. Peserta akan mempraktikkan langsung membuat prototipe antarmuka menggunakan Figma.",
    speaker: "Sari Wulandari",
    location: "Studio Desain, Lantai 5",
    startsAt: daysFromNow(3, 14),
    endsAt: daysFromNow(3, 17),
    capacity: 30,
    price: 75000,
    status: "ONGOING",
  },
  {
    slug: "data-science-dengan-python",
    title: "Data Science dengan Python: Analisis Data Nyata",
    description:
      "Belajar mengolah, membersihkan, dan memvisualisasikan data menggunakan pandas dan matplotlib, lalu membangun model prediktif sederhana dengan scikit-learn menggunakan dataset publik.",
    speaker: "Prof. Dewi Anggraini",
    location: "Aula Utama",
    startsAt: daysFromNow(-14, 9),
    endsAt: daysFromNow(-14, 12),
    capacity: 120,
    price: 0,
    status: "COMPLETED",
  },
  {
    slug: "startup-pitching-workshop",
    title: "Workshop Startup Pitching: Menarik Investor",
    description:
      "Sesi ini membahas cara menyusun pitch deck yang efektif, teknik presentasi di depan investor, serta evaluasi ide bisnis. Dibatalkan karena perubahan jadwal pembicara.",
    speaker: "Fajar Nugroho",
    location: "Ruang Rapat Utama",
    startsAt: daysFromNow(28, 13),
    endsAt: daysFromNow(28, 16),
    capacity: 50,
    price: 100000,
    status: "CANCELLED",
  },
];

async function main() {
  console.log("🌱 Mulai seeding...");

  const [adminPassword, pesertaPassword] = await Promise.all([
    hash("admin123", 10),
    hash("peserta123", 10),
  ]);

  const admin = await prisma.user.upsert({
    where: { email: "admin@demo.com" },
    update: {},
    create: {
      name: "Admin Seminar Hub",
      email: "admin@demo.com",
      passwordHash: adminPassword,
      role: "ADMIN",
    },
  });

  const peserta = await prisma.user.upsert({
    where: { email: "peserta@demo.com" },
    update: {},
    create: {
      name: "Budi Santoso",
      email: "peserta@demo.com",
      passwordHash: pesertaPassword,
      role: "PESERTA",
    },
  });

  for (const event of events) {
    await prisma.event.upsert({
      where: { slug: event.slug },
      update: event,
      create: event,
    });
  }

  console.log(`✅ ${events.length} event siap`);
  console.log(`✅ Admin  : ${admin.email} / admin123`);
  console.log(`✅ Peserta: ${peserta.email} / peserta123`);
}

main()
  .catch((error) => {
    console.error("❌ Seeding gagal:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

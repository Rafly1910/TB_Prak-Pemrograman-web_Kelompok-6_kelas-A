
import { Suspense } from "react";
import Link from "next/link";
import { requireAdmin } from "@/lib/session";
import LogoutButton from "@/components/auth/LogoutButton";

async function AdminGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();
  return <>{children}</>;
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
        <nav className="flex items-center gap-1 text-sm">
          <Link
            href="/admin/dashboard"
            className="rounded-md px-2.5 py-1.5 font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            Dashboard
          </Link>

          <Link
            href="/admin/check-in"
            className="rounded-md px-2.5 py-1.5 font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            Check-in
          </Link>

          <Link
            href="/admin/attendance"
            className="rounded-md px-2.5 py-1.5 font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            Laporan Kehadiran
          </Link>

          <Link
            href="/admin/events/new"
            className="rounded-md px-2.5 py-1.5 font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            Tambah Event
          </Link>

          <Link
            href="/events"
            className="rounded-md px-2.5 py-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            Lihat Katalog
          </Link>
        </nav>

        <LogoutButton variant="outline" />
      </div>

      <div className="flex flex-1 flex-col">
        <Suspense
          fallback={
            <p className="text-sm text-muted-foreground">
              Memeriksa akses…
            </p>
          }
        >
          <AdminGuard>{children}</AdminGuard>
        </Suspense>
      </div>
    </div>
  );
}

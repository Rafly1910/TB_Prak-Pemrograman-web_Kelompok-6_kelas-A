import { Suspense } from "react";
import Link from "next/link";
import { requireRole } from "@/lib/session";

async function AdminGuard({ children }: { children: React.ReactNode }) {
  await requireRole("ADMIN");
  return <>{children}</>;
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-8">
      <nav className="flex items-center gap-1 text-sm">
        <Link
          href="/admin/dashboard"
          className="rounded-md px-2.5 py-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          Dashboard
        </Link>
        <Link
          href="/admin/events/new"
          className="rounded-md px-2.5 py-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          Tambah Event
        </Link>
      </nav>
      <div className="flex flex-1 flex-col">
        <Suspense
          fallback={
            <p className="text-sm text-muted-foreground">Memeriksa akses…</p>
          }
        >
          <AdminGuard>{children}</AdminGuard>
        </Suspense>
      </div>
    </div>
  );
}

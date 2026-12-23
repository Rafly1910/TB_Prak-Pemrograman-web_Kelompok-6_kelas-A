import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

async function RoleRedirect(): Promise<React.ReactNode> {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/auth/login");
  }

  if (session.user.role === "ADMIN") {
    return redirect("/admin/dashboard");
  }

  return redirect("/events");
}

export default function RedirectByRolePage() {
  return (
    <main className="flex min-h-[50vh] items-center justify-center text-sm text-muted-foreground">
      <Suspense fallback={<p>Mengalihkan…</p>}>
        <RoleRedirect />
      </Suspense>
    </main>
  );
}

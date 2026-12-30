import { Suspense } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import LoginForm from "./login-form";

function FormSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      <div className="h-9 w-full animate-pulse rounded bg-muted" />
      <div className="h-9 w-full animate-pulse rounded bg-muted" />
      <div className="h-9 w-full animate-pulse rounded bg-muted" />
    </div>
  );
}

export default function LoginPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 py-16">
      <Card>
        <CardHeader>
          <CardTitle>Masuk ke Seminar Hub</CardTitle>
          <CardDescription>
            Gunakan email dan password akun Anda untuk melanjutkan.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<FormSkeleton />}>
            <LoginForm />
          </Suspense>
        </CardContent>
      </Card>

      {/*
        Akun demo hasil seed:
        Peserta — peserta@demo.com / peserta123
        Admin   — admin@demo.com / admin123
      */}
    </main>
  );
}

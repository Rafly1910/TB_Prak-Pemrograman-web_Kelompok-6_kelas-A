import { Suspense } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import RegisterForm from "./register-form";

function FormSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="flex flex-col gap-1.5">
          <div className="h-3 w-24 animate-pulse rounded bg-muted" />
          <div className="h-9 w-full animate-pulse rounded bg-muted" />
        </div>
      ))}
      <div className="h-9 w-full animate-pulse rounded bg-muted" />
    </div>
  );
}

export default function RegisterPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 py-16">
      <Card>
        <CardHeader>
          <CardTitle>Buat Akun Peserta</CardTitle>
          <CardDescription>
            Daftar untuk mengikuti seminar dan mendapatkan e-ticket.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<FormSkeleton />}>
            <RegisterForm />
          </Suspense>
        </CardContent>
      </Card>
    </main>
  );
}

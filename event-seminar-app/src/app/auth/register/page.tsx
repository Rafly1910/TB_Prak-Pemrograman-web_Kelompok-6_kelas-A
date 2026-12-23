"use client";

import { useActionState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { registerAction, type RegisterState } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState: RegisterState = { ok: false, message: "" };

export default function RegisterPage() {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(
    registerAction,
    initialState,
  );

  useEffect(() => {
    if (!state.message) return;
    if (state.ok) {
      toast.success("Registrasi berhasil", {
        description: "Silakan masuk dengan akun baru Anda.",
      });
      const timer = setTimeout(() => router.push("/auth/login"), 1200);
      return () => clearTimeout(timer);
    }
    toast.error("Registrasi gagal", { description: state.message });
  }, [state, router]);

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
          <form action={formAction} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="name">Nama Lengkap</Label>
              <Input id="name" name="name" required minLength={3} placeholder="Nama Anda" />
              <FieldError errors={state.errors?.name} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="nama@email.com"
              />
              <FieldError errors={state.errors?.email} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
              />
              <FieldError errors={state.errors?.password} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="confirmPassword">Konfirmasi Password</Label>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
              />
              <FieldError errors={state.errors?.confirmPassword} />
            </div>

            <Button type="submit" disabled={isPending} className="w-full">
              {isPending ? "Menyimpan…" : "Daftar"}
            </Button>
          </form>

          <p className="mt-4 text-sm text-muted-foreground">
            Sudah punya akun?{" "}
            <Link
              href="/auth/login"
              className="font-medium text-foreground underline-offset-4 hover:underline"
            >
              Masuk di sini
            </Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}

function FieldError({ errors }: { errors?: string[] }) {
  if (!errors?.length) return null;
  return <p className="text-xs text-destructive">{errors[0]}</p>;
}

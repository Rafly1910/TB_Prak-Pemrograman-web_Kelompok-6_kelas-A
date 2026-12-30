"use client";

import { useActionState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { registerAction, type RegisterState } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState: RegisterState = { ok: false, message: "" };

/** Hanya izinkan path internal agar tidak jadi open redirect. */
function safeCallbackUrl(raw: string | null) {
  if (!raw) return null;
  if (!raw.startsWith("/") || raw.startsWith("//")) return null;
  return raw;
}

export default function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = safeCallbackUrl(searchParams.get("callbackUrl"));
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
      const target = callbackUrl
        ? `/auth/login?callbackUrl=${encodeURIComponent(callbackUrl)}`
        : "/auth/login";
      const timer = setTimeout(() => router.push(target), 1200);
      return () => clearTimeout(timer);
    }
    toast.error("Registrasi gagal", { description: state.message });
  }, [state, router, callbackUrl]);

  return (
    <>
      <form action={formAction} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="name">Nama Lengkap</Label>
          <Input
            id="name"
            name="name"
            required
            minLength={3}
            placeholder="Nama Anda"
          />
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
            minLength={8}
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
            minLength={8}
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
          href={
            callbackUrl
              ? `/auth/login?callbackUrl=${encodeURIComponent(callbackUrl)}`
              : "/auth/login"
          }
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Masuk di sini
        </Link>
      </p>
    </>
  );
}

function FieldError({ errors }: { errors?: string[] }) {
  if (!errors?.length) return null;
  return <p className="text-xs text-destructive">{errors[0]}</p>;
}

"use server";

import { hash } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validations/auth";

export type RegisterState = {
  ok: boolean;
  message: string;
  errors?: Record<string, string[]>;
};

export async function registerAction(
  _prevState: RegisterState,
  formData: FormData,
): Promise<RegisterState> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: "Data pendaftaran belum valid",
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  const email = parsed.data.email;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return {
      ok: false,
      message: "Email sudah terdaftar, silakan login",
      errors: { email: ["Email sudah terdaftar"] },
    };
  }

  await prisma.user.create({
    data: {
      name: parsed.data.name,
      email,
      passwordHash: await hash(parsed.data.password, 10),
      role: "PESERTA",
    },
  });

  return { ok: true, message: "Akun berhasil dibuat, silakan login" };
}

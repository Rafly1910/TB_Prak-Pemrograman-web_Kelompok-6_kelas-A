"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LogoutButton({
  className,
  variant = "ghost",
  size = "sm",
  callbackUrl = "/auth/login",
}: {
  className?: string;
  variant?: "default" | "outline" | "ghost" | "destructive" | "secondary";
  size?: "default" | "sm" | "lg" | "icon";
  callbackUrl?: string;
}) {
  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      className={className}
      onClick={() => signOut({ callbackUrl })}
    >
      <LogOut data-icon="inline-start" />
      Keluar
    </Button>
  );
}

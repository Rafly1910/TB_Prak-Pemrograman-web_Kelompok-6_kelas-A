
"use client";

import { useState } from "react";
import { TicketCheck } from "lucide-react";
import { checkInParticipant } from "@/actions/check-in";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export default function CheckInPage() {
  const [ticketCode, setTicketCode] = useState("");
  const [message, setMessage] = useState("");
  const [participant, setParticipant] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  async function handleCheckIn() {
    if (!ticketCode.trim()) {
      setMessage("Kode tiket harus diisi terlebih dahulu.");
      setParticipant("");
      setSuccess(false);
      return;
    }

    setLoading(true);
    setMessage("");
    setParticipant("");

    try {
      const result = await checkInParticipant(ticketCode);

      setMessage(result.message);
      setParticipant(result.participant ?? "");
      setSuccess(result.ok);

      if (result.ok) {
        setTicketCode("");
      }
    } catch {
      setMessage("Terjadi kesalahan saat memproses check-in.");
      setSuccess(false);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Check-in Peserta
        </h1>
        <p className="text-sm text-muted-foreground">
          Masukkan kode tiket peserta untuk memeriksa dan mencatat kehadiran.
        </p>
      </div>

      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TicketCheck className="size-5" />
            Validasi Tiket
          </CardTitle>
          <CardDescription>
            Gunakan kode tiket yang tertera pada e-ticket peserta.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="ticketCode">Kode Tiket</Label>
              <Input
                id="ticketCode"
                name="ticketCode"
                placeholder="Masukkan kode tiket..."
                autoComplete="off"
                value={ticketCode}
                onChange={(e) => {
                  setTicketCode(e.target.value);
                  setMessage("");
                  setParticipant("");
                }}
                disabled={loading}
              />
            </div>

            <Button
              type="button"
              className="w-full"
              onClick={handleCheckIn}
              disabled={loading}
            >
              {loading ? "Memeriksa..." : "Periksa Tiket"}
            </Button>

            {message && (
              <div
                className={`rounded-md p-3 text-sm ${
                  success
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {message}
                {participant && (
                  <p className="mt-1 font-semibold">
                    Nama Peserta: {participant}
                  </p>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

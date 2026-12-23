import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminNewEventPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Tambah Event</CardTitle>
        <CardDescription>
          Form pembuatan event belum diimplementasikan pada tahap ini.
        </CardDescription>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        Data event saat ini diisi melalui <code>prisma/seed.ts</code>.
      </CardContent>
    </Card>
  );
}

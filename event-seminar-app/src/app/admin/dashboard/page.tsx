import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminDashboardPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Dashboard Admin</CardTitle>
        <CardDescription>
          Modul manajemen event belum termasuk dalam cakupan tugas ini.
          Halaman ini disediakan sebagai placeholder agar navigasi role admin
          tetap berfungsi.
        </CardDescription>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        Fokus aplikasi saat ini adalah alur peserta: katalog event, pencarian,
        detail event, pendaftaran, e-ticket, dan halaman tiket saya.
      </CardContent>
    </Card>
  );
}

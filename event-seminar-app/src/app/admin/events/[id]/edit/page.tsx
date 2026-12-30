import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default async function AdminEditEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Edit Event</CardTitle>
        <CardDescription>
          Form edit event untuk ID <code>{id}</code> belum diimplementasikan.
        </CardDescription>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        Data event saat ini diisi melalui <code>prisma/seed.ts</code>.
      </CardContent>
    </Card>
  );
}

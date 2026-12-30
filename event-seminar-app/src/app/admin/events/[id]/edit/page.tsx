import { notFound } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import EventForm from "@/components/admin/EventForm";

export default async function AdminEditEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;

  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) notFound();

  return (
    <EventForm
      event={{
        id: event.id,
        title: event.title,
        description: event.description,
        speaker: event.speaker,
        location: event.location,
        startsAt: event.startsAt,
        endsAt: event.endsAt,
        capacity: event.capacity,
        price: event.price,
        status: event.status,
        posterUrl: event.posterUrl,
      }}
    />
  );
}

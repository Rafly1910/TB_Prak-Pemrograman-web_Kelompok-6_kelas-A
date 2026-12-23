import { Badge } from "@/components/ui/badge";
import type { EventStatusKey } from "@/lib/queries/event";
import { eventStatusLabel } from "@/lib/format";

const variantByStatus: Record<
  EventStatusKey,
  "default" | "secondary" | "outline" | "destructive"
> = {
  UPCOMING: "default",
  ONGOING: "secondary",
  COMPLETED: "outline",
  CANCELLED: "destructive",
};

export default function EventStatusBadge({
  status,
}: {
  status: EventStatusKey;
}) {
  return (
    <Badge variant={variantByStatus[status]}>
      {eventStatusLabel[status] ?? status}
    </Badge>
  );
}

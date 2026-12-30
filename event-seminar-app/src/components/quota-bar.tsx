import { cn } from "@/lib/utils";

export default function QuotaBar({
  terdaftar,
  capacity,
  sisaKuota,
}: {
  terdaftar: number;
  capacity: number;
  sisaKuota: number;
}) {
  const persenTerisi = Math.min(
    Math.round((terdaftar / Math.max(capacity, 1)) * 100),
    100,
  );
  const habis = sisaKuota === 0;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className={cn(habis && "font-medium text-destructive")}>
          {habis ? "Kuota penuh" : `Sisa ${sisaKuota} dari ${capacity} kuota`}
        </span>
        <span className="text-muted-foreground">{persenTerisi}% terisi</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={cn(
            "h-full rounded-full transition-all",
            habis ? "bg-destructive" : "bg-primary",
          )}
          style={{ width: `${persenTerisi}%` }}
        />
      </div>
    </div>
  );
}

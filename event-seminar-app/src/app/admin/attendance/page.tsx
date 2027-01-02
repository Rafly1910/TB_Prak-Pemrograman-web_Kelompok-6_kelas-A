
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";

type AttendancePageProps = {
  searchParams: Promise<{
    status?: string;
  }>;
};

export default async function AttendancePage({
  searchParams,
}: AttendancePageProps) {
  await requireAdmin();

  const params = await searchParams;

  const allowedStatuses = ["ALL", "ATTENDED", "CONFIRMED", "CANCELLED"];
  const selectedStatus = allowedStatuses.includes(params.status || "")
    ? params.status || "ALL"
    : "ALL";

  const registrations = await prisma.registration.findMany({
    include: {
      user: true,
      event: true,
    },
    orderBy: {
      registeredAt: "desc",
    },
  });

  const total = registrations.length;

  const hadir = registrations.filter(
    (item) => item.status === "ATTENDED"
  ).length;

  const belumHadir = registrations.filter(
    (item) => item.status === "CONFIRMED"
  ).length;

  const filteredRegistrations =
    selectedStatus === "ALL"
      ? registrations
      : registrations.filter(
          (item) => item.status === selectedStatus
        );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Laporan Kehadiran</h1>
        <p className="text-sm text-muted-foreground">
          Daftar peserta dan status kehadiran seminar.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border p-4">
          <p className="text-sm text-muted-foreground">Total Pendaftar</p>
          <p className="text-2xl font-bold">{total}</p>
        </div>

        <div className="rounded-lg border p-4">
          <p className="text-sm text-muted-foreground">Sudah Hadir</p>
          <p className="text-2xl font-bold text-green-600">{hadir}</p>
        </div>

        <div className="rounded-lg border p-4">
          <p className="text-sm text-muted-foreground">Belum Hadir</p>
          <p className="text-2xl font-bold text-orange-600">
            {belumHadir}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="status" className="text-sm font-medium">
          Filter Kehadiran:
        </label>

        <form method="GET">
          <select
            id="status"
            name="status"
            defaultValue={selectedStatus}
            className="rounded-md border bg-background px-3 py-2 text-sm"
          >
            <option value="ALL">Semua Peserta</option>
            <option value="ATTENDED">Hadir</option>
            <option value="CONFIRMED">Belum Hadir</option>
            <option value="CANCELLED">Dibatalkan</option>
          </select>

          <button
            type="submit"
            className="ml-2 rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground"
          >
            Filter
          </button>
        </form>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead className="bg-muted">
            <tr>
              <th className="p-3 text-left">Nama Peserta</th>
              <th className="p-3 text-left">Nama Event</th>
              <th className="p-3 text-left">Kode Tiket</th>
              <th className="p-3 text-left">Status Kehadiran</th>
            </tr>
          </thead>

          <tbody>
            {filteredRegistrations.map((item) => (
              <tr key={item.id} className="border-t">
                <td className="p-3">{item.user.name}</td>
                <td className="p-3">{item.event.title}</td>
                <td className="p-3">{item.ticketCode}</td>
                <td className="p-3">
                  {item.status === "ATTENDED"
                    ? "Hadir"
                    : item.status === "CONFIRMED"
                      ? "Belum Hadir"
                      : "Dibatalkan"}
                </td>
              </tr>
            ))}

            {filteredRegistrations.length === 0 && (
              <tr>
                <td
                  colSpan={4}
                  className="p-4 text-center text-muted-foreground"
                >
                  Tidak ada peserta dengan status tersebut.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

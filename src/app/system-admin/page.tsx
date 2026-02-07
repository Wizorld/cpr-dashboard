import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getAllDeviceRequests, getAllDevices, getAllAdmins, getSystemStats, getDeviceStock } from "@/lib/system-admin-actions";
import { SystemAdminDashboardWrapper } from "@/components/system-admin/system-admin-dashboard-wrapper";

export default async function SystemAdminPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "SYSTEM_ADMIN") {
    redirect("/");
  }

  const [requests, devices, admins, stats, stock] = await Promise.all([
    getAllDeviceRequests(),
    getAllDevices(),
    getAllAdmins(),
    getSystemStats(),
    getDeviceStock(),
  ]);

  return (
    <SystemAdminDashboardWrapper
      user={session.user}
      requests={JSON.parse(JSON.stringify(requests))}
      devices={JSON.parse(JSON.stringify(devices))}
      admins={JSON.parse(JSON.stringify(admins))}
      stats={stats}
      stock={JSON.parse(JSON.stringify(stock))}
    />
  );
}

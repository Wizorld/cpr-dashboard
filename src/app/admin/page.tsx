import { auth } from "@/auth";
import { getDeviceRequests, getDevices, getAvailableDevices, getTrainees, getTokens } from "@/lib/admin-actions";
import { AdminDashboardWrapper } from "@/components/admin/admin-dashboard-wrapper";

export default async function AdminPage() {
  const session = await auth();
  const [deviceRequests, devices, availableDevices, trainees, tokens] = await Promise.all([
    getDeviceRequests(),
    getDevices(),
    getAvailableDevices(),
    getTrainees(),
    getTokens(),
  ]);

  return (
    <AdminDashboardWrapper
      user={JSON.parse(JSON.stringify(session!.user))}
      deviceRequests={JSON.parse(JSON.stringify(deviceRequests))}
      devices={JSON.parse(JSON.stringify(devices))}
      availableDevices={JSON.parse(JSON.stringify(availableDevices))}
      trainees={JSON.parse(JSON.stringify(trainees))}
      tokens={JSON.parse(JSON.stringify(tokens))}
    />
  );
}

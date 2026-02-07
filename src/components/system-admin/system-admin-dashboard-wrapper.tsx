"use client";

import dynamic from "next/dynamic";

const SystemAdminDashboard = dynamic(
  () => import("@/components/system-admin/system-admin-dashboard").then(mod => mod.SystemAdminDashboard),
  { ssr: false }
);

export function SystemAdminDashboardWrapper(props: any) {
  return <SystemAdminDashboard {...props} />;
}

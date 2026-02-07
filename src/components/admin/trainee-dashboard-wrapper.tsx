"use client";

import dynamic from "next/dynamic";

const TraineeDashboard = dynamic(
  () => import("@/components/admin/trainee-dashboard").then(mod => mod.TraineeDashboard),
  { ssr: false }
);

export function TraineeDashboardWrapper(props: any) {
  return <TraineeDashboard {...props} />;
}

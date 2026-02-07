"use client";

import dynamic from "next/dynamic";

const ExamDashboard = dynamic(
  () => import("@/components/admin/exam-dashboard").then(mod => mod.ExamDashboard),
  { ssr: false }
);

export function ExamDashboardWrapper(props: any) {
  return <ExamDashboard {...props} />;
}

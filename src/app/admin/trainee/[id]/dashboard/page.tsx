import { auth } from "@/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { TraineeDashboardWrapper } from "@/components/admin/trainee-dashboard-wrapper";

export default async function TraineeDashboardPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/");
  }

  const { id } = await params;

  const trainee = await prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, email: true, phone: true },
  });

  if (!trainee) {
    redirect("/admin");
  }

  const exams = await prisma.exam.findMany({
    where: { userId: id },
    orderBy: { completedAt: "desc" },
  });

  return (
    <TraineeDashboardWrapper
      trainee={JSON.parse(JSON.stringify(trainee))}
      examResults={JSON.parse(JSON.stringify(exams))}
    />
  );
}

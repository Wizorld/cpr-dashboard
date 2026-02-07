import { auth } from "@/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { ExamDashboardWrapper } from "@/components/admin/exam-dashboard-wrapper";

export default async function ExamDashboardPage({ params }: { params: Promise<{ id: string; examId: string }> }) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/");
  }

  const { id, examId } = await params;

  const trainee = await prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, email: true, phone: true },
  });

  if (!trainee) redirect("/admin");

  const exam = await prisma.exam.findUnique({
    where: { id: examId },
    select: {
      id: true,
      userId: true,
      tokenId: true,
      status: true,
      streamingUrl: true,
      avgDepth: true,
      avgRate: true,
      score: true,
      duration: true,
      depthData: true,
      rateData: true,
      completedAt: true,
      createdAt: true,
    },
  });
  if (!exam || exam.userId !== id) redirect("/admin");

  console.log("[ExamPage] depthData type:", typeof exam.depthData, "is array:", Array.isArray(exam.depthData), "length:", Array.isArray(exam.depthData) ? (exam.depthData as any[]).length : "N/A");

  // Get all exams for this trainee to show attempt number
  const allExams = await prisma.exam.findMany({
    where: { userId: id },
    orderBy: { completedAt: "asc" },
    select: { id: true },
  });

  const attemptNumber = allExams.findIndex((e: { id: string }) => e.id === examId) + 1;

  return (
    <ExamDashboardWrapper
      trainee={JSON.parse(JSON.stringify(trainee))}
      exam={JSON.parse(JSON.stringify(exam))}
      attemptNumber={attemptNumber}
      totalAttempts={allExams.length}
    />
  );
}

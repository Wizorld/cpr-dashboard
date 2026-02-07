import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import * as dotenv from "dotenv";
dotenv.config();

const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

function generateDepthData(duration: number, avg: number) {
  const points = [];
  for (let t = 0; t <= duration; t += 0.5) {
    const base = avg + Math.sin(t * 3.5) * 15;
    const noise = (Math.random() - 0.5) * 6;
    points.push({ time: parseFloat(t.toFixed(1)), value: parseFloat(Math.max(0, Math.min(80, base + noise)).toFixed(1)) });
  }
  return points;
}

function generateRateData(duration: number, avg: number) {
  const points = [];
  for (let t = 0; t <= duration; t += 2) {
    const drift = Math.sin(t * 0.1) * 8;
    const noise = (Math.random() - 0.5) * 10;
    points.push({ time: t, value: parseFloat(Math.max(60, Math.min(140, avg + drift + noise)).toFixed(0)) });
  }
  return points;
}

async function seed() {
  // Find all trainees
  const trainees = await prisma.user.findMany({ where: { role: "TRAINEE" } });
  if (trainees.length === 0) {
    console.log("No trainees found. Register some trainees first from the admin panel.");
    await prisma.$disconnect();
    return;
  }

  const examTemplates = [
    { avgDepth: 54.2, avgRate: 112, score: 88, duration: 120, completedAt: new Date("2026-02-01T10:00:00Z") },
    { avgDepth: 48.5, avgRate: 105, score: 72, duration: 120, completedAt: new Date("2026-02-02T14:30:00Z") },
    { avgDepth: 56.1, avgRate: 110, score: 91, duration: 120, completedAt: new Date("2026-02-03T09:15:00Z") },
    { avgDepth: 52.8, avgRate: 118, score: 85, duration: 120, completedAt: new Date("2026-02-04T11:00:00Z") },
    { avgDepth: 45.3, avgRate: 98,  score: 62, duration: 120, completedAt: new Date("2026-02-05T16:45:00Z") },
    { avgDepth: 55.7, avgRate: 108, score: 93, duration: 120, completedAt: new Date("2026-02-06T08:30:00Z") },
  ];

  for (const trainee of trainees) {
    console.log(`Seeding exams for: ${trainee.name} (${trainee.email})`);
    for (const exam of examTemplates) {
      await prisma.exam.create({
        data: {
          userId: trainee.id,
          tokenId: "demo-token",
          depthData: generateDepthData(exam.duration, exam.avgDepth),
          rateData: generateRateData(exam.duration, exam.avgRate),
          ...exam,
        },
      });
    }
    console.log(`  → ${examTemplates.length} exams created`);
  }

  await prisma.$disconnect();
}

seed();

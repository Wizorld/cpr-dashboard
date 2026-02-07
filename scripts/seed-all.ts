import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import * as dotenv from "dotenv";
dotenv.config();

const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

function generateDepthTimeSeries(durationSec: number, avgDepth: number): { time: number; value: number }[] {
  const points: { time: number; value: number }[] = [];
  const interval = 0.5; // sample every 0.5s
  for (let t = 0; t <= durationSec; t += interval) {
    // Simulate CPR compressions: sinusoidal with noise
    const base = avgDepth + Math.sin(t * 3.5) * 15; // ~110bpm oscillation
    const noise = (Math.random() - 0.5) * 6;
    const value = Math.max(0, Math.min(80, base + noise));
    points.push({ time: parseFloat(t.toFixed(1)), value: parseFloat(value.toFixed(1)) });
  }
  return points;
}

function generateRateTimeSeries(durationSec: number, avgRate: number): { time: number; value: number }[] {
  const points: { time: number; value: number }[] = [];
  const interval = 2; // rate measured every 2s
  for (let t = 0; t <= durationSec; t += interval) {
    // Rate drifts around average
    const drift = Math.sin(t * 0.1) * 8;
    const noise = (Math.random() - 0.5) * 10;
    const value = Math.max(60, Math.min(140, avgRate + drift + noise));
    points.push({ time: t, value: parseFloat(value.toFixed(0)) });
  }
  return points;
}

async function seed() {
  // Create admin user
  const admin = await prisma.user.create({
    data: { name: "Admin", email: "admin@cpr.test", role: "ADMIN" },
  });
  console.log(`Created admin: ${admin.email} (${admin.id})`);

  // Create trainee
  const trainee = await prisma.user.create({
    data: { name: "Trainee 1", email: "trainee1@cpr.test", phone: "+966 500 000 001", role: "TRAINEE" },
  });
  console.log(`Created trainee: ${trainee.email} (${trainee.id})`);

  // Create exam results with time-series data
  const exams = [
    { avgDepth: 54.2, avgRate: 112, score: 88, duration: 120, completedAt: new Date("2026-02-01T10:00:00Z") },
    { avgDepth: 48.5, avgRate: 105, score: 72, duration: 120, completedAt: new Date("2026-02-02T14:30:00Z") },
    { avgDepth: 56.1, avgRate: 110, score: 91, duration: 120, completedAt: new Date("2026-02-03T09:15:00Z") },
    { avgDepth: 52.8, avgRate: 118, score: 85, duration: 120, completedAt: new Date("2026-02-04T11:00:00Z") },
    { avgDepth: 45.3, avgRate: 98,  score: 62, duration: 120, completedAt: new Date("2026-02-05T16:45:00Z") },
    { avgDepth: 55.7, avgRate: 108, score: 93, duration: 120, completedAt: new Date("2026-02-06T08:30:00Z") },
  ];

  for (const exam of exams) {
    const depthData = generateDepthTimeSeries(exam.duration, exam.avgDepth);
    const rateData = generateRateTimeSeries(exam.duration, exam.avgRate);

    await prisma.exam.create({
      data: {
        userId: trainee.id,
        tokenId: "demo-token",
        depthData,
        rateData,
        ...exam,
      },
    });
  }

  console.log(`Inserted ${exams.length} exam results with time-series data.`);
  console.log(`\nTrainee ID for testing: ${trainee.id}`);
  await prisma.$disconnect();
}

seed();

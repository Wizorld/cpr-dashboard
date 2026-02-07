"use server";

import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { generateActivationToken } from "@/lib/tokens";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    throw new Error("Unauthorized");
  }
  return session;
}

// ── Device Requests ──

export async function createDeviceRequest(data: { quantity: number; days: number }): Promise<{ success: boolean; error?: string }> {
  const session = await requireAdmin();
  await prisma.deviceRequest.create({
    data: {
      quantity: data.quantity,
      days: data.days,
      requestedById: session.user.id,
    },
  });
  revalidatePath("/admin");
  return { success: true };
}

export async function getDeviceRequests() {
  const session = await requireAdmin();
  return prisma.deviceRequest.findMany({
    where: { requestedById: session.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      requestedBy: { select: { name: true, email: true } },
      devices: { select: { id: true, slotLabel: true, deviceId: true, status: true } },
    },
  });
}

// ── Devices & Subscriptions ──

const MAX_ACTIVE_DEVICES = 2;

export async function activateDevice(data: {
  deviceSlotId: string;
  startDate: string;
  verificationId: string;
}) {
  const session = await requireAdmin();

  const activeCount = await prisma.device.count({
    where: {
      status: "ACTIVE",
      request: { requestedById: session.user.id },
    },
  });
  if (activeCount >= MAX_ACTIVE_DEVICES) {
    return { error: `Maximum ${MAX_ACTIVE_DEVICES} devices can be active at a time.` };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const startDate = new Date(data.startDate);
  startDate.setHours(0, 0, 0, 0);
  if (startDate < today) {
    return { error: "Subscription start date cannot be in the past." };
  }

  const slot = await prisma.device.findUnique({
    where: { id: data.deviceSlotId },
    include: { request: { select: { days: true, requestedById: true } } },
  });
  if (!slot || slot.status !== "ASSIGNED") {
    return { error: "Device slot is not available for activation." };
  }

  // Ensure this slot belongs to the current admin
  if (slot.request.requestedById !== session.user.id) {
    return { error: "Unauthorized." };
  }

  if (!slot.deviceId) {
    return { error: "This device has no physical ID assigned. Contact system admin." };
  }

  if (!slot.verificationId) {
    return { error: "This device has no verification ID assigned. Contact system admin." };
  }

  // Verify the user-entered verification ID matches the assigned one
  if (slot.verificationId !== data.verificationId.trim()) {
    return { error: "Verification ID does not match." };
  }

  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + slot.request.days);
  endDate.setHours(23, 59, 59, 999);

  await prisma.$transaction([
    prisma.device.update({
      where: { id: data.deviceSlotId },
      data: { status: "ACTIVE" },
    }),
    prisma.subscription.create({
      data: {
        deviceId: data.deviceSlotId,
        startDate,
        endDate,
        status: "ACTIVE",
      },
    }),
  ]);

  revalidatePath("/admin");
  return { success: true, days: slot.request.days };
}

export async function getDevices() {
  const session = await requireAdmin();
  return prisma.device.findMany({
    where: { request: { requestedById: session.user.id } },
    orderBy: { createdAt: "desc" },
    include: {
      subscriptions: { orderBy: { createdAt: "desc" }, take: 1 },
      request: { select: { days: true, deliveredAt: true } },
      _count: { select: { activationTokens: true } },
    },
  });
}

export async function getAvailableDevices() {
  const session = await requireAdmin();
  return prisma.device.findMany({
    where: {
      status: "ASSIGNED",
      request: { requestedById: session.user.id },
    },
    orderBy: { slotLabel: "asc" },
    select: { id: true, slotLabel: true, deviceId: true, verificationId: true },
  });
}

// ── Trainee Management ──

export async function registerTrainee(data: {
  name: string;
  email: string;
  phone: string;
}) {
  const session = await requireAdmin();

  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) {
    return { error: "A user with this email already exists." };
  }

  await prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      phone: data.phone,
      role: "TRAINEE",
      createdById: session.user.id,
    },
  });

  revalidatePath("/admin");
  return { success: true };
}

export async function getTrainees() {
  const session = await requireAdmin();
  return prisma.user.findMany({
    where: {
      role: "TRAINEE",
      createdById: session.user.id,
    },
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { activationTokens: true, exams: true } },
      exams: { orderBy: { completedAt: "desc" } },
    },
  });
}

// ── Token Generation ──

export async function generateTokenForTrainee(data: {
  userId: string;
  deviceId: string;
}) {
  await requireAdmin();

  const device = await prisma.device.findUnique({
    where: { id: data.deviceId },
    include: { subscriptions: { where: { status: "ACTIVE" }, take: 1 } },
  });

  if (!device || device.subscriptions.length === 0) {
    return { error: "Device has no active subscription." };
  }

  const sub = device.subscriptions[0];
  const token = generateActivationToken();

  const created = await prisma.activationToken.create({
    data: {
      token,
      userId: data.userId,
      deviceId: data.deviceId,
      expiresAt: sub.endDate,
    },
  });

  revalidatePath("/admin");
  return { success: true, token: created.token };
}

export async function getTokens() {
  const session = await requireAdmin();
  return prisma.activationToken.findMany({
    where: { device: { request: { requestedById: session.user.id } } },
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { name: true, email: true } },
      device: {
        select: {
          id: true,
          deviceId: true,
          slotLabel: true,
          subscriptions: {
            orderBy: { createdAt: "desc" },
            take: 1,
            select: { status: true, startDate: true, endDate: true },
          },
        },
      },
    },
  });
}

// ── Exams ──

export async function getTraineeExams(userId: string) {
  await requireAdmin();
  return prisma.exam.findMany({
    where: { userId },
    orderBy: { completedAt: "desc" },
  });
}

// ── Return Request ──

export async function requestReturn(requestId: string) {
  const session = await requireAdmin();

  const request = await prisma.deviceRequest.findUnique({
    where: { id: requestId },
    include: { devices: { include: { subscriptions: { orderBy: { endDate: "desc" }, take: 1 } } } },
  });

  if (!request || request.requestedById !== session.user.id) {
    return { error: "Request not found or unauthorized." };
  }

  if (request.status !== "DELIVERED") {
    return { error: "Only delivered requests can be returned." };
  }

  // Check if all subscriptions have ended
  const now = new Date();
  const hasActiveSubscription = request.devices.some((device) => {
    const latestSub = device.subscriptions[0];
    return latestSub && latestSub.endDate > now;
  });

  if (hasActiveSubscription) {
    return { error: "Cannot return until subscription end date has passed." };
  }

  await prisma.deviceRequest.update({
    where: { id: requestId },
    data: { status: "RETURN_REQUESTED" },
  });

  revalidatePath("/admin");
  return { success: true };
}

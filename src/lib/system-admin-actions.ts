"use server";

import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

async function requireSystemAdmin() {
  const session = await auth();
  if (!session?.user || session.user.role !== "SYSTEM_ADMIN") {
    throw new Error("Unauthorized");
  }
  return session;
}

// ── Device Requests ──

export async function getAllDeviceRequests() {
  await requireSystemAdmin();
  return prisma.deviceRequest.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      requestedBy: { select: { id: true, name: true, email: true } },
      devices: {
        select: {
          id: true,
          slotLabel: true,
          deviceId: true,
          status: true,
          subscriptions: { orderBy: { createdAt: "desc" }, take: 1 },
        },
      },
    },
  });
}

/**
 * Approve + Assign: pick stock items, create device slots, mark stock as ASSIGNED.
 * Request goes to APPROVED status.
 */
export async function approveAndAssign(requestId: string, stockItemIds: string[]) {
  await requireSystemAdmin();

  const request = await prisma.deviceRequest.findUnique({ where: { id: requestId } });
  if (!request || request.status !== "PENDING") {
    return { error: "Request not found or not pending." };
  }

  if (stockItemIds.length !== request.quantity) {
    return { error: `Select exactly ${request.quantity} device(s).` };
  }

  const stockItems = await prisma.deviceStock.findMany({
    where: { id: { in: stockItemIds }, status: "AVAILABLE" },
  });
  if (stockItems.length !== stockItemIds.length) {
    return { error: "Some selected devices are no longer available in stock." };
  }

  // Check if any of these deviceIds are already assigned to existing Device records
  const existingDeviceIds = stockItems.map((item) => item.deviceId);
  const existingDevices = await prisma.device.findMany({
    where: { deviceId: { in: existingDeviceIds } },
    select: { deviceId: true },
  });

  if (existingDevices.length > 0) {
    const conflictingIds = existingDevices.map((d) => d.deviceId).join(", ");
    return { error: `Device(s) already assigned: ${conflictingIds}. Please select different stock items or clear existing assignments.` };
  }

  const deviceData = stockItems.map((item, i) => ({
    slotLabel: `Device ${i + 1}`,
    deviceId: item.deviceId,
    verificationId: item.verificationId,
    status: "ASSIGNED",
    requestId: request.id,
  }));

  await prisma.$transaction([
    prisma.deviceRequest.update({
      where: { id: requestId },
      data: { status: "APPROVED" },
    }),
    prisma.device.createMany({ data: deviceData }),
    ...stockItemIds.map((id) =>
      prisma.deviceStock.update({
        where: { id },
        data: { status: "ASSIGNED" },
      })
    ),
  ]);

  revalidatePath("/system-admin");
  return { success: true };
}

/**
 * Deliver: confirmation that devices have been physically handed over.
 */
export async function deliverRequest(requestId: string) {
  await requireSystemAdmin();

  const request = await prisma.deviceRequest.findUnique({ where: { id: requestId } });
  if (!request || request.status !== "APPROVED") {
    return { error: "Request not found or not approved." };
  }

  await prisma.deviceRequest.update({
    where: { id: requestId },
    data: { status: "DELIVERED", deliveredAt: new Date() },
  });

  revalidatePath("/system-admin");
  return { success: true };
}

export async function rejectRequest(requestId: string) {
  await requireSystemAdmin();
  await prisma.deviceRequest.update({
    where: { id: requestId },
    data: { status: "REJECTED" },
  });
  revalidatePath("/system-admin");
  return { success: true };
}

// ── Devices (assigned to admins) ──

export async function getAllDevices() {
  await requireSystemAdmin();
  return prisma.device.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      subscriptions: { orderBy: { createdAt: "desc" }, take: 1 },
      request: {
        select: {
          days: true,
          requestedBy: { select: { name: true, email: true } },
        },
      },
      _count: { select: { activationTokens: true } },
    },
  });
}

// ── Stock ──

export async function getDeviceStock() {
  await requireSystemAdmin();
  return prisma.deviceStock.findMany({
    orderBy: { deviceId: "asc" },
  });
}

export async function getAvailableStock() {
  await requireSystemAdmin();
  return prisma.deviceStock.findMany({
    where: { status: "AVAILABLE" },
    orderBy: { deviceId: "asc" },
  });
}

// ── Admins ──

export async function getAllAdmins() {
  await requireSystemAdmin();
  return prisma.user.findMany({
    where: { role: "ADMIN" },
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { deviceRequests: true } },
    },
  });
}

// ── Stats ──

export async function getSystemStats() {
  await requireSystemAdmin();
  const [totalAdmins, totalTrainees, totalDevices, totalExams, pendingRequests, returnRequests, stockAvailable, stockTotal] =
    await Promise.all([
      prisma.user.count({ where: { role: "ADMIN" } }),
      prisma.user.count({ where: { role: "TRAINEE" } }),
      prisma.device.count(),
      prisma.exam.count(),
      prisma.deviceRequest.count({ where: { status: "PENDING" } }),
      prisma.deviceRequest.count({ where: { status: "RETURN_REQUESTED" } }),
      prisma.deviceStock.count({ where: { status: "AVAILABLE" } }),
      prisma.deviceStock.count(),
    ]);
  return { totalAdmins, totalTrainees, totalDevices, totalExams, pendingRequests, returnRequests, stockAvailable, stockTotal };
}

// ── Return Processing ──

export async function confirmReturn(requestId: string) {
  await requireSystemAdmin();

  const request = await prisma.deviceRequest.findUnique({
    where: { id: requestId },
    include: { devices: true },
  });

  if (!request || request.status !== "RETURN_REQUESTED") {
    return { error: "Request not found or not in return requested status." };
  }

  // Get all device IDs assigned to this request
  const deviceIds = request.devices.map((d) => d.deviceId).filter(Boolean) as string[];

  await prisma.$transaction([
    // Update request status
    prisma.deviceRequest.update({
      where: { id: requestId },
      data: { status: "RETURNED" },
    }),
    // Cancel any remaining subscriptions
    prisma.subscription.updateMany({
      where: { device: { requestId }, status: "ACTIVE" },
      data: { status: "CANCELLED" },
    }),
    // Clear deviceId from device slots so stock can be reassigned
    ...request.devices.map((device) =>
      prisma.device.update({
        where: { id: device.id },
        data: { status: "EXPIRED", deviceId: null, verificationId: null },
      })
    ),
    // Return stock items to available
    ...deviceIds.map((deviceId) =>
      prisma.deviceStock.update({
        where: { deviceId },
        data: { status: "AVAILABLE", assignedTo: null },
      })
    ),
  ]);

  revalidatePath("/system-admin");
  return { success: true };
}

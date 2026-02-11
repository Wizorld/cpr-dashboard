"use client";

import { useState } from "react";
import { Paper, Text, SimpleGrid, Stack, Group, Badge, RingProgress, Progress, Table, ScrollArea, Pagination } from "@mantine/core";
import { IconPackage, IconDeviceDesktop, IconUsers, IconClipboardCheck, IconUserShield } from "@tabler/icons-react";

interface SystemOverviewTabProps {
  requests: any[];
  devices: any[];
  admins: any[];
  stats: {
    totalAdmins: number;
    totalTrainees: number;
    totalDevices: number;
    totalExams: number;
    pendingRequests: number;
  };
}

const ADMIN_PAGE_SIZE = 5;

function getDeviceStatus(device: any) {
  const sub = device.subscriptions?.[0];
  if (device.status === "AVAILABLE") return "available";
  if (!sub) return "inactive";
  const now = new Date(); now.setHours(0, 0, 0, 0);
  const start = new Date(sub.startDate); start.setHours(0, 0, 0, 0);
  const end = new Date(sub.endDate); end.setHours(23, 59, 59, 999);
  if (now >= start && now <= end) return "active";
  return "inactive";
}

export function SystemOverviewTab({ requests, devices, admins, stats }: SystemOverviewTabProps) {
  const [adminPage, setAdminPage] = useState(1);

  const pendingCount = requests.filter((r) => r.status === "PENDING").length;
  const approvedCount = requests.filter((r) => r.status === "APPROVED").length;
  const deliveredCount = requests.filter((r) => r.status === "DELIVERED").length;
  const rejectedCount = requests.filter((r) => r.status === "REJECTED").length;

  const activeDevices = devices.filter((d) => getDeviceStatus(d) === "active").length;
  const availableDevices = devices.filter((d) => getDeviceStatus(d) === "available").length;
  const inactiveDevices = devices.length - activeDevices - availableDevices;

  const deviceTotal = devices.length;
  const activePct = deviceTotal > 0 ? Math.round((activeDevices / deviceTotal) * 100) : 0;
  const availablePct = deviceTotal > 0 ? Math.round((availableDevices / deviceTotal) * 100) : 0;
  const inactivePct = deviceTotal > 0 ? Math.round((inactiveDevices / deviceTotal) * 100) : 0;

  const totalRequested = requests.reduce((sum, r) => sum + (r.quantity || 0), 0);

  const adminDeviceMap = new Map<string, { name: string; email: string; total: number; active: number; available: number }>();
  for (const d of devices) {
    const admin = d.request?.requestedBy;
    const key = admin?.email || "unknown";
    if (!adminDeviceMap.has(key)) {
      adminDeviceMap.set(key, { name: admin?.name || "—", email: key, total: 0, active: 0, available: 0 });
    }
    const entry = adminDeviceMap.get(key)!;
    entry.total++;
    const s = getDeviceStatus(d);
    if (s === "active") entry.active++;
    else if (s === "available") entry.available++;
  }
  const adminDeviceList = Array.from(adminDeviceMap.values()).sort((a, b) => b.total - a.total);
  const adminTotalPages = Math.ceil(adminDeviceList.length / ADMIN_PAGE_SIZE);
  const paginatedAdminList = adminDeviceList.slice((adminPage - 1) * ADMIN_PAGE_SIZE, adminPage * ADMIN_PAGE_SIZE);

  return (
    <Stack gap="lg">
      {/* Top stat cards */}
      <SimpleGrid cols={{ base: 2, sm: 3, md: 5 }} spacing={{ base: "xs", sm: "md" }}>
        <StatCard label="Admins" value={stats.totalAdmins} icon={<IconUserShield size={18} color="white" />} gradient="linear-gradient(135deg, #007aff 0%, #0a84ff 100%)" />
        <StatCard label="Trainees" value={stats.totalTrainees} icon={<IconUsers size={18} color="white" />} gradient="linear-gradient(135deg, #af52de 0%, #5856d6 100%)" />
        <StatCard label="Devices" value={stats.totalDevices} icon={<IconDeviceDesktop size={18} color="white" />} gradient="linear-gradient(135deg, #34c759 0%, #30d158 100%)" />
        <StatCard label="Exams" value={stats.totalExams} icon={<IconClipboardCheck size={18} color="white" />} gradient="linear-gradient(135deg, #ff9500 0%, #ff9f0a 100%)" />
        <StatCard label="Pending" value={stats.pendingRequests} icon={<IconPackage size={18} color="white" />} gradient="linear-gradient(135deg, #ff3b30 0%, #ff453a 100%)" />
      </SimpleGrid>

      <SimpleGrid cols={{ base: 1, md: 2 }} spacing={{ base: "xs", sm: "md" }}>
        {/* Request Pipeline */}
        <Paper p={{ base: "sm", sm: "lg" }} style={{ background: "#ffffff" }}>
          <Group gap="xs" mb="lg">
            <div style={{
              width: 28,
              height: 28,
              borderRadius: 6,
              background: "linear-gradient(135deg, #007aff 0%, #0a84ff 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}>
              <IconPackage size={14} color="white" />
            </div>
            <Text size="sm" fw={600} tt="uppercase" c="#86868b">Request Pipeline</Text>
            <Badge size="sm" radius="lg" style={{ background: "rgba(142, 142, 147, 0.1)", color: "#8e8e93" }}>{requests.length} total</Badge>
          </Group>
          <Stack gap="md">
            <PipelineRow label="Pending" count={pendingCount} total={requests.length} color="#ff9500" />
            <PipelineRow label="Approved" count={approvedCount} total={requests.length} color="#007aff" />
            <PipelineRow label="Delivered" count={deliveredCount} total={requests.length} color="#34c759" />
            <PipelineRow label="Rejected" count={rejectedCount} total={requests.length} color="#ff3b30" />
          </Stack>
          <Group justify="space-between" mt="md" pt="md" style={{ borderTop: "1px solid rgba(0, 0, 0, 0.06)" }}>
            <Text size="xs" c="#86868b">Total devices requested</Text>
            <Text size="sm" fw={600} c="#1d1d1f">{totalRequested}</Text>
          </Group>
        </Paper>

        {/* Device Stock */}
        <Paper p={{ base: "sm", sm: "lg" }} style={{ background: "#ffffff" }}>
          <Group gap="xs" mb="lg">
            <div style={{
              width: 28,
              height: 28,
              borderRadius: 6,
              background: "linear-gradient(135deg, #34c759 0%, #30d158 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}>
              <IconDeviceDesktop size={14} color="white" />
            </div>
            <Text size="sm" fw={600} tt="uppercase" c="#86868b">Device Stock</Text>
            <Badge size="sm" radius="lg" style={{ background: "rgba(142, 142, 147, 0.1)", color: "#8e8e93" }}>{deviceTotal} total</Badge>
          </Group>
          <Group justify="center" mb="md">
            <RingProgress
              size={140}
              thickness={16}
              roundCaps
              sections={[
                { value: availablePct, color: "#30b0c7", tooltip: `In Stock: ${availableDevices}` },
                { value: activePct, color: "#34c759", tooltip: `Deployed: ${activeDevices}` },
                { value: inactivePct, color: "#8e8e93", tooltip: `Expired: ${inactiveDevices}` },
              ]}
              label={<Text ta="center" size="lg" fw={700} c="#1d1d1f">{deviceTotal}</Text>}
            />
          </Group>
          <SimpleGrid cols={3}>
            <Stack gap={2} align="center">
              <Badge size="lg" radius="lg" style={{ background: "rgba(48, 176, 199, 0.1)", color: "#30b0c7" }}>{availableDevices}</Badge>
              <Text size="xs" c="#86868b">In Stock</Text>
            </Stack>
            <Stack gap={2} align="center">
              <Badge size="lg" radius="lg" style={{ background: "rgba(52, 199, 89, 0.1)", color: "#34c759" }}>{activeDevices}</Badge>
              <Text size="xs" c="#86868b">Deployed</Text>
            </Stack>
            <Stack gap={2} align="center">
              <Badge size="lg" radius="lg" style={{ background: "rgba(142, 142, 147, 0.1)", color: "#8e8e93" }}>{inactiveDevices}</Badge>
              <Text size="xs" c="#86868b">Expired</Text>
            </Stack>
          </SimpleGrid>
        </Paper>
      </SimpleGrid>

      {/* Stock by Admin */}
      <Paper style={{ background: "#ffffff" }}>
        <Group gap="xs" p={{ base: "sm", sm: "md" }} >
          <div style={{
            width: 28,
            height: 28,
            borderRadius: 6,
            background: "linear-gradient(135deg, #af52de 0%, #5856d6 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}>
            <IconUsers size={14} color="white" />
          </div>
          <Text size="sm" fw={600} tt="uppercase" c="#86868b">Stock by Admin</Text>
        </Group>
        {adminDeviceList.length === 0 ? (
          <Text ta="center" c="#86868b" py="xl" size="sm">No devices allocated yet.</Text>
        ) : (
          <>
            <ScrollArea>
              <Table style={{ minWidth: 500 }}>
                <Table.Thead>
                  <Table.Tr >
                    <Table.Th>Admin</Table.Th>
                    <Table.Th ta="center">Total</Table.Th>
                    <Table.Th ta="center">In Stock</Table.Th>
                    <Table.Th ta="center">Deployed</Table.Th>
                    <Table.Th ta="center">Requests</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {paginatedAdminList.map((a) => {
                    const adminData = admins.find((adm: any) => adm.email === a.email);
                    return (
                      <Table.Tr key={a.email} >
                        <Table.Td>
                          <Stack gap={0}>
                            <Text size="sm" fw={500} c="#1d1d1f">{a.name}</Text>
                            <Text size="xs" c="#86868b">{a.email}</Text>
                          </Stack>
                        </Table.Td>
                        <Table.Td ta="center">
                          <Badge size="sm" radius="md" style={{ background: "rgba(0, 122, 255, 0.1)", color: "#007aff" }}>{a.total}</Badge>
                        </Table.Td>
                        <Table.Td ta="center">
                          <Badge size="sm" radius="md" style={{ background: "rgba(48, 176, 199, 0.1)", color: "#30b0c7" }}>{a.available}</Badge>
                        </Table.Td>
                        <Table.Td ta="center">
                          <Badge size="sm" radius="md" style={{ background: "rgba(52, 199, 89, 0.1)", color: "#34c759" }}>{a.active}</Badge>
                        </Table.Td>
                        <Table.Td ta="center">
                          <Badge size="sm" radius="md" style={{ background: "rgba(175, 82, 222, 0.1)", color: "#af52de" }}>{adminData?._count?.deviceRequests || 0}</Badge>
                        </Table.Td>
                      </Table.Tr>
                    );
                  })}
                </Table.Tbody>
              </Table>
            </ScrollArea>
            {adminTotalPages > 1 && (
              <Group justify="center" p="md">
                <Pagination total={adminTotalPages} value={adminPage} onChange={setAdminPage} size="sm" radius="lg" />
              </Group>
            )}
          </>
        )}
      </Paper>
    </Stack>
  );
}

function StatCard({ label, value, icon, gradient }: { label: string; value: number; icon: React.ReactNode; gradient: string }) {
  return (
    <Paper p={{ base: "sm", sm: "md" }} style={{ background: "#ffffff" }}>
      <Group gap="sm" wrap="nowrap">
        <div style={{
          width: 36,
          height: 36,
          borderRadius: 8,
          background: gradient,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}>
          {icon}
        </div>
        <Stack gap={0}>
          <Text size="lg" fw={700} c="#1d1d1f">{value}</Text>
          <Text size="xs" c="#86868b">{label}</Text>
        </Stack>
      </Group>
    </Paper>
  );
}

function PipelineRow({ label, count, total, color }: { label: string; count: number; total: number; color: string }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <Stack gap={4}>
      <Group justify="space-between">
        <Group gap="xs">
          <div style={{ width: 8, height: 8, borderRadius: 4, background: color }} />
          <Text size="sm" c="#1d1d1f">{label}</Text>
        </Group>
        <Text size="sm" fw={600} c="#1d1d1f">{count}</Text>
      </Group>
      <Progress value={pct} color={color} size="xs" radius="xl" />
    </Stack>
  );
}

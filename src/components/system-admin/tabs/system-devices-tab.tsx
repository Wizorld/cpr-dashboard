"use client";

import { useMemo, useState } from "react";
import { Paper, SimpleGrid, Stack, Group, Text, Badge, ThemeIcon, RingProgress, Table, TextInput, Pagination } from "@mantine/core";
import { IconDeviceDesktop, IconSearch } from "@tabler/icons-react";

const PAGE_SIZE = 10;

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

export function SystemDevicesTab({ devices }: { devices: any[] }) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const total = devices.length;
  const activeCount = devices.filter((d) => getDeviceStatus(d) === "active").length;
  const availableCount = devices.filter((d) => getDeviceStatus(d) === "available").length;
  const inactiveCount = total - activeCount - availableCount;

  // Group devices by admin
  const adminStock = useMemo(() => {
    const map = new Map<string, { name: string; email: string; total: number; active: number; available: number; inactive: number }>();
    for (const d of devices) {
      const admin = d.request?.requestedBy;
      const key = admin?.email || "unknown";
      if (!map.has(key)) {
        map.set(key, { name: admin?.name || "—", email: admin?.email || "—", total: 0, active: 0, available: 0, inactive: 0 });
      }
      const entry = map.get(key)!;
      entry.total++;
      const status = getDeviceStatus(d);
      if (status === "active") entry.active++;
      else if (status === "available") entry.available++;
      else entry.inactive++;
    }
    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }, [devices]);

  const filteredAdmins = useMemo(() => {
    if (!search.trim()) return adminStock;
    const q = search.toLowerCase();
    return adminStock.filter(
      (a) => a.name.toLowerCase().includes(q) || a.email.toLowerCase().includes(q)
    );
  }, [adminStock, search]);

  const totalPages = Math.ceil(filteredAdmins.length / PAGE_SIZE);
  const paginatedAdmins = filteredAdmins.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const activePct = total > 0 ? Math.round((activeCount / total) * 100) : 0;
  const availablePct = total > 0 ? Math.round((availableCount / total) * 100) : 0;
  const inactivePct = total > 0 ? Math.round((inactiveCount / total) * 100) : 0;

  return (
    <Stack gap="lg">
      {/* Stock Summary */}
      <SimpleGrid cols={{ base: 1, md: 2 }}>
        <Paper shadow="xs" p="lg" radius="md" withBorder>
          <Group gap="xs" mb="md">
            <ThemeIcon color="blue" variant="light" size="sm"><IconDeviceDesktop size={14} /></ThemeIcon>
            <Text size="sm" fw={600} tt="uppercase" c="dimmed">Stock Summary</Text>
          </Group>
          <SimpleGrid cols={2}>
            <StockCard label="Total Devices" count={total} color="blue" />
            <StockCard label="Available (In Stock)" count={availableCount} color="teal" />
            <StockCard label="Active (Deployed)" count={activeCount} color="green" />
            <StockCard label="Inactive (Expired)" count={inactiveCount} color="gray" />
          </SimpleGrid>
        </Paper>

        <Paper shadow="xs" p="lg" radius="md" withBorder>
          <Group gap="xs" mb="md">
            <Text size="sm" fw={600} tt="uppercase" c="dimmed">Distribution</Text>
          </Group>
          <Group justify="center" py="sm">
            <RingProgress
              size={160}
              thickness={18}
              roundCaps
              sections={[
                { value: availablePct, color: "teal", tooltip: `Available: ${availableCount}` },
                { value: activePct, color: "green", tooltip: `Active: ${activeCount}` },
                { value: inactivePct, color: "gray", tooltip: `Inactive: ${inactiveCount}` },
              ]}
              label={
                <Text ta="center" size="lg" fw={700}>{total}</Text>
              }
            />
          </Group>
          <Group justify="center" gap="lg" mt="xs">
            <Group gap={6}><Badge color="teal" variant="filled" size="xs" circle /> <Text size="xs">Available</Text></Group>
            <Group gap={6}><Badge color="green" variant="filled" size="xs" circle /> <Text size="xs">Active</Text></Group>
            <Group gap={6}><Badge color="gray" variant="filled" size="xs" circle /> <Text size="xs">Inactive</Text></Group>
          </Group>
        </Paper>
      </SimpleGrid>

      {/* Per-Admin Breakdown */}
      <Paper shadow="xs" radius="md" withBorder>
        <Group justify="space-between" p="md" style={{ borderBottom: "1px solid var(--mantine-color-gray-2)" }}>
          <Group gap="md">
            <Text fw={600}>Stock by Admin</Text>
            <TextInput
              placeholder="Search by admin name, email..."
              leftSection={<IconSearch size={14} />}
              size="xs"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              style={{ width: 250 }}
            />
          </Group>
        </Group>

        {filteredAdmins.length === 0 ? (
          <Text ta="center" c="dimmed" py="xl" size="sm">
            {search ? "No admins match your search." : "No devices allocated yet."}
          </Text>
        ) : (
          <>
            <Table striped highlightOnHover>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Admin</Table.Th>
                  <Table.Th ta="center">Total</Table.Th>
                  <Table.Th ta="center">Available</Table.Th>
                  <Table.Th ta="center">Active</Table.Th>
                  <Table.Th ta="center">Inactive</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {paginatedAdmins.map((a) => (
                  <Table.Tr key={a.email}>
                    <Table.Td>
                      <Stack gap={0}>
                        <Text size="sm" fw={500}>{a.name}</Text>
                        <Text size="xs" c="dimmed">{a.email}</Text>
                      </Stack>
                    </Table.Td>
                    <Table.Td ta="center">
                      <Badge color="blue" variant="light" size="sm">{a.total}</Badge>
                    </Table.Td>
                    <Table.Td ta="center">
                      <Badge color="teal" variant="light" size="sm">{a.available}</Badge>
                    </Table.Td>
                    <Table.Td ta="center">
                      <Badge color="green" variant="light" size="sm">{a.active}</Badge>
                    </Table.Td>
                    <Table.Td ta="center">
                      <Badge color="gray" variant="light" size="sm">{a.inactive}</Badge>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
            {totalPages > 1 && (
              <Group justify="center" p="md">
                <Pagination total={totalPages} value={page} onChange={setPage} size="sm" />
              </Group>
            )}
          </>
        )}
      </Paper>
    </Stack>
  );
}

function StockCard({ label, count, color }: { label: string; count: number; color: string }) {
  return (
    <Paper p="md" radius="sm" bg={`var(--mantine-color-${color}-0)`}>
      <Text size="xl" fw={700} c={color}>{count}</Text>
      <Text size="xs" c="dimmed">{label}</Text>
    </Paper>
  );
}

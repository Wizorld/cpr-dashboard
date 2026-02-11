"use client";

import { useMemo, useState } from "react";
import { Paper, SimpleGrid, Stack, Group, Text, Badge, RingProgress, Table, TextInput, Pagination, ScrollArea, Box } from "@mantine/core";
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
    <Stack gap="md">
      {/* Stock Summary */}
      <SimpleGrid cols={{ base: 1, md: 2 }} spacing={{ base: "xs", sm: "md" }}>
        <Paper p={{ base: "sm", sm: "lg" }} style={{ background: "#ffffff" }}>
          <Group gap="xs" mb="md">
            <div style={{
              width: 28,
              height: 28,
              borderRadius: 6,
              background: "linear-gradient(135deg, #007aff 0%, #0a84ff 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}>
              <IconDeviceDesktop size={14} color="white" />
            </div>
            <Text size="sm" fw={600} tt="uppercase" c="#86868b">Stock Summary</Text>
          </Group>
          <SimpleGrid cols={2} spacing={{ base: "xs", sm: "sm" }}>
            <StockCard label="Total Devices" count={total} gradient="linear-gradient(135deg, #007aff 0%, #0a84ff 100%)" />
            <StockCard label="Available" count={availableCount} gradient="linear-gradient(135deg, #30b0c7 0%, #5ac8fa 100%)" />
            <StockCard label="Active" count={activeCount} gradient="linear-gradient(135deg, #34c759 0%, #30d158 100%)" />
            <StockCard label="Inactive" count={inactiveCount} gradient="linear-gradient(135deg, #8e8e93 0%, #636366 100%)" />
          </SimpleGrid>
        </Paper>

        <Paper p={{ base: "sm", sm: "lg" }} style={{ background: "#ffffff" }}>
          <Group gap="xs" mb="md">
            <Text size="sm" fw={600} tt="uppercase" c="#86868b">Distribution</Text>
          </Group>
          <Group justify="center" py="sm">
            <RingProgress
              size={140}
              thickness={16}
              roundCaps
              sections={[
                { value: availablePct, color: "#30b0c7", tooltip: `Available: ${availableCount}` },
                { value: activePct, color: "#34c759", tooltip: `Active: ${activeCount}` },
                { value: inactivePct, color: "#8e8e93", tooltip: `Inactive: ${inactiveCount}` },
              ]}
              label={<Text ta="center" size="lg" fw={700} c="#1d1d1f">{total}</Text>}
            />
          </Group>
          <Group justify="center" gap="md" mt="xs" wrap="wrap">
            <Group gap={6}><div style={{ width: 10, height: 10, borderRadius: 5, background: "#30b0c7" }} /> <Text size="xs" c="#86868b">Available</Text></Group>
            <Group gap={6}><div style={{ width: 10, height: 10, borderRadius: 5, background: "#34c759" }} /> <Text size="xs" c="#86868b">Active</Text></Group>
            <Group gap={6}><div style={{ width: 10, height: 10, borderRadius: 5, background: "#8e8e93" }} /> <Text size="xs" c="#86868b">Inactive</Text></Group>
          </Group>
        </Paper>
      </SimpleGrid>

      {/* Per-Admin Breakdown */}
      <Paper style={{ background: "#ffffff" }}>
        <Box p="lg" >
          <Stack gap="md">
            <Group gap="sm">
              <div style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                background: "linear-gradient(135deg, #af52de 0%, #5856d6 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}>
                <IconDeviceDesktop size={18} color="white" />
              </div>
              <Text fw={600} size="sm" c="#1d1d1f">Stock by Admin</Text>
            </Group>
            <TextInput
              placeholder="Search admins..."
              leftSection={<IconSearch size={16} color="#86868b" />}
              size="sm"
              radius="lg"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              style={{ maxWidth: 300 }}
              styles={{
                input: { background: "rgba(0, 0, 0, 0.03)", border: "none" },
              }}
            />
          </Stack>
        </Box>

        {filteredAdmins.length === 0 ? (
          <Text ta="center" c="#86868b" py="xl" size="sm">
            {search ? "No admins match your search." : "No devices allocated yet."}
          </Text>
        ) : (
          <>
            <ScrollArea>
              <Table style={{ minWidth: 500 }}>
                <Table.Thead>
                  <Table.Tr >
                    <Table.Th>Admin</Table.Th>
                    <Table.Th ta="center">Total</Table.Th>
                    <Table.Th ta="center">Available</Table.Th>
                    <Table.Th ta="center">Active</Table.Th>
                    <Table.Th ta="center">Inactive</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {paginatedAdmins.map((a) => (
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
                        <Badge size="sm" radius="md" style={{ background: "rgba(142, 142, 147, 0.1)", color: "#8e8e93" }}>{a.inactive}</Badge>
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </ScrollArea>
            {totalPages > 1 && (
              <Group justify="center" p="md">
                <Pagination total={totalPages} value={page} onChange={setPage} size="sm" radius="lg" />
              </Group>
            )}
          </>
        )}
      </Paper>
    </Stack>
  );
}

function StockCard({ label, count, gradient }: { label: string; count: number; gradient: string }) {
  return (
    <Paper p={{ base: "sm", sm: "md" }} radius="lg" style={{ background: "rgba(0, 0, 0, 0.02)" }}>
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
          <Text size="md" fw={700} c="white">{count}</Text>
        </div>
        <Text size="xs" c="#86868b">{label}</Text>
      </Group>
    </Paper>
  );
}

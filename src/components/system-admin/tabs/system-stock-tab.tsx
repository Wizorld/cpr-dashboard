"use client";

import { useState, useMemo } from "react";
import { Paper, Table, Badge, Group, Text, TextInput, Pagination, Stack, SimpleGrid } from "@mantine/core";
import { IconSearch } from "@tabler/icons-react";

const PAGE_SIZE = 10;

export function SystemStockTab({ stock }: { stock: any[] }) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const total = stock.length;
  const availableCount = stock.filter((s) => s.status === "AVAILABLE").length;
  const assignedCount = stock.filter((s) => s.status === "ASSIGNED").length;

  const filteredStock = useMemo(() => {
    if (!search.trim()) return stock;
    const q = search.toLowerCase();
    return stock.filter(
      (s) =>
        s.deviceId?.toLowerCase().includes(q) ||
        s.verificationId?.toLowerCase().includes(q) ||
        s.name?.toLowerCase().includes(q) ||
        s.status?.toLowerCase().includes(q)
    );
  }, [stock, search]);

  const totalPages = Math.ceil(filteredStock.length / PAGE_SIZE);
  const paginatedStock = filteredStock.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <Stack gap="md">
      <SimpleGrid cols={{ base: 3 }}>
        <StockCard label="Total" count={total} color="blue" />
        <StockCard label="Available" count={availableCount} color="teal" />
        <StockCard label="Assigned" count={assignedCount} color="orange" />
      </SimpleGrid>

      <Paper shadow="xs" radius="md" withBorder>
        <Group justify="space-between" p="md" style={{ borderBottom: "1px solid var(--mantine-color-gray-2)" }}>
          <Group gap="md">
            <Text fw={600}>Device Stock</Text>
            <TextInput
              placeholder="Search by ID, name, status..."
              leftSection={<IconSearch size={14} />}
              size="xs"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              style={{ width: 250 }}
            />
          </Group>
        </Group>

        {filteredStock.length === 0 ? (
          <Text ta="center" c="dimmed" py="xl" size="sm">
            {search ? "No devices match your search." : "No devices in stock."}
          </Text>
        ) : (
          <>
            <Table striped highlightOnHover>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Device ID</Table.Th>
                  <Table.Th>Verification ID</Table.Th>
                  <Table.Th>Name</Table.Th>
                  <Table.Th>Status</Table.Th>
                  <Table.Th>Added</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {paginatedStock.map((s: any) => (
                  <Table.Tr key={s.id}>
                    <Table.Td ff="monospace" fw={500}>{s.deviceId}</Table.Td>
                    <Table.Td ff="monospace">{s.verificationId || "—"}</Table.Td>
                    <Table.Td>{s.name}</Table.Td>
                    <Table.Td>
                      <Badge
                        color={s.status === "AVAILABLE" ? "teal" : "orange"}
                        variant="light"
                        size="sm"
                      >
                        {s.status}
                      </Badge>
                    </Table.Td>
                    <Table.Td c="dimmed">{new Date(s.createdAt).toISOString().split("T")[0]}</Table.Td>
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
    <Paper shadow="xs" p="md" radius="md" withBorder>
      <Text size="xl" fw={700} c={color}>{count}</Text>
      <Text size="xs" c="dimmed">{label}</Text>
    </Paper>
  );
}

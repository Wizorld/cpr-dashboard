"use client";

import { useState, useMemo } from "react";
import { Paper, Table, Badge, Group, Text, TextInput, Pagination, Stack, SimpleGrid, ScrollArea, Box } from "@mantine/core";
import { IconSearch, IconPackage } from "@tabler/icons-react";

const PAGE_SIZE = 10;

const statusStyles: Record<string, { bg: string; color: string }> = {
  AVAILABLE: { bg: "rgba(48, 176, 199, 0.1)", color: "#30b0c7" },
  ASSIGNED: { bg: "rgba(255, 149, 0, 0.1)", color: "#ff9500" },
};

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
      <SimpleGrid cols={{ base: 3 }} spacing={{ base: "xs", sm: "md" }}>
        <StockCard label="Total" count={total} gradient="linear-gradient(135deg, #007aff 0%, #0a84ff 100%)" />
        <StockCard label="Available" count={availableCount} gradient="linear-gradient(135deg, #30b0c7 0%, #5ac8fa 100%)" />
        <StockCard label="Assigned" count={assignedCount} gradient="linear-gradient(135deg, #ff9500 0%, #ff9f0a 100%)" />
      </SimpleGrid>

      <Paper style={{ background: "#ffffff" }}>
        <Box p="lg" >
          <Stack gap="md">
            <Group gap="sm">
              <div style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                background: "linear-gradient(135deg, #30b0c7 0%, #5ac8fa 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}>
                <IconPackage size={18} color="white" />
              </div>
              <Text fw={600} size="sm" c="#1d1d1f">Device Stock</Text>
            </Group>
            <TextInput
              placeholder="Search devices..."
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

        {filteredStock.length === 0 ? (
          <Text ta="center" c="#86868b" py="xl" size="sm">
            {search ? "No devices match your search." : "No devices in stock."}
          </Text>
        ) : (
          <>
            <ScrollArea>
              <Table style={{ minWidth: 550 }}>
                <Table.Thead>
                  <Table.Tr >
                    <Table.Th>Device ID</Table.Th>
                    <Table.Th>Verification</Table.Th>
                    <Table.Th>Name</Table.Th>
                    <Table.Th>Status</Table.Th>
                    <Table.Th>Added</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {paginatedStock.map((s: any) => {
                    const style = statusStyles[s.status] || statusStyles.ASSIGNED;
                    return (
                      <Table.Tr key={s.id} >
                        <Table.Td style={{ fontFamily: "monospace", fontSize: 12, fontWeight: 500, color: "#1d1d1f" }}>{s.deviceId}</Table.Td>
                        <Table.Td style={{ fontFamily: "monospace", fontSize: 11, color: "#86868b" }}>{s.verificationId || "—"}</Table.Td>
                        <Table.Td>
                          <Text size="sm" lineClamp={1} c="#1d1d1f">{s.name}</Text>
                        </Table.Td>
                        <Table.Td>
                          <Badge size="sm" radius="md" style={{ background: style.bg, color: style.color }}>{s.status}</Badge>
                        </Table.Td>
                        <Table.Td c="#86868b" style={{ whiteSpace: "nowrap" }}>{new Date(s.createdAt).toISOString().split("T")[0]}</Table.Td>
                      </Table.Tr>
                    );
                  })}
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
    <Paper p={{ base: "sm", sm: "md" }} style={{ background: "#ffffff" }}>
      <Group gap="sm" wrap="nowrap">
        <div style={{
          width: 40,
          height: 40,
          borderRadius: 10,
          background: gradient,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}>
          <Text size="lg" fw={700} c="white">{count}</Text>
        </div>
        <Text size="sm" c="#86868b">{label}</Text>
      </Group>
    </Paper>
  );
}

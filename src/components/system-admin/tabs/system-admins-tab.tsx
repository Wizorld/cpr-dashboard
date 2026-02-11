"use client";

import { useState, useMemo } from "react";
import { Paper, Table, Group, Text, TextInput, Pagination, ScrollArea, Box, Stack } from "@mantine/core";
import { IconSearch, IconUserShield } from "@tabler/icons-react";

const PAGE_SIZE = 10;

export function SystemAdminsTab({ admins }: { admins: any[] }) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const filteredAdmins = useMemo(() => {
    if (!search.trim()) return admins;
    const q = search.toLowerCase();
    return admins.filter(
      (a) =>
        a.name?.toLowerCase().includes(q) ||
        a.email?.toLowerCase().includes(q)
    );
  }, [admins, search]);

  const totalPages = Math.ceil(filteredAdmins.length / PAGE_SIZE);
  const paginatedAdmins = filteredAdmins.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <Paper style={{ background: "#ffffff" }}>
      <Box p="lg" >
        <Stack gap="md">
          <Group gap="sm">
            <div style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              background: "linear-gradient(135deg, #5856d6 0%, #af52de 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}>
              <IconUserShield size={18} color="white" />
            </div>
            <Text fw={600} size="sm" c="#1d1d1f">Admins</Text>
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
          {search ? "No admins match your search." : "No admins registered."}
        </Text>
      ) : (
        <>
          <ScrollArea>
            <Table style={{ minWidth: 500 }}>
              <Table.Thead>
                <Table.Tr >
                  <Table.Th>Name</Table.Th>
                  <Table.Th>Email</Table.Th>
                  <Table.Th>Requests</Table.Th>
                  <Table.Th>Joined</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {paginatedAdmins.map((a: any) => (
                  <Table.Tr key={a.id} >
                    <Table.Td fw={500} c="#1d1d1f">{a.name || "—"}</Table.Td>
                    <Table.Td>
                      <Text size="sm" lineClamp={1} c="#1d1d1f">{a.email}</Text>
                    </Table.Td>
                    <Table.Td c="#1d1d1f">{a._count?.deviceRequests || 0}</Table.Td>
                    <Table.Td c="#86868b" style={{ whiteSpace: "nowrap" }}>{new Date(a.createdAt).toISOString().split("T")[0]}</Table.Td>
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
  );
}

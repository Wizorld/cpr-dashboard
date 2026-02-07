"use client";

import { useState, useMemo } from "react";
import { Paper, Table, Group, Text, TextInput, Pagination } from "@mantine/core";
import { IconSearch } from "@tabler/icons-react";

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
    <Paper shadow="xs" radius="md" withBorder>
      <Group justify="space-between" p="md" style={{ borderBottom: "1px solid var(--mantine-color-gray-2)" }}>
        <Group gap="md">
          <Text fw={600}>Admins</Text>
          <TextInput
            placeholder="Search by name, email..."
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
          {search ? "No admins match your search." : "No admins registered."}
        </Text>
      ) : (
        <>
          <Table striped highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Name</Table.Th>
                <Table.Th>Email</Table.Th>
                <Table.Th>Device Requests</Table.Th>
                <Table.Th>Joined</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {paginatedAdmins.map((a: any) => (
                <Table.Tr key={a.id}>
                  <Table.Td fw={500}>{a.name || "—"}</Table.Td>
                  <Table.Td>{a.email}</Table.Td>
                  <Table.Td>{a._count?.deviceRequests || 0}</Table.Td>
                  <Table.Td c="dimmed">{new Date(a.createdAt).toISOString().split("T")[0]}</Table.Td>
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
  );
}

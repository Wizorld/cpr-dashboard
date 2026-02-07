"use client";

import { useState, useMemo } from "react";
import { Paper, Table, Badge, Button, Group, Text, Modal, TextInput, Stack, Pagination, Alert } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconPlus, IconSearch, IconAlertCircle, IconArrowBack } from "@tabler/icons-react";
import { createDeviceRequest, requestReturn } from "@/lib/admin-actions";

const PAGE_SIZE = 10;

const statusColors: Record<string, string> = {
  PENDING: "yellow",
  APPROVED: "blue",
  DELIVERED: "green",
  REJECTED: "red",
  RETURN_REQUESTED: "orange",
  RETURNED: "gray",
};

export function DeviceRequestsTab({ requests }: { requests: any[] }) {
  const [opened, { open, close }] = useDisclosure(false);
  const [loading, setLoading] = useState(false);
  const [returnLoadingId, setReturnLoadingId] = useState<string | null>(null);
  const [quantity, setQuantity] = useState("");
  const [days, setDays] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [returnError, setReturnError] = useState("");

  const filteredRequests = useMemo(() => {
    if (!search.trim()) return requests;
    const q = search.toLowerCase();
    return requests.filter(
      (r) =>
        r.status?.toLowerCase().includes(q) ||
        r.requestedBy?.email?.toLowerCase().includes(q) ||
        r.quantity?.toString().includes(q) ||
        r.days?.toString().includes(q)
    );
  }, [requests, search]);

  const totalPages = Math.ceil(filteredRequests.length / PAGE_SIZE);
  const paginatedRequests = filteredRequests.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const result = await createDeviceRequest({ quantity: parseInt(quantity), days: parseInt(days) });
      if (result?.error) {
        setError(result.error);
      } else {
        close();
        setQuantity("");
        setDays("");
      }
    } catch (err: any) {
      setError(err.message || "Failed to create request");
    } finally {
      setLoading(false);
    }
  };

  const handleRequestReturn = async (requestId: string) => {
    setReturnLoadingId(requestId);
    setReturnError("");
    try {
      const result = await requestReturn(requestId);
      if (result?.error) {
        setReturnError(result.error);
      }
    } catch (err: any) {
      setReturnError(err.message || "Failed to request return");
    } finally {
      setReturnLoadingId(null);
    }
  };

  return (
    <>
      <Paper shadow="xs" radius="md" withBorder>
        <Group justify="space-between" p="md" style={{ borderBottom: "1px solid var(--mantine-color-gray-2)" }}>
          <Group gap="md">
            <Text fw={600}>Device Requests</Text>
            <TextInput
              placeholder="Search by status, email..."
              leftSection={<IconSearch size={14} />}
              size="xs"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              style={{ width: 200 }}
            />
          </Group>
          <Button size="xs" color="red" leftSection={<IconPlus size={14} />} onClick={() => { setError(""); open(); }}>
            New Request
          </Button>
        </Group>

        {returnError && (
          <Alert color="red" icon={<IconAlertCircle size={16} />} m="md" withCloseButton onClose={() => setReturnError("")}>
            {returnError}
          </Alert>
        )}

        {filteredRequests.length === 0 ? (
          <Text ta="center" c="dimmed" py="xl" size="sm">
            {search ? "No requests match your search." : "No device requests yet."}
          </Text>
        ) : (
          <>
            <Table striped highlightOnHover>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Date</Table.Th>
                  <Table.Th>Quantity</Table.Th>
                  <Table.Th>Days</Table.Th>
                  <Table.Th>Status</Table.Th>
                  <Table.Th>Devices</Table.Th>
                  <Table.Th>Delivered At</Table.Th>
                  <Table.Th>Actions</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {paginatedRequests.map((r: any) => (
                  <Table.Tr key={r.id}>
                    <Table.Td c="dimmed">{new Date(r.createdAt).toISOString().split("T")[0]}</Table.Td>
                    <Table.Td fw={500}>{r.quantity}</Table.Td>
                    <Table.Td>{r.days} days</Table.Td>
                    <Table.Td>
                      <Badge color={statusColors[r.status] || "gray"} variant="light" size="sm">{r.status}</Badge>
                    </Table.Td>
                    <Table.Td>
                      {r.devices?.length > 0 ? (
                        <Group gap={4}>
                          {r.devices.map((d: any) => (
                            <Badge key={d.id} size="xs" variant="dot" color={d.status === "ACTIVE" ? "green" : d.status === "AVAILABLE" ? "blue" : "gray"}>
                              {d.deviceId || d.slotLabel}
                            </Badge>
                          ))}
                        </Group>
                      ) : "—"}
                    </Table.Td>
                    <Table.Td c="dimmed">
                      {r.deliveredAt ? new Date(r.deliveredAt).toISOString().split("T")[0] : "—"}
                    </Table.Td>
                    <Table.Td>
                      {r.status === "DELIVERED" && (
                        <Button
                          size="compact-xs"
                          variant="light"
                          color="orange"
                          leftSection={<IconArrowBack size={12} />}
                          loading={returnLoadingId === r.id}
                          onClick={() => handleRequestReturn(r.id)}
                        >
                          Request Return
                        </Button>
                      )}
                      {r.status === "RETURN_REQUESTED" && (
                        <Text size="xs" c="dimmed">Awaiting pickup</Text>
                      )}
                      {r.status === "RETURNED" && (
                        <Badge color="gray" variant="light" size="xs">Returned</Badge>
                      )}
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

      <Modal opened={opened} onClose={close} title="Request Devices" centered>
        <form onSubmit={handleSubmit}>
          <Stack gap="md">
            <TextInput label="Number of Devices" type="number" min={1} placeholder="e.g. 5" value={quantity} onChange={e => setQuantity(e.target.value)} required />
            <TextInput label="Number of Days" type="number" min={1} placeholder="e.g. 30" value={days} onChange={e => setDays(e.target.value)} required />
            {error && <Alert color="red" icon={<IconAlertCircle size={16} />}>{error}</Alert>}
            <Button type="submit" color="red" loading={loading} fullWidth>
              Submit Request
            </Button>
          </Stack>
        </form>
      </Modal>
    </>
  );
}

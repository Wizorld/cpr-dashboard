"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Paper, Table, Badge, Button, Group, Text, TextInput, Pagination, Stack, Modal, Alert, Checkbox } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconSearch, IconCheck, IconX, IconAlertCircle, IconTruckDelivery, IconPackageImport } from "@tabler/icons-react";
import { approveAndAssign, rejectRequest, deliverRequest, confirmReturn } from "@/lib/system-admin-actions";

const PAGE_SIZE = 10;

const statusColors: Record<string, string> = {
  PENDING: "yellow",
  APPROVED: "blue",
  DELIVERED: "green",
  REJECTED: "red",
  RETURN_REQUESTED: "orange",
  RETURNED: "gray",
};

interface Props {
  requests: any[];
  stock: any[];
}

export function SystemRequestsTab({ requests, stock }: Props) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  // Approve modal
  const [approveOpened, { open: openApprove, close: closeApprove }] = useDisclosure(false);
  const [approveReq, setApproveReq] = useState<any>(null);
  const [selectedStockIds, setSelectedStockIds] = useState<string[]>([]);
  const [approveLoading, setApproveLoading] = useState(false);
  const [approveError, setApproveError] = useState("");

  const availableStock = stock.filter((s) => s.status === "AVAILABLE");

  const filteredRequests = useMemo(() => {
    if (!search.trim()) return requests;
    const q = search.toLowerCase();
    return requests.filter(
      (r) =>
        r.status?.toLowerCase().includes(q) ||
        r.requestedBy?.name?.toLowerCase().includes(q) ||
        r.requestedBy?.email?.toLowerCase().includes(q)
    );
  }, [requests, search]);

  const totalPages = Math.ceil(filteredRequests.length / PAGE_SIZE);
  const paginatedRequests = filteredRequests.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleReject = async (id: string) => {
    setLoadingId(id);
    try {
      await rejectRequest(id);
      router.refresh();
    } finally {
      setLoadingId(null);
    }
  };

  const handleDeliver = async (id: string) => {
    setLoadingId(id);
    try {
      await deliverRequest(id);
      router.refresh();
    } finally {
      setLoadingId(null);
    }
  };

  const handleConfirmReturn = async (id: string) => {
    setLoadingId(id);
    try {
      await confirmReturn(id);
      router.refresh();
    } finally {
      setLoadingId(null);
    }
  };

  const openApproveModal = (request: any) => {
    setApproveReq(request);
    setSelectedStockIds([]);
    setApproveError("");
    openApprove();
  };

  const toggleStock = (stockId: string) => {
    setSelectedStockIds((prev) => {
      if (prev.includes(stockId)) return prev.filter((id) => id !== stockId);
      if (approveReq && prev.length >= approveReq.quantity) return prev;
      return [...prev, stockId];
    });
  };

  const handleApprove = async () => {
    if (!approveReq) return;
    if (selectedStockIds.length !== approveReq.quantity) {
      setApproveError(`Select exactly ${approveReq.quantity} device(s).`);
      return;
    }
    setApproveLoading(true);
    setApproveError("");
    try {
      const result = await approveAndAssign(approveReq.id, selectedStockIds);
      if (result?.error) {
        setApproveError(result.error);
      } else {
        closeApprove();
        router.refresh();
      }
    } catch (err: any) {
      setApproveError(err.message || "Failed to approve");
    } finally {
      setApproveLoading(false);
    }
  };

  return (
    <>
      <Paper shadow="xs" radius="md" withBorder>
        <Group justify="space-between" p="md" style={{ borderBottom: "1px solid var(--mantine-color-gray-2)" }}>
          <Group gap="md">
            <Text fw={600}>All Device Requests</Text>
            <TextInput
              placeholder="Search by admin, status..."
              leftSection={<IconSearch size={14} />}
              size="xs"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              style={{ width: 250 }}
            />
          </Group>
        </Group>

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
                  <Table.Th>Admin</Table.Th>
                  <Table.Th>Qty</Table.Th>
                  <Table.Th>Days</Table.Th>
                  <Table.Th>Status</Table.Th>
                  <Table.Th>Devices</Table.Th>
                  <Table.Th>Actions</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {paginatedRequests.map((r: any) => (
                  <Table.Tr key={r.id}>
                    <Table.Td c="dimmed">{new Date(r.createdAt).toISOString().split("T")[0]}</Table.Td>
                    <Table.Td>
                      <Stack gap={0}>
                        <Text size="sm" fw={500}>{r.requestedBy?.name || "—"}</Text>
                        <Text size="xs" c="dimmed">{r.requestedBy?.email}</Text>
                      </Stack>
                    </Table.Td>
                    <Table.Td fw={500}>{r.quantity}</Table.Td>
                    <Table.Td>{r.days}d</Table.Td>
                    <Table.Td>
                      <Badge color={statusColors[r.status] || "gray"} variant="light" size="sm">{r.status}</Badge>
                    </Table.Td>
                    <Table.Td>
                      {r.devices?.length > 0 ? (
                        <Group gap={4}>
                          {r.devices.slice(0, 3).map((d: any) => (
                            <Badge key={d.id} size="xs" variant="dot" color={d.status === "ACTIVE" ? "green" : "blue"}>
                              {d.deviceId || d.slotLabel}
                            </Badge>
                          ))}
                          {r.devices.length > 3 && (
                            <Text size="xs" c="dimmed">+{r.devices.length - 3}</Text>
                          )}
                        </Group>
                      ) : "—"}
                    </Table.Td>
                    <Table.Td>
                      {r.status === "PENDING" && (
                        <Group gap="xs">
                          <Button
                            size="compact-xs" variant="light" color="green"
                            leftSection={<IconCheck size={12} />}
                            onClick={() => openApproveModal(r)}
                            disabled={availableStock.length < r.quantity}
                          >
                            Approve
                          </Button>
                          <Button
                            size="compact-xs" variant="light" color="red"
                            leftSection={<IconX size={12} />}
                            loading={loadingId === r.id}
                            onClick={() => handleReject(r.id)}
                          >
                            Reject
                          </Button>
                        </Group>
                      )}
                      {r.status === "APPROVED" && (
                        <Button
                          size="compact-xs" variant="light" color="blue"
                          leftSection={<IconTruckDelivery size={12} />}
                          loading={loadingId === r.id}
                          onClick={() => handleDeliver(r.id)}
                        >
                          Deliver
                        </Button>
                      )}
                      {r.status === "RETURN_REQUESTED" && (
                        <Button
                          size="compact-xs" variant="light" color="teal"
                          leftSection={<IconPackageImport size={12} />}
                          loading={loadingId === r.id}
                          onClick={() => handleConfirmReturn(r.id)}
                        >
                          Confirm Return
                        </Button>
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

      {/* Approve & Assign Modal */}
      <Modal opened={approveOpened} onClose={closeApprove} title="Approve & Assign Devices" centered size="md">
        <Stack gap="md">
          <Text size="sm" c="dimmed">
            Select {approveReq?.quantity} device(s) from stock to assign to{" "}
            <Text span fw={500}>{approveReq?.requestedBy?.name || approveReq?.requestedBy?.email}</Text>.
          </Text>
          <Badge color="teal" variant="light" size="sm">
            {selectedStockIds.length}/{approveReq?.quantity} selected · {availableStock.length} in stock
          </Badge>

          {availableStock.length === 0 ? (
            <Alert color="red" icon={<IconAlertCircle size={16} />}>No devices available in stock.</Alert>
          ) : (
            <Paper withBorder radius="sm" p="xs" mah={300} style={{ overflow: "auto" }}>
              <Stack gap="xs">
                {availableStock.map((item) => (
                  <Checkbox
                    key={item.id}
                    label={
                      <Group gap="xs">
                        <Text size="sm" ff="monospace" fw={500}>{item.deviceId}</Text>
                        <Text size="xs" c="dimmed">{item.name}</Text>
                      </Group>
                    }
                    checked={selectedStockIds.includes(item.id)}
                    onChange={() => toggleStock(item.id)}
                    disabled={!selectedStockIds.includes(item.id) && selectedStockIds.length >= (approveReq?.quantity || 0)}
                  />
                ))}
              </Stack>
            </Paper>
          )}

          {approveError && <Alert color="red" icon={<IconAlertCircle size={16} />}>{approveError}</Alert>}
          <Button
            color="green"
            leftSection={<IconCheck size={16} />}
            loading={approveLoading}
            onClick={handleApprove}
            disabled={selectedStockIds.length !== approveReq?.quantity}
            fullWidth
          >
            Approve & Assign ({selectedStockIds.length}/{approveReq?.quantity})
          </Button>
        </Stack>
      </Modal>
    </>
  );
}

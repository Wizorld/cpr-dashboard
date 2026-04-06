"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Paper, Table, Badge, Button, Group, Text, TextInput, Pagination, Stack, Modal, Alert, Checkbox, ScrollArea, Box } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconSearch, IconCheck, IconX, IconAlertCircle, IconTruckDelivery, IconPackageImport, IconPackage, IconLock } from "@tabler/icons-react";
import { approveAndAssign, rejectRequest, deliverRequest, confirmReturn } from "@/lib/system-admin-actions";

const PAGE_SIZE = 10;

const statusStyles: Record<string, { bg: string; color: string }> = {
  PENDING: { bg: "rgba(255, 149, 0, 0.1)", color: "#ff9500" },
  APPROVED: { bg: "rgba(0, 122, 255, 0.1)", color: "#007aff" },
  DELIVERED: { bg: "rgba(52, 199, 89, 0.1)", color: "#34c759" },
  REJECTED: { bg: "rgba(255, 59, 48, 0.1)", color: "#ff3b30" },
  RETURN_REQUESTED: { bg: "rgba(255, 149, 0, 0.1)", color: "#ff9500" },
  RETURNED: { bg: "rgba(142, 142, 147, 0.1)", color: "#8e8e93" },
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
      <Paper style={{ background: "#ffffff" }}>
        <Box p="lg" >
          <Stack gap="md">
            <Group gap="sm">
              <div style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                background: "linear-gradient(135deg, #007aff 0%, #0a84ff 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}>
                <IconPackage size={18} color="white" />
              </div>
              <Text fw={600} size="sm" c="#1d1d1f">All Device Requests</Text>
              <Badge 
                size="sm" 
                radius="lg"
                style={{ background: "rgba(0, 122, 255, 0.1)", color: "#007aff" }}
              >
                {requests.length} Total
              </Badge>
            </Group>
            <TextInput
              placeholder="Search requests..."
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

        {filteredRequests.length === 0 ? (
          <Text ta="center" c="#86868b" py="xl" size="sm">
            {search ? "No requests match your search." : "No device requests yet."}
          </Text>
        ) : (
          <>
            <ScrollArea>
              <Table style={{ minWidth: 750 }}>
                <Table.Thead>
                  <Table.Tr >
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
                  {paginatedRequests.map((r: any) => {
                    const style = statusStyles[r.status] || statusStyles.RETURNED;
                    return (
                      <Table.Tr key={r.id} >
                        <Table.Td c="#86868b" style={{ whiteSpace: "nowrap" }}>{new Date(r.createdAt).toISOString().split("T")[0]}</Table.Td>
                        <Table.Td>
                          <Stack gap={0}>
                            <Text size="xs" fw={500} lineClamp={1} c="#1d1d1f">{r.requestedBy?.name || "—"}</Text>
                            <Text size="xs" c="#86868b" lineClamp={1}>{r.requestedBy?.email}</Text>
                          </Stack>
                        </Table.Td>
                        <Table.Td fw={500} c="#1d1d1f">{r.quantity}</Table.Td>
                        <Table.Td c="#1d1d1f">{r.days}d</Table.Td>
                        <Table.Td>
                          <Badge size="sm" radius="md" style={{ background: style.bg, color: style.color }}>{r.status}</Badge>
                        </Table.Td>
                        <Table.Td>
                          {r.devices?.length > 0 ? (
                            <Group gap={4} wrap="nowrap">
                              {r.devices.slice(0, 2).map((d: any) => (
                                <Badge 
                                  key={d.id} 
                                  size="xs" 
                                  radius="md"
                                  style={{ 
                                    background: d.status === "ACTIVE" ? "rgba(52, 199, 89, 0.1)" : "rgba(0, 122, 255, 0.1)",
                                    color: d.status === "ACTIVE" ? "#34c759" : "#007aff",
                                  }}
                                >
                                  {d.deviceId || d.slotLabel}
                                </Badge>
                              ))}
                              {r.devices.length > 2 && (
                                <Text size="xs" c="#86868b">+{r.devices.length - 2}</Text>
                              )}
                            </Group>
                          ) : "—"}
                        </Table.Td>
                        <Table.Td>
                          {r.status === "PENDING" && (
                            <Group gap={4} wrap="nowrap">
                              <Button
                                size="compact-xs" 
                                radius="lg"
                                leftSection={availableStock.length < r.quantity ? <IconLock size={10} /> : <IconCheck size={10} />}
                                onClick={() => openApproveModal(r)}
                                disabled={availableStock.length < r.quantity}
                                style={{ background: "rgba(52, 199, 89, 0.1)", color: "#34c759", border: "none" }}
                              >
                                OK
                              </Button>
                              <Button
                                size="compact-xs" 
                                radius="lg"
                                leftSection={<IconX size={10} />}
                                loading={loadingId === r.id}
                                onClick={() => handleReject(r.id)}
                                style={{ background: "rgba(255, 59, 48, 0.1)", color: "#ff3b30", border: "none" }}
                              >
                                No
                              </Button>
                            </Group>
                          )}
                          {r.status === "APPROVED" && (
                            <Button
                              size="compact-xs" 
                              radius="lg"
                              leftSection={<IconTruckDelivery size={10} />}
                              loading={loadingId === r.id}
                              onClick={() => handleDeliver(r.id)}
                              style={{ background: "rgba(0, 122, 255, 0.1)", color: "#007aff", border: "none" }}
                            >
                              Ship
                            </Button>
                          )}
                          {r.status === "RETURN_REQUESTED" && (
                            <Button
                              size="compact-xs" 
                              radius="lg"
                              leftSection={<IconPackageImport size={10} />}
                              loading={loadingId === r.id}
                              onClick={() => handleConfirmReturn(r.id)}
                              style={{ background: "rgba(48, 176, 199, 0.1)", color: "#30b0c7", border: "none" }}
                            >
                              Confirm
                            </Button>
                          )}
                          {r.status === "RETURNED" && (
                            <Badge size="sm" radius="md" style={{ background: "rgba(142, 142, 147, 0.1)", color: "#8e8e93" }}>Done</Badge>
                          )}
                        </Table.Td>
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

      {/* Approve & Assign Modal */}
      <Modal 
        opened={approveOpened} 
        onClose={closeApprove} 
        title={<Text fw={600} c="#1d1d1f">Approve & Assign Devices</Text>}
        centered 
        size="md"
        radius="xl"
        overlayProps={{ backgroundOpacity: 0.3, blur: 8 }}
      >
        <Stack gap="md">
          <Text size="sm" c="#86868b">
            Select {approveReq?.quantity} device(s) from stock to assign to{" "}
            <Text span fw={500} c="#1d1d1f">{approveReq?.requestedBy?.name || approveReq?.requestedBy?.email}</Text>.
          </Text>
          <Badge 
            size="sm" 
            radius="lg"
            style={{ background: "rgba(48, 176, 199, 0.1)", color: "#30b0c7" }}
          >
            {selectedStockIds.length}/{approveReq?.quantity} selected · {availableStock.length} in stock
          </Badge>

          {availableStock.length === 0 ? (
            <Alert color="red" icon={<IconAlertCircle size={16} />} radius="lg">No devices available in stock.</Alert>
          ) : (
            <Paper p="sm" radius="lg" mah={300} style={{ overflow: "auto", background: "rgba(0, 0, 0, 0.02)" }}>
              <Stack gap="xs">
                {availableStock.map((item) => (
                  <Checkbox
                    key={item.id}
                    label={
                      <Group gap="xs">
                        <Text size="sm" ff="monospace" fw={500} c="#1d1d1f">{item.deviceId}</Text>
                        <Text size="xs" c="#86868b">{item.name}</Text>
                      </Group>
                    }
                    checked={selectedStockIds.includes(item.id)}
                    onChange={() => toggleStock(item.id)}
                    disabled={!selectedStockIds.includes(item.id) && selectedStockIds.length >= (approveReq?.quantity || 0)}
                    styles={{
                      input: { borderRadius: 6 },
                    }}
                  />
                ))}
              </Stack>
            </Paper>
          )}

          {approveError && <Alert color="red" icon={<IconAlertCircle size={16} />} radius="lg">{approveError}</Alert>}
          <Button
            leftSection={selectedStockIds.length !== approveReq?.quantity ? <IconLock size={16} /> : <IconCheck size={16} />}
            loading={approveLoading}
            onClick={handleApprove}
            disabled={selectedStockIds.length !== approveReq?.quantity}
            fullWidth
            radius="lg"
            size="md"
            style={{ 
              background: "linear-gradient(135deg, #34c759 0%, #30d158 100%)",
              border: "none",
            }}
          >
            Approve & Assign ({selectedStockIds.length}/{approveReq?.quantity})
          </Button>
        </Stack>
      </Modal>
    </>
  );
}

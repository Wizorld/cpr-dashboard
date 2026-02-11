"use client";

import { useState, useMemo } from "react";
import { Paper, Table, Badge, Button, Group, Text, Modal, TextInput, Stack, Pagination, Alert, ScrollArea, Box } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconPlus, IconSearch, IconAlertCircle, IconArrowBack } from "@tabler/icons-react";
import { createDeviceRequest, requestReturn } from "@/lib/admin-actions";

const PAGE_SIZE = 10;

const statusStyles: Record<string, { bg: string; color: string }> = {
  PENDING: { bg: "rgba(255, 149, 0, 0.1)", color: "#ff9500" },
  APPROVED: { bg: "rgba(0, 122, 255, 0.1)", color: "#007aff" },
  DELIVERED: { bg: "rgba(52, 199, 89, 0.1)", color: "#34c759" },
  REJECTED: { bg: "rgba(255, 59, 48, 0.1)", color: "#ff3b30" },
  RETURN_REQUESTED: { bg: "rgba(255, 149, 0, 0.1)", color: "#ff9500" },
  RETURNED: { bg: "rgba(142, 142, 147, 0.1)", color: "#8e8e93" },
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
      <Paper style={{ background: "#ffffff" }}>
        <Box p="lg" >
          <Stack gap="md">
            <Group justify="space-between" wrap="wrap" gap="sm">
              <Text fw={600} size="sm" c="#1d1d1f">Device Requests</Text>
              <Button 
                size="xs" 
                radius="lg"
                leftSection={<IconPlus size={14} />} 
                onClick={() => { setError(""); open(); }}
                style={{ 
                  background: "linear-gradient(135deg, #ff3b30 0%, #ff6b6b 100%)",
                  border: "none",
                }}
              >
                New Request
              </Button>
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
                input: {
                  background: "rgba(0, 0, 0, 0.03)",
                  border: "none",
                  "&:focus": {
                    border: "1px solid #007aff",
                  },
                },
              }}
            />
          </Stack>
        </Box>

        {returnError && (
          <Alert color="red" icon={<IconAlertCircle size={16} />} m="md" radius="lg" withCloseButton onClose={() => setReturnError("")}>
            {returnError}
          </Alert>
        )}

        {filteredRequests.length === 0 ? (
          <Text ta="center" c="#86868b" py="xl" size="sm">
            {search ? "No requests match your search." : "No device requests yet."}
          </Text>
        ) : (
          <>
            <ScrollArea>
              <Table style={{ minWidth: 700 }}>
                <Table.Thead>
                  <Table.Tr >
                    <Table.Th>Date</Table.Th>
                    <Table.Th>Qty</Table.Th>
                    <Table.Th>Days</Table.Th>
                    <Table.Th>Status</Table.Th>
                    <Table.Th>Devices</Table.Th>
                    <Table.Th>Delivered</Table.Th>
                    <Table.Th>Actions</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {paginatedRequests.map((r: any) => (
                    <Table.Tr key={r.id} >
                      <Table.Td style={{ color: "#86868b", whiteSpace: "nowrap" }}>{new Date(r.createdAt).toISOString().split("T")[0]}</Table.Td>
                      <Table.Td style={{ fontWeight: 500, color: "#1d1d1f" }}>{r.quantity}</Table.Td>
                      <Table.Td style={{ color: "#1d1d1f" }}>{r.days}d</Table.Td>
                      <Table.Td>
                        <Badge 
                          variant="light" 
                          size="sm"
                          radius="md"
                          style={{ 
                            background: statusStyles[r.status]?.bg || "rgba(142, 142, 147, 0.1)",
                            color: statusStyles[r.status]?.color || "#8e8e93",
                            fontWeight: 500,
                          }}
                        >
                          {r.status}
                        </Badge>
                      </Table.Td>
                      <Table.Td>
                        {r.devices?.length > 0 ? (
                          <Group gap={4} wrap="nowrap">
                            {r.devices.slice(0, 2).map((d: any) => {
                              const sub = d.subscriptions?.[0];
                              let color = "#8e8e93";
                              if (sub) {
                                const now = new Date();
                                now.setHours(0, 0, 0, 0);
                                const subStart = new Date(sub.startDate);
                                subStart.setHours(0, 0, 0, 0);
                                const subEnd = new Date(sub.endDate);
                                subEnd.setHours(23, 59, 59, 999);
                                color = now >= subStart && now <= subEnd ? "#34c759" : "#8e8e93";
                              } else if (d.status === "AVAILABLE") {
                                color = "#007aff";
                              }
                              return (
                                <Badge 
                                  key={d.id} 
                                  size="xs" 
                                  variant="dot" 
                                  radius="md"
                                  style={{ 
                                    background: "rgba(0, 0, 0, 0.03)",
                                    color: "#1d1d1f",
                                    "--badge-dot-color": color,
                                  } as any}
                                >
                                  {d.deviceId || d.slotLabel}
                                </Badge>
                              );
                            })}
                            {r.devices.length > 2 && <Text size="xs" c="#86868b">+{r.devices.length - 2}</Text>}
                          </Group>
                        ) : "—"}
                      </Table.Td>
                      <Table.Td style={{ color: "#86868b", whiteSpace: "nowrap" }}>
                        {r.deliveredAt ? new Date(r.deliveredAt).toISOString().split("T")[0] : "—"}
                      </Table.Td>
                      <Table.Td>
                        {r.status === "DELIVERED" && (
                          <Button
                            size="compact-xs"
                            variant="light"
                            radius="lg"
                            leftSection={<IconArrowBack size={12} />}
                            loading={returnLoadingId === r.id}
                            onClick={() => handleRequestReturn(r.id)}
                            style={{ 
                              background: "rgba(255, 149, 0, 0.1)",
                              color: "#ff9500",
                            }}
                          >
                            Return
                          </Button>
                        )}
                        {r.status === "RETURN_REQUESTED" && (
                          <Text size="xs" c="#86868b">Awaiting</Text>
                        )}
                        {r.status === "RETURNED" && (
                          <Badge 
                            variant="light" 
                            size="xs"
                            style={{ background: "rgba(142, 142, 147, 0.1)", color: "#8e8e93" }}
                          >
                            Done
                          </Badge>
                        )}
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

      <Modal 
        opened={opened} 
        onClose={close} 
        title={<Text fw={600} c="#1d1d1f">Request Devices</Text>}
        centered
        radius="xl"
        overlayProps={{ backgroundOpacity: 0.3, blur: 8 }}
      >
        <form onSubmit={handleSubmit}>
          <Stack gap="md">
            <TextInput 
              label="Number of Devices" 
              type="number" 
              min={1} 
              placeholder="e.g. 5" 
              value={quantity} 
              onChange={e => setQuantity(e.target.value)} 
              required 
              radius="lg"
              styles={{
                label: { color: "#1d1d1f", fontWeight: 500, marginBottom: 6 },
                input: { background: "rgba(0, 0, 0, 0.03)", border: "none" },
              }}
            />
            <TextInput 
              label="Number of Days" 
              type="number" 
              min={1} 
              placeholder="e.g. 30" 
              value={days} 
              onChange={e => setDays(e.target.value)} 
              required 
              radius="lg"
              styles={{
                label: { color: "#1d1d1f", fontWeight: 500, marginBottom: 6 },
                input: { background: "rgba(0, 0, 0, 0.03)", border: "none" },
              }}
            />
            {error && <Alert color="red" icon={<IconAlertCircle size={16} />} radius="lg">{error}</Alert>}
            <Button 
              type="submit" 
              loading={loading} 
              fullWidth
              radius="lg"
              size="md"
              style={{ 
                background: "linear-gradient(135deg, #ff3b30 0%, #ff6b6b 100%)",
                border: "none",
              }}
            >
              Submit Request
            </Button>
          </Stack>
        </form>
      </Modal>
    </>
  );
}

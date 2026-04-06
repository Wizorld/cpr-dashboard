"use client";

import { useState, useMemo } from "react";
import { Paper, Table, Badge, Button, Group, Text, Modal, TextInput, Stack, Alert, Select, Pagination, ScrollArea, Box } from "@mantine/core";
import { DatePickerInput } from "@mantine/dates";
import { useDisclosure } from "@mantine/hooks";
import { IconPlus, IconCheck, IconAlertCircle, IconCalendar, IconSearch, IconLock } from "@tabler/icons-react";
import { activateDevice } from "@/lib/admin-actions";

const PAGE_SIZE = 10;

const statusStyles: Record<string, { bg: string; color: string }> = {
  ASSIGNED: { bg: "rgba(0, 122, 255, 0.1)", color: "#007aff" },
  AVAILABLE: { bg: "rgba(48, 209, 88, 0.1)", color: "#30d158" },
  ACTIVE: { bg: "rgba(52, 199, 89, 0.1)", color: "#34c759" },
  INACTIVE: { bg: "rgba(142, 142, 147, 0.1)", color: "#8e8e93" },
  NO_SUB: { bg: "rgba(142, 142, 147, 0.1)", color: "#8e8e93" },
};

interface DevicesTabProps {
  devices: any[];
  availableDevices: any[];
}

export function DevicesTab({ devices, availableDevices }: DevicesTabProps) {
  const [opened, { open, close }] = useDisclosure(false);
  const [loading, setLoading] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [verificationId, setVerificationId] = useState("");
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const activeCount = devices.filter((d: any) => {
    const sub = d.subscriptions?.[0];
    if (!sub) return false;
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const subStart = new Date(sub.startDate);
    subStart.setHours(0, 0, 0, 0);
    const subEnd = new Date(sub.endDate);
    subEnd.setHours(23, 59, 59, 999);
    return now >= subStart && now <= subEnd;
  }).length;

  const canActivate = availableDevices.length > 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const getDeviceStatus = (device: any) => {
    const sub = device.subscriptions?.[0];
    if (device.status === "ASSIGNED") return { status: "ASSIGNED", label: "Assigned" };
    if (device.status === "AVAILABLE") return { status: "AVAILABLE", label: "Available" };
    if (!sub) return { status: "NO_SUB", label: "No Subscription" };

    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const subStart = new Date(sub.startDate);
    subStart.setHours(0, 0, 0, 0);
    const subEnd = new Date(sub.endDate);
    subEnd.setHours(23, 59, 59, 999);

    if (now >= subStart && now <= subEnd) return { status: "ACTIVE", label: "Active" };
    return { status: "INACTIVE", label: "Inactive" };
  };

  const filteredDevices = useMemo(() => {
    if (!search.trim()) return devices;
    const q = search.toLowerCase();
    return devices.filter(
      (d) =>
        d.slotLabel?.toLowerCase().includes(q) ||
        d.deviceId?.toLowerCase().includes(q) ||
        d.status?.toLowerCase().includes(q)
    );
  }, [devices, search]);

  const totalPages = Math.ceil(filteredDevices.length / PAGE_SIZE);
  const paginatedDevices = filteredDevices.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlot || !startDate || !verificationId.trim()) return;
    setLoading(true);
    setError("");
    try {
      const dateStr = startDate instanceof Date
        ? startDate.toISOString().split("T")[0]
        : new Date(startDate as any).toISOString().split("T")[0];
      const result = await activateDevice({
        deviceSlotId: selectedSlot,
        startDate: dateStr,
        verificationId: verificationId.trim(),
      });
      if (result?.error) {
        setError(result.error);
      } else {
        close();
        setSelectedSlot(null);
        setStartDate(null);
        setVerificationId("");
      }
    } catch (err: any) {
      setError(err.message || "Failed to activate device");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Paper style={{ background: "#ffffff" }}>
        <Box p="lg" >
          <Stack gap="md">
            <Group justify="space-between" wrap="wrap" gap="sm">
              <Group gap="sm">
                <Text fw={600} size="sm" c="#1d1d1f">Devices</Text>
                <Badge 
                  size="sm" 
                  radius="lg"
                  style={{ background: "rgba(52, 199, 89, 0.1)", color: "#34c759" }}
                >
                  {activeCount} Active
                </Badge>
              </Group>
              <Button 
                size="xs" 
                radius="lg"
                leftSection={canActivate ? <IconPlus size={14} /> : <IconLock size={14} />} 
                onClick={open} 
                disabled={!canActivate}
                style={{ 
                  background: "linear-gradient(135deg, #34c759 0%, #30d158 100%)",
                  border: "none",
                }}
              >
                Activate
              </Button>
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

        {filteredDevices.length === 0 ? (
          <Text ta="center" c="#86868b" py="xl" size="sm">
            {search ? "No devices match your search." : "No devices yet. Request and deliver devices first."}
          </Text>
        ) : (
          <>
            <ScrollArea>
              <Table style={{ minWidth: 650 }}>
                <Table.Thead>
                  <Table.Tr >
                    <Table.Th>Slot</Table.Th>
                    <Table.Th>Physical ID</Table.Th>
                    <Table.Th>Status</Table.Th>
                    <Table.Th>Subscription</Table.Th>
                    <Table.Th>Tokens</Table.Th>
                    <Table.Th>Added</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {paginatedDevices.map((d: any) => {
                    const sub = d.subscriptions?.[0];
                    const days = d.request?.days;
                    const deviceStatus = getDeviceStatus(d);
                    const style = statusStyles[deviceStatus.status] || statusStyles.INACTIVE;
                    return (
                      <Table.Tr key={d.id} >
                        <Table.Td style={{ fontWeight: 500, color: "#1d1d1f" }}>{d.slotLabel}</Table.Td>
                        <Table.Td style={{ fontFamily: "monospace", fontSize: 12, color: "#1d1d1f" }}>{d.deviceId || "—"}</Table.Td>
                        <Table.Td>
                          <Badge 
                            size="sm" 
                            radius="md"
                            style={{ background: style.bg, color: style.color, fontWeight: 500 }}
                          >
                            {deviceStatus.label}
                          </Badge>
                        </Table.Td>
                        <Table.Td>
                          {sub ? (
                            <Stack gap={4}>
                              <Text size="xs" c="#86868b" style={{ whiteSpace: "nowrap" }}>
                                {new Date(sub.startDate).toISOString().split("T")[0]} → {new Date(sub.endDate).toISOString().split("T")[0]}
                              </Text>
                              <Badge
                                size="xs"
                                radius="md"
                                style={{ 
                                  background: deviceStatus.status === "ACTIVE" ? "rgba(52, 199, 89, 0.1)" : "rgba(142, 142, 147, 0.1)",
                                  color: deviceStatus.status === "ACTIVE" ? "#34c759" : "#8e8e93",
                                }}
                              >
                                {deviceStatus.status === "ACTIVE" ? "Active" : "Inactive"}
                              </Badge>
                            </Stack>
                          ) : (
                            <Text size="xs" c="#86868b">{days ? `${days}d allowed` : "—"}</Text>
                          )}
                        </Table.Td>
                        <Table.Td style={{ color: "#1d1d1f" }}>{d._count?.activationTokens || 0}</Table.Td>
                        <Table.Td style={{ color: "#86868b", whiteSpace: "nowrap" }}>{new Date(d.createdAt).toISOString().split("T")[0]}</Table.Td>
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

      <Modal 
        opened={opened} 
        onClose={close} 
        title={<Text fw={600} c="#1d1d1f">Activate Device</Text>}
        centered
        radius="xl"
        overlayProps={{ backgroundOpacity: 0.3, blur: 8 }}
      >
        <form onSubmit={handleSubmit}>
          <Stack gap="md">
            <Select
              label="Select Device"
              placeholder="Choose an assigned device..."
              data={availableDevices.map((d: any) => ({ value: d.id, label: `${d.slotLabel} — ${d.deviceId || "No ID"}` }))}
              value={selectedSlot}
              onChange={setSelectedSlot}
              required
              radius="lg"
              styles={{
                label: { color: "#1d1d1f", fontWeight: 500, marginBottom: 6 },
                input: { background: "rgba(0, 0, 0, 0.03)", border: "none" },
              }}
            />
            <TextInput
              label="Verification ID"
              description="Enter the ID printed on the device."
              placeholder="Enter verification ID"
              value={verificationId}
              onChange={(e) => setVerificationId(e.target.value)}
              required
              radius="lg"
              styles={{
                label: { color: "#1d1d1f", fontWeight: 500, marginBottom: 6 },
                input: { background: "rgba(0, 0, 0, 0.03)", border: "none" },
              }}
            />
            <DatePickerInput
              label="Start Date"
              description="End date auto-calculated from request days."
              placeholder="Pick a start date"
              value={startDate}
              onChange={(val) => setStartDate(val ? new Date(val) : null)}
              minDate={today}
              leftSection={<IconCalendar size={16} color="#86868b" />}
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
              leftSection={(!selectedSlot || !startDate || !verificationId.trim()) ? <IconLock size={16} /> : <IconCheck size={16} />} 
              disabled={!selectedSlot || !startDate || !verificationId.trim()} 
              fullWidth
              radius="lg"
              size="md"
              style={{ 
                background: "linear-gradient(135deg, #34c759 0%, #30d158 100%)",
                border: "none",
              }}
            >
              Activate & Subscribe
            </Button>
          </Stack>
        </form>
      </Modal>
    </>
  );
}

"use client";

import { useState, useMemo } from "react";
import { Paper, Table, Badge, Button, Group, Text, Modal, TextInput, Stack, Alert, Select, Pagination } from "@mantine/core";
import { DatePickerInput } from "@mantine/dates";
import { useDisclosure } from "@mantine/hooks";
import { IconPlus, IconCheck, IconAlertCircle, IconInfoCircle, IconCalendar, IconSearch } from "@tabler/icons-react";
import { activateDevice } from "@/lib/admin-actions";

const PAGE_SIZE = 10;

interface DevicesTabProps {
  devices: any[];
  availableDevices: any[];
}

export function DevicesTab({ devices, availableDevices }: DevicesTabProps) {
  const [opened, { open, close }] = useDisclosure(false);
  const [loading, setLoading] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [verificationId, setVerificationId] = useState(""); // User must enter verification ID for validation
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  // Count truly active devices (within subscription dates)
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

  const canActivate = activeCount < 2 && availableDevices.length > 0;

  // Min date = today
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Get device status based on subscription dates only
  const getDeviceStatus = (device: any) => {
    const sub = device.subscriptions?.[0];

    // Check for ASSIGNED status (devices waiting to be activated)
    if (device.status === "ASSIGNED") {
      return { status: "ASSIGNED", label: "Assigned", color: "blue" };
    }

    if (device.status === "AVAILABLE") {
      return { status: "AVAILABLE", label: "Available", color: "teal" };
    }

    if (!sub) {
      return { status: "NO_SUB", label: "No Subscription", color: "gray" };
    }

    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const subStart = new Date(sub.startDate);
    subStart.setHours(0, 0, 0, 0);
    const subEnd = new Date(sub.endDate);
    subEnd.setHours(23, 59, 59, 999);

    // Active only if within subscription period
    if (now >= subStart && now <= subEnd) {
      return { status: "ACTIVE", label: "Active", color: "green" };
    }

    // Everything else is inactive (before start or after end)
    return { status: "INACTIVE", label: "Inactive", color: "gray" };
  };

  // Filter devices by search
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

  // Paginate
  const totalPages = Math.ceil(filteredDevices.length / PAGE_SIZE);
  const paginatedDevices = filteredDevices.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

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
      <Paper shadow="xs" radius="md" withBorder>
        <Group justify="space-between" p="md" style={{ borderBottom: "1px solid var(--mantine-color-gray-2)" }}>
          <Group gap="md">
            <Text fw={600}>Devices</Text>
            <Badge color={activeCount >= 2 ? "red" : "green"} variant="light" size="sm">
              {activeCount}/2 Active
            </Badge>
            <TextInput
              placeholder="Search by slot, device ID..."
              leftSection={<IconSearch size={14} />}
              size="xs"
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              style={{ width: 200 }}
            />
          </Group>
          <Button size="xs" color="green" leftSection={<IconPlus size={14} />} onClick={open} disabled={!canActivate}>
            Activate Device
          </Button>
        </Group>

        {!canActivate && activeCount >= 2 && (
          <Alert color="yellow" icon={<IconInfoCircle size={16} />} m="md">
            Maximum 2 devices can be active at a time.
          </Alert>
        )}

        {filteredDevices.length === 0 ? (
          <Text ta="center" c="dimmed" py="xl" size="sm">
            {search ? "No devices match your search." : "No devices yet. Request and deliver devices first."}
          </Text>
        ) : (
          <>
            <Table striped highlightOnHover>
              <Table.Thead>
                <Table.Tr>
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
                  return (
                    <Table.Tr key={d.id}>
                      <Table.Td fw={500}>{d.slotLabel}</Table.Td>
                      <Table.Td ff="monospace">{d.deviceId || "—"}</Table.Td>
                      <Table.Td>
                        <Badge color={deviceStatus.color} variant="light" size="sm">{deviceStatus.label}</Badge>
                      </Table.Td>
                      <Table.Td>
                        {sub ? (
                          <Group gap="xs">
                            <Text size="xs" c="dimmed">
                              {new Date(sub.startDate).toISOString().split("T")[0]} → {new Date(sub.endDate).toISOString().split("T")[0]}
                            </Text>
                            <Badge
                              size="xs"
                              variant="light"
                              color={deviceStatus.status === "ACTIVE" ? "green" : "gray"}
                            >
                              {deviceStatus.status === "ACTIVE" ? "Active" : "Inactive"}
                            </Badge>
                          </Group>
                        ) : (
                          <Text size="xs" c="dimmed">{days ? `${days} days allowed` : "—"}</Text>
                        )}
                      </Table.Td>
                      <Table.Td>{d._count?.activationTokens || 0}</Table.Td>
                      <Table.Td c="dimmed">{new Date(d.createdAt).toISOString().split("T")[0]}</Table.Td>
                    </Table.Tr>
                  );
                })}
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

      <Modal opened={opened} onClose={close} title="Activate Device & Subscribe" centered>
        <form onSubmit={handleSubmit}>
          <Stack gap="md">
            <Select
              label="Select Device to Activate"
              placeholder="Choose an assigned device..."
              data={availableDevices.map((d: any) => ({ value: d.id, label: `${d.slotLabel} — ${d.deviceId || "No ID"}` }))}
              value={selectedSlot}
              onChange={setSelectedSlot}
              required
            />
            <TextInput
              label="Enter Verification ID"
              description="Enter the verification ID printed on the device for verification."
              placeholder="Enter verification ID"
              value={verificationId}
              onChange={(e) => setVerificationId(e.target.value)}
              required
            />
            <DatePickerInput
              label="Subscription Start Date"
              description="End date auto-calculated from request days."
              placeholder="Pick a start date"
              value={startDate}
              onChange={(val) => setStartDate(val ? new Date(val) : null)}
              minDate={today}
              leftSection={<IconCalendar size={16} />}
              required
            />
            {error && <Alert color="red" icon={<IconAlertCircle size={16} />}>{error}</Alert>}
            <Button type="submit" color="green" loading={loading} leftSection={<IconCheck size={16} />} disabled={!selectedSlot || !startDate || !verificationId.trim()} fullWidth>
              Activate & Subscribe
            </Button>
          </Stack>
        </form>
      </Modal>
    </>
  );
}

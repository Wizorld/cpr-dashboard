"use client";

import { useState, useMemo } from "react";
import { Paper, Table, Badge, Button, Group, Text, Modal, Select, Stack, Alert, CopyButton, ActionIcon, Code, TextInput, Pagination } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconPlus, IconKey, IconCopy, IconCheck, IconAlertCircle, IconSearch } from "@tabler/icons-react";
import { generateTokenForTrainee } from "@/lib/admin-actions";

const PAGE_SIZE = 10;

export function TokensTab({ tokens, devices, trainees }: { tokens: any[]; devices: any[]; trainees: any[] }) {
  const [opened, { open, close }] = useDisclosure(false);
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [deviceId, setDeviceId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [generatedToken, setGeneratedToken] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const activeDevices = devices.filter((d: any) => d.status === "ACTIVE");

  // Get token status based on dates only
  const getTokenStatus = (token: any) => {
    const now = new Date();
    const expiresAt = new Date(token.expiresAt);
    
    // Check token expiry first
    if (expiresAt < now) {
      return { status: "expired", label: "Expired", color: "red" };
    }
    
    // Find the device and its subscription
    const device = devices.find((d: any) => d.id === token.deviceId);
    const subscription = device?.subscriptions?.[0];
    
    if (!subscription) {
      return { status: "no_sub", label: "No Subscription", color: "gray" };
    }
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const subStart = new Date(subscription.startDate);
    subStart.setHours(0, 0, 0, 0);
    const subEnd = new Date(subscription.endDate);
    subEnd.setHours(23, 59, 59, 999);
    
    // Active only if within subscription period
    if (today >= subStart && today <= subEnd) {
      return { status: "active", label: "Active", color: "green" };
    }
    
    // Everything else is inactive (before start or after end)
    return { status: "inactive", label: "Inactive", color: "gray" };
  };

  // Filter tokens by search
  const filteredTokens = useMemo(() => {
    if (!search.trim()) return tokens;
    const q = search.toLowerCase();
    return tokens.filter(
      (t) =>
        t.token?.toLowerCase().includes(q) ||
        t.user?.name?.toLowerCase().includes(q) ||
        t.user?.email?.toLowerCase().includes(q) ||
        t.device?.deviceId?.toLowerCase().includes(q) ||
        t.device?.slotLabel?.toLowerCase().includes(q)
    );
  }, [tokens, search]);

  // Paginate
  const totalPages = Math.ceil(filteredTokens.length / PAGE_SIZE);
  const paginatedTokens = filteredTokens.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId || !deviceId) return;
    setLoading(true);
    setError("");
    setGeneratedToken("");
    try {
      const result = await generateTokenForTrainee({ userId, deviceId });
      if (result.error) {
        setError(result.error);
      } else if (result.token) {
        setGeneratedToken(result.token);
      }
    } catch (err: any) {
      setError(err.message || "Failed to generate token");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    close();
    setGeneratedToken("");
    setError("");
    setUserId(null);
    setDeviceId(null);
  };

  return (
    <>
      <Paper shadow="xs" radius="md" withBorder>
        <Group justify="space-between" p="md" style={{ borderBottom: "1px solid var(--mantine-color-gray-2)" }}>
          <Group gap="md">
            <Text fw={600}>Activation Tokens</Text>
            <TextInput
              placeholder="Search by token, trainee, device..."
              leftSection={<IconSearch size={14} />}
              size="xs"
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              style={{ width: 250 }}
            />
          </Group>
          <Button size="xs" color="orange" leftSection={<IconPlus size={14} />} onClick={open}>
            Generate Token
          </Button>
        </Group>

        {filteredTokens.length === 0 ? (
          <Text ta="center" c="dimmed" py="xl" size="sm">
            {search ? "No tokens match your search." : "No tokens generated yet."}
          </Text>
        ) : (
          <>
            <Table striped highlightOnHover>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Token</Table.Th>
                  <Table.Th>Trainee</Table.Th>
                  <Table.Th>Device</Table.Th>
                  <Table.Th>Status</Table.Th>
                  <Table.Th>Last Used</Table.Th>
                  <Table.Th>Expires</Table.Th>
                  <Table.Th>Created</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {paginatedTokens.map((t: any) => {
                  const tokenStatus = getTokenStatus(t);
                  return (
                    <Table.Tr key={t.id}>
                      <Table.Td>
                        <Group gap="xs">
                          <Text ff="monospace" fw={700} style={{ letterSpacing: "0.15em" }}>{t.token}</Text>
                          <CopyButton value={t.token}>
                            {({ copied, copy }) => (
                              <ActionIcon color={copied ? "green" : "gray"} variant="subtle" onClick={copy} size="xs">
                                {copied ? <IconCheck size={12} /> : <IconCopy size={12} />}
                              </ActionIcon>
                            )}
                          </CopyButton>
                        </Group>
                      </Table.Td>
                      <Table.Td>{t.user?.name || t.user?.email || "—"}</Table.Td>
                      <Table.Td>
                        <Group gap={4}>
                          <Text size="sm" ff="monospace">{t.device?.deviceId || "—"}</Text>
                          {t.device?.slotLabel && (
                            <Badge size="xs" variant="light" color="gray">{t.device.slotLabel}</Badge>
                          )}
                        </Group>
                      </Table.Td>
                      <Table.Td>
                        <Badge color={tokenStatus.color} variant="light" size="sm">{tokenStatus.label}</Badge>
                      </Table.Td>
                      <Table.Td c="dimmed">
                        {t.usedAt ? new Date(t.usedAt).toISOString().split("T")[0] : "—"}
                      </Table.Td>
                      <Table.Td c="dimmed">{new Date(t.expiresAt).toISOString().split("T")[0]}</Table.Td>
                      <Table.Td c="dimmed">{new Date(t.createdAt).toISOString().split("T")[0]}</Table.Td>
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

      <Modal opened={opened} onClose={handleClose} title="Generate Activation Token" centered>
        {generatedToken ? (
          <Stack gap="md">
            <Alert color="green" title="Token Generated Successfully" icon={<IconCheck size={16} />}>
              <Group gap="xs" mt="xs">
                <Code style={{ fontSize: 24, letterSpacing: "0.3em", padding: "8px 16px" }}>{generatedToken}</Code>
                <CopyButton value={generatedToken}>
                  {({ copied, copy }) => (
                    <ActionIcon color={copied ? "green" : "gray"} variant="light" onClick={copy} size="lg">
                      {copied ? <IconCheck size={16} /> : <IconCopy size={16} />}
                    </ActionIcon>
                  )}
                </CopyButton>
              </Group>
            </Alert>
            <Button onClick={handleClose} fullWidth>Done</Button>
          </Stack>
        ) : (
          <form onSubmit={handleSubmit}>
            <Stack gap="md">
              <Select
                label="Select Trainee"
                placeholder="Choose a trainee..."
                data={trainees.map((t: any) => ({ value: t.id, label: `${t.name || "Unnamed"} — ${t.email}` }))}
                value={userId}
                onChange={setUserId}
                searchable
                required
              />
              <Select
                label="Select Device"
                placeholder="Choose an active device..."
                data={activeDevices.map((d: any) => ({ value: d.id, label: `${d.slotLabel} (${d.deviceId || "no ID"})` }))}
                value={deviceId}
                onChange={setDeviceId}
                searchable
                required
              />
              {error && <Alert color="red" icon={<IconAlertCircle size={16} />}>{error}</Alert>}
              <Button type="submit" color="orange" loading={loading} leftSection={<IconKey size={16} />} disabled={!userId || !deviceId} fullWidth>
                Generate Token
              </Button>
            </Stack>
          </form>
        )}
      </Modal>
    </>
  );
}

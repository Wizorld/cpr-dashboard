"use client";

import { useState, useMemo } from "react";
import { Paper, Table, Badge, Button, Group, Text, Modal, Select, Stack, Alert, CopyButton, ActionIcon, TextInput, Pagination, ScrollArea, Box } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconPlus, IconKey, IconCopy, IconCheck, IconAlertCircle, IconSearch, IconLock } from "@tabler/icons-react";
import { generateTokenForTrainee } from "@/lib/admin-actions";

const PAGE_SIZE = 10;

const statusStyles: Record<string, { bg: string; color: string }> = {
  active: { bg: "rgba(52, 199, 89, 0.1)", color: "#34c759" },
  expired: { bg: "rgba(255, 59, 48, 0.1)", color: "#ff3b30" },
  inactive: { bg: "rgba(142, 142, 147, 0.1)", color: "#8e8e93" },
  no_sub: { bg: "rgba(142, 142, 147, 0.1)", color: "#8e8e93" },
};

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

  const getTokenStatus = (token: any) => {
    const now = new Date();
    const expiresAt = new Date(token.expiresAt);
    
    if (expiresAt < now) return { status: "expired", label: "Expired" };
    
    const device = devices.find((d: any) => d.id === token.deviceId);
    const subscription = device?.subscriptions?.[0];
    
    if (!subscription) return { status: "no_sub", label: "No Sub" };
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const subStart = new Date(subscription.startDate);
    subStart.setHours(0, 0, 0, 0);
    const subEnd = new Date(subscription.endDate);
    subEnd.setHours(23, 59, 59, 999);
    
    if (today >= subStart && today <= subEnd) return { status: "active", label: "Active" };
    return { status: "inactive", label: "Inactive" };
  };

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

  const totalPages = Math.ceil(filteredTokens.length / PAGE_SIZE);
  const paginatedTokens = filteredTokens.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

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
      <Paper style={{ background: "#ffffff" }}>
        <Box p="lg" >
          <Stack gap="md">
            <Group justify="space-between" wrap="wrap" gap="sm">
              <Text fw={600} size="sm" c="#1d1d1f">Activation Tokens</Text>
              <Button 
                size="xs" 
                radius="lg"
                leftSection={<IconPlus size={14} />} 
                onClick={open}
                style={{ 
                  background: "linear-gradient(135deg, #ff9500 0%, #ffcc00 100%)",
                  border: "none",
                  color: "#1d1d1f",
                }}
              >
                Generate
              </Button>
            </Group>
            <TextInput
              placeholder="Search tokens..."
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

        {filteredTokens.length === 0 ? (
          <Text ta="center" c="#86868b" py="xl" size="sm">
            {search ? "No tokens match your search." : "No tokens generated yet."}
          </Text>
        ) : (
          <>
            <ScrollArea>
              <Table style={{ minWidth: 700 }}>
                <Table.Thead>
                  <Table.Tr >
                    <Table.Th>Token</Table.Th>
                    <Table.Th>Trainee</Table.Th>
                    <Table.Th>Device</Table.Th>
                    <Table.Th>Status</Table.Th>
                    <Table.Th>Used</Table.Th>
                    <Table.Th>Expires</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {paginatedTokens.map((t: any) => {
                    const tokenStatus = getTokenStatus(t);
                    const style = statusStyles[tokenStatus.status] || statusStyles.inactive;
                    return (
                      <Table.Tr key={t.id} >
                        <Table.Td>
                          <Group gap="xs" wrap="nowrap">
                            <Box
                              style={{
                                background: "rgba(0, 0, 0, 0.03)",
                                padding: "6px 10px",
                                borderRadius: 8,
                                fontFamily: "monospace",
                                fontWeight: 600,
                                fontSize: 13,
                                letterSpacing: "0.1em",
                                color: "#1d1d1f",
                              }}
                            >
                              {t.token}
                            </Box>
                            <CopyButton value={t.token}>
                              {({ copied, copy }) => (
                                <ActionIcon 
                                  variant="subtle" 
                                  onClick={copy} 
                                  size="sm"
                                  radius="lg"
                                  style={{ color: copied ? "#34c759" : "#86868b" }}
                                >
                                  {copied ? <IconCheck size={14} /> : <IconCopy size={14} />}
                                </ActionIcon>
                              )}
                            </CopyButton>
                          </Group>
                        </Table.Td>
                        <Table.Td>
                          <Text size="sm" c="#1d1d1f" lineClamp={1}>{t.user?.name || t.user?.email || "—"}</Text>
                        </Table.Td>
                        <Table.Td>
                          <Stack gap={4}>
                            <Text size="xs" style={{ fontFamily: "monospace", color: "#1d1d1f" }}>{t.device?.deviceId || "—"}</Text>
                            {t.device?.slotLabel && (
                              <Badge 
                                size="xs" 
                                radius="md"
                                style={{ background: "rgba(0, 0, 0, 0.03)", color: "#86868b" }}
                              >
                                {t.device.slotLabel}
                              </Badge>
                            )}
                          </Stack>
                        </Table.Td>
                        <Table.Td>
                          <Badge 
                            size="sm" 
                            radius="md"
                            style={{ background: style.bg, color: style.color, fontWeight: 500 }}
                          >
                            {tokenStatus.label}
                          </Badge>
                        </Table.Td>
                        <Table.Td style={{ color: "#86868b", whiteSpace: "nowrap" }}>
                          {t.usedAt ? new Date(t.usedAt).toISOString().split("T")[0] : "—"}
                        </Table.Td>
                        <Table.Td style={{ color: "#86868b", whiteSpace: "nowrap" }}>{new Date(t.expiresAt).toISOString().split("T")[0]}</Table.Td>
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
        onClose={handleClose} 
        title={<Text fw={600} c="#1d1d1f">Generate Token</Text>}
        centered
        radius="xl"
        overlayProps={{ backgroundOpacity: 0.3, blur: 8 }}
      >
        {generatedToken ? (
          <Stack gap="lg">
            <Box
              style={{
                background: "rgba(52, 199, 89, 0.1)",
                borderRadius: 16,
                padding: 20,
                textAlign: "center",
              }}
            >
              <IconCheck size={32} color="#34c759" style={{ marginBottom: 12 }} />
              <Text size="sm" c="#34c759" fw={500} mb="md">Token Generated Successfully</Text>
              <Group gap="sm" justify="center">
                <Box
                  style={{
                    background: "#ffffff",
                    padding: "12px 20px",
                    borderRadius: 12,
                    fontFamily: "monospace",
                    fontSize: 24,
                    fontWeight: 700,
                    letterSpacing: "0.2em",
                    color: "#1d1d1f",
                  }}
                >
                  {generatedToken}
                </Box>
                <CopyButton value={generatedToken}>
                  {({ copied, copy }) => (
                    <ActionIcon 
                      variant="light" 
                      onClick={copy} 
                      size="xl"
                      radius="lg"
                      style={{ 
                        background: copied ? "rgba(52, 199, 89, 0.2)" : "rgba(0, 0, 0, 0.05)",
                        color: copied ? "#34c759" : "#86868b",
                      }}
                    >
                      {copied ? <IconCheck size={20} /> : <IconCopy size={20} />}
                    </ActionIcon>
                  )}
                </CopyButton>
              </Group>
            </Box>
            <Button 
              onClick={handleClose} 
              fullWidth 
              radius="lg"
              size="md"
              style={{ background: "#1d1d1f" }}
            >
              Done
            </Button>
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
                radius="lg"
                styles={{
                  label: { color: "#1d1d1f", fontWeight: 500, marginBottom: 6 },
                  input: { background: "rgba(0, 0, 0, 0.03)", border: "none" },
                }}
              />
              <Select
                label="Select Device"
                placeholder="Choose an active device..."
                data={activeDevices.map((d: any) => ({ value: d.id, label: `${d.slotLabel} (${d.deviceId || "no ID"})` }))}
                value={deviceId}
                onChange={setDeviceId}
                searchable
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
                leftSection={(!userId || !deviceId) ? <IconLock size={16} /> : <IconKey size={16} />} 
                disabled={!userId || !deviceId} 
                fullWidth
                radius="lg"
                size="md"
                style={{ 
                  background: "linear-gradient(135deg, #ff9500 0%, #ffcc00 100%)",
                  border: "none",
                  color: "#1d1d1f",
                }}
              >
                Generate Token
              </Button>
            </Stack>
          </form>
        )}
      </Modal>
    </>
  );
}

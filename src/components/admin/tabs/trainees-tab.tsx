"use client";

import React, { useState, useMemo } from "react";
import { Paper, Table, Button, Group, Text, Modal, TextInput, Stack, Alert, Badge, Pagination, ScrollArea, Box } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconPlus, IconUserPlus, IconAlertCircle, IconChartBar, IconChevronDown, IconChevronRight, IconSearch, IconUsers } from "@tabler/icons-react";
import { registerTrainee } from "@/lib/admin-actions";
import Link from "next/link";

const PAGE_SIZE = 10;

export function TraineesTab({ trainees }: { trainees: any[] }) {
  const [opened, { open, close }] = useDisclosure(false);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [expandedUser, setExpandedUser] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const filteredTrainees = useMemo(() => {
    if (!search.trim()) return trainees;
    const q = search.toLowerCase();
    return trainees.filter(
      (t) =>
        t.name?.toLowerCase().includes(q) ||
        t.email?.toLowerCase().includes(q) ||
        t.phone?.toLowerCase().includes(q)
    );
  }, [trainees, search]);

  const totalPages = Math.ceil(filteredTrainees.length / PAGE_SIZE);
  const paginatedTrainees = filteredTrainees.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const result = await registerTrainee({ name, email, phone });
      if (result.error) {
        setError(result.error);
      } else {
        close();
        setName("");
        setEmail("");
        setPhone("");
      }
    } catch (err: any) {
      setError(err.message || "Failed to register trainee");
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
                <div style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  background: "linear-gradient(135deg, #af52de 0%, #5856d6 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}>
                  <IconUsers size={18} color="white" />
                </div>
                <Text fw={600} size="sm" c="#1d1d1f">Trainees</Text>
                <Badge 
                  size="sm" 
                  radius="lg"
                  style={{ background: "rgba(175, 82, 222, 0.1)", color: "#af52de" }}
                >
                  {trainees.length} Total
                </Badge>
              </Group>
              <Button 
                size="xs" 
                radius="lg"
                leftSection={<IconPlus size={14} />} 
                onClick={open}
                style={{ 
                  background: "linear-gradient(135deg, #af52de 0%, #5856d6 100%)",
                  border: "none",
                }}
              >
                Register
              </Button>
            </Group>
            <TextInput
              placeholder="Search trainees..."
              leftSection={<IconSearch size={16} color="#86868b" />}
              size="sm"
              radius="lg"
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              style={{ maxWidth: 300 }}
              styles={{
                input: { background: "rgba(0, 0, 0, 0.03)", border: "none" },
              }}
            />
          </Stack>
        </Box>

        {filteredTrainees.length === 0 ? (
          <Text ta="center" c="#86868b" py="xl" size="sm">
            {search ? "No trainees match your search." : "No trainees registered yet."}
          </Text>
        ) : (
          <>
            <ScrollArea>
              <Table style={{ minWidth: 700 }}>
                <Table.Thead>
                  <Table.Tr >
                    <Table.Th style={{ width: 30 }}></Table.Th>
                    <Table.Th>Name</Table.Th>
                    <Table.Th>Email</Table.Th>
                    <Table.Th visibleFrom="sm">Phone</Table.Th>
                    <Table.Th>Tokens</Table.Th>
                    <Table.Th>Exams</Table.Th>
                    <Table.Th>Registered</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {paginatedTrainees.map((t: any) => {
                    const examCount = t._count?.exams || 0;
                    const isExpanded = expandedUser === t.id;
                    return (
                      <React.Fragment key={t.id}>
                        <Table.Tr
                          style={{ 
                            cursor: examCount > 0 ? "pointer" : "default",
                            borderBottom: "1px solid rgba(0, 0, 0, 0.04)",
                          }}
                          onClick={() => examCount > 0 && setExpandedUser(isExpanded ? null : t.id)}
                        >
                          <Table.Td>
                            {examCount > 0 && (
                              isExpanded
                                ? <IconChevronDown size={14} color="#86868b" />
                                : <IconChevronRight size={14} color="#86868b" />
                            )}
                          </Table.Td>
                          <Table.Td style={{ fontWeight: 500, color: "#1d1d1f", whiteSpace: "nowrap" }}>{t.name || "—"}</Table.Td>
                          <Table.Td style={{ maxWidth: 150 }}>
                            <Text size="sm" lineClamp={1} c="#1d1d1f">{t.email}</Text>
                          </Table.Td>
                          <Table.Td c="#86868b" visibleFrom="sm">{t.phone || "—"}</Table.Td>
                          <Table.Td c="#1d1d1f">{t._count?.activationTokens || 0}</Table.Td>
                          <Table.Td>
                            {examCount > 0 ? (
                              <Badge 
                                size="sm" 
                                radius="md"
                                style={{ background: "rgba(0, 122, 255, 0.1)", color: "#007aff" }}
                              >
                                {examCount}
                              </Badge>
                            ) : (
                              <Text size="xs" c="#86868b">—</Text>
                            )}
                          </Table.Td>
                          <Table.Td c="#86868b" style={{ whiteSpace: "nowrap" }}>{new Date(t.createdAt).toISOString().split("T")[0]}</Table.Td>
                        </Table.Tr>
                        {isExpanded && t.exams && t.exams.map((exam: any, idx: number) => (
                          <Table.Tr key={exam.id} style={{ background: "rgba(0, 0, 0, 0.02)" }}>
                            <Table.Td></Table.Td>
                            <Table.Td colSpan={4}>
                              <Group gap="xs" wrap="wrap">
                                <Text size="xs" fw={500} c="#1d1d1f">#{idx + 1}</Text>
                                {exam.status === "STARTED" ? (
                                  <Badge 
                                    size="sm" 
                                    radius="md"
                                    style={{ background: "rgba(0, 122, 255, 0.1)", color: "#007aff" }}
                                  >
                                    In Progress
                                  </Badge>
                                ) : (
                                  <>
                                    <Badge
                                      size="sm"
                                      radius="md"
                                      style={{ 
                                        background: exam.score >= 80 ? "rgba(52, 199, 89, 0.1)" : exam.score >= 60 ? "rgba(255, 149, 0, 0.1)" : "rgba(255, 59, 48, 0.1)",
                                        color: exam.score >= 80 ? "#34c759" : exam.score >= 60 ? "#ff9500" : "#ff3b30"
                                      }}
                                    >
                                      {exam.score}%
                                    </Badge>
                                    <Text size="xs" c="#86868b">{exam.avgDepth?.toFixed(1)}mm · {exam.avgRate?.toFixed(0)}bpm</Text>
                                  </>
                                )}
                              </Group>
                            </Table.Td>
                            <Table.Td c="#86868b" style={{ whiteSpace: "nowrap" }}>{exam.completedAt ? new Date(exam.completedAt).toISOString().split("T")[0] : "—"}</Table.Td>
                            <Table.Td>
                              <Button
                                component={Link}
                                href={`/admin/trainee/${t.id}/exam/${exam.id}`}
                                size="compact-xs"
                                radius="lg"
                                leftSection={<IconChartBar size={12} />}
                                style={{ 
                                  background: "rgba(0, 122, 255, 0.1)", 
                                  color: "#007aff",
                                  border: "none",
                                }}
                              >
                                <Text size="xs" visibleFrom="sm">Dashboard</Text>
                                <Text size="xs" hiddenFrom="sm">View</Text>
                              </Button>
                            </Table.Td>
                          </Table.Tr>
                        ))}
                      </React.Fragment>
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
        title={<Text fw={600} c="#1d1d1f">Register New Trainee</Text>}
        centered
        radius="xl"
        overlayProps={{ backgroundOpacity: 0.3, blur: 8 }}
      >
        <form onSubmit={handleSubmit}>
          <Stack gap="md">
            <TextInput 
              label="Full Name" 
              placeholder="John Doe" 
              value={name} 
              onChange={e => setName(e.target.value)} 
              required 
              radius="lg"
              styles={{
                label: { color: "#1d1d1f", fontWeight: 500, marginBottom: 6 },
                input: { background: "rgba(0, 0, 0, 0.03)", border: "none" },
              }}
            />
            <TextInput 
              label="Email Address" 
              type="email" 
              placeholder="john@example.com" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              required 
              radius="lg"
              styles={{
                label: { color: "#1d1d1f", fontWeight: 500, marginBottom: 6 },
                input: { background: "rgba(0, 0, 0, 0.03)", border: "none" },
              }}
            />
            <TextInput 
              label="Phone Number" 
              type="tel" 
              placeholder="+966 5XX XXX XXXX" 
              value={phone} 
              onChange={e => setPhone(e.target.value)} 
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
              leftSection={<IconUserPlus size={16} />} 
              fullWidth
              radius="lg"
              size="md"
              style={{ 
                background: "linear-gradient(135deg, #af52de 0%, #5856d6 100%)",
                border: "none",
              }}
            >
              Register Trainee
            </Button>
          </Stack>
        </form>
      </Modal>
    </>
  );
}

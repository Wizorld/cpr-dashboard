"use client";

import React, { useState, useMemo } from "react";
import { Paper, Table, Button, Group, Text, Modal, TextInput, Stack, Alert, Badge, Tooltip, Pagination } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconPlus, IconUserPlus, IconAlertCircle, IconChartBar, IconChevronDown, IconChevronRight, IconSearch } from "@tabler/icons-react";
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

  // Filter trainees by search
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

  // Paginate
  const totalPages = Math.ceil(filteredTrainees.length / PAGE_SIZE);
  const paginatedTrainees = filteredTrainees.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Reset page when search changes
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
      <Paper shadow="xs" radius="md" withBorder>
        <Group justify="space-between" p="md" style={{ borderBottom: "1px solid var(--mantine-color-gray-2)" }}>
          <Group gap="md">
            <Text fw={600}>Trainees</Text>
            <TextInput
              placeholder="Search by name, email, phone..."
              leftSection={<IconSearch size={14} />}
              size="xs"
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              style={{ width: 250 }}
            />
          </Group>
          <Button size="xs" color="violet" leftSection={<IconPlus size={14} />} onClick={open}>
            Register Trainee
          </Button>
        </Group>

        {filteredTrainees.length === 0 ? (
          <Text ta="center" c="dimmed" py="xl" size="sm">
            {search ? "No trainees match your search." : "No trainees registered yet."}
          </Text>
        ) : (
          <>
            <Table striped highlightOnHover>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th style={{ width: 40 }}></Table.Th>
                  <Table.Th>Name</Table.Th>
                  <Table.Th>Email</Table.Th>
                  <Table.Th>Phone</Table.Th>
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
                        style={{ cursor: examCount > 0 ? "pointer" : "default" }}
                        onClick={() => examCount > 0 && setExpandedUser(isExpanded ? null : t.id)}
                      >
                        <Table.Td>
                          {examCount > 0 && (
                            isExpanded
                              ? <IconChevronDown size={14} color="gray" />
                              : <IconChevronRight size={14} color="gray" />
                          )}
                        </Table.Td>
                        <Table.Td fw={500}>{t.name || "—"}</Table.Td>
                        <Table.Td>{t.email}</Table.Td>
                        <Table.Td c="dimmed">{t.phone || "—"}</Table.Td>
                        <Table.Td>{t._count?.activationTokens || 0}</Table.Td>
                        <Table.Td>
                          {examCount > 0 ? (
                            <Badge color="blue" variant="light" size="sm">{examCount} attempt{examCount !== 1 ? "s" : ""}</Badge>
                          ) : (
                            <Text size="xs" c="dimmed">—</Text>
                          )}
                        </Table.Td>
                        <Table.Td c="dimmed">{new Date(t.createdAt).toISOString().split("T")[0]}</Table.Td>
                      </Table.Tr>
                      {isExpanded && t.exams && t.exams.map((exam: any, idx: number) => (
                        <Table.Tr key={exam.id} style={{ background: "var(--mantine-color-gray-0)" }}>
                          <Table.Td></Table.Td>
                          <Table.Td colSpan={4}>
                            <Group gap="md">
                              <Text size="sm" fw={500}>Attempt #{idx + 1}</Text>
                              {exam.status === "STARTED" ? (
                                <Badge color="blue" variant="light" size="sm">In Progress</Badge>
                              ) : (
                                <>
                                  <Badge
                                    color={exam.score >= 80 ? "green" : exam.score >= 60 ? "yellow" : "red"}
                                    variant="light"
                                    size="sm"
                                  >
                                    {exam.score}%
                                  </Badge>
                                  <Text size="xs" c="dimmed">{exam.avgDepth?.toFixed(1)}mm · {exam.avgRate?.toFixed(0)}bpm · {Math.floor((exam.duration || 0) / 60)}:{((exam.duration || 0) % 60).toString().padStart(2, "0")}</Text>
                                </>
                              )}
                            </Group>
                          </Table.Td>
                          <Table.Td c="dimmed">{exam.completedAt ? new Date(exam.completedAt).toISOString().split("T")[0] : "—"}</Table.Td>
                          <Table.Td>
                            <Tooltip label="View Dashboard for this attempt">
                              <Button
                                component={Link}
                                href={`/admin/trainee/${t.id}/exam/${exam.id}`}
                                variant="light"
                                color="blue"
                                size="compact-xs"
                                leftSection={<IconChartBar size={12} />}
                              >
                                Dashboard
                              </Button>
                            </Tooltip>
                          </Table.Td>
                        </Table.Tr>
                      ))}
                    </React.Fragment>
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

      <Modal opened={opened} onClose={close} title="Register New Trainee" centered>
        <form onSubmit={handleSubmit}>
          <Stack gap="md">
            <TextInput label="Full Name" placeholder="John Doe" value={name} onChange={e => setName(e.target.value)} required />
            <TextInput label="Email Address" type="email" placeholder="john@example.com" value={email} onChange={e => setEmail(e.target.value)} required />
            <TextInput label="Phone Number" type="tel" placeholder="+966 5XX XXX XXXX" value={phone} onChange={e => setPhone(e.target.value)} required />
            {error && <Alert color="red" icon={<IconAlertCircle size={16} />}>{error}</Alert>}
            <Button type="submit" color="violet" loading={loading} leftSection={<IconUserPlus size={16} />} fullWidth>
              Register Trainee
            </Button>
          </Stack>
        </form>
      </Modal>
    </>
  );
}

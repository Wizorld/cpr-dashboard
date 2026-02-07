"use client";

import {
  Paper, Text, Group, Badge, SimpleGrid, ThemeIcon, Stack, Table, Button, Flex, RingProgress, Center,
} from "@mantine/core";
import {
  IconArrowLeft, IconHeartbeat, IconGauge, IconClock, IconTrophy, IconActivity, IconTargetArrow,
} from "@tabler/icons-react";
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  ReferenceLine, Area, AreaChart, Legend, Cell,
} from "recharts";
import Link from "next/link";

interface TraineeDashboardProps {
  trainee: { id: string; name: string | null; email: string | null; phone: string | null };
  examResults: any[];
}

export function TraineeDashboard({ trainee, examResults }: TraineeDashboardProps) {
  const sorted = [...examResults].sort(
    (a, b) => new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime()
  );

  const avgScore = examResults.length > 0
    ? examResults.reduce((s, r) => s + r.score, 0) / examResults.length
    : 0;
  const avgDepth = examResults.length > 0
    ? examResults.reduce((s, r) => s + r.avgDepth, 0) / examResults.length
    : 0;
  const avgRate = examResults.length > 0
    ? examResults.reduce((s, r) => s + r.avgRate, 0) / examResults.length
    : 0;
  const bestScore = examResults.length > 0
    ? Math.max(...examResults.map(r => r.score))
    : 0;

  const chartData = sorted.map((r, i) => ({
    exam: `#${i + 1}`,
    date: new Date(r.completedAt).toISOString().split("T")[0],
    score: r.score,
    depth: r.avgDepth,
    rate: r.avgRate,
    duration: r.duration,
  }));

  const depthInTarget = avgDepth >= 50 && avgDepth <= 60;
  const rateInTarget = avgRate >= 100 && avgRate <= 120;

  return (
    <div style={{ minHeight: "100vh", background: "#f8f9fa" }}>
      {/* Header */}
      <Paper shadow="xs" p="sm" px="lg" style={{ position: "sticky", top: 0, zIndex: 20, borderRadius: 0 }}>
        <Flex justify="space-between" align="center">
          <Group gap="sm">
            <Button component={Link} href="/admin" variant="subtle" color="gray" size="xs" leftSection={<IconArrowLeft size={14} />}>
              Back to Admin
            </Button>
            <Text fw={600}>{trainee.name || "Trainee"}</Text>
            <Badge color="red" variant="light" size="sm">{trainee.email}</Badge>
          </Group>
          <Badge size="lg" variant="light" color={bestScore >= 80 ? "green" : bestScore >= 60 ? "yellow" : "red"}>
            Best: {bestScore}%
          </Badge>
        </Flex>
      </Paper>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "24px 16px" }}>
        {/* Metric Cards Row */}
        <SimpleGrid cols={{ base: 2, md: 4 }} mb="lg">
          <MetricCard
            label="Avg Score"
            value={`${avgScore.toFixed(1)}%`}
            icon={<IconTrophy size={20} />}
            color={avgScore >= 80 ? "green" : avgScore >= 60 ? "yellow" : "red"}
            sub={avgScore >= 80 ? "PASSING" : "NEEDS WORK"}
          />
          <MetricCard
            label="Avg Depth"
            value={`${avgDepth.toFixed(1)}mm`}
            icon={<IconGauge size={20} />}
            color={depthInTarget ? "green" : "red"}
            sub={depthInTarget ? "IN TARGET (50-60)" : "OUT OF TARGET"}
          />
          <MetricCard
            label="Avg Rate"
            value={`${avgRate.toFixed(0)} bpm`}
            icon={<IconHeartbeat size={20} />}
            color={rateInTarget ? "green" : "red"}
            sub={rateInTarget ? "OPTIMAL (100-120)" : "OUT OF RANGE"}
          />
          <MetricCard
            label="Total Exams"
            value={`${examResults.length}`}
            icon={<IconActivity size={20} />}
            color="blue"
            sub={`Best: ${bestScore}%`}
          />
        </SimpleGrid>

        {/* Charts Row */}
        <SimpleGrid cols={{ base: 1, md: 2 }} mb="lg">
          {/* Score Progression Chart */}
          <Paper shadow="xs" radius="md" withBorder p="md">
            <Group justify="space-between" mb="md">
              <Group gap="xs">
                <IconTargetArrow size={16} color="var(--mantine-color-blue-6)" />
                <Text size="sm" fw={600} tt="uppercase" c="dimmed" style={{ letterSpacing: "0.05em" }}>
                  Score Progression
                </Text>
              </Group>
              <Badge size="xs" variant="light" color="blue">Over Time</Badge>
            </Group>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                <defs>
                  <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#228be6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#228be6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="exam" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ borderRadius: 8, border: "1px solid #e9ecef", fontSize: 12 }}
                  formatter={(value: any) => [`${value}%`, "Score"]}
                  labelFormatter={(label) => {
                    const item = chartData.find(d => d.exam === label);
                    return item ? item.date : label;
                  }}
                />
                <ReferenceLine y={80} stroke="#40c057" strokeDasharray="5 5" label={{ value: "Pass 80%", position: "right", fontSize: 10, fill: "#40c057" }} />
                <Area type="monotone" dataKey="score" stroke="#228be6" strokeWidth={2.5} fill="url(#scoreGrad)" dot={{ r: 4, fill: "#228be6" }} activeDot={{ r: 6 }} />
              </AreaChart>
            </ResponsiveContainer>
          </Paper>

          {/* Depth & Rate Chart */}
          <Paper shadow="xs" radius="md" withBorder p="md">
            <Group justify="space-between" mb="md">
              <Group gap="xs">
                <IconGauge size={16} color="var(--mantine-color-red-6)" />
                <Text size="sm" fw={600} tt="uppercase" c="dimmed" style={{ letterSpacing: "0.05em" }}>
                  Depth & Rate per Exam
                </Text>
              </Group>
              <Group gap={8}>
                <Badge size="xs" variant="light" color="red">Depth (mm)</Badge>
                <Badge size="xs" variant="light" color="violet">Rate (bpm)</Badge>
              </Group>
            </Group>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="exam" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ borderRadius: 8, border: "1px solid #e9ecef", fontSize: 12 }}
                  labelFormatter={(label) => {
                    const item = chartData.find(d => d.exam === label);
                    return item ? item.date : label;
                  }}
                />
                <ReferenceLine y={50} stroke="#40c057" strokeDasharray="3 3" />
                <ReferenceLine y={60} stroke="#40c057" strokeDasharray="3 3" />
                <Bar dataKey="depth" name="Depth (mm)" radius={[4, 4, 0, 0]} maxBarSize={30}>
                  {chartData.map((entry, i) => (
                    <Cell key={i} fill={entry.depth >= 50 && entry.depth <= 60 ? "#40c057" : "#fa5252"} />
                  ))}
                </Bar>
                <Bar dataKey="rate" name="Rate (bpm)" fill="#7950f2" radius={[4, 4, 0, 0]} maxBarSize={30} opacity={0.7} />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </SimpleGrid>

        {/* Ring Progress + Exam History */}
        <SimpleGrid cols={{ base: 1, md: 3 }} mb="lg">
          {/* Overall Performance Ring */}
          <Paper shadow="xs" radius="md" withBorder p="lg">
            <Text size="sm" fw={600} tt="uppercase" c="dimmed" mb="md" style={{ letterSpacing: "0.05em" }}>
              Overall Performance
            </Text>
            <Center>
              <RingProgress
                size={180}
                thickness={16}
                roundCaps
                sections={[
                  { value: avgScore, color: avgScore >= 80 ? "green" : avgScore >= 60 ? "yellow" : "red" },
                ]}
                label={
                  <Center>
                    <Stack gap={0} align="center">
                      <Text size="xl" fw={800}>{avgScore.toFixed(0)}%</Text>
                      <Text size="xs" c="dimmed">Avg Score</Text>
                    </Stack>
                  </Center>
                }
              />
            </Center>
            <SimpleGrid cols={2} mt="lg">
              <Stack gap={2} align="center">
                <Text size="lg" fw={700} c={depthInTarget ? "green" : "red"}>{avgDepth.toFixed(1)}</Text>
                <Text size="xs" c="dimmed">Depth (mm)</Text>
              </Stack>
              <Stack gap={2} align="center">
                <Text size="lg" fw={700} c={rateInTarget ? "green" : "red"}>{avgRate.toFixed(0)}</Text>
                <Text size="xs" c="dimmed">Rate (bpm)</Text>
              </Stack>
            </SimpleGrid>
          </Paper>

          {/* Exam History Table */}
          <Paper shadow="xs" radius="md" withBorder style={{ gridColumn: "span 2" }}>
            <Group p="md" style={{ borderBottom: "1px solid var(--mantine-color-gray-2)" }}>
              <IconClock size={16} color="var(--mantine-color-gray-6)" />
              <Text size="sm" fw={600} tt="uppercase" c="dimmed" style={{ letterSpacing: "0.05em" }}>
                Exam History
              </Text>
            </Group>
            {examResults.length === 0 ? (
              <Text ta="center" c="dimmed" py="xl" size="sm">No exams completed yet.</Text>
            ) : (
              <Table striped highlightOnHover>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Date</Table.Th>
                    <Table.Th>Score</Table.Th>
                    <Table.Th>Depth</Table.Th>
                    <Table.Th>Rate</Table.Th>
                    <Table.Th>Duration</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {examResults.map((r: any) => (
                    <Table.Tr key={r.id}>
                      <Table.Td>{new Date(r.completedAt).toISOString().split("T")[0]}</Table.Td>
                      <Table.Td>
                        <Badge color={r.score >= 80 ? "green" : r.score >= 60 ? "yellow" : "red"} variant="light" size="sm">
                          {r.score}%
                        </Badge>
                      </Table.Td>
                      <Table.Td>
                        <Text size="sm" c={r.avgDepth >= 50 && r.avgDepth <= 60 ? "green" : "red"} fw={500}>
                          {r.avgDepth.toFixed(1)} mm
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        <Text size="sm" c={r.avgRate >= 100 && r.avgRate <= 120 ? "green" : "red"} fw={500}>
                          {r.avgRate.toFixed(0)} bpm
                        </Text>
                      </Table.Td>
                      <Table.Td c="dimmed">{Math.floor(r.duration / 60)}:{(r.duration % 60).toString().padStart(2, "0")}</Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            )}
          </Paper>
        </SimpleGrid>
      </div>
    </div>
  );
}

function MetricCard({ label, value, icon, color, sub }: { label: string; value: string; icon: React.ReactNode; color: string; sub: string }) {
  return (
    <Paper shadow="xs" p="md" radius="md" withBorder>
      <Group gap="md">
        <ThemeIcon color={color} variant="light" size="lg" radius="md">
          {icon}
        </ThemeIcon>
        <Stack gap={0}>
          <Text size="lg" fw={700}>{value}</Text>
          <Text size="xs" c="dimmed">{label}</Text>
        </Stack>
      </Group>
      <Text size="xs" fw={700} mt="sm" c={color} style={{ letterSpacing: "0.08em" }}>
        ● {sub}
      </Text>
    </Paper>
  );
}

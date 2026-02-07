"use client";

import {
  Paper, Text, Group, Badge, SimpleGrid, ThemeIcon, Stack, Button, Flex, RingProgress, Center, Progress,
} from "@mantine/core";
import {
  IconArrowLeft, IconHeartbeat, IconGauge, IconClock, IconTrophy, IconTargetArrow, IconWaveSine,
} from "@tabler/icons-react";
import {
  AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  ReferenceLine, ReferenceArea,
} from "recharts";
import Link from "next/link";

interface ExamDashboardProps {
  trainee: { id: string; name: string | null; email: string | null; phone: string | null };
  exam: any;
  attemptNumber: number;
  totalAttempts: number;
}

export function ExamDashboard({ trainee, exam, attemptNumber, totalAttempts }: ExamDashboardProps) {
  // Handle STARTED (in-progress) exams
  if (exam.status === "STARTED") {
    return (
      <div style={{ minHeight: "100vh", background: "#f8f9fa" }}>
        <Paper shadow="xs" p="sm" px="lg" style={{ position: "sticky", top: 0, zIndex: 20, borderRadius: 0 }}>
          <Flex justify="space-between" align="center">
            <Group gap="sm">
              <Button component={Link} href="/admin" variant="subtle" color="gray" size="xs" leftSection={<IconArrowLeft size={14} />}>
                Back
              </Button>
              <Text fw={600}>{trainee.name || "Trainee"}</Text>
              <Badge color="gray" variant="light" size="sm">
                Attempt {attemptNumber} of {totalAttempts}
              </Badge>
            </Group>
            <Badge color="blue" variant="filled" size="lg">
              IN PROGRESS
            </Badge>
          </Flex>
        </Paper>
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "24px 16px" }}>
          <Paper shadow="xs" radius="md" withBorder p="xl">
            <Center>
              <Stack align="center" gap="md">
                <ThemeIcon color="blue" variant="light" size={60} radius="xl">
                  <IconClock size={30} />
                </ThemeIcon>
                <Text size="xl" fw={700}>Exam In Progress</Text>
                <Text c="dimmed">This exam is currently being taken. Results will be available once completed.</Text>
                {exam.streamingUrl && (
                  <Button component="a" href={exam.streamingUrl} target="_blank" variant="light" color="blue" mt="md">
                    View Live Stream
                  </Button>
                )}
              </Stack>
            </Center>
          </Paper>
        </div>
      </div>
    );
  }

  const depthInTarget = exam.avgDepth >= 50 && exam.avgDepth <= 60;
  const rateInTarget = exam.avgRate >= 100 && exam.avgRate <= 120;
  const passed = exam.score >= 80;
  const minutes = Math.floor(exam.duration / 60);
  const seconds = (exam.duration % 60).toString().padStart(2, "0");

  const depthData: { time: number; value: number }[] = exam.depthData || [];
  const rateData: { time: number; value: number }[] = exam.rateData || [];

  console.log("[ExamDashboard] depthData points:", depthData.length, "rateData points:", rateData.length);
  if (depthData.length > 0) console.log("[ExamDashboard] first depth point:", depthData[0]);
  if (rateData.length > 0) console.log("[ExamDashboard] first rate point:", rateData[0]);

  // Format time as mm:ss for chart labels
  const formatTime = (t: number) => {
    const m = Math.floor(t / 60);
    const s = Math.floor(t % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f8f9fa" }}>
      {/* Header */}
      <Paper shadow="xs" p="sm" px="lg" style={{ position: "sticky", top: 0, zIndex: 20, borderRadius: 0 }}>
        <Flex justify="space-between" align="center">
          <Group gap="sm">
            <Button component={Link} href="/admin" variant="subtle" color="gray" size="xs" leftSection={<IconArrowLeft size={14} />}>
              Back
            </Button>
            <Text fw={600}>{trainee.name || "Trainee"}</Text>
            <Badge color="gray" variant="light" size="sm">
              Attempt {attemptNumber} of {totalAttempts}
            </Badge>
          </Group>
          <Badge color={passed ? "green" : "red"} variant="filled" size="lg">
            {passed ? "PASSED" : "FAILED"} — {exam.score}%
          </Badge>
        </Flex>
      </Paper>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "24px 16px" }}>
        {/* Metric Cards */}
        <SimpleGrid cols={{ base: 2, md: 4 }} mb="lg">
          <MetricCard label="Score" value={`${exam.score}%`} icon={<IconTrophy size={20} />} color={passed ? "green" : "red"} sub={passed ? "PASS" : "FAIL"} />
          <MetricCard label="Avg Depth" value={`${exam.avgDepth.toFixed(1)}mm`} icon={<IconGauge size={20} />} color={depthInTarget ? "green" : "red"} sub={depthInTarget ? "IN TARGET" : "OUT OF TARGET"} />
          <MetricCard label="Avg Rate" value={`${exam.avgRate.toFixed(0)} bpm`} icon={<IconHeartbeat size={20} />} color={rateInTarget ? "green" : "red"} sub={rateInTarget ? "OPTIMAL" : "OUT OF RANGE"} />
          <MetricCard label="Duration" value={`${minutes}:${seconds}`} icon={<IconClock size={20} />} color="blue" sub={`${exam.duration}s total`} />
        </SimpleGrid>

        {/* Compression Depth Graph */}
        <Paper shadow="xs" radius="md" withBorder p="md" mb="lg">
          <Group justify="space-between" mb="md">
            <Group gap="xs">
              <ThemeIcon color="red" variant="light" size="sm">
                <IconWaveSine size={14} />
              </ThemeIcon>
              <Text size="sm" fw={700} tt="uppercase" c="dimmed" style={{ letterSpacing: "0.05em" }}>
                Compression Depth Over Time
              </Text>
            </Group>
            <Group gap={8}>
              <Badge size="xs" variant="light" color="green">Target: 50-60mm</Badge>
              <Badge size="xs" variant="dot" color="red">Depth</Badge>
            </Group>
          </Group>
          <div style={{ width: "100%", height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={depthData} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
                <defs>
                  <linearGradient id="depthGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C10E21" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#C10E21" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  dataKey="time"
                  tickFormatter={formatTime}
                  tick={{ fontSize: 10 }}
                  interval={Math.floor(depthData.length / 10)}
                />
                <YAxis domain={[0, 80]} tick={{ fontSize: 10 }} label={{ value: "mm", angle: -90, position: "insideLeft", fontSize: 10 }} />
                <Tooltip
                  contentStyle={{ borderRadius: 8, border: "1px solid #e9ecef", fontSize: 12 }}
                  labelFormatter={(v) => formatTime(v as number)}
                  formatter={(v: any) => [`${v} mm`, "Depth"]}
                />
                {/* Target zone */}
                <ReferenceArea y1={50} y2={60} fill="#40c057" fillOpacity={0.1} />
                <ReferenceLine y={50} stroke="#40c057" strokeDasharray="5 5" />
                <ReferenceLine y={60} stroke="#40c057" strokeDasharray="5 5" />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#C10E21"
                  strokeWidth={1.5}
                  fill="url(#depthGrad)"
                  dot={false}
                  activeDot={{ r: 3, fill: "#C10E21" }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Paper>

        {/* Compression Rate Graph */}
        <Paper shadow="xs" radius="md" withBorder p="md" mb="lg">
          <Group justify="space-between" mb="md">
            <Group gap="xs">
              <ThemeIcon color="violet" variant="light" size="sm">
                <IconHeartbeat size={14} />
              </ThemeIcon>
              <Text size="sm" fw={700} tt="uppercase" c="dimmed" style={{ letterSpacing: "0.05em" }}>
                Compression Rate Over Time
              </Text>
            </Group>
            <Group gap={8}>
              <Badge size="xs" variant="light" color="green">Target: 100-120 bpm</Badge>
              <Badge size="xs" variant="dot" color="violet">Rate</Badge>
            </Group>
          </Group>
          <div style={{ width: "100%", height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={rateData} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  dataKey="time"
                  tickFormatter={formatTime}
                  tick={{ fontSize: 10 }}
                  interval={Math.floor(rateData.length / 10)}
                />
                <YAxis domain={[60, 140]} tick={{ fontSize: 10 }} label={{ value: "bpm", angle: -90, position: "insideLeft", fontSize: 10 }} />
                <Tooltip
                  contentStyle={{ borderRadius: 8, border: "1px solid #e9ecef", fontSize: 12 }}
                  labelFormatter={(v) => formatTime(v as number)}
                  formatter={(v: any) => [`${v} bpm`, "Rate"]}
                />
                <ReferenceArea y1={100} y2={120} fill="#40c057" fillOpacity={0.1} />
                <ReferenceLine y={100} stroke="#40c057" strokeDasharray="5 5" />
                <ReferenceLine y={120} stroke="#40c057" strokeDasharray="5 5" />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#7950f2"
                  strokeWidth={2}
                  dot={{ r: 2, fill: "#7950f2" }}
                  activeDot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Paper>

        {/* Bottom: Score Ring + Performance Summary */}
        <SimpleGrid cols={{ base: 1, md: 2 }} mb="lg">
          <Paper shadow="xs" radius="md" withBorder p="lg">
            <Text size="xs" fw={700} tt="uppercase" c="dimmed" mb="md" style={{ letterSpacing: "0.08em" }}>
              Overall Score
            </Text>
            <Center>
              <RingProgress
                size={180}
                thickness={18}
                roundCaps
                sections={[
                  { value: exam.score, color: passed ? "green" : exam.score >= 60 ? "yellow" : "red" },
                ]}
                label={
                  <Center>
                    <Stack gap={0} align="center">
                      <Text size="2rem" fw={900} style={{ lineHeight: 1 }}>{exam.score}</Text>
                      <Text size="xs" c="dimmed" fw={600}>/ 100</Text>
                    </Stack>
                  </Center>
                }
              />
            </Center>
            <SimpleGrid cols={2} mt="lg">
              <Stack gap={2} align="center">
                <Text size="lg" fw={700} c={depthInTarget ? "green" : "red"}>{exam.avgDepth.toFixed(1)}</Text>
                <Text size="xs" c="dimmed">Avg Depth (mm)</Text>
              </Stack>
              <Stack gap={2} align="center">
                <Text size="lg" fw={700} c={rateInTarget ? "green" : "red"}>{exam.avgRate.toFixed(0)}</Text>
                <Text size="xs" c="dimmed">Avg Rate (bpm)</Text>
              </Stack>
            </SimpleGrid>
          </Paper>

          <Paper shadow="xs" radius="md" withBorder p="lg" style={{
            background: passed
              ? "linear-gradient(135deg, var(--mantine-color-green-0), white)"
              : "linear-gradient(135deg, var(--mantine-color-red-0), white)",
          }}>
            <Group gap="xs" mb="lg">
              <IconTargetArrow size={16} color={passed ? "var(--mantine-color-green-6)" : "var(--mantine-color-red-6)"} />
              <Text size="xs" fw={700} tt="uppercase" c="dimmed" style={{ letterSpacing: "0.08em" }}>
                Performance Summary
              </Text>
            </Group>
            <Stack gap="md">
              <SummaryRow label="Score" value={`${exam.score}%`} ok={passed} target="≥ 80%" />
              <SummaryRow label="Depth" value={`${exam.avgDepth.toFixed(1)}mm`} ok={depthInTarget} target="50-60mm" />
              <SummaryRow label="Rate" value={`${exam.avgRate.toFixed(0)} bpm`} ok={rateInTarget} target="100-120 bpm" />
              <SummaryRow label="Duration" value={`${minutes}:${seconds}`} ok={exam.duration >= 120} target="≥ 2 min" />
            </Stack>
            <Center mt="lg">
              <Badge size="lg" color={passed ? "green" : "red"} variant="light">
                {passed ? "✓ Exam Passed" : "✗ Below Pass Threshold"}
              </Badge>
            </Center>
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

function SummaryRow({ label, value, ok, target }: { label: string; value: string; ok: boolean; target: string }) {
  return (
    <Group justify="space-between">
      <Group gap="xs">
        <Text size="sm" fw={600} c={ok ? "green" : "red"}>{ok ? "✓" : "✗"}</Text>
        <Text size="sm" fw={500}>{label}</Text>
      </Group>
      <Group gap="xs">
        <Text size="sm" fw={700} c={ok ? "green" : "red"}>{value}</Text>
        <Text size="xs" c="dimmed">({target})</Text>
      </Group>
    </Group>
  );
}

"use client";

import {
  Paper,
  Text,
  SimpleGrid,
  Group,
  Stack,
  ThemeIcon,
  Progress,
  RingProgress,
  Center,
  Badge,
  Table,
} from "@mantine/core";
import {
  IconTrophy,
  IconUsers,
  IconHeartbeat,
  IconGauge,
  IconChartBar,
  IconTrendingUp,
  IconTrendingDown,
} from "@tabler/icons-react";

interface AnalyticsTabProps {
  trainees: any[];
}

export function AnalyticsTab({ trainees }: AnalyticsTabProps) {
  // Calculate analytics from trainees data
  const allExams = trainees.flatMap((t) => t.exams || []);
  const completedExams = allExams.filter((e) => e.status === "COMPLETED");
  const inProgressExams = allExams.filter((e) => e.status === "STARTED");

  const totalTrainees = trainees.length;
  const traineesWithExams = trainees.filter((t) => t.exams?.length > 0).length;
  const passedExams = completedExams.filter((e) => e.score >= 80);
  const passRate = completedExams.length > 0 
    ? Math.round((passedExams.length / completedExams.length) * 100) 
    : 0;

  const avgScore = completedExams.length > 0
    ? Math.round(completedExams.reduce((sum, e) => sum + (e.score || 0), 0) / completedExams.length)
    : 0;

  const avgDepth = completedExams.length > 0
    ? (completedExams.reduce((sum, e) => sum + (e.avgDepth || 0), 0) / completedExams.length).toFixed(1)
    : "0";

  const avgRate = completedExams.length > 0
    ? Math.round(completedExams.reduce((sum, e) => sum + (e.avgRate || 0), 0) / completedExams.length)
    : 0;

  // Top performers
  const traineeScores = trainees.map((t) => {
    const exams = (t.exams || []).filter((e: any) => e.status === "COMPLETED");
    const bestScore = exams.length > 0 ? Math.max(...exams.map((e: any) => e.score || 0)) : null;
    const avgScore = exams.length > 0 
      ? Math.round(exams.reduce((sum: number, e: any) => sum + (e.score || 0), 0) / exams.length)
      : null;
    return { ...t, bestScore, avgScore, examCount: exams.length };
  }).filter((t) => t.examCount > 0).sort((a, b) => (b.bestScore || 0) - (a.bestScore || 0));

  const topPerformers = traineeScores.slice(0, 5);

  // Score distribution
  const scoreRanges = [
    { label: "90-100%", count: completedExams.filter((e) => e.score >= 90).length, color: "green" },
    { label: "80-89%", count: completedExams.filter((e) => e.score >= 80 && e.score < 90).length, color: "teal" },
    { label: "70-79%", count: completedExams.filter((e) => e.score >= 70 && e.score < 80).length, color: "yellow" },
    { label: "60-69%", count: completedExams.filter((e) => e.score >= 60 && e.score < 70).length, color: "orange" },
    { label: "<60%", count: completedExams.filter((e) => e.score < 60).length, color: "red" },
  ];

  return (
    <Stack gap="lg">
      {/* Overview Stats */}
      <SimpleGrid cols={{ base: 2, md: 4 }}>
        <MetricCard
          label="Total Trainees"
          value={totalTrainees.toString()}
          sub={`${traineesWithExams} have taken exams`}
          icon={<IconUsers size={20} />}
          color="blue"
        />
        <MetricCard
          label="Total Exams"
          value={completedExams.length.toString()}
          sub={`${inProgressExams.length} in progress`}
          icon={<IconChartBar size={20} />}
          color="violet"
        />
        <MetricCard
          label="Pass Rate"
          value={`${passRate}%`}
          sub={`${passedExams.length}/${completedExams.length} passed`}
          icon={<IconTrophy size={20} />}
          color={passRate >= 80 ? "green" : passRate >= 60 ? "yellow" : "red"}
        />
        <MetricCard
          label="Avg Score"
          value={`${avgScore}%`}
          sub="across all exams"
          icon={avgScore >= 80 ? <IconTrendingUp size={20} /> : <IconTrendingDown size={20} />}
          color={avgScore >= 80 ? "green" : avgScore >= 60 ? "yellow" : "red"}
        />
      </SimpleGrid>

      <SimpleGrid cols={{ base: 1, md: 2 }}>
        {/* Performance Metrics */}
        <Paper shadow="xs" p="lg" radius="md" withBorder>
          <Text size="sm" fw={600} tt="uppercase" c="dimmed" mb="md">
            CPR Performance Averages
          </Text>
          <SimpleGrid cols={2}>
            <Stack align="center" gap="xs">
              <RingProgress
                size={100}
                thickness={10}
                roundCaps
                sections={[
                  { value: Math.min(100, (parseFloat(avgDepth) / 60) * 100), color: parseFloat(avgDepth) >= 50 && parseFloat(avgDepth) <= 60 ? "green" : "red" },
                ]}
                label={
                  <Center>
                    <Text size="lg" fw={700}>{avgDepth}</Text>
                  </Center>
                }
              />
              <Stack gap={0} align="center">
                <Group gap={4}>
                  <IconGauge size={14} />
                  <Text size="sm" fw={500}>Avg Depth</Text>
                </Group>
                <Text size="xs" c="dimmed">Target: 50-60mm</Text>
              </Stack>
            </Stack>

            <Stack align="center" gap="xs">
              <RingProgress
                size={100}
                thickness={10}
                roundCaps
                sections={[
                  { value: Math.min(100, (avgRate / 120) * 100), color: avgRate >= 100 && avgRate <= 120 ? "green" : "red" },
                ]}
                label={
                  <Center>
                    <Text size="lg" fw={700}>{avgRate}</Text>
                  </Center>
                }
              />
              <Stack gap={0} align="center">
                <Group gap={4}>
                  <IconHeartbeat size={14} />
                  <Text size="sm" fw={500}>Avg Rate</Text>
                </Group>
                <Text size="xs" c="dimmed">Target: 100-120 bpm</Text>
              </Stack>
            </Stack>
          </SimpleGrid>
        </Paper>

        {/* Score Distribution */}
        <Paper shadow="xs" p="lg" radius="md" withBorder>
          <Text size="sm" fw={600} tt="uppercase" c="dimmed" mb="md">
            Score Distribution
          </Text>
          <Stack gap="sm">
            {scoreRanges.map((range) => (
              <Group key={range.label} justify="space-between">
                <Group gap="xs">
                  <Badge color={range.color} variant="light" size="sm">
                    {range.label}
                  </Badge>
                </Group>
                <Group gap="xs" style={{ flex: 1, maxWidth: 200 }}>
                  <Progress
                    value={completedExams.length > 0 ? (range.count / completedExams.length) * 100 : 0}
                    color={range.color}
                    size="sm"
                    style={{ flex: 1 }}
                  />
                  <Text size="xs" fw={500} w={30} ta="right">
                    {range.count}
                  </Text>
                </Group>
              </Group>
            ))}
          </Stack>
        </Paper>
      </SimpleGrid>

      {/* Top Performers */}
      <Paper shadow="xs" p="lg" radius="md" withBorder>
        <Text size="sm" fw={600} tt="uppercase" c="dimmed" mb="md">
          Top Performers
        </Text>
        {topPerformers.length > 0 ? (
          <Table>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Rank</Table.Th>
                <Table.Th>Trainee</Table.Th>
                <Table.Th>Best Score</Table.Th>
                <Table.Th>Avg Score</Table.Th>
                <Table.Th>Exams</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {topPerformers.map((t, idx) => (
                <Table.Tr key={t.id}>
                  <Table.Td>
                    <Badge
                      color={idx === 0 ? "yellow" : idx === 1 ? "gray" : idx === 2 ? "orange" : "blue"}
                      variant="light"
                      size="sm"
                    >
                      #{idx + 1}
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm" fw={500}>{t.name || "—"}</Text>
                    <Text size="xs" c="dimmed">{t.email}</Text>
                  </Table.Td>
                  <Table.Td>
                    <Badge color={t.bestScore >= 80 ? "green" : "red"} variant="light">
                      {t.bestScore}%
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm">{t.avgScore}%</Text>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm" c="dimmed">{t.examCount}</Text>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        ) : (
          <Text c="dimmed" ta="center" py="xl">
            No completed exams yet
          </Text>
        )}
      </Paper>
    </Stack>
  );
}

function MetricCard({
  label,
  value,
  sub,
  icon,
  color,
}: {
  label: string;
  value: string;
  sub: string;
  icon: React.ReactNode;
  color: string;
}) {
  return (
    <Paper shadow="xs" p="md" radius="md" withBorder>
      <Group gap="md">
        <ThemeIcon color={color} variant="light" size="lg" radius="md">
          {icon}
        </ThemeIcon>
        <Stack gap={0}>
          <Text size="xl" fw={700}>{value}</Text>
          <Text size="xs" c="dimmed">{label}</Text>
        </Stack>
      </Group>
      <Text size="xs" c="dimmed" mt="sm">{sub}</Text>
    </Paper>
  );
}

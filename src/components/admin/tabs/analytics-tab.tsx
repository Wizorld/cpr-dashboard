"use client";

import {
  Paper,
  Text,
  SimpleGrid,
  Group,
  Stack,
  Progress,
  RingProgress,
  Center,
  Badge,
  Table,
  ScrollArea,
  Box,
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

  const traineeScores = trainees.map((t) => {
    const exams = (t.exams || []).filter((e: any) => e.status === "COMPLETED");
    const bestScore = exams.length > 0 ? Math.max(...exams.map((e: any) => e.score || 0)) : null;
    const avgScore = exams.length > 0 
      ? Math.round(exams.reduce((sum: number, e: any) => sum + (e.score || 0), 0) / exams.length)
      : null;
    return { ...t, bestScore, avgScore, examCount: exams.length };
  }).filter((t) => t.examCount > 0).sort((a, b) => (b.bestScore || 0) - (a.bestScore || 0));

  const topPerformers = traineeScores.slice(0, 5);

  const scoreRanges = [
    { label: "90-100%", count: completedExams.filter((e) => e.score >= 90).length, color: "#34c759" },
    { label: "80-89%", count: completedExams.filter((e) => e.score >= 80 && e.score < 90).length, color: "#30d158" },
    { label: "70-79%", count: completedExams.filter((e) => e.score >= 70 && e.score < 80).length, color: "#ff9500" },
    { label: "60-69%", count: completedExams.filter((e) => e.score >= 60 && e.score < 70).length, color: "#ff9f0a" },
    { label: "<60%", count: completedExams.filter((e) => e.score < 60).length, color: "#ff3b30" },
  ];

  return (
    <Stack gap="lg">
      {/* Overview Stats - Apple-style cards */}
      <SimpleGrid cols={{ base: 2, sm: 2, md: 4 }} spacing="md">
        <MetricCard
          label="Trainees"
          value={totalTrainees.toString()}
          sub={`${traineesWithExams} tested`}
          icon={<IconUsers size={20} />}
          gradient="linear-gradient(135deg, #007aff 0%, #5ac8fa 100%)"
        />
        <MetricCard
          label="Exams"
          value={completedExams.length.toString()}
          sub={`${inProgressExams.length} active`}
          icon={<IconChartBar size={20} />}
          gradient="linear-gradient(135deg, #af52de 0%, #bf5af2 100%)"
        />
        <MetricCard
          label="Pass Rate"
          value={`${passRate}%`}
          sub={`${passedExams.length}/${completedExams.length}`}
          icon={<IconTrophy size={20} />}
          gradient={passRate >= 80 ? "linear-gradient(135deg, #34c759 0%, #30d158 100%)" : "linear-gradient(135deg, #ff3b30 0%, #ff6b6b 100%)"}
        />
        <MetricCard
          label="Avg Score"
          value={`${avgScore}%`}
          sub="all exams"
          icon={avgScore >= 80 ? <IconTrendingUp size={20} /> : <IconTrendingDown size={20} />}
          gradient={avgScore >= 80 ? "linear-gradient(135deg, #34c759 0%, #30d158 100%)" : "linear-gradient(135deg, #ff9500 0%, #ffcc00 100%)"}
        />
      </SimpleGrid>

      <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
        {/* CPR Performance - Apple-style */}
        <Paper p="lg" style={{ background: "#ffffff" }}>
          <Text size="xs" fw={600} tt="uppercase" c="#86868b" mb="lg" style={{ letterSpacing: "0.05em" }}>
            CPR Performance
          </Text>
          <SimpleGrid cols={2}>
            <Stack align="center" gap="sm">
              <RingProgress
                size={100}
                thickness={10}
                roundCaps
                sections={[
                  { value: Math.min(100, (parseFloat(avgDepth) / 60) * 100), color: parseFloat(avgDepth) >= 50 && parseFloat(avgDepth) <= 60 ? "#34c759" : "#ff3b30" },
                ]}
                label={
                  <Center>
                    <Text size="lg" fw={700} c="#1d1d1f">{avgDepth}</Text>
                  </Center>
                }
              />
              <Stack gap={0} align="center">
                <Group gap={4}>
                  <IconGauge size={14} color="#86868b" />
                  <Text size="sm" fw={500} c="#1d1d1f">Depth</Text>
                </Group>
                <Text size="xs" c="#86868b">Target: 50-60mm</Text>
              </Stack>
            </Stack>

            <Stack align="center" gap="sm">
              <RingProgress
                size={100}
                thickness={10}
                roundCaps
                sections={[
                  { value: Math.min(100, (avgRate / 120) * 100), color: avgRate >= 100 && avgRate <= 120 ? "#34c759" : "#ff3b30" },
                ]}
                label={
                  <Center>
                    <Text size="lg" fw={700} c="#1d1d1f">{avgRate}</Text>
                  </Center>
                }
              />
              <Stack gap={0} align="center">
                <Group gap={4}>
                  <IconHeartbeat size={14} color="#86868b" />
                  <Text size="sm" fw={500} c="#1d1d1f">Rate</Text>
                </Group>
                <Text size="xs" c="#86868b">Target: 100-120</Text>
              </Stack>
            </Stack>
          </SimpleGrid>
        </Paper>

        {/* Score Distribution - Apple-style */}
        <Paper p="lg" style={{ background: "#ffffff" }}>
          <Text size="xs" fw={600} tt="uppercase" c="#86868b" mb="lg" style={{ letterSpacing: "0.05em" }}>
            Score Distribution
          </Text>
          <Stack gap="sm">
            {scoreRanges.map((range) => (
              <Group key={range.label} justify="space-between" wrap="nowrap">
                <Text size="sm" fw={500} c="#1d1d1f" style={{ minWidth: 70 }}>
                  {range.label}
                </Text>
                <Group gap="sm" style={{ flex: 1, maxWidth: 180 }} wrap="nowrap">
                  <Progress
                    value={completedExams.length > 0 ? (range.count / completedExams.length) * 100 : 0}
                    color={range.color}
                    size="sm"
                    radius="xl"
                    style={{ flex: 1 }}
                  />
                  <Text size="sm" fw={600} w={28} ta="right" c="#1d1d1f">
                    {range.count}
                  </Text>
                </Group>
              </Group>
            ))}
          </Stack>
        </Paper>
      </SimpleGrid>

      {/* Top Performers - Apple-style */}
      <Paper p="lg" style={{ background: "#ffffff" }}>
        <Text size="xs" fw={600} tt="uppercase" c="#86868b" mb="lg" style={{ letterSpacing: "0.05em" }}>
          Top Performers
        </Text>
        {topPerformers.length > 0 ? (
          <ScrollArea>
            <Table style={{ minWidth: 400 }}>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>#</Table.Th>
                  <Table.Th>Trainee</Table.Th>
                  <Table.Th>Best</Table.Th>
                  <Table.Th>Avg</Table.Th>
                  <Table.Th>Exams</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {topPerformers.map((t, idx) => (
                  <Table.Tr key={t.id}>
                    <Table.Td>
                      <Box
                        style={{
                          width: 24,
                          height: 24,
                          borderRadius: 8,
                          background: idx === 0 ? "#ffd60a" : idx === 1 ? "#c7c7cc" : idx === 2 ? "#ff9f0a" : "#e5e5ea",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Text size="xs" fw={600} c={idx < 3 ? "#1d1d1f" : "#86868b"}>{idx + 1}</Text>
                      </Box>
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm" fw={500} c="#1d1d1f" lineClamp={1}>{t.name || "—"}</Text>
                    </Table.Td>
                    <Table.Td>
                      <Badge 
                        variant="light" 
                        size="sm"
                        style={{ 
                          background: t.bestScore >= 80 ? "rgba(52, 199, 89, 0.1)" : "rgba(255, 59, 48, 0.1)",
                          color: t.bestScore >= 80 ? "#34c759" : "#ff3b30",
                        }}
                      >
                        {t.bestScore}%
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm" c="#1d1d1f">{t.avgScore}%</Text>
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm" c="#86868b">{t.examCount}</Text>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </ScrollArea>
        ) : (
          <Text c="#86868b" ta="center" py="xl" size="sm">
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
  gradient,
}: {
  label: string;
  value: string;
  sub: string;
  icon: React.ReactNode;
  gradient: string;
}) {
  return (
    <Paper p="lg" style={{ background: "#ffffff" }}>
      <Group gap="md" wrap="nowrap">
        <Box
          style={{
            width: 44,
            height: 44,
            borderRadius: 12,
            background: gradient,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "white",
          }}
        >
          {icon}
        </Box>
        <Stack gap={2}>
          <Text size="xl" fw={600} c="#1d1d1f" style={{ lineHeight: 1 }}>{value}</Text>
          <Text size="xs" c="#86868b">{label}</Text>
        </Stack>
      </Group>
      <Text size="xs" c="#86868b" mt="sm">{sub}</Text>
    </Paper>
  );
}

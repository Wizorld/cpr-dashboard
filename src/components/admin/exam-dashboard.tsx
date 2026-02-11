"use client";

import {
  Paper, Text, Group, Badge, SimpleGrid, Stack, Button, Flex, RingProgress, Center, Box,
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
      <div style={{ minHeight: "100vh", background: "linear-gradient(180deg, #f5f5f7 0%, #ffffff 100%)" }}>
        <Paper 
          shadow="none" 
          p="sm" 
          px={{ base: "md", sm: "xl" }} 
          style={{ 
            position: "sticky", 
            top: 0, 
            zIndex: 100, 
            borderRadius: 0,
            background: "rgba(255, 255, 255, 0.72)",
            backdropFilter: "saturate(180%) blur(20px)",
            WebkitBackdropFilter: "saturate(180%) blur(20px)",
            borderBottom: "1px solid rgba(0, 0, 0, 0.08)",
          }}
        >
          <Flex justify="space-between" align="center" wrap="wrap" gap="xs">
            <Group gap="sm">
              <Button component={Link} href="/admin" variant="subtle" size="xs" leftSection={<IconArrowLeft size={14} />} style={{ color: "#007aff" }}>
                Back
              </Button>
              <Text fw={600} size="sm" c="#1d1d1f" lineClamp={1}>{trainee.name || "Trainee"}</Text>
            </Group>
            <Badge 
              size="md"
              radius="lg"
              style={{ background: "rgba(0, 122, 255, 0.1)", color: "#007aff" }}
            >
              In Progress
            </Badge>
          </Flex>
        </Paper>
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "24px 16px" }}>
          <Paper p="xl" style={{ background: "#ffffff", textAlign: "center" }}>
            <Box
              style={{
                width: 80,
                height: 80,
                borderRadius: 20,
                background: "linear-gradient(135deg, #007aff 0%, #5ac8fa 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 24px",
              }}
            >
              <IconClock size={40} color="white" />
            </Box>
            <Text size="xl" fw={600} c="#1d1d1f" mb="xs">Exam In Progress</Text>
            <Text c="#86868b" mb="lg">Results will be available once completed.</Text>
            {exam.streamingUrl && (
              <Button 
                component="a" 
                href={exam.streamingUrl} 
                target="_blank" 
                radius="lg"
                style={{ background: "linear-gradient(135deg, #007aff 0%, #5ac8fa 100%)" }}
              >
                View Live Stream
              </Button>
            )}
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

  // Format time as mm:ss for chart labels
  const formatTime = (t: number) => {
    const m = Math.floor(t / 60);
    const s = Math.floor(t % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(180deg, #f5f5f7 0%, #ffffff 100%)" }}>
      {/* Apple-style frosted glass header */}
      <Paper 
        shadow="none" 
        p="sm" 
        px={{ base: "md", sm: "xl" }} 
        style={{ 
          position: "sticky", 
          top: 0, 
          zIndex: 100, 
          borderRadius: 0,
          background: "rgba(255, 255, 255, 0.72)",
          backdropFilter: "saturate(180%) blur(20px)",
          WebkitBackdropFilter: "saturate(180%) blur(20px)",
          borderBottom: "1px solid rgba(0, 0, 0, 0.08)",
        }}
      >
        <Flex justify="space-between" align="center" wrap="wrap" gap="xs">
          <Group gap="sm">
            <Button component={Link} href="/admin" variant="subtle" size="xs" leftSection={<IconArrowLeft size={14} />} style={{ color: "#007aff" }}>
              Back
            </Button>
            <Text fw={600} size="sm" c="#1d1d1f" lineClamp={1}>{trainee.name || "Trainee"}</Text>
            <Text size="xs" c="#86868b" visibleFrom="sm">Attempt {attemptNumber}/{totalAttempts}</Text>
          </Group>
          <Badge 
            size="md"
            radius="lg"
            style={{ 
              background: passed ? "rgba(52, 199, 89, 0.1)" : "rgba(255, 59, 48, 0.1)", 
              color: passed ? "#34c759" : "#ff3b30",
            }}
          >
            {passed ? "Passed" : "Failed"} — {exam.score}%
          </Badge>
        </Flex>
      </Paper>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "24px 16px" }}>
        {/* Apple-style Metric Cards */}
        <SimpleGrid cols={{ base: 2, md: 4 }} mb="lg" spacing="md">
          <MetricCard label="Score" value={`${exam.score}%`} icon={<IconTrophy size={20} />} gradient={passed ? "linear-gradient(135deg, #34c759 0%, #30d158 100%)" : "linear-gradient(135deg, #ff3b30 0%, #ff6b6b 100%)"} sub={passed ? "Passed" : "Failed"} />
          <MetricCard label="Depth" value={`${exam.avgDepth.toFixed(1)}mm`} icon={<IconGauge size={20} />} gradient={depthInTarget ? "linear-gradient(135deg, #34c759 0%, #30d158 100%)" : "linear-gradient(135deg, #ff3b30 0%, #ff6b6b 100%)"} sub={depthInTarget ? "In Target" : "Out of Range"} />
          <MetricCard label="Rate" value={`${exam.avgRate.toFixed(0)} bpm`} icon={<IconHeartbeat size={20} />} gradient={rateInTarget ? "linear-gradient(135deg, #34c759 0%, #30d158 100%)" : "linear-gradient(135deg, #ff3b30 0%, #ff6b6b 100%)"} sub={rateInTarget ? "Optimal" : "Out of Range"} />
          <MetricCard label="Duration" value={`${minutes}:${seconds}`} icon={<IconClock size={20} />} gradient="linear-gradient(135deg, #007aff 0%, #5ac8fa 100%)" sub={`${exam.duration}s total`} />
        </SimpleGrid>

        {/* Compression Depth Graph - Apple style */}
        <Paper p="lg" mb="lg" style={{ background: "#ffffff" }}>
          <Group justify="space-between" mb="md" wrap="wrap" gap="xs">
            <Group gap="sm">
              <Box
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  background: "linear-gradient(135deg, #ff3b30 0%, #ff6b6b 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <IconWaveSine size={16} color="white" />
              </Box>
              <Text size="sm" fw={600} c="#1d1d1f">Compression Depth</Text>
            </Group>
            <Badge size="sm" radius="lg" style={{ background: "rgba(52, 199, 89, 0.1)", color: "#34c759" }}>
              Target: 50-60mm
            </Badge>
          </Group>
          <div style={{ width: "100%", height: 250 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={depthData} margin={{ top: 10, right: 5, left: -10, bottom: 5 }}>
                <defs>
                  <linearGradient id="depthGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ff3b30" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#ff3b30" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
                <XAxis
                  dataKey="time"
                  tickFormatter={formatTime}
                  tick={{ fontSize: 10, fill: "#86868b" }}
                  interval={Math.floor(depthData.length / 10)}
                  axisLine={{ stroke: "rgba(0,0,0,0.1)" }}
                />
                <YAxis domain={[0, 80]} tick={{ fontSize: 10, fill: "#86868b" }} axisLine={{ stroke: "rgba(0,0,0,0.1)" }} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", fontSize: 12 }}
                  labelFormatter={(v) => formatTime(v as number)}
                  formatter={(v: any) => [`${v} mm`, "Depth"]}
                />
                <ReferenceArea y1={50} y2={60} fill="#34c759" fillOpacity={0.1} />
                <ReferenceLine y={50} stroke="#34c759" strokeDasharray="5 5" />
                <ReferenceLine y={60} stroke="#34c759" strokeDasharray="5 5" />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#ff3b30"
                  strokeWidth={2}
                  fill="url(#depthGrad)"
                  dot={false}
                  activeDot={{ r: 4, fill: "#ff3b30" }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Paper>

        {/* Compression Rate Graph - Apple style */}
        <Paper p="lg" mb="lg" style={{ background: "#ffffff" }}>
          <Group justify="space-between" mb="md" wrap="wrap" gap="xs">
            <Group gap="sm">
              <Box
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  background: "linear-gradient(135deg, #af52de 0%, #bf5af2 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <IconHeartbeat size={16} color="white" />
              </Box>
              <Text size="sm" fw={600} c="#1d1d1f">Compression Rate</Text>
            </Group>
            <Badge size="sm" radius="lg" style={{ background: "rgba(52, 199, 89, 0.1)", color: "#34c759" }}>
              Target: 100-120 bpm
            </Badge>
          </Group>
          <div style={{ width: "100%", height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={rateData} margin={{ top: 10, right: 5, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
                <XAxis
                  dataKey="time"
                  tickFormatter={formatTime}
                  tick={{ fontSize: 10, fill: "#86868b" }}
                  interval={Math.floor(rateData.length / 10)}
                  axisLine={{ stroke: "rgba(0,0,0,0.1)" }}
                />
                <YAxis domain={[60, 140]} tick={{ fontSize: 10, fill: "#86868b" }} axisLine={{ stroke: "rgba(0,0,0,0.1)" }} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", fontSize: 12 }}
                  labelFormatter={(v) => formatTime(v as number)}
                  formatter={(v: any) => [`${v} bpm`, "Rate"]}
                />
                <ReferenceArea y1={100} y2={120} fill="#34c759" fillOpacity={0.1} />
                <ReferenceLine y={100} stroke="#34c759" strokeDasharray="5 5" />
                <ReferenceLine y={120} stroke="#34c759" strokeDasharray="5 5" />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#af52de"
                  strokeWidth={2}
                  dot={{ r: 2, fill: "#af52de" }}
                  activeDot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Paper>

        {/* Bottom: Score Ring + Performance Summary - Apple style */}
        <SimpleGrid cols={{ base: 1, md: 2 }} mb="lg" spacing="md">
          <Paper p="lg" style={{ background: "#ffffff" }}>
            <Text size="xs" fw={600} tt="uppercase" c="#86868b" mb="md" style={{ letterSpacing: "0.05em" }}>
              Overall Score
            </Text>
            <Center>
              <RingProgress
                size={160}
                thickness={16}
                roundCaps
                sections={[
                  { value: exam.score, color: passed ? "#34c759" : exam.score >= 60 ? "#ff9500" : "#ff3b30" },
                ]}
                label={
                  <Center>
                    <Stack gap={0} align="center">
                      <Text size="2rem" fw={700} c="#1d1d1f" style={{ lineHeight: 1 }}>{exam.score}</Text>
                      <Text size="xs" c="#86868b" fw={500}>/ 100</Text>
                    </Stack>
                  </Center>
                }
              />
            </Center>
            <SimpleGrid cols={2} mt="lg">
              <Stack gap={2} align="center">
                <Text size="lg" fw={600} c={depthInTarget ? "#34c759" : "#ff3b30"}>{exam.avgDepth.toFixed(1)}</Text>
                <Text size="xs" c="#86868b">Depth (mm)</Text>
              </Stack>
              <Stack gap={2} align="center">
                <Text size="lg" fw={600} c={rateInTarget ? "#34c759" : "#ff3b30"}>{exam.avgRate.toFixed(0)}</Text>
                <Text size="xs" c="#86868b">Rate (bpm)</Text>
              </Stack>
            </SimpleGrid>
          </Paper>

          <Paper p="lg" style={{
            background: passed
              ? "linear-gradient(135deg, rgba(52, 199, 89, 0.05), #ffffff)"
              : "linear-gradient(135deg, rgba(255, 59, 48, 0.05), #ffffff)",
          }}>
            <Group gap="sm" mb="lg">
              <Box
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  background: passed ? "rgba(52, 199, 89, 0.1)" : "rgba(255, 59, 48, 0.1)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <IconTargetArrow size={16} color={passed ? "#34c759" : "#ff3b30"} />
              </Box>
              <Text size="sm" fw={600} c="#1d1d1f">Performance Summary</Text>
            </Group>
            <Stack gap="md">
              <SummaryRow label="Score" value={`${exam.score}%`} ok={passed} target="≥80%" />
              <SummaryRow label="Depth" value={`${exam.avgDepth.toFixed(1)}mm`} ok={depthInTarget} target="50-60" />
              <SummaryRow label="Rate" value={`${exam.avgRate.toFixed(0)} bpm`} ok={rateInTarget} target="100-120" />
              <SummaryRow label="Time" value={`${minutes}:${seconds}`} ok={exam.duration >= 120} target="≥2m" />
            </Stack>
            <Center mt="md">
              <Badge 
                size="md" 
                radius="lg"
                style={{ 
                  background: passed ? "rgba(52, 199, 89, 0.1)" : "rgba(255, 59, 48, 0.1)", 
                  color: passed ? "#34c759" : "#ff3b30",
                }}
              >
                {passed ? "✓ Exam Passed" : "✗ Exam Failed"}
              </Badge>
            </Center>
          </Paper>
        </SimpleGrid>
      </div>
    </div>
  );
}

function MetricCard({ label, value, icon, gradient, sub }: { label: string; value: string; icon: React.ReactNode; gradient: string; sub: string }) {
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
      <Text size="xs" fw={500} mt="sm" c="#86868b">{sub}</Text>
    </Paper>
  );
}

function SummaryRow({ label, value, ok, target }: { label: string; value: string; ok: boolean; target: string }) {
  return (
    <Group justify="space-between">
      <Group gap="xs">
        <Box
          style={{
            width: 20,
            height: 20,
            borderRadius: 6,
            background: ok ? "rgba(52, 199, 89, 0.1)" : "rgba(255, 59, 48, 0.1)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text size="xs" fw={600} c={ok ? "#34c759" : "#ff3b30"}>{ok ? "✓" : "✗"}</Text>
        </Box>
        <Text size="sm" fw={500} c="#1d1d1f">{label}</Text>
      </Group>
      <Group gap="xs">
        <Text size="sm" fw={600} c={ok ? "#34c759" : "#ff3b30"}>{value}</Text>
        <Text size="xs" c="#86868b">({target})</Text>
      </Group>
    </Group>
  );
}

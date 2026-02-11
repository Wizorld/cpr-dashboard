"use client";

import { useState } from "react";
import {
  Paper, Text, Group, Badge, SimpleGrid, Stack, Table, Button, Flex, RingProgress, Center, ScrollArea, Pagination,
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

const EXAM_PAGE_SIZE = 5;

const statusStyles: Record<string, { bg: string; color: string }> = {
  pass: { bg: "rgba(52, 199, 89, 0.1)", color: "#34c759" },
  fail: { bg: "rgba(255, 59, 48, 0.1)", color: "#ff3b30" },
  warning: { bg: "rgba(255, 149, 0, 0.1)", color: "#ff9500" },
  blue: { bg: "rgba(0, 122, 255, 0.1)", color: "#007aff" },
};

export function TraineeDashboard({ trainee, examResults }: TraineeDashboardProps) {
  const [examPage, setExamPage] = useState(1);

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

  const examTotalPages = Math.ceil(examResults.length / EXAM_PAGE_SIZE);
  const paginatedExams = examResults.slice((examPage - 1) * EXAM_PAGE_SIZE, examPage * EXAM_PAGE_SIZE);

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(180deg, #f5f5f7 0%, #ffffff 100%)" }}>
      {/* Frosted Glass Header */}
      <Paper 
        p="sm" 
        px={{ base: "sm", sm: "lg" }} 
        style={{ 
          position: "sticky", 
          top: 0, 
          zIndex: 20, 
          borderRadius: 0,
          background: "rgba(255, 255, 255, 0.72)",
          backdropFilter: "saturate(180%) blur(20px)",
          WebkitBackdropFilter: "saturate(180%) blur(20px)",
          borderBottom: "1px solid rgba(0, 0, 0, 0.06)",
        }}
      >
        <Flex justify="space-between" align="center" wrap="wrap" gap="xs">
          <Group gap="xs">
            <Button 
              component={Link} 
              href="/admin" 
              size="xs" 
              radius="lg"
              leftSection={<IconArrowLeft size={14} />}
              style={{ 
                background: "rgba(0, 0, 0, 0.05)", 
                color: "#1d1d1f",
                border: "none",
              }}
            >
              <Text visibleFrom="xs">Back</Text>
            </Button>
            <Text fw={600} size="sm" lineClamp={1} c="#1d1d1f">{trainee.name || "Trainee"}</Text>
          </Group>
          <Badge 
            size="sm" 
            radius="lg"
            style={bestScore >= 80 ? statusStyles.pass : bestScore >= 60 ? statusStyles.warning : statusStyles.fail}
          >
            Best: {bestScore}%
          </Badge>
        </Flex>
      </Paper>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "16px 12px" }}>
        {/* Metric Cards Row */}
        <SimpleGrid cols={{ base: 2, sm: 2, md: 4 }} mb="md" spacing={{ base: "xs", sm: "md" }}>
          <MetricCard
            label="Avg Score"
            value={`${avgScore.toFixed(0)}%`}
            icon={<IconTrophy size={18} color="white" />}
            gradient={avgScore >= 80 ? "linear-gradient(135deg, #34c759 0%, #30d158 100%)" : avgScore >= 60 ? "linear-gradient(135deg, #ff9500 0%, #ff9f0a 100%)" : "linear-gradient(135deg, #ff3b30 0%, #ff453a 100%)"}
            sub={avgScore >= 80 ? "PASS" : "NEEDS WORK"}
            subColor={avgScore >= 80 ? "#34c759" : "#ff3b30"}
          />
          <MetricCard
            label="Avg Depth"
            value={`${avgDepth.toFixed(1)}mm`}
            icon={<IconGauge size={18} color="white" />}
            gradient={depthInTarget ? "linear-gradient(135deg, #34c759 0%, #30d158 100%)" : "linear-gradient(135deg, #ff3b30 0%, #ff453a 100%)"}
            sub={depthInTarget ? "IN TARGET" : "OUT"}
            subColor={depthInTarget ? "#34c759" : "#ff3b30"}
          />
          <MetricCard
            label="Avg Rate"
            value={`${avgRate.toFixed(0)}`}
            icon={<IconHeartbeat size={18} color="white" />}
            gradient={rateInTarget ? "linear-gradient(135deg, #34c759 0%, #30d158 100%)" : "linear-gradient(135deg, #ff3b30 0%, #ff453a 100%)"}
            sub={rateInTarget ? "OPTIMAL" : "OUT"}
            subColor={rateInTarget ? "#34c759" : "#ff3b30"}
          />
          <MetricCard
            label="Exams"
            value={`${examResults.length}`}
            icon={<IconActivity size={18} color="white" />}
            gradient="linear-gradient(135deg, #007aff 0%, #0a84ff 100%)"
            sub={`Best: ${bestScore}%`}
            subColor="#007aff"
          />
        </SimpleGrid>

        {/* Charts Row */}
        <SimpleGrid cols={{ base: 1, md: 2 }} mb="md" spacing={{ base: "xs", sm: "md" }}>
          {/* Score Progression Chart */}
          <Paper p={{ base: "sm", sm: "md" }} style={{ background: "#ffffff" }}>
            <Group justify="space-between" mb="sm" wrap="wrap" gap="xs">
              <Group gap="xs">
                <div style={{
                  width: 28,
                  height: 28,
                  borderRadius: 6,
                  background: "linear-gradient(135deg, #007aff 0%, #0a84ff 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}>
                  <IconTargetArrow size={14} color="white" />
                </div>
                <Text size="xs" fw={600} tt="uppercase" c="#86868b">Score Progression</Text>
              </Group>
            </Group>
            <div style={{ width: "100%", height: 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -15, bottom: 5 }}>
                  <defs>
                    <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#007aff" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#007aff" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0, 0, 0, 0.06)" />
                  <XAxis dataKey="exam" tick={{ fontSize: 10, fill: "#86868b" }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: "#86868b" }} />
                  <Tooltip
                    contentStyle={{ borderRadius: 12, border: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", fontSize: 11 }}
                    formatter={(value: any) => [`${value}%`, "Score"]}
                  />
                  <ReferenceLine y={80} stroke="#34c759" strokeDasharray="5 5" />
                  <Area type="monotone" dataKey="score" stroke="#007aff" strokeWidth={2} fill="url(#scoreGrad)" dot={{ r: 3, fill: "#007aff" }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Paper>

          {/* Depth & Rate Chart */}
          <Paper p={{ base: "sm", sm: "md" }} style={{ background: "#ffffff" }}>
            <Group justify="space-between" mb="sm" wrap="wrap" gap="xs">
              <Group gap="xs">
                <div style={{
                  width: 28,
                  height: 28,
                  borderRadius: 6,
                  background: "linear-gradient(135deg, #ff3b30 0%, #ff453a 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}>
                  <IconGauge size={14} color="white" />
                </div>
                <Text size="xs" fw={600} tt="uppercase" c="#86868b">Depth & Rate</Text>
              </Group>
              <Group gap={4}>
                <Badge size="xs" radius="md" style={{ background: "rgba(255, 59, 48, 0.1)", color: "#ff3b30" }}>Depth</Badge>
                <Badge size="xs" radius="md" style={{ background: "rgba(175, 82, 222, 0.1)", color: "#af52de" }}>Rate</Badge>
              </Group>
            </Group>
            <div style={{ width: "100%", height: 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 5, right: 5, left: -15, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0, 0, 0, 0.06)" />
                  <XAxis dataKey="exam" tick={{ fontSize: 10, fill: "#86868b" }} />
                  <YAxis tick={{ fontSize: 10, fill: "#86868b" }} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", fontSize: 11 }} />
                  <ReferenceLine y={50} stroke="#34c759" strokeDasharray="3 3" />
                  <ReferenceLine y={60} stroke="#34c759" strokeDasharray="3 3" />
                  <Bar dataKey="depth" name="Depth" radius={[4, 4, 0, 0]} maxBarSize={25}>
                    {chartData.map((entry, i) => (
                      <Cell key={i} fill={entry.depth >= 50 && entry.depth <= 60 ? "#34c759" : "#ff3b30"} />
                    ))}
                  </Bar>
                  <Bar dataKey="rate" name="Rate" fill="#af52de" radius={[4, 4, 0, 0]} maxBarSize={25} opacity={0.7} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Paper>
        </SimpleGrid>

        {/* Ring Progress + Exam History */}
        <SimpleGrid cols={{ base: 1, md: 3 }} mb="md" spacing={{ base: "xs", sm: "md" }}>
          {/* Overall Performance Ring */}
          <Paper p={{ base: "sm", sm: "lg" }} style={{ background: "#ffffff" }}>
            <Text size="xs" fw={600} tt="uppercase" c="#86868b" mb="sm">Overall</Text>
            <Center>
              <RingProgress
                size={120}
                thickness={12}
                roundCaps
                sections={[
                  { value: avgScore, color: avgScore >= 80 ? "#34c759" : avgScore >= 60 ? "#ff9500" : "#ff3b30" },
                ]}
                label={
                  <Center>
                    <Stack gap={0} align="center">
                      <Text size="md" fw={800} c="#1d1d1f">{avgScore.toFixed(0)}%</Text>
                      <Text size="xs" c="#86868b">Avg</Text>
                    </Stack>
                  </Center>
                }
              />
            </Center>
            <SimpleGrid cols={2} mt="sm">
              <Stack gap={2} align="center">
                <Text size="sm" fw={700} c={depthInTarget ? "#34c759" : "#ff3b30"}>{avgDepth.toFixed(1)}</Text>
                <Text size="xs" c="#86868b">Depth</Text>
              </Stack>
              <Stack gap={2} align="center">
                <Text size="sm" fw={700} c={rateInTarget ? "#34c759" : "#ff3b30"}>{avgRate.toFixed(0)}</Text>
                <Text size="xs" c="#86868b">Rate</Text>
              </Stack>
            </SimpleGrid>
          </Paper>

          {/* Exam History Table */}
          <Paper className="grid-span-2-md" style={{ background: "#ffffff", minWidth: 0 }}>
            <Group p={{ base: "sm", sm: "md" }} >
              <div style={{
                width: 28,
                height: 28,
                borderRadius: 6,
                background: "linear-gradient(135deg, #86868b 0%, #636366 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}>
                <IconClock size={14} color="white" />
              </div>
              <Text size="xs" fw={600} tt="uppercase" c="#86868b">Exam History</Text>
            </Group>
            {examResults.length === 0 ? (
              <Text ta="center" c="#86868b" py="xl" size="sm">No exams completed yet.</Text>
            ) : (
              <>
                <ScrollArea>
                  <Table style={{ minWidth: 400 }}>
                    <Table.Thead>
                      <Table.Tr >
                        <Table.Th>Date</Table.Th>
                        <Table.Th>Score</Table.Th>
                        <Table.Th>Depth</Table.Th>
                        <Table.Th>Rate</Table.Th>
                        <Table.Th>Time</Table.Th>
                      </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                      {paginatedExams.map((r: any) => (
                        <Table.Tr key={r.id} >
                          <Table.Td style={{ whiteSpace: "nowrap", color: "#1d1d1f" }}>{new Date(r.completedAt).toISOString().split("T")[0]}</Table.Td>
                          <Table.Td>
                            <Badge 
                              size="sm" 
                              radius="md"
                              style={r.score >= 80 ? statusStyles.pass : r.score >= 60 ? statusStyles.warning : statusStyles.fail}
                            >
                              {r.score}%
                            </Badge>
                          </Table.Td>
                          <Table.Td>
                            <Text size="xs" c={r.avgDepth >= 50 && r.avgDepth <= 60 ? "#34c759" : "#ff3b30"} fw={500}>
                              {r.avgDepth.toFixed(1)}
                            </Text>
                          </Table.Td>
                          <Table.Td>
                            <Text size="xs" c={r.avgRate >= 100 && r.avgRate <= 120 ? "#34c759" : "#ff3b30"} fw={500}>
                              {r.avgRate.toFixed(0)}
                            </Text>
                          </Table.Td>
                          <Table.Td c="#86868b">{Math.floor(r.duration / 60)}:{(r.duration % 60).toString().padStart(2, "0")}</Table.Td>
                        </Table.Tr>
                      ))}
                    </Table.Tbody>
                  </Table>
                </ScrollArea>
                {examTotalPages > 1 && (
                  <Group justify="center" p="md">
                    <Pagination total={examTotalPages} value={examPage} onChange={setExamPage} size="sm" radius="lg" />
                  </Group>
                )}
              </>
            )}
          </Paper>
        </SimpleGrid>
      </div>
    </div>
  );
}

function MetricCard({ label, value, icon, gradient, sub, subColor }: { 
  label: string; 
  value: string; 
  icon: React.ReactNode; 
  gradient: string; 
  sub: string;
  subColor: string;
}) {
  return (
    <Paper p={{ base: "sm", sm: "md" }} style={{ background: "#ffffff" }}>
      <Group gap="sm" wrap="nowrap">
        <div style={{
          width: 36,
          height: 36,
          borderRadius: 8,
          background: gradient,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}>
          {icon}
        </div>
        <Stack gap={0}>
          <Text size="md" fw={700} c="#1d1d1f">{value}</Text>
          <Text size="xs" c="#86868b">{label}</Text>
        </Stack>
      </Group>
      <Text size="xs" fw={700} mt="xs" c={subColor}>● {sub}</Text>
    </Paper>
  );
}

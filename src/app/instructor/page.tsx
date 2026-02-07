"use client";

import { useTelemetry } from "@/hooks/use-telemetry";
import { TelemetryWaveform } from "@/components/instructor/telemetry-waveform";
import { RemoteControls } from "@/components/instructor/remote-controls";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity, Gauge, Timer, Waves } from "lucide-react";
import { useState, useEffect } from "react";

export default function InstructorDashboard() {
    const [demoMode, setDemoMode] = useState(true); // Default to true for testing
    const { isConnected, lastDepth, startExam, pauseSim, onTelemetryUpdate } = useTelemetry(undefined, demoMode);

    return (
        <div className="min-h-screen bg-neutral-50 pb-20">
            {/* Header */}
            <header className="bg-white border-b border-neutral-200 px-6 py-4 sticky top-0 z-10 shadow-sm">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-sha-red rounded-xl flex items-center justify-center">
                            <Activity className="text-white w-6 h-6" />
                        </div>
                        <div>
                            <h1 className="text-lg font-bold tracking-tight">Instructor Control</h1>
                            <p className="text-[10px] text-neutral-400 font-bold uppercase tracking-widest">Live Monitoring Session</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="hidden md:flex items-center gap-2 mr-4">
                            <span className="text-xs font-semibold text-neutral-400">DEMO MODE</span>
                            <button
                                onClick={() => setDemoMode(!demoMode)}
                                className={`w-10 h-5 rounded-full transition-colors relative ${demoMode ? 'bg-sha-green' : 'bg-neutral-200'}`}
                            >
                                <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${demoMode ? 'left-6' : 'left-1'}`} />
                            </button>
                        </div>
                        <Badge variant="outline" className="h-8 border-neutral-200 bg-neutral-50 px-3">
                            ID: #SHA-3029
                        </Badge>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto p-4 md:p-6 grid gap-6 md:grid-cols-3">

                {/* Real-time Waveform - Large Span */}
                <div className="md:col-span-2 space-y-6">
                    <Card className="border-none shadow-xl shadow-neutral-200/50 overflow-hidden">
                        <CardHeader className="bg-white border-b border-neutral-100 flex flex-row items-center justify-between py-4">
                            <div className="flex items-center gap-2">
                                <Waves className="w-4 h-4 text-sha-red" />
                                <CardTitle className="text-sm font-bold uppercase tracking-wider text-neutral-600">Compression Depth (mm)</CardTitle>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="flex items-center gap-1.5">
                                    <div className="w-2 h-2 rounded-full bg-sha-green opacity-50" />
                                    <span className="text-[10px] font-bold text-neutral-400 uppercase">Target 50-60mm</span>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="p-0">
                            <TelemetryWaveform onRegister={onTelemetryUpdate} />
                        </CardContent>
                    </Card>

                    {/* Quick Metrics Grid */}
                    <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                        <MetricCard
                            title="Current Depth"
                            value={`${lastDepth.toFixed(1)}`}
                            unit="mm"
                            icon={<Gauge className="w-4 h-4" />}
                            trend={lastDepth >= 50 && lastDepth <= 60 ? "TARGET" : "OUT"}
                            trendColor={lastDepth >= 50 && lastDepth <= 60 ? "text-sha-green" : "text-sha-red"}
                        />
                        <MetricCard
                            title="Comp. Rate"
                            value="112"
                            unit="bpm"
                            icon={<Activity className="w-4 h-4" />}
                            trend="OPTIMAL"
                            trendColor="text-sha-green"
                        />
                        <MetricCard
                            title="Session Time"
                            value="02:45"
                            unit="min"
                            icon={<Timer className="w-4 h-4" />}
                            className="hidden lg:flex"
                        />
                    </div>
                </div>

                {/* Sidebar Controls */}
                <div className="space-y-6">
                    <Card className="border-none shadow-xl shadow-neutral-200/50">
                        <CardHeader>
                            <CardTitle className="text-sm font-bold uppercase tracking-wider text-neutral-600">Quest 3 Controls</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <RemoteControls
                                isConnected={isConnected || demoMode}
                                onStart={startExam}
                                onPause={pauseSim}
                            />
                        </CardContent>
                    </Card>

                    <Card className="border-none shadow-xl shadow-neutral-200/50 bg-sha-red text-white overflow-hidden relative">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl" />
                        <CardHeader>
                            <CardTitle className="text-sm font-bold uppercase">Emergency Status</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-xs opacity-90 leading-relaxed font-medium">
                                Instructor has override authority. Any signal sent from this dashboard will immediately affect the VR environment.
                            </p>
                        </CardContent>
                    </Card>
                </div>

            </main>
        </div>
    );
}

function MetricCard({ title, value, unit, icon, trend, trendColor, className = "" }: any) {
    return (
        <Card className={`border-none shadow-md bg-white p-4 flex flex-col gap-2 ${className}`}>
            <div className="flex items-center justify-between text-neutral-400">
                <span className="text-[10px] font-bold uppercase tracking-widest">{title}</span>
                {icon}
            </div>
            <div className="flex items-baseline gap-1">
                <span className="text-2xl font-black tabular-nums">{value}</span>
                <span className="text-xs font-bold text-neutral-400 uppercase">{unit}</span>
            </div>
            {trend && (
                <div className={`text-[9px] font-black uppercase tracking-widest mt-1 ${trendColor}`}>
                    ● {trend}
                </div>
            )}
        </Card>
    );
}

"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { io, Socket } from "socket.io-client";

interface TelemetryData {
    depth: number; // in mm
    timestamp: number;
}

interface UseTelemetryReturn {
    isConnected: boolean;
    lastDepth: number;
    startExam: () => void;
    pauseSim: () => void;
    onTelemetryUpdate: (callback: (data: TelemetryData) => void) => void;
}

export const useTelemetry = (url: string = process.env.NEXT_PUBLIC_WS_URL || "http://localhost:3001", mock: boolean = true): UseTelemetryReturn => {
    const socketRef = useRef<Socket | null>(null);
    const [isConnected, setIsConnected] = useState(false);
    const [lastDepth, setLastDepth] = useState(0);
    const callbacksRef = useRef<((data: TelemetryData) => void)[]>([]);

    useEffect(() => {
        // Real Socket logic
        const socket = io(url, {
            transports: ["websocket"],
            autoConnect: !mock, // Don't auto-connect if we're mocking
        });

        socketRef.current = socket;

        if (!mock) {
            socket.on("connect", () => {
                setIsConnected(true);
            });

            socket.on("disconnect", () => {
                setIsConnected(false);
            });

            socket.on("telemetry_update", (data: TelemetryData) => {
                setLastDepth(data.depth);
                callbacksRef.current.forEach(cb => cb(data));
            });
        }

        // Mock simulation logic
        let mockInterval: NodeJS.Timeout;
        if (mock) {
            let angle = 0;
            mockInterval = setInterval(() => {
                // Simulate 110bpm CPR
                const baseDepth = 30 + Math.sin(angle) * 35;
                const noise = Math.random() * 2;
                const currentDepth = Math.max(0, baseDepth + noise);

                const data = { depth: currentDepth, timestamp: Date.now() };
                setLastDepth(data.depth);
                callbacksRef.current.forEach(cb => cb(data));

                angle += 0.25; // Speed of the wave
            }, 33); // 30fps update
        }

        return () => {
            socket.disconnect();
            if (mockInterval) clearInterval(mockInterval);
        };
    }, [url, mock]);

    const startExam = useCallback(() => {
        socketRef.current?.emit("START_EXAM");
    }, []);

    const pauseSim = useCallback(() => {
        socketRef.current?.emit("PAUSE_SIM");
    }, []);

    const onTelemetryUpdate = useCallback((callback: (data: TelemetryData) => void) => {
        callbacksRef.current.push(callback);
    }, []);

    return {
        isConnected,
        lastDepth,
        startExam,
        pauseSim,
        onTelemetryUpdate
    };
};

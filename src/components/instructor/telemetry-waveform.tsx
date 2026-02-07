"use client";

import { useEffect, useRef } from "react";

interface TelemetryWaveformProps {
    onRegister: (callback: (data: { depth: number }) => void) => void;
}

export const TelemetryWaveform = ({ onRegister }: TelemetryWaveformProps) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const dataPointsRef = useRef<number[]>([]);
    const animationFrameRef = useRef<number>(0);

    const MAX_POINTS = 300; // Total horizontal points
    const TARGET_MIN = 50;  // 50mm
    const TARGET_MAX = 60;  // 60mm

    useEffect(() => {
        // Register the callback to receive data from the hook
        onRegister((data) => {
            dataPointsRef.current.push(data.depth);
            if (dataPointsRef.current.length > MAX_POINTS) {
                dataPointsRef.current.shift();
            }
        });

        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const render = () => {
            const width = canvas.width;
            const height = canvas.height;

            // Clear canvas
            ctx.clearRect(0, 0, width, height);

            // Draw Background Grid
            ctx.strokeStyle = "#f0f0f0";
            ctx.lineWidth = 1;
            for (let i = 0; i < height; i += 20) {
                ctx.beginPath();
                ctx.moveTo(0, i);
                ctx.lineTo(width, i);
                ctx.stroke();
            }

            // Draw Success Band (50-60mm)
            // Scale: 0 to 100mm mapped to 0 to height
            // We want 0 at the top and 100 at the bottom for depth, 
            // but actually depth is "pushing down", so maybe 0 is surface.
            const scaleY = (val: number) => (val / 100) * height;

            ctx.fillStyle = "rgba(0, 108, 53, 0.15)"; // SHA Green with alpha
            ctx.fillRect(0, scaleY(TARGET_MIN), width, scaleY(TARGET_MAX) - scaleY(TARGET_MIN));

            // Draw band borders
            ctx.setLineDash([5, 5]);
            ctx.strokeStyle = "rgba(0, 108, 53, 0.3)";
            ctx.beginPath();
            ctx.moveTo(0, scaleY(TARGET_MIN));
            ctx.lineTo(width, scaleY(TARGET_MIN));
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(0, scaleY(TARGET_MAX));
            ctx.lineTo(width, scaleY(TARGET_MAX));
            ctx.stroke();
            ctx.setLineDash([]);

            // Draw the Waveform
            if (dataPointsRef.current.length > 1) {
                ctx.beginPath();
                ctx.strokeStyle = "#C10E21"; // SHA Red
                ctx.lineWidth = 3;
                ctx.lineJoin = "round";

                const stepX = width / (MAX_POINTS - 1);

                dataPointsRef.current.forEach((depth, i) => {
                    const x = i * stepX;
                    const y = scaleY(depth);

                    if (i === 0) {
                        ctx.moveTo(x, y);
                    } else {
                        ctx.lineTo(x, y);
                    }
                });
                ctx.stroke();

                // Add gradient glow below the line
                ctx.lineTo((dataPointsRef.current.length - 1) * stepX, height);
                ctx.lineTo(0, height);
                const gradient = ctx.createLinearGradient(0, 0, 0, height);
                gradient.addColorStop(0, "rgba(193, 14, 33, 0.1)");
                gradient.addColorStop(1, "rgba(193, 14, 33, 0)");
                ctx.fillStyle = gradient;
                // ctx.fill(); // Optional: fill area below
            }

            // Draw Axis Labels
            ctx.fillStyle = "#666";
            ctx.font = "10px sans-serif";
            ctx.fillText("50mm", 5, scaleY(50) - 5);
            ctx.fillText("60mm", 5, scaleY(60) + 12);

            animationFrameRef.current = requestAnimationFrame(render);
        };

        render();

        return () => {
            cancelAnimationFrame(animationFrameRef.current);
        };
    }, [onRegister]);

    return (
        <div className="w-full bg-white rounded-xl border border-neutral-200 overflow-hidden shadow-inner h-[300px] relative">
            <canvas
                ref={canvasRef}
                width={800}
                height={300}
                className="w-full h-full"
            />
            <div className="absolute top-4 right-4 flex items-center gap-2">
                <div className="w-3 h-3 bg-sha-red rounded-full animate-pulse" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">Live Telemetry</span>
            </div>
        </div>
    );
};

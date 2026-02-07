"use client";

import { Button } from "@/components/ui/button";
import { Play, Pause, Radio, Power } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface RemoteControlsProps {
    isConnected: boolean;
    onStart: () => void;
    onPause: () => void;
}

export const RemoteControls = ({ isConnected, onStart, onPause }: RemoteControlsProps) => {
    return (
        <div className="grid gap-4">
            <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-neutral-200 shadow-sm">
                <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${isConnected ? 'bg-sha-green/10 text-sha-green' : 'bg-neutral-100 text-neutral-400'}`}>
                        <Radio className={`w-5 h-5 ${isConnected ? 'animate-pulse' : ''}`} />
                    </div>
                    <div>
                        <p className="text-sm font-bold leading-none">Quest 3 Status</p>
                        <p className="text-xs text-neutral-500 mt-1">
                            {isConnected ? "Linked & Streaming" : "Waiting for Connection..."}
                        </p>
                    </div>
                </div>
                <Badge variant={isConnected ? "default" : "outline"} className={isConnected ? "bg-sha-green hover:bg-sha-green/90" : ""}>
                    {isConnected ? "ONLINE" : "OFFLINE"}
                </Badge>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <Button
                    onClick={onStart}
                    disabled={!isConnected}
                    className="h-24 flex flex-col gap-2 rounded-2xl bg-neutral-900 border-b-4 border-black active:border-b-0 active:translate-y-1 transition-all"
                >
                    <Play className="w-6 h-6 fill-sha-green text-sha-green" />
                    <span className="font-bold uppercase tracking-tighter">Start Exam</span>
                </Button>

                <Button
                    onClick={onPause}
                    variant="outline"
                    disabled={!isConnected}
                    className="h-24 flex flex-col gap-2 rounded-2xl border-2 border-neutral-200 border-b-4 active:border-b-2 active:translate-y-1 transition-all bg-white hover:bg-neutral-50"
                >
                    <Pause className="w-6 h-6 text-sha-red fill-sha-red" />
                    <span className="font-bold uppercase tracking-tighter text-neutral-600">Pause Sim</span>
                </Button>
            </div>

            <Button variant="ghost" className="w-full text-neutral-400 text-[10px] uppercase font-bold tracking-widest gap-2">
                <Power className="w-3 h-3" />
                Emergency Reset
            </Button>
        </div>
    );
};

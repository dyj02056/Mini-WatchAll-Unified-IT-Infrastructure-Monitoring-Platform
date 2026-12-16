import type { Pod } from "@/lib/sim/types";
import { Box, OctagonAlert } from "lucide-react";

export function PodGrid({ pods }: { pods: Pod[] }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {pods.map((p) => {
        const bad = p.phase !== "Running";
        return (
          <div key={p.id} data-testid={`pod-${p.id}`} data-phase={p.phase} className={`rounded-lg border p-2 text-xs ${bad ? "border-red-500/60 bg-red-500/10" : "border-slate-800 bg-slate-900/60"}`}>
            <div className="flex items-center gap-1.5">{bad ? <OctagonAlert size={14} className="text-red-400" /> : <Box size={14} className="text-emerald-400" />}<span className="truncate font-medium">{p.name}</span></div>
            <div className="mt-1 text-slate-500">{p.ns} · 재시작 {p.restarts}</div>
            {bad && <div className="mt-1 font-semibold text-red-400">{p.phase}</div>}
          </div>
        );
      })}
    </div>
  );
}

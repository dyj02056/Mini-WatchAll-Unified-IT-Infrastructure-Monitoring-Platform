"use client";
import { Unplug, HardDrive, Container, RotateCcw } from "lucide-react";
import type { ScenarioId } from "@/lib/sim/types";

const ITEMS: { id: ScenarioId; label: string; desc: string; Icon: typeof Unplug }[] = [
  { id: "link-down", label: "링크 다운", desc: "HQ ↔ Branch-A 회선 단절", Icon: Unplug },
  { id: "disk-full", label: "서버 디스크 풀", desc: "rocky-a 디스크 97%", Icon: HardDrive },
  { id: "pod-crash", label: "Pod 크래시", desc: "grafana CrashLoopBackOff", Icon: Container },
];

export function ScenarioControls({ active, busy, onRun }: { active: Record<ScenarioId, boolean>; busy: boolean; onRun: (id: ScenarioId, action: "apply" | "recover") => void }) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {ITEMS.map(({ id, label, desc, Icon }) => (
        <div key={id} className={`rounded-xl border p-3 ${active[id] ? "border-red-500/60 bg-red-500/10" : "border-slate-800 bg-slate-900/60"}`}>
          <div className="flex items-center gap-2 font-semibold"><Icon size={18} className={active[id] ? "text-red-400" : "text-cyan-300"} />{label}</div>
          <div className="mb-2 text-xs text-slate-500">{desc}</div>
          {active[id] ? (
            <button disabled={busy} onClick={() => onRun(id, "recover")} data-testid={`recover-${id}`} className="flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold hover:bg-emerald-500 disabled:opacity-50"><RotateCcw size={13} />복구</button>
          ) : (
            <button disabled={busy} onClick={() => onRun(id, "apply")} data-testid={`apply-${id}`} className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold hover:bg-red-500 disabled:opacity-50">장애 발생</button>
          )}
        </div>
      ))}
    </div>
  );
}

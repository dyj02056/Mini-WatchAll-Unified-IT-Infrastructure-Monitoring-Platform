import type { SecEvent } from "@/lib/sim/types";
import { ShieldAlert, ShieldCheck, Bug } from "lucide-react";

export function SecurityPanel({ events }: { events: SecEvent[] }) {
  return (
    <ul className="space-y-2">
      {events.map((e) => (
        <li key={e.id} className="flex items-start gap-2 rounded-lg bg-slate-900/60 p-2 text-xs">
          {e.source === "trivy" ? <Bug size={15} className="mt-0.5 text-amber-400" /> : e.level === "info" ? <ShieldCheck size={15} className="mt-0.5 text-emerald-400" /> : <ShieldAlert size={15} className="mt-0.5 text-red-400" />}
          <div><div className="text-slate-300">{e.msg}</div><div className="text-slate-500">{e.source.toUpperCase()} · {e.level}</div></div>
        </li>
      ))}
      {events.length === 0 && <li className="text-xs text-slate-500">보안 이벤트 없음</li>}
    </ul>
  );
}

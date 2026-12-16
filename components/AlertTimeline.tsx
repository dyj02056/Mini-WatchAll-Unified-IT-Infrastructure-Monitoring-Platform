import type { LogEntry } from "@/lib/sim/types";
import { Zap, BellRing, Ticket, CheckCircle2 } from "lucide-react";

const ICON = { scenario: Zap, alert: BellRing, ticket: Ticket, recover: CheckCircle2 } as const;
const COLOR = { scenario: "text-violet-400", alert: "text-red-400", ticket: "text-cyan-300", recover: "text-emerald-400" } as const;

export function AlertTimeline({ log }: { log: LogEntry[] }) {
  const items = [...log].reverse().slice(0, 12);
  if (!items.length) return <div className="text-xs text-slate-500">아직 이벤트가 없습니다. 위 시나리오 버튼을 눌러 보세요.</div>;
  return (
    <ol className="space-y-1.5" data-testid="timeline">
      {items.map((e, i) => { const I = ICON[e.kind]; return (
        <li key={i} className="flex items-center gap-2 text-xs"><I size={14} className={COLOR[e.kind]} /><span className="text-slate-300">{e.msg}</span></li>
      ); })}
    </ol>
  );
}

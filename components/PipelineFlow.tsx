import { Server, Gauge, BellRing, Ticket } from "lucide-react";

export type Stage = 0 | 1 | 2 | 3;
const STEPS = [
  { icon: Server, label: "수집", sub: "Prometheus·Loki·Wazuh" },
  { icon: Gauge, label: "규칙 평가", sub: "임계값 초과" },
  { icon: BellRing, label: "알림", sub: "Alertmanager" },
  { icon: Ticket, label: "티켓", sub: "GLPI 자동 생성" },
];

/** stage: 0 정상, 1~3 현재 진행 단계(장애 시 3까지 도달) */
export function PipelineFlow({ stage }: { stage: Stage }) {
  return (
    <div className="flex items-center justify-between gap-1" data-testid="pipeline" data-stage={stage}>
      {STEPS.map((s, i) => {
        const on = stage > 0 && i <= stage;
        const Icon = s.icon;
        return (
          <div key={s.label} className="flex flex-1 items-center">
            <div className={`flex flex-1 flex-col items-center rounded-xl border p-2 text-center ${on ? "border-cyan-400 bg-cyan-500/10 shadow-[0_0_14px_rgba(34,211,238,.35)]" : "border-slate-800 bg-slate-900/60"}`}>
              <Icon size={20} className={on ? "text-cyan-300" : "text-slate-500"} />
              <div className="mt-1 text-xs font-semibold">{s.label}</div>
              <div className="text-[10px] text-slate-500">{s.sub}</div>
            </div>
            {i < STEPS.length - 1 && <div className={`mx-1 text-lg ${on && i < stage ? "text-cyan-300" : "text-slate-700"}`}>›</div>}
          </div>
        );
      })}
    </div>
  );
}

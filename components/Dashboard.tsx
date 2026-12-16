"use client";
import { useState } from "react";
import { AlertTriangle, CheckCircle2, Ticket as TicketIcon, Network } from "lucide-react";
import { initialState } from "@/lib/sim/initial";
import type { ScenarioId, SimState } from "@/lib/sim/types";
import { Header } from "./Header";
import { Topology } from "./Topology";
import { ServerGauges } from "./ServerGauges";
import { PodGrid } from "./PodGrid";
import { SecurityPanel } from "./SecurityPanel";
import { PipelineFlow, type Stage } from "./PipelineFlow";
import { AlertTimeline } from "./AlertTimeline";
import { TicketList } from "./TicketList";
import { ScenarioControls } from "./ScenarioControls";

const Card = ({ title, children, className = "" }: { title: string; children: React.ReactNode; className?: string }) => (
  <section className={`rounded-2xl border border-slate-800 bg-slate-900/40 p-4 ${className}`}><h2 className="mb-3 text-sm font-semibold text-slate-300">{title}</h2>{children}</section>
);
const Kpi = ({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: number | string; tone: string }) => (
  <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/60 p-3"><div className={tone}>{icon}</div><div><div className="text-2xl font-bold leading-none">{value}</div><div className="text-xs text-slate-500">{label}</div></div></div>
);

export function activeScenarios(s: SimState): Record<ScenarioId, boolean> {
  return {
    "link-down": s.links.some((l) => !l.up),
    "disk-full": s.servers.some((v) => v.disk > 90),
    "pod-crash": s.pods.some((p) => p.phase !== "Running"),
  };
}

export function Dashboard({ initial = initialState() }: { initial?: SimState }) {
  const [state, setState] = useState<SimState>(initial);
  const [busy, setBusy] = useState(false);
  const [dbKind, setDbKind] = useState("");
  const [error, setError] = useState("");
  const [session] = useState(() => (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : "anon-session"));

  async function run(id: ScenarioId, action: "apply" | "recover") {
    setBusy(true); setError("");
    try {
      const res = await fetch(`/api/scenarios/${id}?action=${action}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ state, session }) });
      if (!res.ok) throw new Error(`요청 실패 (${res.status})`);
      const data = await res.json();
      setState(data.state); setDbKind(data.db);
    } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  }

  const firing = state.alerts.filter((a) => a.status === "firing").length;
  const open = state.tickets.filter((t) => t.status === "신규").length;
  const act = activeScenarios(state);
  const stage: Stage = firing > 0 ? 3 : 0;
  const linksUp = state.links.filter((l) => l.up).length;

  return (
    <div className="min-h-screen">
      <Header active="dash" />
      <main className="mx-auto max-w-7xl space-y-4 p-4">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Kpi icon={<Network size={24} />} label="회선 정상" value={`${linksUp}/${state.links.length}`} tone="text-cyan-300" />
          <Kpi icon={<AlertTriangle size={24} />} label="발화 중 알림" value={firing} tone={firing ? "text-red-400" : "text-slate-500"} />
          <Kpi icon={<TicketIcon size={24} />} label="미해결 티켓" value={open} tone={open ? "text-amber-400" : "text-slate-500"} />
          <Kpi icon={<CheckCircle2 size={24} />} label="전체 상태" value={firing ? "장애" : "정상"} tone={firing ? "text-red-400" : "text-emerald-400"} />
        </div>
        <Card title="시연 시나리오 (장애를 발생시키면 알림 → 티켓이 자동 생성됩니다)"><ScenarioControls active={act} busy={busy} onRun={run} /></Card>
        {error && <div role="alert" className="rounded-lg border border-red-500/50 bg-red-500/10 p-2 text-xs text-red-300">{error}</div>}
        <Card title="장애 → 알림 → 티켓 파이프라인"><PipelineFlow stage={stage} /></Card>
        <div className="grid gap-4 lg:grid-cols-5">
          <Card title="3거점 네트워크 토폴로지" className="lg:col-span-3"><Topology links={state.links} servers={state.servers} /></Card>
          <Card title="보안 이벤트 (Wazuh · Trivy)" className="lg:col-span-2"><SecurityPanel events={state.secEvents} /></Card>
        </div>
        <Card title="서버 3대 (node_exporter)"><ServerGauges servers={state.servers} /></Card>
        <div className="grid gap-4 lg:grid-cols-2">
          <Card title="쿠버네티스 Pod (kube-state-metrics)"><PodGrid pods={state.pods} /></Card>
          <Card title="이벤트 타임라인"><AlertTimeline log={state.log} /></Card>
        </div>
        <Card title="서비스 데스크 티켓 (GLPI)"><TicketList tickets={state.tickets} /></Card>
        <footer className="pb-6 text-center text-xs text-slate-600">시뮬레이터 데이터입니다 · 저장소: {dbKind || "대기"} · 실제 스택 설정은 infra/ 참고</footer>
      </main>
    </div>
  );
}

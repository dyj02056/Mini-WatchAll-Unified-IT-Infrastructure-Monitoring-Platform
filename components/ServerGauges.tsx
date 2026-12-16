import type { Server } from "@/lib/sim/types";

function Bar({ label, value, warnAt }: { label: string; value: number; warnAt: number }) {
  const hot = value > warnAt;
  return (
    <div className="mb-1.5">
      <div className="flex justify-between text-xs text-slate-400"><span>{label}</span><span className={hot ? "font-bold text-amber-400" : ""}>{value}%</span></div>
      <div className="h-2 overflow-hidden rounded bg-slate-800"><div className={`h-full ${hot ? "bg-amber-500" : "bg-cyan-500"}`} style={{ width: `${value}%` }} /></div>
    </div>
  );
}

export function ServerGauges({ servers }: { servers: Server[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {servers.map((s) => (
        <div key={s.id} data-testid={`server-${s.id}`} className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold"><span className="size-2 rounded-full bg-emerald-400" />{s.name}<span className="ml-auto text-xs text-slate-500">{s.site}</span></div>
          <Bar label="CPU" value={s.cpu} warnAt={85} />
          <Bar label="메모리" value={s.mem} warnAt={85} />
          <Bar label="디스크" value={s.disk} warnAt={90} />
        </div>
      ))}
    </div>
  );
}

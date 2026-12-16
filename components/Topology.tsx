import type { Link, Server } from "@/lib/sim/types";

const POS = { HQ: { x: 300, y: 70 }, "BRANCH-A": { x: 90, y: 230 }, "BRANCH-B": { x: 510, y: 230 } } as const;

export function Topology({ links, servers }: { links: Link[]; servers: Server[] }) {
  return (
    <svg viewBox="0 0 600 310" className="w-full" role="img" aria-label="3거점 네트워크 토폴로지">
      {links.map((l) => {
        const a = POS[l.from], b = POS[l.to];
        const color = l.up ? "#22c55e" : "#ef4444";
        return (
          <g key={l.id} data-testid={`link-${l.id}`} data-up={l.up}>
            <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={color} strokeWidth={l.up ? 3 : 4} strokeDasharray={l.up ? "0" : "8 6"} />
            <rect x={(a.x + b.x) / 2 - 38} y={(a.y + b.y) / 2 - 12} width="76" height="22" rx="6" fill="#0b1220" stroke={color} />
            <text x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 + 3} textAnchor="middle" fontSize="11" fill={color}>{l.up ? `${l.mbps} Mbps` : "DOWN"}</text>
          </g>
        );
      })}
      {(Object.keys(POS) as (keyof typeof POS)[]).map((site) => {
        const p = POS[site];
        const srv = servers.find((s) => s.site === site);
        const bad = srv && srv.disk > 90;
        return (
          <g key={site}>
            <circle cx={p.x} cy={p.y} r="34" fill="#0f172a" stroke="#22d3ee" strokeWidth="2" />
            <path d={`M${p.x - 16} ${p.y + 4}h32M${p.x - 16} ${p.y - 6}h32M${p.x - 6} ${p.y - 16}v26`} stroke="#22d3ee" strokeWidth="2" fill="none" />
            <text x={p.x} y={p.y + 54} textAnchor="middle" fontSize="12" fill="#e2e8f0" fontWeight="600">{site}</text>
            {srv && (<g><rect x={p.x + 38} y={p.y - 12} width="28" height="24" rx="4" fill="#0f172a" stroke={bad ? "#f59e0b" : "#64748b"} /><text x={p.x + 52} y={p.y + 4} textAnchor="middle" fontSize="9" fill={bad ? "#f59e0b" : "#94a3b8"}>SRV</text></g>)}
          </g>
        );
      })}
    </svg>
  );
}

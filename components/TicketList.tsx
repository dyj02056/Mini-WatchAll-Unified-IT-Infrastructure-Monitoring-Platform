import type { Ticket } from "@/lib/sim/types";

export function TicketList({ tickets }: { tickets: Ticket[] }) {
  if (!tickets.length) return <div className="text-xs text-slate-500" data-testid="no-tickets">생성된 티켓이 없습니다.</div>;
  return (
    <table className="w-full text-left text-xs">
      <thead className="text-slate-500"><tr><th className="py-1">번호</th><th>제목</th><th>우선순위</th><th>상태</th></tr></thead>
      <tbody>
        {[...tickets].reverse().map((t, i) => (
          <tr key={`${t.id}-${i}`} data-testid={`ticket-${t.id}`} className="border-t border-slate-800">
            <td className="py-1.5 font-mono text-cyan-300">{t.id}</td>
            <td className="pr-2">{t.title}</td>
            <td><span className={`rounded px-1.5 py-0.5 ${t.priority === "긴급" ? "bg-red-500/20 text-red-300" : "bg-amber-500/20 text-amber-300"}`}>{t.priority}</span></td>
            <td><span className={`rounded px-1.5 py-0.5 ${t.status === "신규" ? "bg-cyan-500/20 text-cyan-300" : "bg-emerald-500/20 text-emerald-300"}`}>{t.status}</span></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

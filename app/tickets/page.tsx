import { Header } from "@/components/Header";
import { TicketList } from "@/components/TicketList";
import { getDb, safely } from "@/lib/db";
export const dynamic = "force-dynamic";
export default async function TicketsPage() {
  const tickets = (await safely(() => getDb().listTickets())) ?? [];
  return (<div><Header active="tickets" /><main className="mx-auto max-w-5xl p-4"><h1 className="mb-3 text-lg font-bold">서비스 데스크 — 티켓 이력</h1><p className="mb-3 text-xs text-slate-500">대시보드에서 시나리오를 실행하면 DB(Neon 또는 인메모리)에 기록된 티켓이 여기에 표시됩니다.</p><div className="rounded-2xl border border-slate-800 p-4"><TicketList tickets={tickets} /></div></main></div>);
}

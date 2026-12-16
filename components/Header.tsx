import Link from "next/link";
import { Activity, Boxes, Ticket } from "lucide-react";

export function Header({ active }: { active: "dash" | "tickets" | "assets" }) {
  const item = (href: string, key: string, label: string, icon: React.ReactNode) => (
    <Link href={href} className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm ${active === key ? "bg-cyan-500/15 text-cyan-300" : "text-slate-400 hover:text-slate-200"}`}>{icon}{label}</Link>
  );
  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-6 py-3">
      <div className="flex items-center gap-3">
        <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden><rect width="32" height="32" rx="8" fill="#0e7490"/><path d="M5 17h5l3-8 5 15 3-9h6" stroke="#ecfeff" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg>
        <div><div className="font-bold leading-tight">Mini WatchAll</div><div className="text-xs text-slate-500">통합 IT 인프라 관제</div></div>
        <span className="ml-2 rounded-full border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-xs text-amber-300">시뮬레이터</span>
      </div>
      <nav className="flex gap-1">
        {item("/", "dash", "통합 대시보드", <Activity size={15} />)}
        {item("/tickets", "tickets", "서비스 데스크", <Ticket size={15} />)}
        {item("/assets", "assets", "IT 자산", <Boxes size={15} />)}
      </nav>
    </header>
  );
}

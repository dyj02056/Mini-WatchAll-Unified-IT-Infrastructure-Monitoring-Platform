import { Header } from "@/components/Header";
import { getDb, safely } from "@/lib/db";
import { SEED_ASSETS } from "@/lib/db/types";
import { Router, Server, Boxes, Container } from "lucide-react";
export const dynamic = "force-dynamic";
const ICON = { 라우터: Router, 서버: Server, "K8s 노드": Boxes, 컨테이너: Container } as const;
export default async function AssetsPage() {
  const assets = (await safely(() => getDb().listAssets())) ?? SEED_ASSETS;
  return (<div><Header active="assets" /><main className="mx-auto max-w-5xl p-4"><h1 className="mb-3 text-lg font-bold">IT 자산 관리</h1>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{assets.map((a) => { const I = ICON[a.type]; return (
      <div key={a.id} className="rounded-xl border border-slate-800 bg-slate-900/60 p-3"><div className="flex items-center gap-2 font-semibold"><I size={18} className="text-cyan-300" />{a.name}</div><div className="mt-1 text-xs text-slate-500">{a.id} · {a.type}</div><div className="text-xs text-slate-400">{a.site} · {a.os}</div><div className="text-xs text-slate-500">담당 {a.owner}</div></div>); })}</div></main></div>);
}

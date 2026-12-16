import type { Ticket } from "../sim/types";
import { SEED_ASSETS, type Db, type RunRecord } from "./types";

// Next.js는 라우트/페이지를 별도 번들로 만들 수 있어 globalThis에 저장해 공유한다.
const g = globalThis as unknown as { __mwTickets?: Map<string, Ticket>; __mwRuns?: RunRecord[] };

export function createMemoryDb(): Db {
  const tickets = (g.__mwTickets ??= new Map<string, Ticket>());
  const runs = (g.__mwRuns ??= []);
  return {
    kind: "memory",
    async saveRun(r) { runs.push(r); },
    async upsertTickets(session, t) { for (const x of t) tickets.set(`${session}:${x.id}`, x); },
    async listTickets() { return [...tickets.values()].sort((a, b) => b.createdAt - a.createdAt); },
    async listAssets() { return SEED_ASSETS; },
  };
}

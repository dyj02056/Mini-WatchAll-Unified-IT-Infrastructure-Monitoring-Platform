import type { Ticket } from "../sim/types";
import { SEED_ASSETS, type Db, type RunRecord } from "./types";

export function createMemoryDb(): Db {
  const tickets = new Map<string, Ticket>();
  const runs: RunRecord[] = [];
  return {
    kind: "memory",
    async saveRun(r) { runs.push(r); },
    async upsertTickets(session, t) { for (const x of t) tickets.set(`${session}:${x.id}`, x); },
    async listTickets() { return [...tickets.values()].sort((a, b) => b.createdAt - a.createdAt); },
    async listAssets() { return SEED_ASSETS; },
  };
}

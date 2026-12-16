import { neon } from "@neondatabase/serverless";
import type { Ticket } from "../sim/types";
import { SEED_ASSETS, type Asset, type Db, type RunRecord } from "./types";

/** Neon Postgres 어댑터. 스키마는 db/schema.sql 참고. */
export function createNeonDb(url: string): Db {
  const sql = neon(url);
  return {
    kind: "neon",
    async saveRun(r: RunRecord) {
      await sql`INSERT INTO scenario_runs (scenario, action, at, alerts, tickets) VALUES (${r.scenario}, ${r.action}, ${r.at}, ${r.alerts}, ${r.tickets})`;
    },
    async upsertTickets(session: string, t: Ticket[]) {
      for (const x of t) {
        await sql`INSERT INTO tickets (session_id, id, alert_id, title, priority, status, created_at, closed_at)
          VALUES (${session}, ${x.id}, ${x.alertId}, ${x.title}, ${x.priority}, ${x.status}, ${x.createdAt}, ${x.closedAt ?? null})
          ON CONFLICT (session_id, id) DO UPDATE SET status = EXCLUDED.status, closed_at = EXCLUDED.closed_at`;
      }
    },
    async listTickets() {
      const rows = await sql`SELECT id, alert_id, title, priority, status, created_at, closed_at FROM tickets ORDER BY created_at DESC LIMIT 100`;
      return rows.map((r) => ({ id: r.id, alertId: r.alert_id, title: r.title, priority: r.priority, status: r.status, createdAt: Number(r.created_at), closedAt: r.closed_at == null ? undefined : Number(r.closed_at) })) as Ticket[];
    },
    async listAssets() {
      const rows = await sql`SELECT id, name, type, site, os, owner FROM assets ORDER BY id`;
      return (rows.length ? rows : SEED_ASSETS) as Asset[];
    },
  };
}

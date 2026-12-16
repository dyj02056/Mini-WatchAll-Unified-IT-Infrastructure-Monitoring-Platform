import { applyScenario, recoverScenario } from "./sim/engine";
import { initialState } from "./sim/initial";
import { SCENARIO_IDS, type ScenarioId, type SimState } from "./sim/types";
import { getDb, safely } from "./db";

export interface ScenarioResult { status: number; body: unknown }

/** POST /api/scenarios/[id] 의 본체. 상태는 클라이언트가 보유(서버리스 무상태)하고 이력만 DB에 기록한다. */
export async function runScenario(id: string, action: string | null, state: SimState | undefined, now = Date.now()): Promise<ScenarioResult> {
  if (!SCENARIO_IDS.includes(id as ScenarioId)) return { status: 404, body: { error: "알 수 없는 시나리오" } };
  if (action !== "apply" && action !== "recover") return { status: 400, body: { error: "action은 apply|recover" } };
  const base = state && Array.isArray(state.links) ? state : initialState();
  const next = action === "apply" ? applyScenario(base, id as ScenarioId, now) : recoverScenario(base, id as ScenarioId, now);
  const db = getDb();
  await safely(() => db.upsertTickets(next.tickets));
  await safely(() => db.saveRun({ scenario: id, action, at: now, alerts: next.alerts.length, tickets: next.tickets.length }));
  return { status: 200, body: { state: next, db: db.kind } };
}

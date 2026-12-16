import { matchRules } from "./rules";
import type { Alert, ScenarioId, SimState, Ticket } from "./types";

const clone = (s: SimState): SimState => structuredClone(s);

const SCENARIO_LABEL: Record<ScenarioId, string> = {
  "link-down": "링크 다운", "disk-full": "서버 디스크 풀", "pod-crash": "Pod 크래시",
};

/** 규칙을 평가해 알림을 발화/해소하고 티켓을 자동 생성/해결한다 (Alertmanager → GLPI 모사). */
export function evaluateRules(input: SimState, now: number): SimState {
  const s = clone(input);
  const hits = matchRules(s);
  const firingKeys = new Set(hits.map((h) => h.key));
  const keyOf = (a: Alert) => `${a.name}:${a.target}`;

  for (const h of hits) {
    if (s.alerts.some((a) => a.status === "firing" && keyOf(a) === h.key)) continue;
    const alert: Alert = { id: `al-${s.alerts.length + 1}`, name: h.name, severity: h.severity, target: h.target, summary: h.summary, firedAt: now, status: "firing" };
    const ticket: Ticket = { id: `GLPI-${1000 + s.tickets.length + 1}`, alertId: alert.id, title: `[${h.name}] ${h.summary}`, priority: h.priority, status: "신규", createdAt: now };
    s.alerts.push(alert);
    s.tickets.push(ticket);
    s.log.push({ ts: now, kind: "alert", msg: `알림 발화: ${h.name} (${h.target})` });
    s.log.push({ ts: now, kind: "ticket", msg: `티켓 자동 생성: ${ticket.id}` });
  }
  for (const a of s.alerts) {
    if (a.status === "firing" && !firingKeys.has(keyOf(a))) {
      a.status = "resolved"; a.resolvedAt = now;
      const t = s.tickets.find((x) => x.alertId === a.id);
      if (t) { t.status = "해결"; t.closedAt = now; }
      s.log.push({ ts: now, kind: "recover", msg: `알림 해소: ${a.name} (${a.target}) → 티켓 해결` });
    }
  }
  return s;
}

export function applyScenario(input: SimState, id: ScenarioId, now: number): SimState {
  const s = clone(input);
  s.log.push({ ts: now, kind: "scenario", msg: `시나리오 실행: ${SCENARIO_LABEL[id]}` });
  if (id === "link-down") {
    const l = s.links.find((x) => x.id === "hq-a")!;
    l.up = false; l.mbps = 0;
  } else if (id === "disk-full") {
    const v = s.servers.find((x) => x.id === "srv-a")!;
    v.disk = 97;
  } else {
    const p = s.pods.find((x) => x.id === "p2")!;
    p.phase = "CrashLoopBackOff"; p.restarts = 5;
  }
  return evaluateRules(s, now);
}

export function recoverScenario(input: SimState, id: ScenarioId, now: number): SimState {
  const s = clone(input);
  if (id === "link-down") {
    const l = s.links.find((x) => x.id === "hq-a")!;
    l.up = true; l.mbps = 420;
  } else if (id === "disk-full") {
    s.servers.find((x) => x.id === "srv-a")!.disk = 48;
  } else {
    const p = s.pods.find((x) => x.id === "p2")!;
    p.phase = "Running"; p.restarts = 0;
  }
  return evaluateRules(s, now);
}

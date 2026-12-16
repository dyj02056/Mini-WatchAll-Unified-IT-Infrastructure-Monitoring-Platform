// infra/prometheus/rules/*.yml 의 알림 조건과 동일한 임계값 (한 곳에서 관리)
import type { Alert, SimState } from "./types";

export const DISK_THRESHOLD = 90;
export const POD_RESTART_THRESHOLD = 3;

export interface RuleHit { key: string; name: Alert["name"]; severity: Alert["severity"]; target: string; summary: string; priority: "긴급" | "높음" }

export function matchRules(s: SimState): RuleHit[] {
  const hits: RuleHit[] = [];
  for (const l of s.links) {
    if (!l.up) hits.push({ key: `LinkDown:${l.id}`, name: "LinkDown", severity: "critical", priority: "긴급", target: l.id, summary: `${l.from} ↔ ${l.to} 회선 다운 (ifOperStatus=down)` });
  }
  for (const v of s.servers) {
    if (v.disk > DISK_THRESHOLD) hits.push({ key: `DiskUsageHigh:${v.id}`, name: "DiskUsageHigh", severity: "warning", priority: "높음", target: v.id, summary: `${v.name} 디스크 사용률 ${v.disk}% (> ${DISK_THRESHOLD}%)` });
  }
  for (const p of s.pods) {
    if (p.phase === "CrashLoopBackOff" || p.restarts >= POD_RESTART_THRESHOLD) hits.push({ key: `PodCrashLoop:${p.id}`, name: "PodCrashLoop", severity: "warning", priority: "높음", target: p.id, summary: `${p.ns}/${p.name} CrashLoopBackOff (재시작 ${p.restarts}회)` });
  }
  return hits;
}

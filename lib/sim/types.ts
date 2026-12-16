export type ScenarioId = "link-down" | "disk-full" | "pod-crash";
export const SCENARIO_IDS: ScenarioId[] = ["link-down", "disk-full", "pod-crash"];

export type Site = "HQ" | "BRANCH-A" | "BRANCH-B";
export interface Link { id: string; from: Site; to: Site; up: boolean; mbps: number }
export interface Server { id: string; site: Site; name: string; cpu: number; mem: number; disk: number; up: boolean }
export interface Pod { id: string; ns: string; name: string; phase: "Running" | "CrashLoopBackOff"; restarts: number }
export interface SecEvent { id: string; ts: number; level: "info" | "medium" | "high"; source: "wazuh" | "trivy"; msg: string }

export type Severity = "critical" | "warning";
export interface Alert {
  id: string; name: "LinkDown" | "DiskUsageHigh" | "PodCrashLoop"; severity: Severity;
  target: string; summary: string; firedAt: number; resolvedAt?: number; status: "firing" | "resolved";
}
export type TicketStatus = "신규" | "해결";
export interface Ticket { id: string; alertId: string; title: string; priority: "긴급" | "높음"; status: TicketStatus; createdAt: number; closedAt?: number }
export interface LogEntry { ts: number; kind: "scenario" | "alert" | "ticket" | "recover"; msg: string }

export interface SimState {
  links: Link[]; servers: Server[]; pods: Pod[]; secEvents: SecEvent[];
  alerts: Alert[]; tickets: Ticket[]; log: LogEntry[];
}

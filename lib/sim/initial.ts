import type { SimState } from "./types";

export function initialState(): SimState {
  return {
    links: [
      { id: "hq-a", from: "HQ", to: "BRANCH-A", up: true, mbps: 420 },
      { id: "hq-b", from: "HQ", to: "BRANCH-B", up: true, mbps: 310 },
      { id: "a-b", from: "BRANCH-A", to: "BRANCH-B", up: true, mbps: 90 },
    ],
    servers: [
      { id: "srv-hq", site: "HQ", name: "rocky-hq", cpu: 34, mem: 52, disk: 61, up: true },
      { id: "srv-a", site: "BRANCH-A", name: "rocky-a", cpu: 22, mem: 41, disk: 48, up: true },
      { id: "srv-b", site: "BRANCH-B", name: "rocky-b", cpu: 18, mem: 37, disk: 55, up: true },
    ],
    pods: [
      { id: "p1", ns: "monitoring", name: "prometheus-0", phase: "Running", restarts: 0 },
      { id: "p2", ns: "monitoring", name: "grafana-7c9", phase: "Running", restarts: 0 },
      { id: "p3", ns: "monitoring", name: "loki-0", phase: "Running", restarts: 0 },
      { id: "p4", ns: "monitoring", name: "alertmanager-0", phase: "Running", restarts: 0 },
      { id: "p5", ns: "itsm", name: "glpi-5d8", phase: "Running", restarts: 0 },
      { id: "p6", ns: "security", name: "wazuh-manager-0", phase: "Running", restarts: 0 },
    ],
    secEvents: [
      { id: "s1", ts: 0, level: "info", source: "wazuh", msg: "SSH 로그인 성공 (rocky-hq)" },
      { id: "s2", ts: 0, level: "medium", source: "trivy", msg: "grafana 이미지 CVE-2024-xxxx (MEDIUM)" },
    ],
    alerts: [], tickets: [], log: [],
  };
}

import type { Ticket } from "../sim/types";
export interface Asset { id: string; name: string; type: "라우터" | "서버" | "K8s 노드" | "컨테이너"; site: string; os: string; owner: string }
export interface RunRecord { scenario: string; action: "apply" | "recover"; at: number; alerts: number; tickets: number }
export interface Db {
  kind: "memory" | "neon";
  saveRun(r: RunRecord): Promise<void>;
  upsertTickets(session: string, t: Ticket[]): Promise<void>;
  listTickets(): Promise<Ticket[]>;
  listAssets(): Promise<Asset[]>;
}
export const SEED_ASSETS: Asset[] = [
  { id: "A-001", name: "frr-hq", type: "라우터", site: "HQ", os: "FRRouting 10", owner: "네트워크팀" },
  { id: "A-002", name: "frr-a", type: "라우터", site: "BRANCH-A", os: "FRRouting 10", owner: "네트워크팀" },
  { id: "A-003", name: "frr-b", type: "라우터", site: "BRANCH-B", os: "FRRouting 10", owner: "네트워크팀" },
  { id: "A-004", name: "rocky-hq", type: "서버", site: "HQ", os: "Rocky Linux 9", owner: "인프라팀" },
  { id: "A-005", name: "rocky-a", type: "서버", site: "BRANCH-A", os: "Rocky Linux 9", owner: "인프라팀" },
  { id: "A-006", name: "rocky-b", type: "서버", site: "BRANCH-B", os: "Rocky Linux 9", owner: "인프라팀" },
  { id: "A-007", name: "k3s-node-1", type: "K8s 노드", site: "HQ", os: "k3s v1.33", owner: "플랫폼팀" },
  { id: "A-008", name: "grafana", type: "컨테이너", site: "k3s", os: "grafana/grafana", owner: "플랫폼팀" },
];

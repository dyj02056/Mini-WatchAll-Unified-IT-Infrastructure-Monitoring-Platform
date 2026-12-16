import type { SimState } from "./types";

const MAX_ITEMS = 200;
const MAX_STR = 300;

/** 클라이언트가 보낸 상태를 신뢰하지 않는다: 구조·크기·문자열 길이를 검사한다. */
export function isValidState(x: unknown): x is SimState {
  if (!x || typeof x !== "object") return false;
  const s = x as Record<string, unknown>;
  const keys = ["links", "servers", "pods", "secEvents", "alerts", "tickets", "log"];
  for (const k of keys) { if (!Array.isArray(s[k]) || (s[k] as unknown[]).length > MAX_ITEMS) return false; }
  const strOk = (v: unknown): boolean => {
    if (typeof v === "string") return v.length <= MAX_STR;
    if (Array.isArray(v)) return v.every(strOk);
    if (v && typeof v === "object") return Object.values(v).every(strOk);
    return true;
  };
  if (!strOk(x)) return false;
  const num = (v: unknown) => typeof v === "number" && Number.isFinite(v);
  const links = s.links as Record<string, unknown>[], servers = s.servers as Record<string, unknown>[], pods = s.pods as Record<string, unknown>[];
  return links.every((l) => typeof l?.id === "string" && typeof l.up === "boolean" && num(l.mbps))
    && servers.every((v) => typeof v?.id === "string" && num(v.cpu) && num(v.mem) && num(v.disk))
    && pods.every((p) => typeof p?.id === "string" && num(p.restarts))
    && (s.tickets as Record<string, unknown>[]).every((t) => typeof t?.id === "string" && /^GLPI-\d{4,6}$/.test(t.id as string));
}

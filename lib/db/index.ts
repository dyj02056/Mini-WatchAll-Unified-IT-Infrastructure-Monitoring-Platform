import { createMemoryDb } from "./memory";
import { createNeonDb } from "./neon";
import type { Db } from "./types";

let cached: Db | undefined;
let cachedUrl: string | undefined;

/** DATABASE_URL이 Postgres URL이면 Neon, 아니면 인메모리 어댑터. */
export function getDb(url: string | undefined = process.env.DATABASE_URL): Db {
  if (cached && cachedUrl === url) return cached;
  cachedUrl = url;
  cached = url && /^postgres(ql)?:\/\//.test(url) ? createNeonDb(url) : createMemoryDb();
  return cached;
}

/** DB 장애 시에도 시뮬레이션은 계속되도록 쓰기를 안전하게 감싼다. */
export async function safely<T>(fn: () => Promise<T>): Promise<T | undefined> {
  try { return await fn(); } catch (e) { console.warn("[db] 쓰기 실패, 계속 진행:", (e as Error).message); return undefined; }
}

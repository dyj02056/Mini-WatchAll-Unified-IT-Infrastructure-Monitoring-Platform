import { describe, it, expect, vi } from "vitest";
import { runScenario } from "./api";
import { getDb, safely } from "./db";
import { createMemoryDb } from "./db/memory";
import { initialState } from "./sim/initial";
import { SEED_ASSETS } from "./db/types";

describe("db 선택", () => {
  it("DATABASE_URL 없음/잘못됨 → 인메모리", () => {
    expect(getDb(undefined).kind).toBe("memory");
    expect(getDb("not-a-url").kind).toBe("memory");
  });
  it("postgres URL이면 neon 어댑터(생성만, 연결 안 함)", () => {
    expect(getDb("postgresql://u:p@localhost/db").kind).toBe("neon");
  });
  it("safely는 예외를 삼키고 undefined 반환", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(await safely(async () => { throw new Error("x"); })).toBeUndefined();
  });
});

describe("memory 어댑터", () => {
  it("티켓 upsert/조회와 자산 목록", async () => {
    const db = createMemoryDb();
    expect(await createMemoryDb().listTickets()).toEqual(await db.listTickets());
    await db.upsertTickets("s1", [{ id: "T1", alertId: "a", title: "t", priority: "긴급", status: "신규", createdAt: 1 }]);
    await db.upsertTickets("s1", [{ id: "T1", alertId: "a", title: "t", priority: "긴급", status: "해결", createdAt: 1, closedAt: 2 }]);
    const list = await createMemoryDb().listTickets(); // 다른 인스턴스에서도 공유되는지 확인
    expect(list.filter((t) => t.id === "T1")).toHaveLength(1);
    expect(list.find((t) => t.id === "T1")!.status).toBe("해결");
    await db.saveRun({ scenario: "x", action: "apply", at: 1, alerts: 0, tickets: 0 });
    expect(await db.listAssets()).toEqual(SEED_ASSETS);
  });
});

describe("runScenario", () => {
  it("알 수 없는 시나리오 → 404", async () => {
    expect((await runScenario("unknown", "apply", undefined)).status).toBe(404);
  });
  it("action 오류 → 400", async () => {
    expect((await runScenario("link-down", "boom", undefined)).status).toBe(400);
    expect((await runScenario("link-down", null, undefined)).status).toBe(400);
  });
  it("apply → 200, 알림·티켓 포함, DB 인메모리", async () => {
    const r = await runScenario("link-down", "apply", undefined, 5);
    expect(r.status).toBe(200);
    const b = r.body as { state: ReturnType<typeof initialState>; db: string };
    expect(b.state.tickets).toHaveLength(1);
    expect(b.db).toBe("memory");
  });
  it("조작된 상태(거대 문자열·잘못된 티켓 id)는 무시하고 초기 상태로 처리", async () => {
    const evil = { ...initialState(), tickets: [{ id: "x'; DROP TABLE tickets;--", alertId: "a", title: "t", priority: "긴급", status: "신규", createdAt: 1 }] };
    const r = (await runScenario("link-down", "apply", evil as never, 1)).body as { state: ReturnType<typeof initialState> };
    expect(r.state.tickets).toHaveLength(1);
    expect(r.state.tickets[0].id).toBe("GLPI-1001");
    const big = { ...initialState(), log: Array.from({ length: 500 }, () => ({ ts: 1, kind: "alert", msg: "x" })) };
    const r2 = (await runScenario("link-down", "apply", big as never, 1)).body as { state: ReturnType<typeof initialState> };
    expect(r2.state.log.length).toBeLessThan(10);
  });
  it("recover → 티켓 해결, 잘못된 state는 초기 상태로 대체", async () => {
    const a = (await runScenario("disk-full", "apply", undefined, 5)).body as { state: ReturnType<typeof initialState> };
    const r = (await runScenario("disk-full", "recover", a.state, 9)).body as { state: ReturnType<typeof initialState> };
    expect(r.state.tickets[0].status).toBe("해결");
    const bad = await runScenario("pod-crash", "apply", {} as never, 1);
    expect(bad.status).toBe(200);
  });
});

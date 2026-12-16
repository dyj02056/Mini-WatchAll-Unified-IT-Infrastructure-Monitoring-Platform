import { describe, it, expect } from "vitest";
import { initialState } from "./initial";
import { applyScenario, recoverScenario, evaluateRules } from "./engine";

describe("simulator engine", () => {
  it("초기 상태에는 알림이 없다", () => {
    const s = evaluateRules(initialState(), 1);
    expect(s.alerts).toHaveLength(0);
    expect(s.tickets).toHaveLength(0);
  });

  it("link-down → LinkDown critical 알림 1건과 신규 티켓 1건", () => {
    const s = applyScenario(initialState(), "link-down", 10);
    expect(s.links.some((l) => !l.up)).toBe(true);
    expect(s.alerts).toHaveLength(1);
    expect(s.alerts[0]).toMatchObject({ name: "LinkDown", severity: "critical", status: "firing" });
    expect(s.tickets).toHaveLength(1);
    expect(s.tickets[0]).toMatchObject({ status: "신규", priority: "긴급", alertId: s.alerts[0].id });
  });

  it("disk-full → DiskUsageHigh, 사용률 95 이상", () => {
    const s = applyScenario(initialState(), "disk-full", 10);
    expect(Math.max(...s.servers.map((v) => v.disk))).toBeGreaterThanOrEqual(95);
    expect(s.alerts[0]).toMatchObject({ name: "DiskUsageHigh", severity: "warning" });
    expect(s.tickets[0].priority).toBe("높음");
  });

  it("pod-crash → PodCrashLoop", () => {
    const s = applyScenario(initialState(), "pod-crash", 10);
    expect(s.pods.some((p) => p.phase === "CrashLoopBackOff" && p.restarts >= 3)).toBe(true);
    expect(s.alerts[0].name).toBe("PodCrashLoop");
  });

  it("같은 시나리오를 재적용해도 알림·티켓은 중복되지 않는다", () => {
    let s = applyScenario(initialState(), "link-down", 10);
    s = applyScenario(s, "link-down", 20);
    expect(s.alerts).toHaveLength(1);
    expect(s.tickets).toHaveLength(1);
  });

  it("복구하면 알림 resolved, 티켓 해결", () => {
    let s = applyScenario(initialState(), "disk-full", 10);
    s = recoverScenario(s, "disk-full", 30);
    expect(s.alerts[0]).toMatchObject({ status: "resolved", resolvedAt: 30 });
    expect(s.tickets[0]).toMatchObject({ status: "해결", closedAt: 30 });
    expect(Math.max(...s.servers.map((v) => v.disk))).toBeLessThan(90);
  });

  it("복구 후 같은 시나리오 재발 시 새 알림과 새 티켓이 생긴다", () => {
    let s = applyScenario(initialState(), "pod-crash", 10);
    s = recoverScenario(s, "pod-crash", 20);
    s = applyScenario(s, "pod-crash", 30);
    expect(s.alerts).toHaveLength(2);
    expect(s.tickets).toHaveLength(2);
    expect(s.alerts.filter((a) => a.status === "firing")).toHaveLength(1);
  });

  it("세 시나리오를 동시에 적용 가능하고 로그가 쌓인다", () => {
    let s = initialState();
    for (const id of ["link-down", "disk-full", "pod-crash"] as const) s = applyScenario(s, id, 5);
    expect(s.alerts).toHaveLength(3);
    expect(s.log.length).toBeGreaterThanOrEqual(9);
  });

  it("입력 상태를 변경하지 않는다(불변)", () => {
    const a = initialState();
    applyScenario(a, "link-down", 1);
    expect(a.alerts).toHaveLength(0);
    expect(a.links.every((l) => l.up)).toBe(true);
  });
});

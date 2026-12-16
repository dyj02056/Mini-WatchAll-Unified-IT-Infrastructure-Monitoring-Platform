import { test, expect } from "@playwright/test";

test("초기 화면은 정상 상태이고 시뮬레이터 배지가 보인다", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("시뮬레이터").first()).toBeVisible();
  await expect(page.getByTestId("no-tickets")).toBeVisible();
  await expect(page.getByTestId("pipeline")).toHaveAttribute("data-stage", "0");
});

const cases = [
  { id: "link-down", check: async (p: import("@playwright/test").Page) => expect(p.getByTestId("link-hq-a")).toHaveAttribute("data-up", "false"), up: async (p: import("@playwright/test").Page) => expect(p.getByTestId("link-hq-a")).toHaveAttribute("data-up", "true") },
  { id: "disk-full", check: async (p: import("@playwright/test").Page) => expect(p.getByTestId("server-srv-a")).toContainText("97%"), up: async (p: import("@playwright/test").Page) => expect(p.getByTestId("server-srv-a")).toContainText("48%") },
  { id: "pod-crash", check: async (p: import("@playwright/test").Page) => expect(p.getByTestId("pod-p2")).toHaveAttribute("data-phase", "CrashLoopBackOff"), up: async (p: import("@playwright/test").Page) => expect(p.getByTestId("pod-p2")).toHaveAttribute("data-phase", "Running") },
];

for (const c of cases) {
  test(`${c.id}: 장애 → 알림 → 티켓 → 복구 → 해결`, async ({ page }) => {
    await page.goto("/");
    await page.getByTestId(`apply-${c.id}`).click();
    await c.check(page);
    await expect(page.getByTestId("pipeline")).toHaveAttribute("data-stage", "3");
    await expect(page.getByTestId("ticket-GLPI-1001")).toContainText("신규");
    await page.getByTestId(`recover-${c.id}`).click();
    await c.up(page);
    await expect(page.getByTestId("ticket-GLPI-1001")).toContainText("해결");
    await expect(page.getByTestId("pipeline")).toHaveAttribute("data-stage", "0");
  });
}

test("서비스 데스크·자산 페이지가 열린다", async ({ page }) => {
  await page.goto("/tickets");
  await expect(page.getByText("서비스 데스크 — 티켓 이력")).toBeVisible();
  await page.goto("/assets");
  await expect(page.getByText("rocky-hq")).toBeVisible();
});

test("API: 알 수 없는 시나리오는 404", async ({ request }) => {
  const r = await request.post("/api/scenarios/nope?action=apply", { data: {} });
  expect(r.status()).toBe(404);
});

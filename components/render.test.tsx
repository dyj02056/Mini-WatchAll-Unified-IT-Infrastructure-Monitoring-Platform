import { describe, it, expect } from "vitest";
import { renderToString } from "react-dom/server";
import { Dashboard, activeScenarios } from "./Dashboard";
import { TicketList } from "./TicketList";
import { AlertTimeline } from "./AlertTimeline";
import { PipelineFlow } from "./PipelineFlow";
import { Topology } from "./Topology";
import { initialState } from "@/lib/sim/initial";
import { applyScenario } from "@/lib/sim/engine";

describe("UI 렌더", () => {
  it("초기 상태 대시보드: 시뮬레이터 배지, 빈 티켓, 오류 없음", () => {
    const html = renderToString(<Dashboard />);
    expect(html).toContain("시뮬레이터");
    expect(html).toContain("생성된 티켓이 없습니다");
    expect(html).toContain("장애 발생");
  });
  it("장애 상태: 복구 버튼과 티켓이 렌더된다", () => {
    const s = applyScenario(initialState(), "link-down", 1);
    const html = renderToString(<Dashboard initial={s} />);
    expect(html).toContain("복구");
    expect(html).toContain("GLPI-1001");
    expect(html).toContain("DOWN");
  });
  it("activeScenarios가 세 시나리오를 구분", () => {
    const s = applyScenario(initialState(), "pod-crash", 1);
    expect(activeScenarios(s)).toEqual({ "link-down": false, "disk-full": false, "pod-crash": true });
  });
  it("빈 로그/티켓 컴포넌트", () => {
    expect(renderToString(<AlertTimeline log={[]} />)).toContain("시나리오 버튼");
    expect(renderToString(<TicketList tickets={[]} />)).toContain("없습니다");
  });
  it("파이프라인 단계 표시와 토폴로지 링크 상태", () => {
    expect(renderToString(<PipelineFlow stage={3} />)).toContain('data-stage="3"');
    const s = applyScenario(initialState(), "link-down", 1);
    expect(renderToString(<Topology links={s.links} servers={s.servers} />)).toContain('data-up="false"');
  });
});

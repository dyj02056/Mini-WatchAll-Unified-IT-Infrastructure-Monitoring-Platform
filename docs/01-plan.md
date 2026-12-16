# Mini WatchAll Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax.

**Goal:** IaC 설정 + Next.js 시뮬레이터 대시보드 + 도식 중심 README로 구성된 소형 통합 관제 플랫폼.

**Architecture:** 순수 TS 시뮬레이터 엔진(`lib/sim`)이 상태·알림·티켓을 계산하고, API Routes가 DB 어댑터(Neon/인메모리)에 이력을 기록하며, 대시보드가 SVG 토폴로지·게이지·타임라인으로 시각화한다. `infra/`는 실환경 설정 파일(검증은 구조 테스트).

**Tech Stack:** Next.js 16.5, React 19, TypeScript 5.9, Tailwind 4, Recharts, lucide-react, @neondatabase/serverless, Vitest, Playwright, yaml(파서).

**Spec:** docs/01-prd.md, docs/01-tech-stack.md

## Global Constraints
- UI 문구 한국어, 대시보드에 "시뮬레이터" 배지 표시
- 알림 임계값은 `infra/prometheus/rules/*.yml`과 `lib/sim/rules.ts`가 동일: 링크 `ifOperStatus==down`, 디스크 사용률 `>90`, Pod `restarts>=3 또는 CrashLoopBackOff`
- `DATABASE_URL` 없으면 인메모리 어댑터 자동 사용; 시크릿 커밋 금지(`.env.example`만)
- 커버리지 ≥ 80% (lib/**)

## Review Focus
- 시나리오 중복 실행(이미 장애인데 재실행) → 티켓 중복 생성 안 함 (Task 2)
- 복구 후 알림 resolved 및 티켓 상태 "해결" 전이 (Task 2)
- `DATABASE_URL` 없음/잘못됨 → 인메모리 폴백, 500 아님 (Task 3)
- 존재하지 않는 시나리오 id → 404 (Task 3)
- 빈 티켓 목록·초기 상태에서 대시보드 렌더 오류 없음 (Task 5)

---

### Task 1: 스켈레톤 + 스모크
**Files:** Create `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `vitest.config.ts`, `app/layout.tsx`, `app/page.tsx`, `app/globals.css`, `lib/sim/smoke.test.ts`, `.env.example`
- [ ] Step 1: 위 스택으로 Next 앱 수동 스캐폴딩(`npm i`), `lib/sim/smoke.test.ts`에 `expect(1+1).toBe(2)`
- [ ] Step 2: `npm test`(vitest run)와 `npm run build` 통과 확인
- [ ] Step 3: Commit `chore: scaffold next app`

### Task 2: 시뮬레이터 엔진 (TDD)
**Files:** Create `lib/sim/types.ts`, `lib/sim/initial.ts`, `lib/sim/rules.ts`, `lib/sim/engine.ts`, `lib/sim/engine.test.ts`
**Interfaces — Produces:**
- `type SimState = { links: Link[]; servers: Server[]; pods: Pod[]; secEvents: SecEvent[]; alerts: Alert[]; tickets: Ticket[]; log: LogEntry[] }`
- `type ScenarioId = "link-down" | "disk-full" | "pod-crash"`
- `initialState(): SimState`, `applyScenario(s: SimState, id: ScenarioId, now: number): SimState`, `recoverScenario(s, id, now): SimState`, `evaluateRules(s, now): SimState` (알림 발화/해소, 티켓 생성/해결, 중복 방지)
- [ ] Step 1: 테스트 작성 — link-down 적용 시 `alerts`에 severity critical `LinkDown` 1건, 티켓 1건(상태 "신규"); 재적용해도 알림·티켓 수 불변; disk-full → `DiskUsageHigh`(사용률 ≥ 95), pod-crash → `PodCrashLoop`; recover 후 알림 `resolved`, 티켓 "해결"; 초기 상태 알림 0건
- [ ] Step 2: 실패 확인 `npx vitest run lib/sim`
- [ ] Step 3: 구현(순수 함수, 불변 갱신)
- [ ] Step 4: 통과 + 커밋

### Task 3: DB 어댑터 + API (TDD)
**Files:** Create `lib/db/index.ts`(`getDb(): Db`), `lib/db/memory.ts`, `lib/db/neon.ts`, `db/schema.sql`, `app/api/state/route.ts`, `app/api/scenarios/[id]/route.ts`, `app/api/tickets/route.ts`, `app/api/assets/route.ts`, `lib/db/memory.test.ts`, `lib/api.test.ts`
**Interfaces:** `Db = { saveRun(r): Promise<void>; listTickets(): Promise<Ticket[]>; upsertTickets(t: Ticket[]): Promise<void>; listAssets(): Promise<Asset[]> }`
- [ ] Step 1: 테스트 — memory 어댑터 저장/조회, `getDb()` DATABASE_URL 없음 → 메모리, POST `/api/scenarios/unknown` → 404, POST `/api/scenarios/link-down?action=apply` → 200 + 티켓 포함
- [ ] Step 2: 실패 확인 → 구현 → 통과 → 커밋. `schema.sql`: tables `alerts`, `tickets`, `assets`, `scenario_runs`; 자산 시드 포함

### Task 4: IaC 설정 파일 + 구조 테스트
**Files:** Create `infra/**` (PRD 목록 전체), `infra/infra.test.ts`
- [ ] Step 1: 테스트 — 모든 `*.yml`·`*.yaml`(Helm templates 제외) 파싱 성공, Prometheus rules에 3개 알림명(LinkDown, DiskUsageHigh, PodCrashLoop) 존재, alertmanager receiver가 GLPI webhook 지정, containerlab topology에 노드 ≥ 6, Grafana 대시보드 JSON 파싱, Helm `Chart.yaml`/`values.yaml` 존재
- [ ] Step 2: 설정 파일 작성(주석으로 의도 한국어 설명) → 통과 → 커밋

### Task 5: 대시보드 UI
**Files:** Create `components/{Topology,ServerGauges,PodGrid,SecurityPanel,AlertTimeline,TicketList,PipelineFlow,ScenarioControls,Header}.tsx`, `app/page.tsx`, `app/tickets/page.tsx`, `app/assets/page.tsx`
- [ ] Step 1: 컴포넌트 렌더 테스트(vitest + react-dom/server 문자열 렌더) — 초기 상태·빈 티켓에서 예외 없음, 시뮬레이터 배지 문구 포함
- [ ] Step 2: 구현 — 다크 관제 테마, 3거점 SVG 토폴로지(링크 색/트래픽), 디스크·CPU 게이지, Pod 격자, 알림→티켓 파이프라인 도식, 시나리오 버튼(적용/복구)
- [ ] Step 3: `npm run build` 통과, 커밋

### Task 6: README 도식 자산 + README
**Files:** Create `docs/assets/{logo,architecture,flow,topology,scenarios,stack}.svg`, `README.md`
- [ ] Step 1: SVG 직접 작성(아이콘·박스·화살표 중심). README 최상단 로고, 그 아래 기술스택/오픈소스 표, 아키텍처·흐름·시나리오 도식, 실행법, 검증 불가 항목
- [ ] Step 2: 대시보드 스크린샷(Playwright) `docs/assets/screenshot-*.png` 생성 후 README 삽입, 커밋

### Task 7: E2E + 배포 설정
**Files:** Create `e2e/scenarios.spec.ts`, `playwright.config.ts`, `vercel` 설정(필요 시)
- [ ] Step 1: E2E — 3 시나리오 각각 버튼 클릭 → 알림 배지·티켓 행 노출 → 복구 시 해결 표시
- [ ] Step 2: 통과 후 커밋. Vercel 배포·Neon 연결 시도(이후 단계 7)

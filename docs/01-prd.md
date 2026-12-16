# 01. PRD / 설계 — Mini WatchAll

## 문제와 의도
네트워크·서버·K8s·보안이 각각 다른 도구로 흩어져 있으면 장애 인지와 티켓 발행이 느리다. 와치텍 와치올(통합 대시보드, 네트워크·서버·트래픽·컨테이너 관리, 서비스 데스크, 자산 관리)과 같은 구성을 오픈소스로 축소 구현해 "한 화면 관제 + 장애 → 알림 → 티켓 자동화" 흐름을 보여 준다.

## 사용자
관제 담당자(포트폴리오 평가자 포함). 한눈에 상태를 보고 시연 시나리오 3가지를 직접 눌러 재현한다.

## 산출물 (3축)
1. **IaC 레이어 (`infra/`)** — 실제 스택을 띄우는 설정 파일. 샌드박스에서는 기동 불가 → 문법·구조 검증만 수행하고 "검증 불가"로 문서화.
   - `infra/containerlab/` 3거점(HQ·Branch-A·Branch-B) topology + FRR 설정(OSPF), Linux 클라이언트
   - `infra/prometheus/` prometheus.yml, 알림 규칙(링크 다운·디스크 풀·Pod 크래시), snmp_exporter·blackbox_exporter 타깃
   - `infra/alertmanager/` GLPI 웹훅 라우팅
   - `infra/grafana/` 데이터소스 + 통합 대시보드 JSON
   - `infra/loki/`, `infra/wazuh/`, `infra/trivy/`, `infra/ntopng/`
   - `infra/ansible/` 서버 3대 node_exporter 배포 + 정기점검 플레이북
   - `infra/helm/mini-watchall/` k3s용 차트(관제 스택 자체 배포, kube-state-metrics)
   - `infra/glpi/` 티켓 생성 어댑터(webhook→GLPI REST) 예시, docker-compose
2. **시연 대시보드 (`app/`, Next.js)** — 동일 데이터 모델의 시뮬레이터.
   - 통합 대시보드: 3거점 토폴로지 SVG(링크 상태·트래픽), 서버 3대(CPU/MEM/디스크 게이지), K8s(Pod 상태 격자), 보안 이벤트 패널, 자산 요약
   - 시나리오 3종 버튼(링크 다운 / 서버 디스크 풀 / Pod 크래시) → 메트릭 변화 → 알림 발화(Alertmanager 모사) → 티켓 자동 생성(GLPI 모사) → 타임라인 시각화
   - 티켓·알림·자산 목록 화면
   - 알림→티켓 파이프라인 흐름도 애니메이션
3. **문서** — README 최상단 아이콘(SVG 로고) + 기술스택/오픈소스 표, 아키텍처·흐름·시나리오를 SVG 도식·아이콘 위주로 표현(텍스트 최소화). 도식 SVG는 `docs/assets/`에 저장.

## 핵심 설계
- **시뮬레이터 엔진**(`lib/sim`): 순수 함수 `step(state, scenario)` — 상태: 링크·서버·Pod·보안이벤트. 규칙 엔진이 Prometheus 규칙과 같은 임계값(예: 디스크 >90% 5분)으로 알림 생성 → 티켓 생성. 단위 테스트 용이.
- **영속화**: Neon Postgres(`alerts`, `tickets`, `assets`, `scenario_runs`). `lib/db` 어댑터 인터페이스 + Neon 구현 + 인메모리 구현. `DATABASE_URL`이 없으면 인메모리로 자동 대체 (사용자 .env 필요).
- **API**: `/api/state`, `/api/scenarios/[id]` (POST 실행/복구), `/api/tickets`, `/api/assets`.
- **배포**: Vercel (`vercel.json` 없이 기본 Next.js). Vercel·Neon 계정 연결은 가능한 범위까지 시도, 불가 시 설정/문서만 남기고 최종 보고 맨 위에 질문으로 표기.
- UI는 다크 관제 테마, lucide 아이콘, Recharts 차트. 한국어 UI.

## 성공 기준
- 3개 시나리오가 대시보드에서 끝까지 재현(이상 → 알림 → 티켓 → 복구)
- `npm test` 통과 + 커버리지 ≥ 80%, Playwright E2E 통과, `next build` 성공
- IaC YAML/JSON/Helm 템플릿 구문 검증 통과
- README 첫 화면에서 구조·흐름·기술스택이 도식과 표로 파악됨

## 범위 밖 / 비목표
- 실제 containerlab·k3s·Wazuh 기동 및 실트래픽 수집(샌드박스 불가 → 검증 불가로 명시)
- 사용자 인증/권한, 멀티 테넌시, 실제 GLPI 연동 운영
- 안티골: 실제 수집처럼 오해하게 하는 표현 (대시보드에 "시뮬레이터" 배지 명시)

## 접근안 비교
| 안 | 내용 | 평가 |
|---|---|---|
| A (선택) | IaC 설정 + Next.js 시뮬레이터 + 도식 README | 샌드박스에서 검증 가능, 시연 가능, 실환경 재현도 가능 |
| B | IaC 설정과 문서만 | 시연·시각화 요구 미충족 |
| C | 실제 Prometheus 등을 호스팅해 연동 | 배포 환경(Vercel) 불가, 비용·계정 필요 |

## 빌더 판단(내 결정, 이견 가능)
- 시뮬레이터 상태는 서버 메모리가 아닌 클라이언트 상태 + DB에 이력 기록(서버리스 무상태 대응).
- IaC 검증은 YAML 파서/`helm lint`(가능 시)·`promtool` 불가 시 JSON·YAML 구조 테스트로 대체.

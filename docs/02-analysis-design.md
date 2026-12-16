# 02. 분석·설계

## 아키텍처 (3계층 + IaC)
1. **IaC (`infra/`)** — 실제 관제 스택 설정. 흐름: exporter → Prometheus/Loki/Wazuh → Grafana → Alertmanager → GLPI 어댑터 → GLPI.
2. **시뮬레이터 (`lib/sim`)** — 순수 함수 `applyScenario / recoverScenario / evaluateRules`. 규칙 임계값은 `rules.ts` 한 곳, `infra/prometheus/rules/alerts.yml`과 동일(테스트로 `> 90` 검증).
3. **앱 (`app/`, `components/`)** — Next.js. 상태는 클라이언트 보유(서버리스 무상태), API가 엔진 호출 후 이력만 DB에 기록.

## 데이터 모델 (Neon)
| 테이블 | 키 | 비고 |
|---|---|---|
| tickets | (session_id, id) | 사용자(세션)별 `GLPI-1001..`가 충돌하지 않게 복합키 |
| alerts | id | 향후 알림 이력용(현재 앱은 티켓·실행 이력 저장) |
| assets | id | GLPI 자산(CMDB) 모사, 시드 8건 |
| scenario_runs | id(serial) | 실행 이력 |

## 주요 결정과 이유
- **클라이언트 보유 상태 + 서버 검증(`validate.ts`)**: Vercel 서버리스는 인스턴스 간 메모리 공유 불가. 대신 클라이언트 상태를 신뢰하지 않고 구조·크기·티켓 id 형식을 검사.
- **DB 어댑터 인터페이스**: `DATABASE_URL`이 없거나 잘못되면 인메모리로 폴백, 쓰기 실패는 `safely`로 삼켜 시연이 멈추지 않음.
- **실제 인프라는 설정만 제공**: 샌드박스에서 containerlab/k3s 기동 불가 → 구조 테스트 + 문법 검사.

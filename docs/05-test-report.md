# 05. 테스트 보고서

## 회차 1 (2026-12-16)
| 명령 | 결과 |
|---|---|
| `npm test` | 5 파일, **35 테스트 통과** (엔진 9, API/DB 8, 검증 3, UI 렌더 5, IaC 구조 9 + 기타) |
| `npm run coverage` | lib/** 라인 **91.2%**, 분기 90% (임계값 80% 충족). `neon.ts`는 실제 DB 없이 미실행(22%) |
| `npx tsc --noEmit` | 오류 없음 |
| `npm run build` | 성공 (Next 16.5.2) |
| `npm run e2e` (Playwright, 사전설치 Chromium) | **6 통과**: 3 시나리오 장애→알림→티켓→복구→해결, 초기 화면, 페이지 이동, 404 API |
| `py_compile` / `bash -n` | glpi_adapter.py, trivy·k3s 스크립트 문법 통과 |

## 실패와 수정
- E2E 1회 실패: 이전 빌드의 `next-server` 프로세스가 포트에 남아 구버전을 응답. → `reuseExistingServer:false`로 변경, 재실행 통과.

## 검증 불가 (사용자가 확인하는 방법)
| 항목 | 이유 | 확인 방법 |
|---|---|---|
| containerlab 3거점 기동·OSPF 수렴 | 샌드박스에 Docker/KVM 없음 | `sudo containerlab deploy -t infra/containerlab/mini-watchall.clab.yml` 후 `docker exec clab-mini-watchall-r-hq vtysh -c "show ip ospf neighbor"` |
| Prometheus 규칙 문법 | `promtool` 미설치 | `promtool check rules infra/prometheus/rules/alerts.yml` |
| Helm 차트 렌더 | `helm` 미설치 | `helm dependency update infra/helm/mini-watchall && helm lint infra/helm/mini-watchall` |
| Ansible 실행 | VM 없음 | `ansible-playbook -i infra/ansible/inventory.ini infra/ansible/site.yml --check` |
| GLPI 티켓 실연동 | GLPI 인스턴스·토큰 없음(비허용) | `infra/glpi/docker-compose.yml` 기동 후 토큰 설정 |
| Neon 실DB 쓰기 | 연결 문자열 미제공 | `.env`에 `DATABASE_URL` 설정, `psql -f db/schema.sql` 후 시나리오 실행 → `/tickets` 확인 |

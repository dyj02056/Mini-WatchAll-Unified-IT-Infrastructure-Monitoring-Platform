<div align="center">

<img src="docs/assets/logo.svg" alt="Mini WatchAll" width="520"/>

### 📡 네트워크 · 🖥️ 서버 · ☸️ 쿠버네티스 · 🛡️ 보안 → 📊 한 화면 → 🔔 알림 → 🎫 티켓 자동 생성

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs) ![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6?logo=typescript&logoColor=white) ![Neon](https://img.shields.io/badge/Neon-Postgres-00e599?logo=postgresql&logoColor=white) ![Vercel](https://img.shields.io/badge/Deploy-Vercel-black?logo=vercel) ![Tests](https://img.shields.io/badge/tests-31%20unit%20%2B%206%20e2e-brightgreen)

</div>

> 🌍 **라이브 데모:** https://mini-watchall-jsw7.vercel.app

> **와치텍 와치올 연계 ①** — 통합 대시보드, 네트워크·서버·트래픽·컨테이너 관리, 서비스 데스크, IT 자산 관리와 같은 구성을 오픈소스로 축소한 소형 통합 관제 플랫폼입니다.

## 🧰 기술 스택 & 오픈소스

| 분야 | 아이콘 | 역할 | 오픈소스 / 기술 |
|---|:---:|---|---|
| 네트워크 | 🌐 | 3거점 가상 토폴로지, 회선 상태·트래픽 수집 | `containerlab` `FRRouting` `snmp_exporter` `blackbox_exporter` `ntopng` |
| 서버 | 🖥️ | 리눅스 VM 3대, 에이전트 자동 배포, 정기점검 | `Rocky Linux` `node_exporter` `Ansible` |
| 쿠버네티스 | ☸️ | 관제 플랫폼 자체를 Helm으로 배포, 클러스터 감시 | `k3s` `Helm` `kube-state-metrics` |
| 보안 | 🛡️ | 서버·K8s 로그 수집, 이미지 취약점 점검 | `Wazuh` `Trivy` |
| 통합 | 📊 | 대시보드, 알림 → 티켓, 자산 관리 | `Prometheus` `Grafana` `Loki` `Alertmanager` `GLPI` |
| 시연 앱 | ▲ | 시나리오 시뮬레이터 대시보드 | `Next.js 16` `React 19` `TypeScript` `Tailwind 4` `Recharts` `lucide-react` |
| 데이터/배포 | 🗄️ | 티켓·자산·실행 이력 / 호스팅 | `Neon Postgres` `Vercel` |
| 품질 | ✅ | 단위·E2E 테스트 | `Vitest` `Playwright` |

## 🏗️ 아키텍처

<img src="docs/assets/architecture.svg" alt="아키텍처" width="100%"/>

## ⚡ 장애 → 알림 → 티켓 흐름

<img src="docs/assets/flow.svg" alt="흐름" width="100%"/>

## 🗺️ 3거점 토폴로지

<img src="docs/assets/topology.svg" alt="토폴로지" width="100%"/>

## 🎬 시연 시나리오 3종

<img src="docs/assets/scenarios.svg" alt="시나리오" width="100%"/>

## 🖼️ 대시보드 화면

> 🌍 라이브 데모: https://mini-watchall-jsw7.vercel.app

### 1) 통합 대시보드 — 정상 → 장애
| 🟢 정상 상태 | 🔴 3가지 장애 동시 발생 |
|:---:|:---:|
| <img src="docs/assets/screenshot-normal.png" width="480" alt="정상"/> | <img src="docs/assets/screenshot-incident.png" width="480" alt="장애"/> |

### 2) 시연 시나리오별 화면
| 🔌 링크 다운 | 💾 서버 디스크 풀 | ☸️ Pod 크래시 |
|:---:|:---:|:---:|
| <img src="docs/assets/screenshot-link-down.png" width="320" alt="링크 다운"/> | <img src="docs/assets/screenshot-disk-full.png" width="320" alt="디스크 풀"/> | <img src="docs/assets/screenshot-pod-crash.png" width="320" alt="Pod 크래시"/> |
| 토폴로지의 HQ↔Branch-A 회선이 빨간 점선(DOWN) | rocky-a 디스크 97% 경고 | grafana Pod가 CrashLoopBackOff |

### 3) 서비스 데스크 · IT 자산
| 🎫 티켓 이력 (GLPI 모사) | 🗃️ IT 자산 |
|:---:|:---:|
| <img src="docs/assets/screenshot-tickets.png" width="480" alt="티켓"/> | <img src="docs/assets/screenshot-assets.png" width="480" alt="자산"/> |
| 알림 발화 시 자동 생성, 복구하면 **해결**로 전환 | 라우터·서버·K8s 노드·컨테이너 8건 |

> 대시보드는 **시뮬레이터**입니다. 같은 임계값·같은 흐름을 재현하며, 실제 수집 스택은 `infra/`의 설정으로 띄웁니다.

## 🚀 빠른 시작

```bash
# 1) 시연 대시보드 (시뮬레이터)
npm install
cp .env.example .env        # DATABASE_URL 비워두면 인메모리 저장소 사용
npm run dev                 # http://localhost:3000

# 2) (선택) Neon 연결: DATABASE_URL 설정 후 스키마 적용
psql "$DATABASE_URL" -f db/schema.sql

# 3) 테스트
npm test && npm run coverage          # 단위 + 커버리지
npm run build && CHROMIUM_PATH=<chrome 경로> npm run e2e   # E2E (Playwright)
```

### 실제 관제 스택 기동 (`infra/`, 리눅스 + Docker 필요)

| 단계 | 아이콘 | 명령 |
|---|:---:|---|
| 가상 네트워크 | 🌐 | `cd infra/containerlab && sudo containerlab deploy -t mini-watchall.clab.yml` |
| 서버 에이전트 | 🖥️ | `cd infra/ansible && ansible-playbook -i inventory.ini site.yml` |
| 관제 스택(Docker) | 📊 | `cd infra && docker compose -f docker-compose.monitoring.yml up -d` |
| 서비스 데스크 | 🎫 | `cd infra/glpi && docker compose up -d` (토큰은 `.env`로) |
| K8s 배포 | ☸️ | `bash infra/k3s-install.sh` |
| 이미지 점검 | 🔍 | `bash infra/trivy/scan-images.sh` |

## 🗂️ 구조

```
app/ components/ lib/sim  → 시뮬레이터 엔진 + 대시보드 (Next.js)
lib/db db/schema.sql      → Neon / 인메모리 어댑터
infra/                    → containerlab · Prometheus · Alertmanager · Grafana · Loki · Wazuh · Trivy · ntopng · Ansible · Helm · GLPI
docs/                     → 단계별 문서(00~07)와 도식 SVG
```

## ⚠️ 검증 범위

| 항목 | 상태 |
|---|---|
| 시뮬레이터 로직·API·UI | ✅ 테스트·E2E 통과 |
| `infra/` 설정 구조(YAML/JSON/규칙 임계값) | ✅ 구조 테스트 통과 |
| containerlab·k3s·Wazuh 등 **실제 기동** | ⛔ 샌드박스 제약으로 미검증 — 위 명령으로 직접 확인 필요 |

자세한 내용: [`docs/`](docs/)

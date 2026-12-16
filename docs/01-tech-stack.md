# 01. 기술 스택 (조사일 2026-12-16, npm registry 기준)

| 영역 | 선택 | 버전 | 근거 |
|---|---|---|---|
| 플랫폼 | 웹 (지원 등급 A) | - | 샌드박스에서 단위·E2E 검증 가능 |
| 프레임워크 | Next.js (App Router) + TypeScript | next 16.5.2 / TS 5.9 | Vercel 최적, API Routes로 별도 서버 불필요 |
| 스타일 | Tailwind CSS | 4.3.5 | 빠른 대시보드 UI |
| 차트/아이콘 | Recharts, lucide-react | 3.11 / 1.93 | 시각화 중심 요구 |
| DB | Neon Postgres (`@neondatabase/serverless`) | 1.2.2 | 사용자 지정. 접속 문자열 없으면 인메모리 어댑터로 대체 |
| 테스트 | Vitest + Playwright | 5.1 / 1.66 | 단위·커버리지 / E2E |
| 배포 | Vercel | - | 사용자 지정 (허용됨) |
| 관제 IaC (문서·설정 제공) | containerlab, FRRouting, Prometheus, Grafana, Loki, Alertmanager, GLPI, Wazuh, Trivy, k3s, Helm, Ansible 등 | - | 샌드박스 실행 불가 → 설정 파일만 제공, 문법 검증만 수행 |

## 선택하지 않은 안
- Vite SPA: 서버 기능을 별도 구성해야 함. 정적 HTML: 확장성 낮음. DB 없음: 사용자가 Neon 지정.

## 허용 외부 서비스
허용: Vercel 배포, Neon DB 생성·연결, GitHub push(작업 브랜치만). 그 외 비허용(mock).

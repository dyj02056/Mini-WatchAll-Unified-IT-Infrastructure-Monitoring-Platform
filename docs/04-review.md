# 04. 검토 (ecc:security-review 체크리스트 + 코드 리뷰)

## 회차 1 (2026-12-16)
| # | 심각도 | 이슈 | 조치 |
|---|---|---|---|
| 1 | HIGH | 클라이언트가 보낸 상태를 그대로 DB(Neon)에 저장 → 임의 티켓 주입 가능 | `lib/sim/validate.ts`로 구조·크기·문자열 길이·티켓 id 형식 검증, 실패 시 초기 상태로 처리 (테스트 추가) — **해결** |
| 2 | HIGH(정합성) | 티켓 id(`GLPI-1001`)가 사용자 간 충돌, 서로 덮어씀 | 복합키 `(session_id, id)` 도입 — **해결** |
| 3 | MEDIUM | 보안 헤더 부재 | `next.config.ts`에 nosniff, X-Frame-Options, Referrer-Policy, Permissions-Policy 추가, `X-Powered-By` 제거 — **해결** (curl로 확인) |
| 4 | MEDIUM | API 레이트리미트 없음 | 서버리스 특성상 인메모리 제한은 무효 → Vercel Firewall 규칙 권장으로 문서화 — **수용(잔여 위험)** |
| 5 | LOW | 티켓 목록 React key 중복 | key에 인덱스 포함 — **해결** |

## 점검 결과
- SQL: `@neondatabase/serverless` 태그드 템플릿(파라미터 바인딩)만 사용, 문자열 결합 없음
- 시크릿: 하드코딩 없음(`.env.example`만), `.env` gitignore, GLPI 토큰은 환경변수
- XSS: React 이스케이프 사용, `dangerouslySetInnerHTML` 없음
- `npm audit`: 취약점 0건

**CRITICAL 0건, HIGH 0건(조치 후) → 통과**

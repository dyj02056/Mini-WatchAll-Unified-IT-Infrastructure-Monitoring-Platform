-- Neon Postgres 스키마 (psql "$DATABASE_URL" -f db/schema.sql)
CREATE TABLE IF NOT EXISTS alerts (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, severity TEXT NOT NULL, target TEXT NOT NULL,
  summary TEXT NOT NULL, fired_at BIGINT NOT NULL, resolved_at BIGINT, status TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS tickets (
  session_id TEXT NOT NULL, id TEXT NOT NULL, alert_id TEXT NOT NULL, title TEXT NOT NULL, priority TEXT NOT NULL,
  status TEXT NOT NULL, created_at BIGINT NOT NULL, closed_at BIGINT,
  PRIMARY KEY (session_id, id)
);
CREATE TABLE IF NOT EXISTS assets (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, type TEXT NOT NULL, site TEXT NOT NULL, os TEXT NOT NULL, owner TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS scenario_runs (
  id BIGSERIAL PRIMARY KEY, scenario TEXT NOT NULL, action TEXT NOT NULL, at BIGINT NOT NULL, alerts INT NOT NULL, tickets INT NOT NULL
);
INSERT INTO assets (id, name, type, site, os, owner) VALUES
 ('A-001','frr-hq','라우터','HQ','FRRouting 10','네트워크팀'),
 ('A-002','frr-a','라우터','BRANCH-A','FRRouting 10','네트워크팀'),
 ('A-003','frr-b','라우터','BRANCH-B','FRRouting 10','네트워크팀'),
 ('A-004','rocky-hq','서버','HQ','Rocky Linux 9','인프라팀'),
 ('A-005','rocky-a','서버','BRANCH-A','Rocky Linux 9','인프라팀'),
 ('A-006','rocky-b','서버','BRANCH-B','Rocky Linux 9','인프라팀'),
 ('A-007','k3s-node-1','K8s 노드','HQ','k3s v1.33','플랫폼팀'),
 ('A-008','grafana','컨테이너','k3s','grafana/grafana','플랫폼팀')
ON CONFLICT (id) DO NOTHING;

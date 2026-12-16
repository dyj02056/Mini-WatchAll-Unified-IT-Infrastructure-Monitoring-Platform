import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import path from "node:path";
import { parse } from "yaml";

const root = path.resolve(__dirname);
const walk = (d: string): string[] => readdirSync(d).flatMap((f) => { const p = path.join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const files = walk(root);
const read = (rel: string) => readFileSync(path.join(root, rel), "utf8");

describe("IaC 구조 검증", () => {
  it("모든 YAML(Helm templates 제외)이 파싱된다", () => {
    const ymls = files.filter((f) => /\.ya?ml$/.test(f) && !f.includes("/templates/"));
    expect(ymls.length).toBeGreaterThanOrEqual(10);
    for (const f of ymls) expect(() => parse(readFileSync(f, "utf8")), f).not.toThrow();
  });
  it("Prometheus 규칙에 3개 알림이 있고 임계값이 시뮬레이터와 같다", () => {
    const doc = parse(read("prometheus/rules/alerts.yml"));
    const rules = doc.groups[0].rules;
    expect(rules.map((r: { alert: string }) => r.alert)).toEqual(["LinkDown", "DiskUsageHigh", "PodCrashLoop"]);
    expect(rules[1].expr).toContain("> 90");
  });
  it("Prometheus가 alertmanager와 rules를 참조한다", () => {
    const p = parse(read("prometheus/prometheus.yml"));
    expect(p.rule_files).toContain("rules/*.yml");
    expect(p.alerting.alertmanagers[0].static_configs[0].targets[0]).toContain("alertmanager");
    expect(p.scrape_configs.map((j: { job_name: string }) => j.job_name)).toEqual(expect.arrayContaining(["node", "snmp", "blackbox", "kube-state-metrics"]));
  });
  it("alertmanager receiver가 GLPI 어댑터 webhook", () => {
    const a = parse(read("alertmanager/alertmanager.yml"));
    expect(a.route.receiver).toBe("glpi-ticket");
    expect(a.receivers[0].webhook_configs[0].url).toContain("glpi-adapter");
  });
  it("containerlab 토폴로지: 노드 ≥ 6, 링크 ≥ 6, 3거점 라우터", () => {
    const t = parse(read("containerlab/mini-watchall.clab.yml"));
    expect(Object.keys(t.topology.nodes).length).toBeGreaterThanOrEqual(6);
    expect(t.topology.links.length).toBeGreaterThanOrEqual(6);
    for (const r of ["r-hq", "r-a", "r-b"]) { expect(t.topology.nodes[r]).toBeDefined(); expect(existsSync(path.join(root, `containerlab/configs/${r}.conf`))).toBe(true); }
  });
  it("Grafana 대시보드 JSON 파싱, 패널 ≥ 5", () => {
    const d = JSON.parse(read("grafana/dashboards/mini-watchall.json"));
    expect(d.panels.length).toBeGreaterThanOrEqual(5);
  });
  it("Helm 차트 기본 파일과 템플릿이 있다", () => {
    expect(parse(read("helm/mini-watchall/Chart.yaml")).name).toBe("mini-watchall");
    expect(parse(read("helm/mini-watchall/values.yaml")).glpiAdapter).toBeDefined();
    expect(read("helm/mini-watchall/templates/glpi-adapter.yaml")).toContain("kind: Deployment");
  });
  it("Ansible 플레이북에 node_exporter 배포와 점검이 있다", () => {
    const site = parse(read("ansible/site.yml"));
    expect(JSON.stringify(site)).toContain("node_exporter");
    expect(parse(read("ansible/healthcheck.yml"))[0].hosts).toBe("servers");
  });
  it("시크릿이 하드코딩되지 않았다", () => {
    for (const f of files) expect(readFileSync(f, "utf8"), f).not.toMatch(/(password|token)\s*[:=]\s*["']?[A-Za-z0-9]{12,}/i);
  });
});

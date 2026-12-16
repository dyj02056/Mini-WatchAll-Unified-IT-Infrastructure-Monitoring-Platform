#!/usr/bin/env bash
# 관제 스택 이미지 취약점 점검 (HIGH 이상) — 결과는 JSON으로 Loki/대시보드에 연계
set -euo pipefail
IMAGES=(grafana/grafana prom/prometheus grafana/loki prom/alertmanager)
mkdir -p out
for img in "${IMAGES[@]}"; do
  trivy image --severity HIGH,CRITICAL --format json -o "out/$(echo "$img" | tr '/' '_').json" "$img" || echo "점검 실패: $img" >&2
done

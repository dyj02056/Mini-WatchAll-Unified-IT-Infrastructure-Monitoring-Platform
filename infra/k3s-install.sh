#!/usr/bin/env bash
# k3s 단일 노드 설치 + 관제 스택 배포
set -euo pipefail
curl -sfL https://get.k3s.io | sh -
export KUBECONFIG=/etc/rancher/k3s/k3s.yaml
helm dependency update ./helm/mini-watchall
helm upgrade --install mw ./helm/mini-watchall -n monitoring --create-namespace

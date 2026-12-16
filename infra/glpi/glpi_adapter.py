"""Alertmanager 웹훅 → GLPI 티켓 생성/해결 어댑터.
환경변수: GLPI_URL, GLPI_APP_TOKEN, GLPI_USER_TOKEN (코드에 하드코딩 금지)
실행: python glpi_adapter.py  (포트 8080)
"""
import json, os, urllib.request
from http.server import BaseHTTPRequestHandler, HTTPServer

GLPI_URL = os.environ.get("GLPI_URL", "http://glpi/apirest.php")
PRIORITY = {"critical": 5, "warning": 4}


def glpi(method, path, body=None, session=None):
    headers = {"Content-Type": "application/json", "App-Token": os.environ.get("GLPI_APP_TOKEN", "")}
    if session:
        headers["Session-Token"] = session
    else:
        headers["Authorization"] = "user_token " + os.environ.get("GLPI_USER_TOKEN", "")
    req = urllib.request.Request(GLPI_URL + path, json.dumps(body).encode() if body else None, headers, method=method)
    with urllib.request.urlopen(req, timeout=10) as r:
        return json.load(r)


def handle(payload):
    session = glpi("GET", "/initSession")["session_token"]
    for a in payload.get("alerts", []):
        name, sev = a["labels"].get("alertname", "?"), a["labels"].get("severity", "warning")
        if a["status"] == "firing":
            glpi("POST", "/Ticket", {"input": {"name": f"[{name}] {a['annotations'].get('summary', '')}",
                 "content": json.dumps(a["labels"], ensure_ascii=False), "priority": PRIORITY.get(sev, 3)}}, session)
        # resolved 처리는 티켓 조회 후 status=5(해결)로 갱신하도록 확장 (운영 시)
    return {"ok": True}


class H(BaseHTTPRequestHandler):
    def do_POST(self):
        try:
            res = handle(json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0)))))
            code = 200
        except Exception as e:  # 실패해도 Alertmanager가 재시도하도록 5xx
            res, code = {"error": str(e)}, 502
        self.send_response(code); self.end_headers(); self.wfile.write(json.dumps(res).encode())


if __name__ == "__main__":
    HTTPServer(("0.0.0.0", 8080), H).serve_forever()

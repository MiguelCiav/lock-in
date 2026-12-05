#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PORT="${PORT:-8765}"
WEB_PID=""
REVERSE_SET=0

if ! command -v bun >/dev/null 2>&1; then
  if [ -x "$HOME/.bun/bin/bun" ]; then
    export PATH="$HOME/.bun/bin:$PATH"
  else
    echo "error: bun is not installed or not on PATH." >&2
    exit 1
  fi
fi

if ! command -v adb >/dev/null 2>&1; then
  echo "error: adb is not installed or not on PATH." >&2
  exit 1
fi

DEVICE_COUNT="$(adb devices | awk 'NR>1 && $2=="device" {count++} END {print count+0}')"
if [ "$DEVICE_COUNT" -eq 0 ]; then
  echo "error: no Android device detected in 'adb devices'." >&2
  echo "Connect a physical Android device over USB with USB debugging enabled and retry." >&2
  exit 1
fi

cleanup() {
  if [ -n "$WEB_PID" ] && kill -0 "$WEB_PID" 2>/dev/null; then
    kill "$WEB_PID" 2>/dev/null || true
    wait "$WEB_PID" 2>/dev/null || true
  fi
  if [ "$REVERSE_SET" -eq 1 ]; then
    adb reverse --remove "tcp:${PORT}" >/dev/null 2>&1 || true
  fi
}

trap cleanup EXIT INT TERM

echo "Setting up adb reverse tcp:${PORT} -> tcp:${PORT}..."
adb reverse "tcp:${PORT}" "tcp:${PORT}"
REVERSE_SET=1

echo "Starting Exact local live-reload server on 127.0.0.1:${PORT}..."
(cd "$ROOT_DIR" && bun exact.mjs web --port "$PORT") &
WEB_PID=$!

echo "Waiting for 127.0.0.1:${PORT} to accept TCP connections..."
READY=0
for _ in $(seq 1 60); do
  if ! kill -0 "$WEB_PID" 2>/dev/null; then
    echo "error: Exact web server exited before becoming ready." >&2
    exit 1
  fi
  if bash -c "exec 3<>/dev/tcp/127.0.0.1/${PORT}" 2>/dev/null; then
    READY=1
    break
  fi
  sleep 1
done

if [ "$READY" -ne 1 ]; then
  echo "error: timed out waiting for 127.0.0.1:${PORT}." >&2
  exit 1
fi

echo "Launching Android app against http://127.0.0.1:${PORT}/..."
cd "$ROOT_DIR"
bun exact.mjs android --run --url "http://127.0.0.1:${PORT}/"

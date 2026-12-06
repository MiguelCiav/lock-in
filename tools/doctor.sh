#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
VERSION_FILE="$ROOT_DIR/.exact-version"
CHECKOUT_LINK="$ROOT_DIR/.exact/checkout"
REQUIRE_DEVICE=0
FAILED=0

for arg in "$@"; do
  case "$arg" in
    --require-device)
      REQUIRE_DEVICE=1
      ;;
    -h|--help)
      echo "Usage: $0 [--require-device]"
      exit 0
      ;;
    *)
      echo "Unknown option: $arg" >&2
      exit 1
      ;;
  esac
done

ok()   { printf 'ok      %s\n' "$1"; }
warn() { printf 'WARN    %s\n' "$1" >&2; }
fail() { printf 'FAIL    %s\n' "$1" >&2; FAILED=1; }

# 1. Bun
if ! command -v bun >/dev/null 2>&1 && [ -x "$HOME/.bun/bin/bun" ]; then
  export PATH="$HOME/.bun/bin:$PATH"
fi
if command -v bun >/dev/null 2>&1; then
  ok "bun: $(bun --version)"
else
  fail "bun: not found (install: curl -fsSL https://bun.sh/install | bash)"
fi

# 2. .exact-version & .exact/checkout SHA match
EXPECTED_SHA=""
if [ -f "$VERSION_FILE" ]; then
  EXPECTED_SHA="$(tr -d '[:space:]' < "$VERSION_FILE")"
  if [[ "$EXPECTED_SHA" =~ ^[0-9a-f]{40}$ ]]; then
    ok ".exact-version: $EXPECTED_SHA"
  else
    fail ".exact-version: invalid SHA '$EXPECTED_SHA'"
  fi
else
  fail ".exact-version: missing (run ./tools/setup-exact.sh --init)"
fi

if [ -d "$CHECKOUT_LINK/.git" ] || [ -f "$CHECKOUT_LINK/.git" ]; then
  ACTUAL_SHA="$(git -C "$CHECKOUT_LINK" rev-parse HEAD 2>/dev/null || true)"
  if [ -n "$EXPECTED_SHA" ] && [ "$ACTUAL_SHA" = "$EXPECTED_SHA" ]; then
    ok ".exact/checkout: matches $ACTUAL_SHA"
  else
    fail ".exact/checkout: SHA mismatch (expected $EXPECTED_SHA, got ${ACTUAL_SHA:-none}; run ./tools/setup-exact.sh)"
  fi
else
  fail ".exact/checkout: missing (run ./tools/setup-exact.sh)"
fi

# 3. Rust toolchain (rustc, cargo, aarch64-linux-android target)
if command -v rustc >/dev/null 2>&1 && command -v cargo >/dev/null 2>&1; then
  ok "rustc/cargo: $(rustc --version)"
else
  fail "rustc/cargo: missing"
fi

if command -v rustup >/dev/null 2>&1; then
  TOOLCHAIN_CHANNEL=""
  if [ -f "$CHECKOUT_LINK/rust-toolchain.toml" ]; then
    TOOLCHAIN_CHANNEL="$(sed -n 's/^channel *= *"\([^"]*\)".*/\1/p' "$CHECKOUT_LINK/rust-toolchain.toml" | head -n 1)"
  fi
  if [ -n "$TOOLCHAIN_CHANNEL" ]; then
    TARGETS="$(rustup target list --toolchain "$TOOLCHAIN_CHANNEL" --installed 2>/dev/null || true)"
  else
    TARGETS="$(rustup target list --installed 2>/dev/null || true)"
  fi
  if printf '%s\n' "$TARGETS" | grep -qx "aarch64-linux-android"; then
    ok "rustup target: aarch64-linux-android (${TOOLCHAIN_CHANNEL:-default})"
  else
    fail "rustup target: aarch64-linux-android missing (run: rustup target add aarch64-linux-android${TOOLCHAIN_CHANNEL:+ --toolchain $TOOLCHAIN_CHANNEL})"
  fi
else
  fail "rustup: missing"
fi

# 4. Android SDK, platform 37.2, NDK, build-tools & Hermes bundle
ANDROID_SDK="${ANDROID_HOME:-$HOME/Android/Sdk}"
if [ -d "$ANDROID_SDK" ]; then
  ok "Android SDK: $ANDROID_SDK"
  if [ -d "$ANDROID_SDK/platforms/android-37.2" ]; then
    ok "Android SDK platform: android-37.2"
  else
    fail "Android SDK platform: android-37.2 missing under $ANDROID_SDK/platforms (install 'platforms;android-37.2' via Android Studio SDK Manager or sdkmanager)"
  fi
  if [ -d "$ANDROID_SDK/ndk" ] && [ -n "$(ls -A "$ANDROID_SDK/ndk" 2>/dev/null)" ]; then
    ok "Android NDK: $(ls "$ANDROID_SDK/ndk" | tail -n 1)"
  else
    fail "Android NDK: missing under $ANDROID_SDK/ndk"
  fi
  if [ -d "$ANDROID_SDK/build-tools" ] && [ -n "$(ls -A "$ANDROID_SDK/build-tools" 2>/dev/null)" ]; then
    ok "Android build-tools: $(ls "$ANDROID_SDK/build-tools" | tail -n 1)"
  else
    fail "Android build-tools: missing under $ANDROID_SDK/build-tools"
  fi
else
  fail "Android SDK: not found at $ANDROID_SDK"
fi

if [ -x "$CHECKOUT_LINK/scripts/exact.mjs" ] && command -v bun >/dev/null 2>&1; then
  EXACT_ANDROID_CHECK="$(bun "$CHECKOUT_LINK/scripts/exact.mjs" setup --check --platform android 2>&1 || true)"
  if printf '%s\n' "$EXACT_ANDROID_CHECK" | grep -q "^ok .*Hermes bundle (aarch64-linux-android)"; then
    ok "Hermes bundle: aarch64-linux-android installed"
  else
    fail "Hermes bundle: aarch64-linux-android missing (run ./tools/setup-exact.sh)"
  fi
  if printf '%s\n' "$EXACT_ANDROID_CHECK" | grep -q "^ok .*Cargo crates:"; then
    ok "Cargo crates: Exact locked crates cached"
  else
    fail "Cargo crates: Exact locked crates missing (run ./tools/setup-exact.sh)"
  fi
fi

# 5. Linux system libraries (pkg-config)
if command -v pkg-config >/dev/null 2>&1; then
  REQUIRED_PKGS=(wayland-client xkbcommon fontconfig freetype2)
  MISSING_PKGS=()
  for pkg in "${REQUIRED_PKGS[@]}"; do
    if ! pkg-config --exists "$pkg" 2>/dev/null; then
      MISSING_PKGS+=("$pkg")
    fi
  done
  if [ "${#MISSING_PKGS[@]}" -eq 0 ]; then
    ok "Linux pkg-config libs: ${REQUIRED_PKGS[*]}"
  else
    fail "Linux pkg-config libs missing: ${MISSING_PKGS[*]}"
  fi
else
  fail "pkg-config: missing"
fi

# 6. ADB & connected Android device
if command -v adb >/dev/null 2>&1; then
  DEVICE_COUNT="$(adb devices | awk 'NR>1 && $2=="device" {count++} END {print count+0}')"
  if [ "$DEVICE_COUNT" -gt 0 ]; then
    ok "adb: $DEVICE_COUNT device(s) connected"
  else
    if [ "$REQUIRE_DEVICE" -eq 1 ]; then
      fail "adb: no Android device connected (--require-device)"
    else
      warn "adb: no Android device connected (connect USB device with debugging enabled for Android smoke tests)"
    fi
  fi
else
  if [ "$REQUIRE_DEVICE" -eq 1 ]; then
    fail "adb: not found (--require-device)"
  else
    warn "adb: not found"
  fi
fi

exit "$FAILED"

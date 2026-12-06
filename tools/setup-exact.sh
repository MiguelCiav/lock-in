#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
VERSION_FILE="$ROOT_DIR/.exact-version"
EXACT_CACHE_DIR="${EXACT_CACHE_DIR:-$HOME/.cache/lock-in/exact}"
EXACT_REPO_URL="${EXACT_REPO_URL:-https://github.com/expo/exact.git}"
INIT_MODE=0

for arg in "$@"; do
  case "$arg" in
    --init)
      INIT_MODE=1
      ;;
    -h|--help)
      echo "Usage: $0 [--init]"
      echo "  --init  Clone expo/exact (if needed) and write HEAD SHA into .exact-version"
      exit 0
      ;;
    *)
      echo "Unknown option: $arg" >&2
      exit 1
      ;;
  esac
done

# Ensure Bun is available (also check default ~/.bun/bin install path)
if ! command -v bun >/dev/null 2>&1; then
  if [ -x "$HOME/.bun/bin/bun" ]; then
    export PATH="$HOME/.bun/bin:$PATH"
  else
    echo "error: bun is not installed or not on PATH." >&2
    echo "Install Bun with: curl -fsSL https://bun.sh/install | bash" >&2
    exit 1
  fi
fi

mkdir -p "$(dirname "$EXACT_CACHE_DIR")"

if [ "$INIT_MODE" -eq 1 ]; then
  if [ ! -d "$EXACT_CACHE_DIR/.git" ]; then
    echo "Cloning $EXACT_REPO_URL into $EXACT_CACHE_DIR..."
    git clone "$EXACT_REPO_URL" "$EXACT_CACHE_DIR"
  fi
  TARGET_SHA="$(git -C "$EXACT_CACHE_DIR" rev-parse HEAD)"
  printf '%s\n' "$TARGET_SHA" > "$VERSION_FILE"
  echo "Wrote .exact-version: $TARGET_SHA"
else
  if [ ! -f "$VERSION_FILE" ]; then
    echo "error: $VERSION_FILE not found. Run $0 --init first." >&2
    exit 1
  fi
  TARGET_SHA="$(tr -d '[:space:]' < "$VERSION_FILE")"
  if [[ ! "$TARGET_SHA" =~ ^[0-9a-f]{40}$ ]]; then
    echo "error: invalid SHA in $VERSION_FILE: '$TARGET_SHA'" >&2
    exit 1
  fi

  if [ ! -d "$EXACT_CACHE_DIR/.git" ]; then
    echo "Cloning $EXACT_REPO_URL into $EXACT_CACHE_DIR..."
    git clone "$EXACT_REPO_URL" "$EXACT_CACHE_DIR"
  fi

  CURRENT_SHA="$(git -C "$EXACT_CACHE_DIR" rev-parse HEAD 2>/dev/null || true)"
  if [ "$CURRENT_SHA" != "$TARGET_SHA" ]; then
    if ! git -C "$EXACT_CACHE_DIR" cat-file -e "${TARGET_SHA}^{commit}" 2>/dev/null; then
      echo "Fetching $TARGET_SHA from origin..."
      git -C "$EXACT_CACHE_DIR" fetch origin "$TARGET_SHA" || git -C "$EXACT_CACHE_DIR" fetch --all
    fi
    git -C "$EXACT_CACHE_DIR" checkout --detach "$TARGET_SHA"
  fi
fi

# Install JS dependencies in Exact checkout if missing
if [ ! -d "$EXACT_CACHE_DIR/node_modules" ]; then
  echo "Installing Exact node_modules..."
  (cd "$EXACT_CACHE_DIR" && bun install --frozen-lockfile)
fi

# Build core Rust CLI binaries (contract and exact-forma) if missing
if [ ! -x "$EXACT_CACHE_DIR/target/debug/contract" ] || [ ! -x "$EXACT_CACHE_DIR/target/debug/exact-forma" ]; then
  echo "Building Exact CLI tools (contract, exact-forma)..."
  (cd "$EXACT_CACHE_DIR" && cargo build -q --manifest-path "$EXACT_CACHE_DIR/Cargo.toml" -p contract -p exact-forma)
fi

# Local development needs Exact's locked Cargo crates (for web/android offline metadata)
# and the pinned aarch64-linux-android Hermes bundle for TypeScript on Android.
if [ "${CI:-}" != "true" ]; then
  echo "Fetching Exact locked Cargo crates..."
  cargo fetch --locked --manifest-path "$EXACT_CACHE_DIR/Cargo.toml"
  if command -v rustup >/dev/null 2>&1; then
    TOOLCHAIN_CHANNEL=""
    if [ -f "$EXACT_CACHE_DIR/rust-toolchain.toml" ]; then
      TOOLCHAIN_CHANNEL="$(sed -n 's/^channel *= *"\([^"]*\)".*/\1/p' "$EXACT_CACHE_DIR/rust-toolchain.toml" | head -n 1)"
    fi
    if [ -n "$TOOLCHAIN_CHANNEL" ]; then
      TARGETS="$(rustup target list --toolchain "$TOOLCHAIN_CHANNEL" --installed 2>/dev/null || true)"
    else
      TARGETS="$(rustup target list --installed 2>/dev/null || true)"
    fi
    if printf '%s\n' "$TARGETS" | grep -qx "aarch64-linux-android"; then
      echo "Ensuring aarch64-linux-android Hermes bundle..."
      cargo run --locked --manifest-path "$EXACT_CACHE_DIR/vendor/ibex/crates/hermes-lean-sys-installer/Cargo.toml" -- --target aarch64-linux-android
    fi
  fi
fi

# Create .exact/checkout symlink
mkdir -p "$ROOT_DIR/.exact"
ln -sfn "$EXACT_CACHE_DIR" "$ROOT_DIR/.exact/checkout"

# Initialize internal links via exact.mjs
(cd "$ROOT_DIR" && bun exact.mjs --help >/dev/null)

echo "Exact setup complete: $TARGET_SHA -> $ROOT_DIR/.exact/checkout"

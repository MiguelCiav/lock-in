# Rigor — Exact Scaffolding (Local-First, Linux & Android)

*   **Author:** Miguel Ciavato
*   **Status:** Implemented
*   **Date:** 2026-12-04

--------------------------------------------------------------------------------

## Overview

This document defines the technical scaffolding for **Rigor** on **Expo Exact** (`expo/exact`: Contract + TypeScript + `app.forma`) targeting **Linux** and **Android** in strictly local-first mode.

The scaffolding establishes a reproducible toolchain environment, feature-by-feature modular boundaries, a sync-ready SQLite persistence core, the **Turquesa Terminal** theme (`DESIGN.md`), and a fast CI check pipeline. Once this foundation is verified end-to-end on Linux and on a physical Android phone over USB, every feature from [`docs/features/`](../features/README.md) can be built incrementally without rewriting core infrastructure.

## The Problem

At project start, the repository contained only the design system (`DESIGN.md` and `design/turquesa-terminal.html`) and 32 functional specification documents inherited from Memorigi Web under `features/`. There was no initialized Exact project, no pinned framework dependency, no database layer, no tests, and no CI.

Starting feature implementation directly without solving the scaffolding first introduces four blockers:

1. **Directory collision:** The root `features/` folder was occupied by `.md` specifications, whereas Exact's `feature-sources` pattern organizes code modules under `features/<module>/`.
2. **Pre-1.0 framework instability:** `expo/exact` is consumed via a local checkout linked at `.exact/checkout`, not a standard npm package. Without pinning an exact commit SHA and verifying system prerequisites (Bun, Android SDK/NDK, Rust targets, Linux libraries), local and CI builds diverge or break on upstream `main` changes.
3. **Coupling between views and persistence:** In Rigor, the same domain entities appear across multiple views (`bandeja`, `hoy`, `próximo`, `registro`, `listas`), and navigation chrome differs between Linux (a fixed sidebar with root destinations and `LISTAS`) and Android (a gesture-driven Hub + full-screen `ModuleSheet` architecture launching into `bandeja`; see [`mobile-hub-navigation.md`](./mobile-hub-navigation.md)). Without a single SQLite core and canonical routes decoupled from platform chrome, each feature duplicates connections, migrations, and routing logic.
4. **Early debt against future sync:** Although user accounts and cloud sync are out of scope in this stage, choosing non-transactional storage (JSON files) or a schema without client-generated stable IDs and tombstones would force a full data-layer rewrite when sync is added.

The solution builds a minimal, executable, and verified baseline: relocate specs to `docs/features/`, pin `expo/exact` in `.exact-version` with setup and `doctor` scripts, centralize SQLite in `core/db`, build an empty navigation shell styled with `app.forma` + `JetBrains Mono`, verify device persistence via `ui_state`, and gate changes with fast GitHub Actions checks.

## Goals

*   **Clean separation between docs and source code:** Relocate the 32 specification files to [`docs/features/`](../features/README.md) so root `features/` is reserved exclusively for Exact modules (`ui.contract`, `data.ts`, and tests).
*   **Reproducible, diagnosable toolchain:** Provide [`.exact-version`](../../.exact-version) (pinned `expo/exact` commit SHA) and setup/diagnostic scripts (`doctor`) that verify Bun, `.exact/checkout`, Android SDK (`android-37.2`)/NDK, `aarch64-linux-android` Rust target, Hermes bundle, Cargo crates, `adb`, and Linux system libraries.
*   **Incremental modular baseline:** Wire Exact's `feature-sources` pattern ([`app.contract`](../../app.contract), [`app.ts`](../../app.ts), [`app.contract.d.ts`](../../app.contract.d.ts)) to a single SQLite core ([`core/db/client.ts`](../../core/db/client.ts)) with versioned migrations using `db.transaction([...])` and sync-ready conventions (UUIDv7, Unix ms UTC, `created_at`/`updated_at`/`deleted_at`, partial `UNIQUE` indexes).
*   **Visual identity from day one:** Configure [`app.forma`](../../app.forma) to match [`DESIGN.md`](../../DESIGN.md) (dark and light modes, Material 3-compatible `AccentColor`, and root `accent-color` on Linux) with bundled `JetBrains Mono` (`400` and `700`) declared in [`app.contract`](../../app.contract).
*   **Fast, deterministic CI:** Configure GitHub Actions ([`ci.yml`](../../.github/workflows/ci.yml)) to run `bun run check:fast` (`bun test`, `contract build`, `contract types --check`, and `forma check .`) using Rust binary caching keyed by `hash(.exact-version)`.
*   **End-to-end verification on both targets:** Verify CI checks pass, `bun exact.mjs linux` + `test linux` pass, and the Android APK builds and runs on a physical USB phone with `adb reverse` live-reload and `ui_state` persistence across cold restarts.

## Non-Goals

*   Implementing user accounts, authentication (OAuth, Magic Link, desktop SSO), or user profiles.
*   Implementing cloud sync, remote backends, sync outboxes, or conflict resolution.
*   Implementing subscriptions, PayPal billing, plan quotas, or `email-tasks` integration.
*   Shipping Web as a product target (`bun exact.mjs web` is used solely as a local live-reload server for Android development).
*   Building Android APKs or native Linux binaries inside GitHub Actions at this stage.
*   Implementing full domain entities (tasks, lists, groups, headings, subtasks, tags, or recurrence) beyond core infrastructure and the shell's `ui_state` table.

## Open Questions

*   **Native `sqlite.open` support under Android live-reload (`--url`):** Confirm during physical device testing that `bun exact.mjs android --run --url http://127.0.0.1:<port>` executes the `sqlite.open` grant against the phone's native SQLite rather than degrading. *(Note: the [`.exact-version`](../../.exact-version) SHA is pinned at `65ec8121a7bfd39fd3371753cdd40ee255a034d1`, and the local toolchain including Android SDK `37.2`, NDK `27.1.12297006`, Hermes bundle, and Linux libraries has been validated via [`tools/doctor.sh`](../../tools/doctor.sh)).*

## Critical User Journeys (CUJs)

### CUJ 1: Local environment initialization and diagnostics

*   **Given**: A Linux workstation with the `rigor` repository cloned, `rustc`/`cargo`, `adb`, and Android SDK installed, without Bun or `expo/exact` linked.
*   **When**: The developer runs the setup script and `doctor` check.
*   **Then**: The script checks/finds Bun, clones or updates `expo/exact` to the exact commit in `.exact-version`, links `.exact/checkout`, fetches crates/Hermes for local development, and fails with a non-zero exit code naming any missing mandatory prerequisite (NDK, SDK `37.2`, Android Rust target, Linux libs, or `adb` device when `--require-device` is set).

### CUJ 2: Linux build and automated contract tests

*   **Given**: The local environment passes `doctor` and the empty navigation shell is wired to `core/db` and `app.forma`.
*   **When**: The developer runs the composite Linux verification command (`contract build`, `forma check`, `bun exact.mjs linux`, and `bun exact.mjs test linux`).
*   **Then**: Contract compiles with zero errors (`[]`), `app.contract.d.ts` matches source signatures, `forma check .` reports zero contrast or token errors, the Linux binary builds, and contract tests verify route switching and SQLite persistence across reloads.

### CUJ 3: Android USB build, live-reload, and SQLite persistence

*   **Given**: A physical Android phone connected over USB with USB debugging enabled and visible in `adb devices`.
*   **When**: The developer builds and installs the APK, starts the `adb reverse` tunnel with the local reload server, dismisses the initial `bandeja` module to the Hub, opens a different view (e.g. `próximo`) from the Hub smart-view bar, force-closes the app, and reopens it.
*   **Then**: The app renders with **JetBrains Mono** and the **Turquesa Terminal** theme (Material 3 aligned with `AccentColor`), reopens directly on the last route persisted in the device's `ui_state` SQLite table, and reloads edits to `.contract` without rebuilding the APK.

### CUJ 4: Fast CI gate on contract or theme changes

*   **Given**: A push or pull request on GitHub modifying a `.contract`, `data.ts`, or `app.forma` file with the `expo/exact` CLI cache populated for `.exact-version`.
*   **When**: The GitHub Actions workflow runs.
*   **Then**: The runner restores compiled CLI binaries from `actions/cache`, runs `bun run check:fast`, and fails in under a minute if there is a type mismatch between `.contract` and `data.ts` or a contrast failure in `app.forma`.

## Technical Plan (Architecture)

The architecture divides the repository into four strict layers: **root Exact composition**, **feature modules (`features/`)**, **shared core (`core/`)**, and **environment/CI tooling (`tools/` and `.github/`)**. The 32 inherited Memorigi Web specifications live under [`docs/features/`](../features/README.md) to avoid colliding with Exact source code.

### 1. Target Directory Structure

```text
rigor/
├── .exact-version                # Pinned expo/exact commit SHA (65ec8121...)
├── .exact/                       # Gitignored: symlink checkout -> local expo/exact
├── .github/workflows/ci.yml      # Fast CI: check:fast with cache keyed by .exact-version
├── exact.mjs                     # Root Exact launcher (seed, commit, and .exact/checkout)
├── DESIGN.md                     # Turquesa Terminal design system
├── AGENTS.md                     # Repository architecture and Exact agent guide
├── app.json                      # Exact manifest (host.linux.window, host.android, userInterfaceStyle)
├── app.forma                     # Brand tokens, light-dark(), family.mono
├── app.contract                  # Root entry: font declarations, routes nav, mounts Shell
├── app.contract.d.ts             # Generated by `contract types` (Contract <-> TS seam)
├── app.ts                        # Global composition of `Sources` and `grants`
├── package.json                  # Composite scripts (`check:fast`, `check:linux`, `dev:android`)
├── assets/
│   └── fonts/                    # JetBrainsMono-Regular.ttf (400), Bold.ttf (700), and OFL.txt
├── core/
│   ├── db/
│   │   ├── client.ts             # Single SQLite opener (WeakMap) + automatic migrations
│   │   ├── migrations.ts         # Idempotent runner via db.transaction() (_schema_migrations + user_version)
│   │   └── migrations/
│   │       └── 001_init.ts       # Real `ui_state` table + migration log table
│   └── domain/
│       ├── id.ts                 # createUuidV7 and isValidUuidV7 (RFC 9562, deterministic)
│       └── routes.ts             # Canonical destinations: hub | inbox | today | upcoming | lists | logbook
├── features/
│   └── shell/                    # First structural module (Linux/Android chrome + ui_state)
│       ├── ui.contract           # Linux sidebar (>=720px or width 0) and Android Hub + ModuleSheet (<720px)
│       └── data.ts               # Pick<Sources, 'loadUiState' | 'saveActiveRoute'> + shellGrants
├── tests/
│   ├── shell.test.contract       # E2E Contract tests (9 Linux + 3 Android) for navigation & ui_state
│   └── core.test.ts              # Unit tests (`bun test`) for core/domain and core/db
├── tools/                        # Ignored by Exact build staleness checks
│   ├── setup-exact.sh            # Checks Bun, clones expo/exact at SHA, builds CLI, Cargo/Hermes, symlink
│   ├── doctor.sh                 # Verifies local toolchain (SDK 37.2, NDK, Hermes, rustup, adb, Linux libs)
│   └── android-live.sh           # Starts `adb reverse`, local web loop, and `android --run`
├── design/
│   └── turquesa-terminal.html    # Interactive visual reference (referenced by DESIGN.md)
└── docs/
    ├── features/                 # 32 Memorigi Web functional specs (read-only reference)
    └── designs/                  # Formal design documents (EGM) + SITEMAP.md
```

> Note on [`tools/`](../../tools/setup-exact.sh): Exact ignores `tools/` and `.exact/` when checking build staleness, so editing setup or diagnostic scripts never triggers unnecessary rebuilds.

### 2. Modular Composition (`feature-sources`) and Data Flow

Each future feature lives in `features/<name>/` with its own `ui.contract` and `data.ts`. The Exact compiler validates the full seam at build time:

```text
  features/<feat>/ui.contract            app.contract (font + routes + Shell)
  (shapes, resources, mutations)  ──────▶  use Shell from "./features/shell/ui.contract"
                │                                         │
                └──────────▶ `contract types` ────────────┘
                                     │
                                     ▼
                             app.contract.d.ts
                        (Sources, Result<K>, Answer)
                                     │
          ┌──────────────────────────┴──────────────────────────┐
          ▼                                                     ▼
  features/<feat>/data.ts                                   app.ts
  Pick<Sources, '...'> + grants  ─── spread + join ───▶  sources & grants
          │
          ▼
     core/db/client.ts  ──▶  SQLite (`app:/data/rigor.db`)
```

- **[`app.ts`](../../app.ts) contract:** [`app.ts`](../../app.ts) is the sole entry point where Exact reads `export const grants`. Each feature exports its grant string constant (e.g., `shellGrants = DB_GRANT`) and its typed handler subset (`Pick<Sources, ...>`); [`app.ts`](../../app.ts) spreads all handlers into `sources` and joins grants in a literal array (`[shellGrants].join('\n')`).
- **Build-time validation:** Missing a source implementation or returning an extra field absent from the Contract `shape` fails `bun exact.mjs contract build app.contract --json --errors-only` immediately.
- **Exact runtime constraints:** [`app.ts`](../../app.ts) and `core/` run inside Hermes on native hosts (no Node `fs`, no DOM, no `Date.now()`, no `Math.random()`). Any timestamp required by [`migrations.ts`](../../core/db/migrations.ts) or UUIDv7 generation must be passed explicitly from Contract (`clock.epochAtZero + performanceNow()`) or the host runtime.

### 3. Platform-Decoupled Navigation (Linux & Android)

[`app.contract`](../../app.contract) declares `routes nav` with `hub "/"` as root and the 5 module child routes (`inbox`, `today`, `upcoming`, `lists`, `logbook`), avoiding `if page == ...` switching to prevent `lower-screen-by-state`. `App` passes `nav`, `userNavigated`, `onOpenRoute`, `onBootRoute`, `onDismissModule`, and `onFollow` to [`features/shell/ui.contract`](../../features/shell/ui.contract), which renders the platform-appropriate chrome (detailed further in [`mobile-hub-navigation.md`](./mobile-hub-navigation.md)):

| Canonical Route | `app.contract` Path | Linux (`>= 720px` or `width == 0`, `14.75rem` / `236px` sidebar) | Android (`< 720px`, Hub + full-screen `ModuleSheet`) |
| :--- | :--- | :--- | :--- |
| `hub` | `/` | Not rendered directly; falls back to `hoy` | Base Hub (`mobile-hub`) with Search/Settings, 4 smart-view buttons, `LISTAS` grid, and `+` FAB |
| `inbox` | `/inbox` | Root item `bandeja` | Full-screen `ModuleSheet` (`DEFAULT_MOBILE_ROUTE`, opened over `hub` on fresh launch) |
| `today` | `/today` | Root item `hoy` (`DEFAULT_ROUTE`) | Full-screen `ModuleSheet` opened from Hub smart-view button `hoy` |
| `upcoming` | `/upcoming` | Root item `próximo` | Full-screen `ModuleSheet` opened from Hub smart-view button `próximo` |
| `lists` | `/lists` | `LISTAS` section (`listas`) in sidebar | Full-screen `ModuleSheet` opened from Hub list tile (`hub-list-personal`) |
| `logbook` | `/logbook` | Root item `registro` | Full-screen `ModuleSheet` opened from Hub smart-view button `registro` |

Future detail routes will use `navigationSplit="split"` on wide Linux windows and stacked navigation on Android; mobile module sheets use `navigationPresentation="fullscreen"` with `navigationBar="none"` and downward pull-to-dismiss gestures.

### 4. SQLite Core (`core/db`) and Sync-Ready Invariants

A single entry point in [`core/db/client.ts`](../../core/db/client.ts) manages opening `app:/data/rigor.db` (grant `sqlite.open app:/data/rigor.db`). Exact's SQLite host configures `WAL` and `foreign_keys` automatically and restricts app-level SQL PRAGMAs to `user_version` and schema inspection; it also disallows manual `BEGIN`/`COMMIT`/`ROLLBACK`, so all multi-statement writes use `db.transaction([...])`:

1. Connection caching per `Storage` instance via `WeakMap`.
2. Idempotent pending-migration execution in [`core/db/migrations.ts`](../../core/db/migrations.ts) comparing `PRAGMA user_version` against `_schema_migrations` inside `db.transaction(commands)`.

#### Initial Schema (`001_init`)

Defined in [`core/db/migrations/001_init.ts`](../../core/db/migrations/001_init.ts):

```sql
CREATE TABLE IF NOT EXISTS _schema_migrations (
  version     INTEGER PRIMARY KEY,
  name        TEXT NOT NULL,
  applied_at  INTEGER NOT NULL
);

-- Strictly local table (non-syncable) used by the shell and device smoke test
CREATE TABLE IF NOT EXISTS ui_state (
  key         TEXT PRIMARY KEY,
  value       TEXT NOT NULL,
  updated_at  INTEGER NOT NULL
);
```

#### Mandatory Invariants for Future Syncable Domain Tables

Every business table added by future features (`groups`, `lists`, `headings`, `tasks`, `subtasks`, `tags`) must enforce four invariants from its first migration:

- **Primary key:** `id TEXT PRIMARY KEY` using client-generated **UUIDv7** ([`createUuidV7`](../../core/domain/id.ts#L13)), time-ordered to avoid B-tree fragmentation in SQLite.
- **Timestamps:** `created_at INTEGER NOT NULL`, `updated_at INTEGER NOT NULL` in Unix milliseconds UTC.
- **Soft deletes (tombstones):** `deleted_at INTEGER` (`NULL` when active), preserving deletion history for future sync.
- **Tombstone-safe uniqueness:** Business uniqueness constraints use partial unique indexes (`CREATE UNIQUE INDEX ... WHERE deleted_at IS NULL`).

### 5. Theme (`app.forma`) and Bundled `JetBrains Mono`

[`app.forma`](../../app.forma) defines all tokens from [`DESIGN.md`](../../DESIGN.md) as `light-dark(...)` pairs:

- `AccentColor = light-dark(#006B66, #007872)` (Android Material 3 seed; ≥ 5.34:1 contrast against `#FFFFFF`).
- `brand.fill`, `ink.on-brand`, `accent.text`, `surface.page`, `surface.card`, `surface.bar`, `surface.sidebar`, `line.hairline`, `border.checkbox`, `text.primary`, `text.muted`, `status.overdue`, `status.warn`.
- `family.mono = "JetBrains Mono", monospace` declared in [`app.contract`](../../app.contract#L1-L3) using [`assets/fonts/JetBrainsMono-Regular.ttf`](../../assets/fonts/JetBrainsMono-Regular.ttf) (`400`) and [`assets/fonts/JetBrainsMono-Bold.ttf`](../../assets/fonts/JetBrainsMono-Bold.ttf) (`700`).
- In [`features/shell/ui.contract`](../../features/shell/ui.contract#L217-L219), the root `main` container sets `navigationKey="${top(nav).id}"`, `navigate=onFollow`, `accent-color="AccentColor"`, `background-color="surface.page"`, `color="text.primary"`, and `font-family="family.mono"` so painted Linux host controls adopt the brand accent.

### 6. Local Environment, Android USB, and CI/CD Workflow

```text
  Local (Linux)                              GitHub Actions (PR / push to main)
  ──────────────────────────                 ──────────────────────────────────
  tools/setup-exact.sh                       actions/checkout
    ├─ reads .exact-version (SHA)              ├─ reads .exact-version (SHA)
    ├─ clones/pins expo/exact                  ├─ actions/cache (key: exact-tools-linux-<SHA>)
    ├─ bun install + cargo build CLI           │    ├─ hit: restores binaries
    ├─ if CI!=true: cargo fetch + Hermes       │    └─ miss: bun install + cargo build CLI
    └─ symlinks .exact/checkout                └─ bun run check:fast
                                                    ├─ bun test tests/core.test.ts
  tools/doctor.sh                                   ├─ contract build --json --errors-only
    └─ checks Bun, Exact, SDK 37.2, NDK,            ├─ contract types --check
       Hermes, crates, aarch64, adb, libs           └─ forma check .

  tools/android-live.sh
    ├─ adb reverse tcp:8765 tcp:8765
    ├─ bun exact.mjs web --port 8765 (server only)
    └─ bun exact.mjs android --run --url http://127.0.0.1:8765/
```

- **Linux build + test:** [`package.json`](../../package.json) defines `check:linux` (`bun exact.mjs linux && bun exact.mjs test linux tests/shell.test.contract`) so contract tests never run against a stale Linux binary.
- **[`.gitignore`](../../.gitignore) policy:** Ignores `.exact/`, `node_modules/`, native build outputs (`target/`, `build/`, `dist/`, `*.apk`, `*.aab`, `.gradle/`, `android/`, `linux/`), and temporary `.db` files while tracking [`.exact-version`](../../.exact-version), [`exact.mjs`](../../exact.mjs), [`app.contract.d.ts`](../../app.contract.d.ts), and `tools/`.

## Alternatives Considered

### Alternative A: Shipping Web as a product target alongside Android

*   **Pros**: Allows testing UI changes directly in a browser without compiling a native Linux binary and broadens reach to any browser device.
*   **Cons**: Forces maintaining visual parity, web accessibility (`verify web`), browser routing, and browser storage as a supported product, doubling QA surface when the target product is Linux desktop + Android mobile.
*   **Reason for Rejection**: *Rejected by author:* Initial mention was a typo; product targets are Linux and Android. Web remains strictly a local live-reload development server for Android (`bun exact.mjs web` + `android --run --url`).

### Alternative B: Local persistence via JSON files (`storage.fs` + `atomicWriteFile`)

*   **Pros**: Simpler day-one setup without writing SQL or migrations.
*   **Cons**: Read-then-`atomicWriteFile` is non-transactional, loads entire collections into memory for cross-view queries (`hoy`, `próximo`, `registro`, search), and forces a full rewrite when subtasks, tags, accounts, or sync arrive.
*   **Reason for Rejection**: *Rejected by author:* The local schema must be ready to grow into accounts and sync; SQLite with versioned migrations prevents a future rewrite.

### Alternative C: Managing `expo/exact` as a Git submodule or tracking `main` unpinned

*   **Pros**: A submodule uses native Git tooling without extra scripts; tracking `main` pulls upstream fixes on `git pull`.
*   **Cons**: Submodules add Git friction (`--recursive`, detached HEAD states) and pull Exact's entire tree into repository searches. Tracking `main` on a pre-1.0 framework breaks CI and causes local/CI drift.
*   **Reason for Rejection**: *Rejected by author:* Pinning an explicit commit SHA in `.exact-version` with `tools/setup-exact.sh` and the gitignored `.exact/checkout` symlink avoids both problems.

### Alternative D: Building Android APK and native Linux binary on every CI push

*   **Pros**: Catches native compilation regressions (NDK, Gradle, Wayland/Vulkan libs) automatically on every PR.
*   **Cons**: Multiplies CI runtime and maintenance overhead at the scaffolding stage, while still being unable to run `verify android` without a physical USB device.
*   **Reason for Rejection**: *Rejected by author:* Initial CI is scoped to fast checks for contract, types, and theme (`contract build`, `contract types --check`, `forma check`).

### Alternative E: Obtaining Exact CLI binaries in CI via `setup --platform web` or a GHCR Docker image

*   **Pros**: `setup --platform web` skips installing Rust if a matching prebuilt exists; a GHCR Docker image avoids 7-day cache eviction.
*   **Cons**: `expo/exact` does not publish GitHub Releases, so prebuilt availability for an arbitrary SHA is not guaranteed; maintaining a GHCR image adds an extra workflow and artifact whenever `.exact-version` changes.
*   **Reason for Rejection**: *Rejected by author:* Compiling the Rust CLI tools from the pinned checkout and caching them in `actions/cache` keyed by `hash(.exact-version)` works for any pinned SHA.

### Alternative F: Keeping the 32 specs in root `features/` and nesting the Exact app under `app/`

*   **Pros**: Avoids moving documentation or rewriting relative links in existing spec files.
*   **Cons**: Adds an extra directory level (`app/`) to every Exact command, CI path, and `DESIGN.md` external reference.
*   **Reason for Rejection**: *Rejected by author:* Since the existing files are pure documentation, relocating them to `docs/features/` keeps root `features/` aligned with Exact's flat convention.

### Alternative G: Empty folder scaffolding or a throwaway `smoke_test` SQLite table

*   **Pros**: Fewer initial files without `features/shell/` or `ui_state`.
*   **Cons**: Empty folders do not prove that `app.contract` ↔ `app.contract.d.ts` ↔ `data.ts` ↔ SQLite compiles and boots on Linux and Android; a temporary `smoke_test` table in migration `001` permanently pollutes schema history.
*   **Reason for Rejection**: *Rejected during review:* Adopted a minimal shell wired to the real `ui_state` table to validate on-device persistence without throwaway migrations.

--------------------------------------------------------------------------------

## Non-Functional Requirements

*   **Build reproducibility and determinism:** Local and CI environments must run the exact `expo/exact` commit SHA from [`.exact-version`](../../.exact-version), and data-layer code ([`app.ts`](../../app.ts), `core/`) must never call `Date.now()` or `Math.random()` so Exact's deterministic virtual test clock remains intact.
*   **Local data integrity:** SQLite operations run under Exact host-managed `WAL` and `foreign_keys`, with atomic migrations executed via `db.transaction([...])` and recorded in `_schema_migrations` to prevent partial states after abrupt mobile kills.
*   **CI latency:** With a warm `actions/cache` for [`.exact-version`](../../.exact-version), the CI job must finish `bun run check:fast` in under 60 seconds.
*   **Accessibility and contrast:** [`app.forma`](../../app.forma) must pass `forma check .` with zero contrast warnings (`forma-contrast`), maintaining ≥ 4.5:1 for text and ≥ 5.3:1 for `AccentColor` on `#FFFFFF`. Decorative terminal glyphs (`_`) must carry `aria-hidden=true`.
*   **Security and privacy:** No personal data or secrets are committed to Git; local `.db` files and `.exact/` remain excluded via [`.gitignore`](../../.gitignore).

--------------------------------------------------------------------------------

### Additional Resources

*   [`DESIGN.md`](../../DESIGN.md) — **Turquesa Terminal** design system and base `app.forma` mapping.
*   [`design/turquesa-terminal.html`](../../design/turquesa-terminal.html) — Interactive visual reference (Linux + Android, dark/light, sticker sheet).
*   [`docs/features/`](../features/README.md) — 32 Memorigi Web functional specifications.
*   [`docs/designs/SITEMAP.md`](./SITEMAP.md) — Index of project design documents.
*   `expo/exact` (`docs/start-here.md`, `docs/recipes/feature-sources.md`, `docs/recipes/forma.md`, `docs/recipes/theme.md`, `docs/recipes/symbols.md`).

### Future Improvements

*   **Native CI builds:** Add a nightly or manual (`workflow_dispatch`) workflow that compiles the Android APK and Linux binary to catch native regressions without slowing down every PR.
*   **Sync and accounts layer:** Add an outbox/sync table and authentication on top of the UUIDv7, `updated_at`, and `deleted_at` schema once core local features are complete.
*   **Automated `verify android` coverage:** Evaluate a dedicated emulator or attached device runner if PR volume grows.

--------------------------------------------------------------------------------

## Detailed Implementation Plan

Implementation is divided into **4 incremental phases**, each ending with a verifiable checkpoint to keep the repository in a working state throughout.

### Target Files to Create/Modify

#### Phase 1: Documentation Relocation & Exact Environment Bootstrap

##### 1. `features/` → [`docs/features/`](../features/README.md) (Move)

*   **Type / Scope**: Feature specifications (32 Markdown files across [`docs/features/README.md`](../features/README.md) and subdirectories `01-autenticacion-y-acceso/`, `02-navegacion-y-vistas-principales/`, `03-organizacion-listas-y-grupos/`, `04-tareas-y-edicion/`, `05-gestos-ux-microinteracciones-y-atajos/`, `06-configuracion-y-cuenta/`, `07-integraciones-y-web-vs-movil/`).
*   **Proposed Changes**: Move `features/` to `docs/features/` via `git mv features docs/features` to preserve history and reserve root `features/` exclusively for Exact modules.

##### 2. [`docs/features/README.md`](../features/README.md) (Modify)

*   **Type / Scope**: Documentation index.
*   **Proposed Changes**: Rewrite the 31 legacy absolute links (`file:///home/miguel-ciavato/Documents/agy/memorigi/...`) to relative paths (`./01-autenticacion-y-acceso/...`) so links resolve on any machine.

##### 3. [`.gitignore`](../../.gitignore) (Create)

*   **Type / Scope**: Git configuration.
*   **Proposed Changes**: Ignore `.exact/` (`.exact/checkout` symlink and Exact scratch state), `node_modules/`, native build outputs and generated host dirs (`target/`, `build/`, `dist/`, `*.apk`, `*.aab`, `.gradle/`, `android/`, `linux/`), local SQLite files (`*.db`, `*.db-wal`, `*.db-shm`), and OS/editor files (`.DS_Store`, `*.log`). Keep [`.exact-version`](../../.exact-version), [`exact.mjs`](../../exact.mjs), [`app.contract.d.ts`](../../app.contract.d.ts), and `tools/` tracked in Git.

##### 4. [`.exact-version`](../../.exact-version) (Create — Phase 0 Bootstrap)

*   **Type / Scope**: Framework version pin.
*   **Proposed Changes**: Single-line file storing the full 40-character commit SHA (`65ec8121a7bfd39fd3371753cdd40ee255a034d1`) of `expo/exact`, read by [`tools/setup-exact.sh`](../../tools/setup-exact.sh) and [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml). Initialized via `./tools/setup-exact.sh --init` (clones `https://github.com/expo/exact.git`, records `HEAD` SHA).

##### 5. [`exact.mjs`](../../exact.mjs) (Create)

*   **Type / Scope**: Root Exact launcher (tracked in Git).
*   **Proposed Changes**: Standard launcher generated by `exact new` (with local fallback `seed = "../../../.cache/rigor/exact"` and `commit = "65ec8121a7bfd39fd3371753cdd40ee255a034d1"`) that prioritizes `EXACT` / `.exact/checkout` and delegates all `bun exact.mjs <cmd>` invocations to the pinned checkout.

##### 6. [`tools/setup-exact.sh`](../../tools/setup-exact.sh) (Create)

*   **Type / Scope**: Local & CI provisioning script (executable Bash).
*   **Proposed Changes**: Checks for `bun` on `PATH` or `$HOME/.bun/bin` (if missing, exits `1` and prints the official install command). Supports `--init` for initial bootstrap or reads [`.exact-version`](../../.exact-version) normally, clones/checks out `https://github.com/expo/exact.git` at `EXACT_CACHE_DIR` (default `~/.cache/rigor/exact`) using `git checkout --detach <SHA>`, installs `node_modules` inside `EXACT_CACHE_DIR` (`bun install --frozen-lockfile`), builds the Rust CLI tools (`contract` and `exact-forma`) if absent, and when `CI != "true"` runs `cargo fetch --locked` and installs the `aarch64-linux-android` Hermes bundle when the Android Rust target is installed. Finally creates the `.exact/checkout` symlink to `EXACT_CACHE_DIR` and runs `bun exact.mjs --help` to initialize internal links.

##### 7. [`tools/doctor.sh`](../../tools/doctor.sh) (Create)

*   **Type / Scope**: Environment diagnostics script (executable Bash).
*   **Proposed Changes**: Verifies mandatory prerequisites (exiting `1` if any fail): `bun --version`, `.exact/checkout` existence and exact SHA match against `.exact-version`, `rustc` and `cargo`, `rustup target list --installed` containing `aarch64-linux-android`, `${ANDROID_HOME:-$HOME/Android/Sdk}` containing `platforms/android-37.2`, NDK, and `build-tools`, Hermes bundle (`aarch64-linux-android`) and cached Cargo crates via `exact.mjs setup --check --platform android`, and Linux `pkg-config` packages (`wayland-client`, `xkbcommon`, `fontconfig`, `freetype2`). Also checks `adb devices`: emits a warning to `stderr` with exit `0` when no phone is connected, or exits `1` if invoked with `--require-device`.

*   **Phase 1 Checkpoint:** `./tools/setup-exact.sh --init` (or without flag once [`.exact-version`](../../.exact-version) is set) and `./tools/doctor.sh` exit `0`, and `git status` shows `docs/features/` with no remaining specs in `features/`.

---

#### Phase 2: Manifests, Typography & Theme (`app.forma`)

##### 8. [`app.json`](../../app.json) (Create)

*   **Type / Scope**: Exact application manifest.
*   **Proposed Changes**: Declare `$schema: ".exact/checkout/scripts/app.schema.json"`, `name: "Rigor"`, `id: "com.rigor.app"`, `userInterfaceStyle: "dark"`, `host.linux.window` with initial size `1024x700` and minimum `720x500` (matching [`DESIGN.md`](../../DESIGN.md)), `host.android: {}`, and `deploy.store.linux: "0"`.

##### 9. [`package.json`](../../package.json) (Create)

*   **Type / Scope**: Repository script manifest.
*   **Proposed Changes**: Set `"name": "rigor"`, `"private": true`, `"dependencies": {}` (internal packages are resolved by `exact.mjs` through `.exact/checkout`), and define composite scripts:
    *   `setup`: `./tools/setup-exact.sh`
    *   `doctor`: `./tools/doctor.sh`
    *   `types:gen`: `bun exact.mjs contract types app.contract -o app.contract.d.ts`
    *   `check:fast`: `bun test tests/core.test.ts && bun exact.mjs contract build app.contract --json --errors-only && bun exact.mjs contract types --check app.contract && bun exact.mjs forma check .`
    *   `check:linux`: `bun exact.mjs linux && bun exact.mjs test linux tests/shell.test.contract`
    *   `dev:android`: `./tools/android-live.sh`

##### 10. [`assets/fonts/JetBrainsMono-Regular.ttf`](../../assets/fonts/JetBrainsMono-Regular.ttf), [`assets/fonts/JetBrainsMono-Bold.ttf`](../../assets/fonts/JetBrainsMono-Bold.ttf), and [`assets/fonts/OFL.txt`](../../assets/fonts/OFL.txt) (Create)

*   **Type / Scope**: Font assets (JetBrains Mono `v2.304`, SIL OFL-1.1 license).
*   **Proposed Changes**: Bundle only weights `400` (Regular) and `700` (Bold) defined in [`DESIGN.md`](../../DESIGN.md) alongside [`OFL.txt`](../../assets/fonts/OFL.txt) as required by OFL-1.1, declared in [`app.contract`](../../app.contract#L1-L3) to keep APK size small and provide consistent font family and weights across Android and Linux without relying on system fonts.

##### 11. [`app.forma`](../../app.forma) (Create)

*   **Type / Scope**: Exact brand token file.
*   **Proposed Changes**: Define `forma brand` with `family.mono = "JetBrains Mono", monospace` and the exact 14 `light-dark(...)` tokens below (setting `pair=` only on text/ink tokens ≥ 4.5:1; UI borders like `border.checkbox` — 3.69:1 on `#080D0E` — and surfaces omit `pair=`):

| Token | Light | Dark | `pair=` |
| :--- | :--- | :--- | :--- |
| `AccentColor` | `#006B66` | `#007872` | *(checked against `#FFFFFF` by Exact)* |
| `brand.fill` | `#0A1416` | `#20E0CC` | — |
| `ink.on-brand` | `#20E0CC` | `#071012` | `pair=brand.fill` |
| `accent.text` | `#006B66` | `#20E0CC` | `pair=surface.page` |
| `surface.page` | `#F0F5F5` | `#080D0E` | — |
| `surface.card` | `#FAFDFD` | `#101719` | — |
| `surface.bar` | `#E5EFEF` | `#0C1214` | — |
| `surface.sidebar` | `#E5EFEF` | `#0B1012` | — |
| `line.hairline` | `#C4D6D6` | `#1E2B2E` | — |
| `border.checkbox` | `#526B6E` | `#567073` | — |
| `text.primary` | `#0A1416` | `#E1F0EF` | `pair=surface.page` |
| `text.muted` | `#455B5E` | `#829C9E` | `pair=surface.page` |
| `status.overdue` | `#B8252A` | `#FF6B6B` | `pair=surface.page` |
| `status.warn` | `#855100` | `#F5B841` | `pair=surface.page` |

##### 12. [`DESIGN.md`](../../DESIGN.md) (Modify)

*   **Type / Scope**: Design system documentation.
*   **Proposed Changes**: Sync the `forma brand` block under `Exact Platform Mapping (Android & Linux)` by adding `surface.sidebar` and `border.checkbox` so it matches [`app.forma`](../../app.forma).

*   **Phase 2 Checkpoint:** `bun exact.mjs forma check .` exits `0` with no `forma-contrast` warnings or missing tokens/fonts.

---

#### Phase 3: Shared Core (`core/`), Modular Shell (`features/shell/`), and Tests

##### 13. [`core/domain/routes.ts`](../../core/domain/routes.ts) (Create)

*   **Type / Scope**: Shared TypeScript domain module.
*   **Proposed Changes**: Define `type AppRoute = 'hub' | 'inbox' | 'today' | 'upcoming' | 'lists' | 'logbook'`, `VALID_ROUTES` (including `'hub'`), `const DEFAULT_ROUTE: AppRoute = 'today'` (Desktop Linux), `const DEFAULT_MOBILE_ROUTE: AppRoute = 'inbox'` (Android mobile), and `parseAppRoute(raw: string): AppRoute` (normalizes via `trim().toLowerCase()` and returns `DEFAULT_ROUTE` for any unrecognized value).

##### 14. [`core/domain/id.ts`](../../core/domain/id.ts) (Create)

*   **Type / Scope**: Shared TypeScript domain module.
*   **Proposed Changes**: Implement the deterministic **UUIDv7** generator `createUuidV7(timestampMs: number, entropyBytes: Uint8Array): string` (no `Date.now()` or `Math.random()`; requires `Number.isInteger(timestampMs) && timestampMs >= 0 && timestampMs <= 0xffffffffffff` and `entropyBytes.length >= 10` for the 80 `rand_a`+`rand_b` bits in RFC 9562, throwing `RangeError` on invalid input) and validator `isValidUuidV7(value: string): boolean` (verifies canonical format, version nibble `7`, and variant `[89ab]`).

##### 15. [`core/db/migrations/001_init.ts`](../../core/db/migrations/001_init.ts) (Create)

*   **Type / Scope**: Initial SQLite migration.
*   **Proposed Changes**: Export `migration001Init: Migration` (`{ version: 1, name: '001_init', sql: [...] }`) creating `_schema_migrations (version, name, applied_at)` and `ui_state (key, value, updated_at)`.

##### 16. [`core/db/migrations.ts`](../../core/db/migrations.ts) (Create)

*   **Type / Scope**: SQLite migration runner.
*   **Proposed Changes**: Export `interface Migration { version: number; name: string; sql: readonly string[] }`, `interface SqliteHandle`, ordered array `MIGRATIONS: readonly Migration[] = [migration001Init]`, and `async function runMigrations(db: SqliteHandle, appliedAtMs = 0): Promise<void>`. Reads `PRAGMA user_version`, filters migrations with `version > currentVersion` in ascending order, and runs each inside `await db.transaction(commands)` (`sql[]`, `INSERT OR IGNORE INTO _schema_migrations` with `appliedAtMs`, and integer literal `PRAGMA user_version = <version>`, adhering to Exact's SQLite authorizer which forbids manual `BEGIN`/`COMMIT`/`ROLLBACK`).

##### 17. [`core/db/client.ts`](../../core/db/client.ts) (Create)

*   **Type / Scope**: Single SQLite connection manager (`core/db`).
*   **Proposed Changes**: Export `const DB_PATH = 'app:/data/rigor.db'`, `const DB_GRANT = 'sqlite.open app:/data/rigor.db'`, and `openAppDb(storage: Storage, nowMs = 0): Promise<SqliteHandle>`. Caches the opening promise in a `WeakMap<Storage, Promise<SqliteHandle>>` so connections are reused per `Storage` instance (evicting on failure) without leaking across `reload` or test isolation. Runs `await runMigrations(db, nowMs)` on first open; Exact's SQLite host manages `WAL` and `foreign_keys` automatically.

##### 18. [`features/shell/ui.contract`](../../features/shell/ui.contract) (Create)

*   **Type / Scope**: Empty shell Contract view (Linux/Android chrome and persisted state).
*   **Proposed Changes**: Declare `shape UiState { activeRoute: string, hasSaved: bool }`, `shape SaveReply { ok: bool }`, `shape Clock`, `shape Viewport` (including `prefersReducedMotion: bool`), `keyframes module-enter` / `module-exit`, resources `uiState = loadUiState()`, `clock = exactTime()`, and `viewport = exactViewport()`, mutation `routeSaved = saveActiveRoute(route, nowMs)` refreshing `uiState`, `component ModuleSheet`, and `component Shell` (`props`: `nav`, `userNavigated`, `onOpenRoute`, `onBootRoute`, `onDismissModule`, `onFollow`). `Shell` owns the root `main` element (`navigationKey`, `navigate=onFollow`, `accent-color="AccentColor"`, `background-color="surface.page"`, `color="text.primary"`, `font-family="family.mono"`). When `viewport.width == 0 or viewport.width >= 720` (Linux desktop), renders the `14.75rem` sidebar with the 4 root destinations and `LISTAS` section (`sidebar`, `nav-inbox`, `nav-today`, `nav-upcoming`, `nav-lists`, `nav-logbook`, `view-title`, `empty-state`). Below `720px` (Android), `task bootMobile when (not isWide and current(uiState)) key="mobile-boot"` launches fresh sessions (`hasSaved == false`) into `inbox` (`bandeja`) over `hub` (or restores saved routes when `hasSaved == true`), and `for e in stack(nav) key=e.id` renders: (a) the Hub (`mobile-hub`, `hub-search`, `hub-title`, `hub-settings`, `hub-smart-views`, `hub-nav-inbox`, `hub-nav-today`, `hub-nav-upcoming`, `hub-nav-logbook`, `hub-lists-grid`, `hub-list-personal`, `hub-list-menu`, `hub-list-menu-open`, `hub-status`, `hub-fab-add`); and (b) full-screen `ModuleSheet` entries (`navigationPresentation="fullscreen"`, `navigationBar="none"`, `-exact-safe-area="none"`, `background-color="transparent"`, `::view-transition-new`/`::view-transition-old`, downward `pan`/`panrelease` drag-to-dismiss with `-exact-translate-velocity`, `-exact-spring`, `dismissTimer`, `contextPopover` menus on `module-menu-btn` and `module-fab-add`, and `testId`s `mobile-module-${e.name}`, `module-dismiss`, `view-title`, `module-count`, `module-menu-btn`, `module-menu-hub`, `empty-state`, `module-status`, `module-fab-add`, `fab-menu-task`, `fab-menu-heading`). See [`mobile-hub-navigation.md`](./mobile-hub-navigation.md). Initial reads of `uiState` do not write; writes occur only on explicit `selectRoute(route)`, `dismissToHub`, and `dismissFromGesture` actions (passing `clock.epochAtZero + performanceNow()`).

##### 19. [`features/shell/data.ts`](../../features/shell/data.ts) (Create)

*   **Type / Scope**: Shell `feature-sources` data module.
*   **Proposed Changes**: Export `shellGrants = DB_GRANT` (`string`) and `shellSources: Pick<Sources, 'loadUiState' | 'saveActiveRoute'>`. `loadUiState` opens the DB with `openAppDb(storage, 0)` and queries `ui_state WHERE key = 'active_route'`, computing `hasSaved` (`typeof raw === 'string' && raw.trim().length > 0`) and sanitizing with `parseAppRoute` to return `{ activeRoute, hasSaved }` (catching `error.code === 'bake'` during Exact's compile-time bake to return `{ activeRoute: DEFAULT_ROUTE, hasSaved: false }`). `saveActiveRoute([route, nowMs])` opens the DB with `openAppDb(storage, ts)`, validates with `parseAppRoute(route)`, and upserts into `ui_state` (`INSERT ... ON CONFLICT(key) DO UPDATE`).

##### 20. [`app.contract`](../../app.contract) (Create)

*   **Type / Scope**: Root Contract entry point.
*   **Proposed Changes**: Declare `font "JetBrains Mono"` (`400` and `700`), import `Shell` from [`./features/shell/ui.contract`](../../features/shell/ui.contract), declare `routes nav` with `hub "/"` as root and 5 child routes (`inbox "/inbox"`, `today "/today"`, `upcoming "/upcoming"`, `lists "/lists"`, `logbook "/logbook"`), define `component App` (managing `userNavigated` and actions `openRoute`, `bootRoute`, `dismissModule` via `back(nav)`, and `follow` via `go(nav, url)`), and mount `Shell(nav, userNavigated, onOpenRoute, onBootRoute, onDismissModule, onFollow)`. (The root `main` element and its theme attributes live in [`features/shell/ui.contract`](../../features/shell/ui.contract#L217-L219).)

##### 21. [`app.contract.d.ts`](../../app.contract.d.ts) (Create — generated)

*   **Type / Scope**: Contract ↔ TypeScript seam type declarations.
*   **Proposed Changes**: Generated via `bun run types:gen` (`bun exact.mjs contract types app.contract -o app.contract.d.ts`) and tracked in Git so CI (`contract types --check app.contract`) detects drift.

##### 22. [`app.ts`](../../app.ts) (Create)

*   **Type / Scope**: Global Exact sources and grants composer.
*   **Proposed Changes**: Import `shellSources` and `shellGrants` from [`./features/shell/data.ts`](../../features/shell/data.ts), export `grants = [shellGrants].join('\n')`, compose `const sources: Sources = { ...shellSources }`, and export `answer: Answer`.

##### 23. [`tests/core.test.ts`](../../tests/core.test.ts) (Create)

*   **Type / Scope**: Unit tests (`bun test`) for the shared core.
*   **Proposed Changes**: Verify `parseAppRoute` (valid inputs including `'hub'` and whitespace/case normalization, plus invalid fallback to `DEFAULT_ROUTE` `'today'`), `DEFAULT_MOBILE_ROUTE === 'inbox'`, `createUuidV7` and `isValidUuidV7` (determinism, chronological ordering, RFC 9562 format, and `RangeError` on `entropyBytes.length < 10` or invalid `timestampMs`), and idempotency of `runMigrations` when invoked twice consecutively against in-memory SQLite (`bun:sqlite`).

##### 24. [`tests/shell.test.contract`](../../tests/shell.test.contract) (Create)

*   **Type / Scope**: Contract E2E test suite for shell navigation and SQLite persistence.
*   **Proposed Changes**: Cover 12 tests (9 Linux + 3 `on android`): (a) desktop (`1024x700`) default startup on `hoy`, `ui_state` persistence across `reload`, and sidebar navigation across all routes; (b) narrow (`390x844`) startup directly into `bandeja` (`mobile-module-inbox`) over Hub with `bottom-tabs` missing, dismissal via `back` and `module-dismiss` to `mobile-hub`, Hub navigation to `upcoming` and `lists`, long-tap `contextmenu` on `module-fab-add`, downward `pan` gesture dismissal + `reload` persistence (`on linux`), short/slow `pan` snap-back (`on linux`), and immediate `pan` dismissal under `prefers-reduced-motion` (`on linux`); and (c) 3 `on android` tests verifying `bandeja` launch over Hub and `back` dismissal, cold `reload` route persistence, and `lists` + `module-fab-add` `contextmenu`.

*   **Phase 3 Checkpoint:** `bun run check:fast` and `bun run check:linux` exit `0`.

---

#### Phase 4: Android USB Live-Reload, CI & Agent Guide

##### 25. [`tools/android-live.sh`](../../tools/android-live.sh) (Create)

*   **Type / Scope**: Android USB live-reload script (executable Bash).
*   **Proposed Changes**: Verifies an active device in `adb devices`, sets up `adb reverse tcp:${PORT:-8765} tcp:${PORT:-8765}`, starts `bun exact.mjs web --port "$PORT"`, polls `127.0.0.1:${PORT}` in a bounded loop until ready before launching `bun exact.mjs android --run --url http://127.0.0.1:${PORT}/`, and cleans up both the web server and `adb reverse --remove tcp:${PORT}` via `trap` on `EXIT`/`INT`/`TERM`.

##### 26. [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml) (Create)

*   **Type / Scope**: GitHub Actions CI pipeline.
*   **Proposed Changes**: Triggers on `push` to `main` and `pull_request`. Runs `actions/checkout@v4`, installs Bun (`oven-sh/setup-bun@v2`) and Rust (`dtolnay/rust-toolchain@stable`), restores/saves `actions/cache@v4` on `path: ~/.cache/rigor/exact` with key `exact-tools-linux-${{ hashFiles('.exact-version') }}`, runs `./tools/setup-exact.sh` (building CLI binaries only on cache miss), and runs `bun run check:fast`.

##### 27. [`AGENTS.md`](../../AGENTS.md) (Create)

*   **Type / Scope**: Repository agent guide.
*   **Proposed Changes**: Documents target platforms (`linux`, `android`; Web live-reload only), the `features/<module>/ui.contract` + `data.ts` module pattern, Hermes and SQLite constraints (`db.transaction([...])` and the 4 sync-ready table invariants), verification commands (`bun run check:fast`, `bun run check:linux`, `bun run dev:android`), and the rule keeping [`docs/features/`](../features/README.md) as read-only documentation.

*   **Phase 4 Checkpoint:** Android USB smoke test and GitHub Actions workflow both exit `0`.

### Verification Plan

*   **Setup & Toolchain (`doctor`):** Run `./tools/setup-exact.sh && ./tools/doctor.sh --require-device` and confirm exit `0` with Bun, `.exact/checkout` matching [`.exact-version`](../../.exact-version), Android SDK (`android-37.2`)/NDK, `aarch64-linux-android`, Hermes bundle, Cargo crates, Linux libraries, and an attached `adb` device.
*   **Unit Tests, Static Analysis, Contract & Theme (Local & CI):** Run `bun run check:fast`:
    *   [`tests/core.test.ts`](../../tests/core.test.ts) exits `0`.
    *   `bun exact.mjs contract build app.contract --json --errors-only` outputs `[]` and exits `0`.
    *   `bun exact.mjs contract types --check app.contract` exits `0`.
    *   `bun exact.mjs forma check .` exits `0` with no `forma-contrast` warnings or missing tokens.
*   **Linux Build & Automated Tests:** Run `bun run check:linux` (`bun exact.mjs linux` + `bun exact.mjs test linux tests/shell.test.contract`) and confirm exit `0`. Capture `.exact/linux-shell.png` via `bun exact.mjs agent linux "screenshot .exact/linux-shell.png"` and visually verify [`app.forma`](../../app.forma) colors (Turquesa Terminal) and `JetBrains Mono`.
*   **Android Physical Device (USB) E2E Smoke Test & Verification:**
    *   Build and install the APK onto the USB-connected phone and start live-reload via [`./tools/android-live.sh`](../../tools/android-live.sh) (`adb reverse`).
    *   Dismiss `bandeja` to the Hub, open `próximo` from the Hub smart-view bar, force-stop the app on the phone, reopen it, and confirm it launches directly on `próximo` (verifying persistence in the device's `ui_state` SQLite table).
    *   Edit copy in [`features/shell/ui.contract`](../../features/shell/ui.contract) and verify live reload on the phone without rebuilding the APK.
    *   Run `bun exact.mjs verify android` (light/dark, `fontScale >= 1.3`, `tree --ax`) against the connected device and confirm zero blocking findings.
*   **CI Workflow Verification:** Push to GitHub or open a PR and confirm in GitHub Actions ([`ci.yml`](../../.github/workflows/ci.yml)) that the first run builds and caches `~/.cache/rigor/exact` by [`.exact-version`](../../.exact-version), and a consecutive re-run completes `bun run check:fast` in under 60 seconds from cache.

--------------------------------------------------------------------------------

*Drafted with EGM*

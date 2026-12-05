# Lock-in — Agent & Repository Guide

## Target Platforms

- **Product targets:** **Linux** (desktop Wayland/painted host, `>= 720px`) and **Android** (mobile, `< 720px`), strictly **local-first** (no accounts, cloud sync, or subscriptions in this stage).
- **Web (`bun exact.mjs web`)** is **not** a shipped product target; it is used solely as a local live-reload server for Android USB development (`./tools/android-live.sh`).

## Architecture & Module Pattern

Every feature lives under `features/<module>/` following Exact's `feature-sources` pattern:

- `features/<module>/ui.contract` — Shapes, resources, mutations, actions, and Contract view.
- `features/<module>/data.ts` — Typed `Pick<Sources, ...>` handlers and grant constants (`export const <module>Grants = ...`).
- `app.contract` — Root entry point owning `font` declarations, `routes`, and root `App` composition.
- `app.ts` — Composes all feature sources via spread (`const sources: Sources = { ...shellSources }`) and joins grant constants in a literal array (`export const grants = [shellGrants].join('\n')`). Exact reads `grants` from `app.ts` only.
- `app.contract.d.ts` — Generated via `bun run types:gen` and tracked in Git so CI (`contract types --check`) detects drift.

### Runtime Constraints (`app.ts` and `core/`)

Code imported by `app.ts` runs inside Hermes on native hosts:
- Do **not** call `Date.now()`, `Math.random()`, Node `fs`, or DOM APIs.
- Pass timestamps from Contract (`clock.epochAtZero + performanceNow()`) and entropy explicitly.

## SQLite Persistence (`core/db`) & Sync-Ready Invariants

All database access goes through `core/db/client.ts` (`openAppDb`, grant `sqlite.open app:/data/lock-in.db`).
- Exact's SQLite host configures `WAL` and `foreign_keys` automatically and restricts app SQL PRAGMAs to `user_version` / schema inspection.
- Multi-statement writes and migrations must use `db.transaction([...])` (manual `BEGIN`/`COMMIT`/`ROLLBACK` are disallowed by Exact's SQLite authorizer).
- Every future syncable domain table (`groups`, `lists`, `headings`, `tasks`, `subtasks`, `tags`) must enforce these 4 invariants from its first migration:
  1. `id TEXT PRIMARY KEY` using deterministic RFC 9562 **UUIDv7** (`core/domain/id.ts`).
  2. `created_at INTEGER NOT NULL`, `updated_at INTEGER NOT NULL` (Unix ms UTC).
  3. `deleted_at INTEGER` (`NULL` when active) for soft deletes (tombstones).
  4. Business uniqueness enforced via partial unique indexes (`CREATE UNIQUE INDEX ... WHERE deleted_at IS NULL`).

## Visual Design

- Follow `DESIGN.md` (**Turquesa Terminal**) and `app.forma`.
- Keep `AccentColor` at `#006B66` / `#007872` (never `#20E0CC`) to satisfy `forma-contrast` on filled native buttons.
- Mark decorative terminal glyphs (`// `, `_`, `[ ]`) with `aria-hidden=true`.
- Use Exact symbols (`image "symbol:..."`), never emojis or decorative Unicode characters.

## Verification Commands

- Environment setup & check: `./tools/setup-exact.sh && ./tools/doctor.sh`
- Fast gate (CI & local): `bun run check:fast`
- Linux build & contract tests: `bun run check:linux`
- Regenerate Contract types: `bun run types:gen`
- Android USB live reload: `bun run dev:android` (requires USB device in `adb devices`)

## Read-Only Documentation

- `docs/features/` contains the 32 inherited Memorigi Web functional specifications. Treat it as **read-only reference documentation** — never place source code inside `docs/features/`.

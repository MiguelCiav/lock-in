# Lock-in — Session Handoff & Pending Tasks

> **Date:** 2026-12-05
> **Branch:** `main` (pushed at `4c6700b` on `origin/main`)
> **Repository:** `/home/miguel-ciavato/Documents/github-repos/lock-in`

---

## 1. Current State Summary

- **Scaffolding is complete and verified locally:**
  - `bun run check:fast` passes (`tests/core.test.ts`, `contract build`, `contract types --check`, `forma check .`).
  - `bun run check:linux` passes (`lock-in-linux` compiled, `tests/shell.test.contract` 4/4 passed).
  - Linux GUI verified under X11 via `cage -- ./target/host-dev/lock-in-linux`.
  - Android SDK (`cmdline-tools/latest`, `platforms;android-37.2`), Exact locked Cargo crates, and `aarch64-linux-android` Hermes bundle are installed.
  - Release APK is already compiled at `target/android/app/outputs/apk/release/app-release.apk` (40 MB).

---

## 2. Immediate Pending Tasks (Ordered)

### P1 — Commit Uncommitted Documentation Changes
There are 3 uncommitted documentation files from the end of the previous session:
- `docs/designs/exact-scaffolding.md` (drift reconciled, translated to English, 98 relative Markdown links added)
- `docs/designs/SITEMAP.md` (new design-doc index, English)
- `2026-12-05_DRIFT_REPORT.md` (drift report for `exact-scaffolding.md`)

**Action:** Review `git status` / `git diff`, commit these documentation updates (plus decide whether to keep or remove `2026-12-05_DRIFT_REPORT.md` and this `docs/HANDOFF.md` once consumed), and push to `main`.

---

### P2 — Redesign Android Navigation to Gesture-Driven Hub + Full-Screen Sheet (Memorigi Mobile Pattern)

The user wants to adopt **Memorigi Mobile's minimalist, gesture-driven navigation** on Android (`< 720px`) while **strictly preserving the Turquesa Terminal sharp geometry (`0px`/`2px`)**.

#### Confirmed UX & Design Decisions
1. **Keep Turquesa Terminal sharp geometry (`0px`/`2px`):**
   - Do **not** introduce circular buttons, circular FABs, or `12px–20px` rounded cards.
   - Keep `JetBrains Mono`, `1px` hairlines, flat elevation (no shadows), `#20E0CC` brand fill, and `#006B66` / `#007872` `AccentColor`.
2. **Remove the Android bottom `tablist`:**
   - Desktop Linux (`>= 720px`) keeps the fixed `236px` sidebar.
   - Mobile Android (`< 720px`) removes the 4-tab bottom navigation bar completely to minimize on-screen chrome.
3. **Mobile Navigation Architecture (Hub + Pull-Down Full-Screen Modules):**
   - **Base route (Hub / Dashboard):**
     - Top bar: Search icon (left) and Settings icon (right); no user avatar/account chrome (local-first, no accounts).
     - Row of **4 icon-only square (`2px`) buttons** without visible text labels (mandatory `aria-label` on each): `bandeja` (Inbox), `hoy` (Today), `próximo` (Upcoming), `registro` (Logbook).
     - Grid of user-created **Lists** (`Personal`, etc.) as `2px` tiles with icon, label, and numeric pending-task badge.
     - Single centered bottom **`+` FAB (`2px`)** to create a new list.
   - **Module / List view (opened on top of Hub):**
     - App launches directly into **`bandeja` (Inbox)** presented over the Hub.
     - Tapping any smart-view icon or list tile in the Hub slides the module up to cover the full screen.
     - **Pulling down** (or Android system Back) dismisses the module and reveals the Hub underneath.
     - Inside a module: centered header (icon, lowercase title + static `_`, subtle pending count, `...` menu), minimal empty state (`[ ]`), and a single centered bottom **`+` FAB (`2px`)** to create a task.
     - Support **long-tap** (`contextmenu`) for secondary actions (e.g., creating a heading or opening item options).
4. **Exact Implementation Primitives (verified in `.exact/checkout/docs/contract-for-agents.md`):**
   - Use `navigationPresentation="modal"` + `navigationDetent="large"` + `navigationFullSizeContent="true"` on the active module route so Android renders a native **Material Bottom Sheet** extending behind the status bar with native slide-up, pull-down-to-dismiss, and Android 14+ predictive Back.
   - Configure `navigationGrabber="hidden"` (or `"visible"` if a subtle handle is preferred).
   - Use `image "symbol:..."` with `aria-label="..."` on all icon-only buttons so `verify android` (`tree --ax`) passes.
   - If custom gesture physics beyond the native modal sheet are needed later, Exact also supports `pan`, `pointerdown`/`pointermove`/`pointerup`, `scrolldragstart`, and `refresh`.

#### Deliverables for P2
- [x] Update `DESIGN.md` (`Layout & Spacing`, `Exact Platform Mapping`, and Android mobile spec) to replace the 4-tab bottom `tablist` with the Hub + full-screen pull-down modal pattern (preserving `0px`/`2px` shapes).
- [ ] Optionally update `design/turquesa-terminal.html` mobile preview to reflect the new Hub + module layout.
- [x] Refactor `features/shell/ui.contract`, `core/domain/routes.ts`, `app.contract`, and `tests/shell.test.contract` to implement the mobile Hub + modal module shell while preserving the Linux sidebar.
- [x] Regenerate `app.contract.d.ts` (`bun run types:gen`) and pass `bun run check:fast` + `bun run check:linux`.
- [x] Document the updated shell architecture in `docs/designs/` and link it in `docs/designs/SITEMAP.md`.

---

### P3 — Pending Device & CI Verifications
- [x] **Install & test APK on physical Android device (MIUI/HyperOS `2201116TG` / `LF6DTOFYCYBQXSAI`):**
  - Updated release APK compiled and installed (`target/android/app/outputs/apk/release/app-release.apk`).
  - Confirmed app launches cleanly into `bandeja` modal over Hub, dismisses to Hub via Back, navigates modules/lists, and persists `ui_state.active_route` across cold relaunch (`bun exact.mjs test android tests/shell.test.contract`: 3/3 passed).
- [x] **Run Exact Android verification:**
  - `bun exact.mjs verify android` passed cleanly (`verify: clean in 33.9 s`, 3/3 `on android` tests passed, real-time relaunch verified, light/dark + Hub + `listas` + `próximo` screenshots inspected in `.exact/verify/`).
  - Note: `font_scale >= 1.3` could not be toggled from `adb shell` (`SecurityException: WRITE_SETTINGS` on MIUI/HyperOS) — verify manually in Android Display → Font size if needed, and restart live-reload dev loop anytime via `bun run dev:android`.
- [ ] **Verify GitHub Actions CI:**
  - Push `main` to `origin/main` and confirm `.github/workflows/ci.yml` passes (`fast` and `linux` jobs).
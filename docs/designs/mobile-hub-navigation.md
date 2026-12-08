# Mobile Hub + Full-Screen Sheet Navigation

> **Date:** 2026-12-05
> **Author:** Miguel Ciavato
> **Status:** Implemented
> **Scope:** [`app.contract`](../../app.contract), [`core/domain/routes.ts`](../../core/domain/routes.ts), [`features/shell/data.ts`](../../features/shell/data.ts), [`features/shell/ui.contract`](../../features/shell/ui.contract), [`DESIGN.md`](../../DESIGN.md), [`tests/core.test.ts`](../../tests/core.test.ts), [`tests/shell.test.contract`](../../tests/shell.test.contract)

---

## 1. Context & Goal

On Android (`< 720px`), Rigor replaces the initial 4-tab bottom `tablist` with a **gesture-driven Hub + full-screen pull-down modal sheet** navigation pattern inspired by Memorigi Mobile, while strictly preserving the **Turquesa Terminal** design system (`0px`/`2px` sharp geometry, `JetBrains Mono`, `1px` hairlines, flat elevation, `#20E0CC` brand fill, and `#006B66`/`#007872` native `AccentColor`).

Desktop Linux (`>= 720px`) retains the fixed `14.75rem` (`236px`) sidebar without modification.

---

## 2. Route Hierarchy & Startup Behavior

Declared in [`app.contract`](../../app.contract):

```contract
routes nav
  hub "/"
    inbox "/inbox"
    today "/today"
    upcoming "/upcoming"
    lists "/lists"
    logbook "/logbook"
```

- **Canonical routes ([`core/domain/routes.ts`](../../core/domain/routes.ts)):** `'hub' | 'inbox' | 'today' | 'upcoming' | 'lists' | 'logbook'`.
- **Defaults:** `DEFAULT_ROUTE = 'today'` (Desktop Linux), `DEFAULT_MOBILE_ROUTE = 'inbox'` (Android mobile).
- **Persistence ([`features/shell/data.ts`](../../features/shell/data.ts)):** `loadUiState()` returns `{ activeRoute, hasSaved }` from SQLite `ui_state` (`active_route`).
  - **Fresh mobile launch (`hasSaved == false`):** A one-shot keyed Exact task (`task bootMobile when (not isWide and current(uiState)) key="mobile-boot"`) opens `/inbox` via `open(nav, "/inbox")`, yielding `stack(nav) == [hub, inbox]` so the user lands directly in `bandeja` presented over the Hub.
  - **Persisted mobile launch (`hasSaved == true`):** Restores the saved module over `hub` (or stays on `hub` if `active_route == "hub"`).
  - **Desktop Linux (`isWide == true`):** Restores `activeRoute` (falling back to `today` if unset or `hub`) inside the 2-pane sidebar shell.

---

## 3. Exact Primitives & Platform Behavior

In [`features/shell/ui.contract`](../../features/shell/ui.contract), narrow viewports (`< 720px`) iterate `for e in stack(nav) key=e.id` directly inside the `main` navigation root (`navigate=onFollow`):

| Route | Exact Attributes | Behavior on Android |
| :--- | :--- | :--- |
| `hub` (`/`) | `navigationKey="${e.id}"` `position="absolute" inset=0` | Base dashboard underneath active modules. Contains borderless `48×48` Search & Settings buttons on `surface.card` (`1.375rem` icons, no account/avatar chrome), 4 icon-only `2px` smart-view buttons (`height=64`, `1.625rem` icons for `bandeja`, `hoy`, `próximo`, `registro`) using the border exception (`background-color="surface.page"` + `1px solid line.hairline`) with mandatory `aria-label`s, borderless user list tiles on `surface.card` (`personal` placeholder with `1.375rem` icon, tabular badge, and `contextPopover` long-tap menu), and a centered bottom `+` FAB (`56×56`, `2px`, `1.5rem` icon). |
| Module (`inbox`, `today`, `upcoming`, `logbook`, `lists`) | `navigationPresentation="fullscreen"` `navigationBar="none"` `-exact-safe-area="none"` `background-color="transparent"` + `::view-transition-new` / `::view-transition-old` + `ModuleSheet` (`position="relative"`, receives `keyboardHeight` & `still`; `pan`, `panrelease`, `-exact-spring`, `-exact-translate-velocity` on `module-header` and `empty-state`) | Full-screen sheet over the transparent Hub backdrop using `var(--exact-safe-area-inset-*)`. Slides up smoothly on open (`module-enter`, `260ms cubic-bezier(0.2, 0, 0, 1)`). Centered header (`module-header`) shows the module icon, lowercase title + `_`, pending count, and `⋮` menu button centered below the count (with no `←` back button). Downward `pan` dismissal is pinned to `module-header` (and `empty-state` when empty) so the task `list` below scrolls and reorders freely; on release (`panrelease`), downward velocity carries the sheet straight off-screen via `-exact-translate-velocity` + `-exact-spring(280, 34, 1)` before popping the route. For `route == "inbox"`, `ModuleSheet` delegates directly to `InboxView` ([`features/tasks/ui.contract`](../../features/tasks/ui.contract)), whose `+` FAB opens `TaskEditor` (and swaps to `BulkSelectionBar` in multi-select), while placeholder routes retain `ModuleSheet`'s static chrome and long-tap `fab-menu-${route}`. System Back or `⋮` → `volver al hub` exits cleanly via `module-exit` (`200ms cubic-bezier(0.2, 0, 0, 1)`). |

---

## 4. Verification

Verified locally and on device:
- `bun run types:gen` (updated [`app.contract.d.ts`](../../app.contract.d.ts))
- `bun run check:fast` — 7/7 unit tests in [`tests/core.test.ts`](../../tests/core.test.ts), 0 errors / 0 warnings in `contract build app.contract --json`, `contract types --check`, and `forma check .`
- `bun run check:linux` — 9/9 Linux Contract tests in [`tests/shell.test.contract`](../../tests/shell.test.contract) covering desktop sidebar persistence, mobile launch directly into `bandeja` (`fullscreen` + `ModuleSheet`) over Hub, `back` and button dismissal to Hub, opening modules/lists from Hub, long-tap `contextmenu` on placeholder module FAB (`lists`), velocity-preserving downward `pan` dismiss + `ui_state` persistence across `reload`, short/slow `pan` snap-back, and `prefers-reduced-motion` immediate dismiss.
- `bun exact.mjs verify android` — 3/3 `on android` Contract tests passed on physical USB device (`2201116TG` / `com.rigor.app`), real-time `reload` persistence verified, and light/dark Hub and module screenshots inspected.

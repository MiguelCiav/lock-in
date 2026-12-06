# Mobile Hub + Full-Screen Sheet Navigation

> **Date:** 2026-12-05
> **Author:** Miguel Ciavato
> **Status:** Implemented
> **Scope:** [`app.contract`](../../app.contract), [`core/domain/routes.ts`](../../core/domain/routes.ts), [`features/shell/data.ts`](../../features/shell/data.ts), [`features/shell/ui.contract`](../../features/shell/ui.contract), [`DESIGN.md`](../../DESIGN.md), [`tests/core.test.ts`](../../tests/core.test.ts), [`tests/shell.test.contract`](../../tests/shell.test.contract)

---

## 1. Context & Goal

On Android (`< 720px`), Lock-in replaces the initial 4-tab bottom `tablist` with a **gesture-driven Hub + full-screen pull-down modal sheet** navigation pattern inspired by Memorigi Mobile, while strictly preserving the **Turquesa Terminal** design system (`0px`/`2px` sharp geometry, `JetBrains Mono`, `1px` hairlines, flat elevation, `#20E0CC` brand fill, and `#006B66`/`#007872` native `AccentColor`).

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
| `hub` (`/`) | `navigationKey="${e.id}"` `position="absolute" inset=0` | Base dashboard underneath active modules. Contains Search & Settings icon buttons (no account/avatar chrome), 4 icon-only `2px` smart-view buttons (`bandeja`, `hoy`, `próximo`, `registro`) with mandatory `aria-label`s, user list tiles grid (`personal` placeholder with tabular badge and `contextPopover` long-tap menu), and a centered bottom `+` FAB (`52×52`, `2px`). |
| Module (`inbox`, `today`, `upcoming`, `logbook`, `lists`) | `navigationPresentation="modal"` `navigationDetent="large"` `navigationFullSizeContent="true"` `navigationGrabber="hidden"` `navigationBar="none"` | Native Material 3 full-height bottom sheet extending behind the status bar. Supports slide-up entry, pull-down-to-dismiss, and Android 14+ predictive Back (handled by `navigate=onFollow` -> `go(nav, url)`). Renders centered module header (dismiss button, symbol + lowercase title + static `_`, tabular pending count, `...` popover menu), `[ ]` empty state, and centered bottom `+` FAB with `contextPopover` long-tap secondary actions (`añadir tarea`, `añadir encabezado`). |

---

## 4. Verification

Verified locally with:
- `bun run types:gen` (updated [`app.contract.d.ts`](../../app.contract.d.ts))
- `bun run check:fast` — 7/7 unit tests in [`tests/core.test.ts`](../../tests/core.test.ts), 0 errors / 0 warnings in `contract build app.contract --json`, `contract types --check`, and `forma check .`
- `bun run check:linux` — 6/6 Contract tests in [`tests/shell.test.contract`](../../tests/shell.test.contract) covering desktop sidebar persistence, mobile launch directly into `bandeja` modal over Hub, `back` and button dismissal to Hub, opening modules/lists from Hub, and long-tap `contextmenu` on the module FAB.
- Pending physical device verification (P3): `bun exact.mjs verify android` (light/dark, `fontScale >= 1.3`, `tree --ax`) and USB install.

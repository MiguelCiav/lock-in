# Drift Report — 2026-12-05

## exact-scaffolding.md

- **Verificaciones pendientes del `Verification Plan` (Diseño L495–509 vs. estado actual):**
  - Pendiente completar la instalación por USB (`adb install -r target/android/app/outputs/apk/release/app-release.apk`), la prueba E2E de persistencia en `ui_state` tras cierre en frío en el teléfono, la recarga en vivo en Android y `bun exact.mjs verify android`.
  - Pendiente confirmar en GitHub Actions la ejecución del workflow [ci.yml](file:///home/miguel-ciavato/Documents/github-repos/lock-in/.github/workflows/ci.yml) con caché caliente (`< 60 s`).

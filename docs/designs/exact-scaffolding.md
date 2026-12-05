# Lock-in — Scaffolding Exact (Local-First, Linux & Android)

*   **Author:** Miguel Ciavato
*   **Status:** Approved
*   **Date:** 2026-12-04

--------------------------------------------------------------------------------

## Overview

Este documento diseña la base técnica (scaffolding) de **Lock-in** sobre **Expo Exact** (`expo/exact`: Contract + TypeScript + `app.forma`) para **Linux** y **Android** en modo estrictamente local.

El scaffolding establece el entorno reproducible, la separación modular por funcionalidades (`feature-by-feature`), el núcleo de persistencia en SQLite preparado para futura sincronización, el tema **Turquesa Terminal** (`DESIGN.md`) y un pipeline de CI acotado a verificaciones rápidas. Con esta base validada de punta a punta en Linux y en un teléfono Android físico por USB, cada funcionalidad del catálogo (`docs/features/`) podrá añadirse de forma incremental sin reescribir la infraestructura.

## The Problem

Hoy el repositorio contiene únicamente el sistema de diseño (`DESIGN.md` y `design/turquesa-terminal.html`) y 32 documentos de especificación funcional heredados de Memorigi Web ubicados en `features/`. No existe proyecto Exact inicializado, ni dependencias fijadas, ni base de datos, ni pruebas ni CI.

Si se intenta empezar a programar funcionalidades directamente sin resolver primero el scaffolding, surgen cuatro bloqueos inmediatos:

1. **Colisión de estructura:** El directorio raíz `features/` ya está ocupado por documentación `.md`, mientras que el patrón modular `feature-sources` de Exact organiza módulos de código bajo `features/<modulo>/`.
2. **Inestabilidad de un framework pre-1.0:** `expo/exact` no se distribuye como paquete npm tradicional sino mediante un checkout local enlazado en `.exact/checkout`. Sin fijar un commit SHA exacto ni verificar prerrequisitos del sistema (Bun, Android NDK/SDK, targets de Rust, librerías Linux), los builds locales y de CI divergen o se rompen ante cambios en `main`.
3. **Acoplamiento entre vistas y persistencia:** En Lock-in, las mismas entidades aparecerán en múltiples vistas (`bandeja`, `hoy`, `próximo`, `registro`, `listas`) y la navegación difiere entre Linux (barra lateral con 4 vistas raíz) y Android (barra inferior con `registro` anidado dentro de `listas`). Sin un núcleo SQLite único y rutas canónicas desacopladas del chrome de plataforma, cada feature duplicará conexiones, migraciones y lógica de enrutado.
4. **Deuda temprana frente a futura sincronización:** Aunque cuentas y cloud quedan fuera de esta etapa, elegir ahora un almacenamiento sin transacciones (archivos JSON) o un esquema sin IDs estables ni borrado lógico obligaría a reescribir la capa de datos cuando se agregue sincronización.

La solución propuesta construye una base mínima pero ejecutable y verificada: reubicar la documentación a `docs/features/`, fijar `expo/exact` en `.exact-version` con un script de setup y diagnóstico (`doctor`), centralizar SQLite en `core/db`, implementar un shell de navegación vacío con `app.forma` + `JetBrains Mono`, comprobar persistencia real mediante `ui_state` y blindar cada cambio con CI rápido en GitHub Actions.

## Goals

*   **Separación clara entre documentación y código:** Reubicar los 32 archivos de especificación actuales a `docs/features/` para dejar `features/` reservado a módulos Exact (`ui.contract`, `data.ts` y tests).
*   **Entorno reproducible y diagnosticable:** Proveer `.exact-version` (commit SHA fijo de `expo/exact`) y un script de setup con subcomando `doctor` que verifique Bun, `.exact/checkout`, Android SDK/NDK, target `aarch64-linux-android`, `adb` y librerías de sistema Linux.
*   **Base modular lista para desarrollo incremental:** Dejar operativo el patrón `feature-sources` (`app.contract`, `app.ts`, `app.contract.d.ts`) conectado a un núcleo SQLite único (`core/db`) con `WAL`, `foreign_keys = ON`, migraciones versionadas y convenciones preparadas para futuro sync (UUIDv7, Unix ms UTC, `created_at`/`updated_at`/`deleted_at`, índices `UNIQUE` parciales).
*   **Identidad visual aplicada desde el arranque:** Configurar `app.forma` completo según `DESIGN.md` (modo oscuro y claro, `AccentColor` compatible con Material 3 y `accent-color` raíz en Linux) con `JetBrains Mono` (`400` y `700`) empaquetada.
*   **CI rápido y determinista:** Configurar GitHub Actions para ejecutar `contract build app.contract --json --errors-only`, `contract types --check` y `forma check .` usando caché de binarios Rust indexada por `hash(.exact-version)`.
*   **Verificación E2E del scaffolding en ambos hosts:** Confirmar el ciclo completo: CI en verde, `bun exact.mjs linux` + `test linux` en verde, y APK compilado e instalado en teléfono Android físico por USB con recarga en vivo vía `adb reverse` y persistencia real de `ui_state` entre reinicios fríos.

## Non-Goals

*   Implementar cuentas de usuario, autenticación (OAuth, Magic Link, SSO de escritorio) o perfil.
*   Implementar sincronización en la nube, backend remoto, colas de sync o resolución de conflictos.
*   Implementar suscripciones, PayPal, cuotas por plan o integración `email-tasks`.
*   Soportar Web como plataforma entregable de producto (`bun exact.mjs web` se usa únicamente como servidor local de recarga en vivo para Android).
*   Compilar APK de Android o binarios nativos de Linux dentro de GitHub Actions en esta etapa.
*   Implementar entidades de negocio completas (tareas, listas, grupos, encabezados, subtareas, etiquetas o recurrencia) más allá de la infraestructura y la tabla real `ui_state` del shell.

## Open Questions

*   **Commit SHA exacto para `.exact-version`:** Qué commit concreto de `expo/exact` fijar al inicializar el entorno local (se determinará al validar el primer checkout que compile limpio en Linux y Android).
*   **Estado exacto de NDK, `build-tools` y librerías Linux en la máquina actual:** Aunque `/home/miguel-ciavato/Android/Sdk`, `rustc`, `cargo`, `adb` y `java` están presentes, el paso `doctor` deberá confirmar en ejecución si faltan NDK, `aarch64-linux-android` o librerías de desarrollo Wayland/Vulkan/GTK.
*   **Soporte de `sqlite.open` en modo live-reload Android (`--url`):** Confirmar durante la validación en dispositivo físico que `bun exact.mjs android --run --url http://127.0.0.1:<puerto>` ejecuta el grant `sqlite.open` contra el SQLite nativo del teléfono sin degradar al navegador.

## Critical User Journeys (CUJs)

### CUJ 1: Inicialización y diagnóstico del entorno local

*   **Given**: Una máquina Linux con el repositorio `lock-in` clonado, `rustc`/`cargo`, `adb` y Android SDK instalado, pero sin `bun` ni el checkout de `expo/exact` vinculado.
*   **When**: El desarrollador ejecuta el script de setup y su verificación `doctor`.
*   **Then**: El script instala o detecta Bun, clona o actualiza `expo/exact` exactamente al commit indicado en `.exact-version`, crea el enlace `.exact/checkout` y reporta de forma explícita cualquier dependencia faltante (NDK, target Rust Android, librerías Linux o dispositivo `adb`) con código de salida distinto de cero si falta un prerrequisito obligatorio.

### CUJ 2: Compilación y prueba local en Linux

*   **Given**: El entorno local pasa `doctor` y existe el shell de navegación vacío conectado a `core/db` y `app.forma`.
*   **When**: El desarrollador ejecuta el comando compuesto de verificación en Linux (`contract build`, `forma check`, `bun exact.mjs linux` y `bun exact.mjs test linux`).
*   **Then**: El contrato compila sin errores (`[]`), `app.contract.d.ts` está sincronizado, `forma check .` pasa sin errores de contraste ni tokens faltantes, el binario Linux compila y los tests de contrato verifican el cambio de vistas y la lectura/escritura en SQLite sobre una base efímera.

### CUJ 3: Compilación, recarga en vivo y persistencia SQLite en Android físico por USB

*   **Given**: Un teléfono Android físico conectado por USB con depuración habilitada y visible en `adb devices`.
*   **When**: El desarrollador compila e instala el APK inicial, levanta el túnel `adb reverse` junto al servidor local de recarga, selecciona una vista distinta en la barra inferior (ej. `próximo`), cierra completamente la app y la vuelve a abrir.
*   **Then**: La aplicación renderiza con **JetBrains Mono** y el tema **Turquesa Terminal** (Material 3 alineado a `AccentColor`), reabre directamente en la última vista guardada en `ui_state` dentro del SQLite del dispositivo y refleja ediciones en `.contract` al recargar en vivo sin recompilar el APK.

### CUJ 4: Validación rápida en CI ante un cambio de contrato o tema

*   **Given**: Un push o pull request en GitHub con un cambio en un archivo `.contract`, `data.ts` o `app.forma` y la caché de herramientas de `expo/exact` previamente poblada para el SHA de `.exact-version`.
*   **When**: Se dispara el workflow de GitHub Actions.
*   **Then**: El runner restaura los binarios compilados desde `actions/cache`, ejecuta `contract build app.contract --json --errors-only`, `contract types --check` y `forma check .`, y falla el check en menos de un minuto si existe un desajuste de tipos entre `.contract` y `data.ts` o un error de contraste en `app.forma`.

## Technical Plan (Architecture)

La arquitectura separa el repositorio en cuatro capas con fronteras estrictas: **composición Exact en raíz**, **módulos por feature (`features/`)**, **núcleo compartido (`core/`)** y **herramientas de entorno/CI (`tools/` y `.github/`)**. Las 32 especificaciones heredadas de Memorigi Web se reubican a `docs/features/` para eliminar cualquier colisión con el árbol de código.

### 1. Estructura de directorios objetivo

```text
lock-in/
├── .exact-version                # Commit SHA fijo de expo/exact
├── .exact/                       # Gitignored: symlink checkout -> expo/exact local
├── .github/workflows/ci.yml      # CI rápido: check:fast con caché por .exact-version
├── exact.mjs                     # Launcher de Exact en raíz (delega a .exact/checkout)
├── DESIGN.md                     # Sistema de diseño Turquesa Terminal
├── AGENTS.md                     # Reglas de arquitectura y comandos Exact para agentes
├── app.json                      # Manifiesto Exact (targets: linux, android; fuentes)
├── app.forma                     # Tokens de marca, light-dark(), family.mono
├── app.contract                  # Punto de entrada raíz (monta Shell)
├── app.contract.d.ts             # Generado por `contract types` (seam Contract <-> TS)
├── app.ts                        # Composición global de `Sources` y `grants`
├── package.json                  # Scripts compuestos (`check:fast`, `check:linux`, `dev:android`)
├── assets/
│   └── fonts/                    # JetBrainsMono-Regular.ttf (400), Bold.ttf (700) y OFL.txt
├── core/
│   ├── db/
│   │   ├── client.ts             # Conexión única SQLite (WeakMap) + PRAGMAs (WAL, foreign_keys)
│   │   ├── migrations.ts         # Runner idempotente (_schema_migrations + user_version)
│   │   └── migrations/
│   │       └── 001_init.ts       # Tabla real `ui_state` + registro de migraciones
│   └── domain/
│       ├── id.ts                 # createUuidV7 e isValidUuidV7 (RFC 9562, determinista)
│       └── routes.ts             # Destinos canónicos: inbox | today | upcoming | logbook | lists
├── features/
│   └── shell/                    # Primera pieza estructural (5 rutas + chrome + ui_state)
│       ├── ui.contract           # Rutas, chrome Linux (>=720px) y Android (<720px)
│       └── data.ts               # Pick<Sources, 'loadUiState' | 'saveActiveRoute'> + grants
├── tests/
│   ├── shell.test.contract       # Tests E2E de navegación, casos borde y persistencia `ui_state`
│   └── core.test.ts              # Tests unitarios `bun test` de core/domain y core/db
├── tools/                        # Ignorado por el caché de build de Exact
│   ├── setup-exact.sh            # Valida Bun, clona expo/exact al SHA, compila CLI, crea symlink
│   ├── doctor.sh                 # Verifica toolchain local (NDK, rustup, adb, libs Linux)
│   └── android-live.sh           # Levanta `adb reverse`, servidor web local y `android --run`
├── design/
│   └── turquesa-terminal.html    # Referencia visual interactiva (citada por DESIGN.md)
└── docs/
    ├── features/                 # 32 specs funcionales de Memorigi Web (reubicadas)
    └── designs/                  # Documentos de diseño formal (EGM)
```

> Nota sobre `tools/`: Exact ignora `tools/` y `.exact/` al calcular si el build está desactualizado, por lo que editar scripts de setup o diagnóstico nunca dispara recompilaciones innecesarias.

### 2. Composición modular (`feature-sources`) y flujo de datos

Cada futura feature vive en `features/<nombre>/` con su propio `ui.contract` y `data.ts`. El compilador de Exact valida la costura completa en tiempo de compilación:

```text
  features/<feat>/ui.contract            app.contract (rutas + shell)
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
     core/db/client.ts  ──▶  SQLite (`app:/data/lock-in.db`)
```

- **Contratos de `app.ts`:** `app.ts` es el único punto donde Exact lee `export const grants`. Cada módulo exporta sus constantes de permisos y su subtabla tipada con `Pick<Sources, ...>`; `app.ts` combina todas las subtablas con spread y concatena los `grants` sin duplicados.
- **Validación en compilación:** Si un módulo olvida implementar una fuente o devuelve un campo extra no declarado en `shape`, `bun exact.mjs contract build app.contract --json --errors-only` falla de inmediato.
- **Restricción de runtime de Exact:** `app.ts` y `core/` corren en Hermes en nativo (sin Node `fs`, sin DOM, sin `Date.now()` ni `Math.random()`). Cualquier timestamp requerido por `migrations.ts` o por el generador UUIDv7 se pasa como argumento desde el contrato o el runtime de Exact.

### 3. Navegación desacoplada entre Linux y Android

El estado de navegación usa un conjunto canónico de rutas independientes del chrome de plataforma:

| Destino canónico | Ruta | Linux (barra lateral `236px`) | Android (barra inferior `tablist`) |
| :--- | :--- | :--- | :--- |
| `inbox` | `/inbox` | Ítem raíz `bandeja` | Pestaña 1 `bandeja` |
| `today` | `/today` | Ítem raíz `hoy` (inicial por defecto) | Pestaña 2 `hoy` (inicial por defecto) |
| `upcoming` | `/upcoming` | Ítem raíz `próximo` | Pestaña 3 `próximo` |
| `lists` | `/lists` | Sección de grupos y listas en la barra lateral | Pestaña 4 `listas` (hub de grupos, listas y acceso a `registro`) |
| `logbook` | `/logbook` | Ítem raíz `registro` | Subruta accesible desde la pestaña `listas` |

Cada pantalla es una ruta real de Exact (sin conmutación por `if page == ...` para evitar `lower-screen-by-state`). Las rutas de detalle futuras usarán `navigationSplit="split"` en ventanas anchas de Linux y navegación apilada en Android.

### 4. Núcleo SQLite (`core/db`) y preparación para futuro sync

Un único punto de acceso en `core/db/client.ts` administra la apertura de `app:/data/lock-in.db` (grant `sqlite.open app:/data/lock-in.db`) y garantiza en cada apertura:

1. `PRAGMA journal_mode = WAL;`
2. `PRAGMA foreign_keys = ON;`
3. Ejecución idempotente de migraciones pendientes comparando `PRAGMA user_version` contra la tabla `_schema_migrations`.

#### Esquema inicial (`001_init`)

```sql
CREATE TABLE IF NOT EXISTS _schema_migrations (
  version     INTEGER PRIMARY KEY,
  name        TEXT NOT NULL,
  applied_at  INTEGER NOT NULL
);

-- Tabla estrictamente local (no sincronizable) usada por el shell y el smoke test
CREATE TABLE IF NOT EXISTS ui_state (
  key         TEXT PRIMARY KEY,
  value       TEXT NOT NULL,
  updated_at  INTEGER NOT NULL
);
```

#### Convenciones obligatorias para futuras tablas de dominio sincronizables

Todas las tablas de negocio que agreguen futuras features (`groups`, `lists`, `headings`, `tasks`, `subtasks`, `tags`) deberán seguir cuatro invariantes desde su primera migración:

- **Clave primaria:** `id TEXT PRIMARY KEY` en formato **UUIDv7** (generado en cliente, ordenable cronológicamente para evitar fragmentación B-tree).
- **Marcas temporales:** `created_at INTEGER NOT NULL`, `updated_at INTEGER NOT NULL` en milisegundos Unix UTC.
- **Borrado lógico (tombstones):** `deleted_at INTEGER` (`NULL` si está activo), evitando borrar filas físicamente antes de poder sincronizar eliminaciones.
- **Unicidad compatible con soft delete:** Cualquier restricción de unicidad de negocio se define como índice único parcial (`CREATE UNIQUE INDEX ... WHERE deleted_at IS NULL`).

### 5. Tema (`app.forma`) y empaquetado de `JetBrains Mono`

`app.forma` traslada todos los tokens de `DESIGN.md` en pares `light-dark(...)`, añadiendo los tokens detectados durante la revisión que faltaban en el extracto inicial:

- `AccentColor = light-dark(#006B66, #007872)` (semilla Material 3 en Android; contraste ≥ 5.34:1 sobre `#FFFFFF`).
- `brand.fill`, `ink.on-brand`, `accent.text`, `surface.page`, `surface.card`, `surface.bar`, `surface.sidebar`, `line.hairline`, `border.checkbox`, `text.primary`, `text.muted`, `status.overdue`, `status.warn`.
- `family.mono = "JetBrains Mono", monospace` respaldada por `assets/fonts/JetBrainsMono-Regular.ttf` y `assets/fonts/JetBrainsMono-Bold.ttf` declarados en `app.json`.
- En Linux, la raíz del árbol de vista declara explícitamente `accent-color` usando `AccentColor` para que los controles del host pintado tomen el acento de marca.

### 6. Flujo de entorno local, Android USB y CI/CD

```text
  Local (Linux)                              GitHub Actions (PR / push a main)
  ──────────────────────────                 ──────────────────────────────────
  tools/setup-exact.sh                       actions/checkout
    ├─ lee .exact-version (SHA)                ├─ lee .exact-version (SHA)
    ├─ clona/fija expo/exact                   ├─ actions/cache (key: exact-tools-<SHA>)
    └─ enlaza .exact/checkout                  │    ├─ hit: restaura binarios (~15 s)
                                               │    └─ miss: compila CLI Rust y cachea
  tools/doctor.sh                              ├─ bun exact.mjs contract build --json --errors-only
    └─ valida Bun, Exact, NDK,                 ├─ bun exact.mjs contract types --check
       aarch64-linux-android, adb,             └─ bun exact.mjs forma check .
       librerías Linux

  tools/android-live.sh
    ├─ adb reverse tcp:8765 tcp:8765
    ├─ bun exact.mjs web (solo servidor)
    └─ bun exact.mjs android --run --url http://127.0.0.1:8765/
```

- **Build + test en Linux:** `package.json` define un script compuesto `check:linux` que ejecuta `bun exact.mjs linux` seguido de `bun exact.mjs test linux`, evitando ejecutar tests contra un binario Linux desactualizado.
- **Política de `.gitignore`:** Ignora `.exact/checkout`, cachés locales de build, salidas de Android/Linux y bases `.db` temporales, manteniendo versionados `.exact-version`, `app.contract.d.ts` y `tools/`.

## Alternatives Considered

### Alternative A: Web como plataforma entregable de producto junto a Android

*   **Pros**: Permite probar cambios de UI directo en el navegador sin compilar binario nativo de Linux y amplía el alcance a cualquier sistema con navegador.
*   **Cons**: Obliga a mantener paridad visual, accesibilidad web (`verify web`), rutas de navegador y almacenamiento del navegador como producto soportado, duplicando superficie de QA cuando el objetivo real es escritorio Linux + móvil Android.
*   **Reason for Rejection**: *Rejected by author:* Fue un error tipográfico inicial; los targets de producto son Linux y Android. Web queda acotado estrictamente a servidor local de recarga en vivo para Android (`bun exact.mjs web` + `android --run --url`).

### Alternative B: Persistencia local mediante archivos JSON (`storage.fs` + `atomicWriteFile`)

*   **Pros**: Arranque más simple en el primer día sin escribir migraciones ni SQL.
*   **Cons**: Una lectura seguida de `atomicWriteFile` no es transaccional, obliga a cargar y filtrar toda la colección en memoria para consultas cruzadas (`hoy`, `próximo`, `registro`, búsqueda), y exigiría reescribir toda la capa de datos cuando se incorporen subtareas, etiquetas, cuentas o sincronización.
*   **Reason for Rejection**: *Rejected by author:* El esquema local debe nacer preparado para escalar a cuentas y sincronización futuras; SQLite con WAL y migraciones versionadas evita una reescritura posterior.

### Alternative C: Gestionar `expo/exact` como Git submodule o siguiendo `main` sin fijar commit

*   **Pros**: Un submodule usa mecanismos nativos de Git sin scripts propios; seguir `main` recibe arreglos de Exact al instante con `git pull`.
*   **Cons**: Los submódulos agregan fricción operativa (`--recursive`, estados *detached HEAD*) e introducen el árbol entero de Exact dentro del repositorio, contaminando búsquedas. Seguir `main` en un framework pre-1.0 rompe CI y desincroniza local frente a CI sin cambios propios.
*   **Reason for Rejection**: *Rejected by author:* Se eligió fijar un commit SHA explícito en `.exact-version` junto con `tools/setup-exact.sh` y el enlace gitignored `.exact/checkout`.

### Alternative D: Compilar APK de Android y binario nativo Linux en GitHub Actions en cada push

*   **Pros**: Detectaría roturas de compilación nativa (NDK, Gradle, librerías Wayland/Vulkan) automáticamente en cada PR.
*   **Cons**: Multiplica el tiempo y el costo de mantenimiento del CI en la etapa de scaffolding, y aun así no puede ejecutar `verify android` al no disponer del teléfono físico por USB.
*   **Reason for Rejection**: *Rejected by author:* El CI inicial se acota a chequeos rápidos de contrato, tipos y tema (`contract build`, `contract types --check`, `forma check`).

### Alternative E: Obtener binarios CLI de Exact en CI vía `setup --platform web` o imagen Docker en GHCR

*   **Pros**: `setup --platform web` evita instalar Rust en el runner si existe un prebuilt publicado; una imagen en GHCR no sufre expulsión de caché a los 7 días.
*   **Cons**: `expo/exact` no publica GitHub Releases y depender de prebuilts externos falla si el SHA fijado en `.exact-version` no tiene artefacto disponible; mantener una imagen Docker en GHCR añade un workflow y un artefacto extra que actualizar cada vez que cambia `.exact-version`.
*   **Reason for Rejection**: *Rejected by author:* Se eligió compilar las herramientas Rust desde el checkout fijado y cachear los binarios en `actions/cache` usando `hash(.exact-version)` como clave.

### Alternative F: Dejar las 32 especificaciones en `features/` y colocar la app Exact en `app/`

*   **Pros**: No requiere mover ni reescribir rutas relativas en los archivos de documentación existentes.
*   **Cons**: Añade un nivel adicional (`app/`) a todos los comandos de Exact, rutas de CI y referencias externas de `DESIGN.md`, rompiendo la convención plana de proyecto en raíz.
*   **Reason for Rejection**: *Rejected by author:* Al ser únicamente documentación, se mueven las 32 specs a `docs/features/` y se deja `features/` en la raíz exclusivamente para módulos Exact.

### Alternative G: Scaffolding solo con carpetas vacías o tabla temporal `smoke_test` en SQLite

*   **Pros**: Menos archivos iniciales al no crear `features/shell/` ni `ui_state`.
*   **Cons**: Carpetas vacías no demuestran que el puente `app.contract` ↔ `app.contract.d.ts` ↔ `data.ts` ↔ SQLite compile y arranque en Linux y Android; una tabla temporal `smoke_test` en la migración `001` queda permanentemente en el historial de esquema.
*   **Reason for Rejection**: *Rejected during review:* Se adoptó un shell mínimo conectado a la tabla real `ui_state` para verificar lectura/escritura en dispositivo sin ensuciar las migraciones.

--------------------------------------------------------------------------------

## Non-Functional Requirements

*   **Reproducibilidad y determinismo de build:** Local y CI deben ejecutar exactamente el mismo commit SHA de `expo/exact` leído desde `.exact-version`, y el runtime de datos (`app.ts`, `core/`) no puede llamar a `Date.now()` ni `Math.random()` para preservar el reloj virtual determinista de los tests de Exact.
*   **Integridad de datos local:** Toda escritura en SQLite corre bajo `WAL` y `foreign_keys = ON`, con migraciones idempotentes registradas en `_schema_migrations` para evitar estados parciales ante cierres abruptos en móvil.
*   **Latencia de CI:** Con la caché de `actions/cache` caliente para `.exact-version`, el job de CI debe completar los tres chequeos (`contract build`, `contract types --check`, `forma check`) en menos de 60 segundos.
*   **Accesibilidad y contraste:** `app.forma` debe pasar `forma check .` sin advertencias de contraste (`forma-contrast`), respetando ≥ 4.5:1 en texto y ≥ 5.3:1 en `AccentColor` sobre `#FFFFFF`. Los adornos de terminal (`// ` y `_`) se marcan con `aria-hidden=true`.
*   **Seguridad y privacidad:** Ningún dato personal ni secreto se versiona en Git; las bases `.db` de prueba y `.exact/checkout` permanecen en `.gitignore`.

--------------------------------------------------------------------------------

### Additional Resources

*   `DESIGN.md` — Sistema de diseño **Turquesa Terminal** y mapeo base a `app.forma`.
*   `design/turquesa-terminal.html` — Referencia visual interactiva (Linux + Android, oscuro/claro, sticker sheet).
*   `docs/features/` (actualmente `features/`) — 32 especificaciones funcionales de Memorigi Web.
*   `concepts_brief.md` — Resumen de ideación y decisiones acordadas en `/egm-brainstorm`.
*   `expo/exact` (`docs/start-here.md`, `docs/recipes/feature-sources.md`, `docs/recipes/forma.md`, `docs/recipes/theme.md`, `docs/recipes/symbols.md`).

### Future Improvements

*   **Builds nativos en CI:** Agregar un workflow nocturno o manual (`workflow_dispatch`) que compile el APK de Android y el binario de Linux para detectar roturas nativas sin frenar cada PR.
*   **Capa de sincronización y cuentas:** Incorporar una tabla de outbox/sync y autenticación sobre el esquema ya preparado con UUIDv7, `updated_at` y `deleted_at` una vez que las features locales centrales estén completas.
*   **Cobertura de `verify android` automatizada:** Evaluar un runner con emulador o dispositivo dedicado si el volumen de PRs crece.

--------------------------------------------------------------------------------

## Detailed Implementation Plan

La implementación se organiza en **4 fases incrementales** con un checkpoint verificable al cierre de cada fase para mantener el repositorio estable en todo momento.

### Target Files to Create/Modify

#### Fase 1: Reubicación de documentación y bootstrap del entorno Exact

##### 1. `features/` → `docs/features/` (Move)

*   **Type / Scope**: Documentación de especificaciones (32 archivos Markdown en `README.md` y los subdirectorios `01-autenticacion-y-acceso/`, `02-navegacion-y-vistas-principales/`, `03-organizacion-listas-y-grupos/`, `04-tareas-y-edicion/`, `05-gestos-ux-microinteracciones-y-atajos/`, `06-configuracion-y-cuenta/`, `07-integraciones-y-web-vs-movil/`).
*   **Proposed Changes**: Mover `features/` a `docs/features/` mediante `git mv features docs/features` para preservar el historial y liberar `features/` en la raíz exclusivamente para módulos Exact.

##### 2. `docs/features/README.md` (Modify)

*   **Type / Scope**: Índice de documentación.
*   **Proposed Changes**: Reescribir los 31 enlaces absolutos heredados (`file:///home/miguel-ciavato/Documents/agy/memorigi/...`) a rutas relativas (`./01-autenticacion-y-acceso/...`) para que sean válidos en cualquier máquina.

##### 3. `.gitignore` (Create)

*   **Type / Scope**: Configuración de Git.
*   **Proposed Changes**: Ignorar `.exact/` (symlink `.exact/checkout` y archivos temporales de Exact), `node_modules/`, artefactos de build nativos de Linux y Android (`target/`, `build/`, `*.apk`, `.gradle/`) y bases SQLite locales de desarrollo/pruebas (`*.db`, `*.db-wal`, `*.db-shm`). Mantener rastreados en Git `.exact-version`, `exact.mjs`, `app.contract.d.ts` y `tools/`.

##### 4. `.exact-version` (Create — Fase 0 Bootstrap)

*   **Type / Scope**: Configuración de versión de framework.
*   **Proposed Changes**: Archivo de una línea con el commit SHA completo (40 caracteres) de `expo/exact` validado en Linux y Android, leído por `tools/setup-exact.sh` y `.github/workflows/ci.yml`. Se genera inicialmente ejecutando `./tools/setup-exact.sh --init` (clona `https://github.com/expo/exact.git`, captura `HEAD` y escribe el SHA en `.exact-version`).

##### 5. `exact.mjs` (Create)

*   **Type / Scope**: Launcher raíz de Exact (versionado en Git).
*   **Proposed Changes**: Launcher estándar del proyecto generado por `expo/exact` (`exact new` o copiado en bootstrap) que resuelve `EXACT` / `.exact/checkout` y delega todos los subcomandos `bun exact.mjs <cmd>` al checkout fijado en `.exact-version`.

##### 6. `tools/setup-exact.sh` (Create)

*   **Type / Scope**: Script de aprovisionamiento local y CI (Bash, ejecutable).
*   **Proposed Changes**: Verifica la existencia de `bun` en `PATH` (si falta, termina con exit `1` e imprime el comando oficial de instalación). Acepta `--init` para bootstrap inicial (clona `https://github.com/expo/exact.git` en `EXACT_CACHE_DIR`, por defecto `~/.cache/lock-in/exact`, y escribe el SHA de `HEAD` en `.exact-version`). En modo normal lee el SHA de `.exact-version`, clona o actualiza `https://github.com/expo/exact.git` en `EXACT_CACHE_DIR` mediante `git checkout --detach <SHA>`, compila los binarios CLI Rust de Exact si aún no existen en `EXACT_CACHE_DIR` (usando el script/comando de build del checkout), crea el symlink `.exact/checkout` hacia `EXACT_CACHE_DIR` y ejecuta `bun exact.mjs --help` para inicializar enlaces internos.

##### 7. `tools/doctor.sh` (Create)

*   **Type / Scope**: Script de diagnóstico de entorno (Bash, ejecutable).
*   **Proposed Changes**: Verifica prerrequisitos obligatorios (exit `1` si falta alguno): `bun --version`, existencia y coincidencia exacta de SHA en `.exact/checkout`, `rustc` y `cargo`, `rustup target list --installed` conteniendo `aarch64-linux-android`, `${ANDROID_HOME:-$HOME/Android/Sdk}` con NDK y `build-tools`, y los paquetes `pkg-config` de Linux (Wayland/Vulkan/GTK) declarados en el script a partir del checkout fijado en `.exact-version`. Además comprueba `adb devices`: si no hay dispositivo conectado emite advertencia en `stderr` con exit `0`, o falla con exit `1` cuando se invoca con `--require-device`.

*   **Checkpoint Fase 1:** `./tools/setup-exact.sh --init` (o sin flag una vez fijado `.exact-version`) y `./tools/doctor.sh` terminan con exit `0`, y `git status` muestra `docs/features/` sin rastros de specs en `features/`.

---

#### Fase 2: Manifiestos, tipografía y tema (`app.forma`)

##### 8. `app.json` (Create)

*   **Type / Scope**: Manifiesto de la aplicación Exact.
*   **Proposed Changes**: Declarar `name: "Lock-in"`, identificador de paquete `com.lockin.app`, targets habilitados (`["linux", "android"]`), ventana inicial de Linux `1024x700` con mínimo `720x500` (alineado al breakpoint de `DESIGN.md`), fuentes empaquetadas (`assets/fonts/JetBrainsMono-Regular.ttf`, `assets/fonts/JetBrainsMono-Bold.ttf`) y apariencia inicial `dark`.

##### 9. `package.json` (Create)

*   **Type / Scope**: Manifiesto de dependencias y scripts del repositorio.
*   **Proposed Changes**: Configurar nombre `lock-in`, declarar las dependencias locales `@exact/*` apuntando por ruta `file:./.exact/checkout/...` generadas por el scaffold de Exact, y exponer los scripts compuestos:
    *   `setup`: `./tools/setup-exact.sh`
    *   `doctor`: `./tools/doctor.sh`
    *   `types:gen`: `bun exact.mjs contract types app.contract -o app.contract.d.ts`
    *   `check:fast`: `bun test tests/core.test.ts && bun exact.mjs contract build app.contract --json --errors-only && bun exact.mjs contract types --check app.contract && bun exact.mjs forma check .`
    *   `check:linux`: `bun exact.mjs linux && bun exact.mjs test linux`
    *   `dev:android`: `./tools/android-live.sh`

##### 10. `assets/fonts/JetBrainsMono-Regular.ttf`, `assets/fonts/JetBrainsMono-Bold.ttf` y `assets/fonts/OFL.txt` (Create)

*   **Type / Scope**: Assets tipográficos (JetBrains Mono `v2.304`, licencia SIL OFL-1.1).
*   **Proposed Changes**: Incluir únicamente los pesos `400` (Regular) y `700` (Bold) definidos en `DESIGN.md` junto con el archivo de licencia `OFL.txt` requerido por OFL-1.1, para acotar el tamaño del APK y asegurar la misma familia tipográfica y pesos en Android y Linux sin depender de fuentes del sistema.

##### 11. `app.forma` (Create)

*   **Type / Scope**: Archivo de tokens de marca de Exact.
*   **Proposed Changes**: Definir `forma brand` con `family.mono = "JetBrains Mono", monospace` y la tabla exacta de 14 tokens `light-dark(...)` (anotando `pair=` únicamente en tokens de texto/tinta con contraste ≥ 4.5:1; los bordes UI como `border.checkbox` —3.69:1 sobre `#080D0E`— y superficies no llevan `pair=`):

| Token | Light | Dark | `pair=` |
| :--- | :--- | :--- | :--- |
| `AccentColor` | `#006B66` | `#007872` | *(evaluado contra `#FFFFFF` por Exact)* |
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

##### 12. `DESIGN.md` (Modify)

*   **Type / Scope**: Documentación del sistema de diseño.
*   **Proposed Changes**: Sincronizar el bloque `forma brand` en la sección `Exact Platform Mapping (Android & Linux)` añadiendo `surface.sidebar` y `border.checkbox` para mantener paridad exacta con `app.forma`.

*   **Checkpoint Fase 2:** `bun exact.mjs forma check .` termina con exit `0` sin advertencias `forma-contrast` ni errores de tokens o fuentes.

---

#### Fase 3: Núcleo compartido (`core/`), shell modular (`features/shell/`) y tests

##### 13. `core/domain/routes.ts` (Create)

*   **Type / Scope**: Módulo TypeScript de dominio compartido.
*   **Proposed Changes**: Definir `type AppRoute = 'inbox' | 'today' | 'upcoming' | 'lists' | 'logbook'`, `const DEFAULT_ROUTE: AppRoute = 'today'` y `parseAppRoute(raw: string): AppRoute` (devuelve `DEFAULT_ROUTE` ante cualquier valor fuera de la unión).

##### 14. `core/domain/id.ts` (Create)

*   **Type / Scope**: Módulo TypeScript de dominio compartido.
*   **Proposed Changes**: Implementar el generador **UUIDv7** determinista `createUuidV7(timestampMs: number, entropyBytes: Uint8Array): string` (sin `Date.now()` ni `Math.random()`; exige `Number.isInteger(timestampMs) && timestampMs >= 0` y `entropyBytes.length >= 10` para los 80 bits `rand_a`+`rand_b` de RFC 9562, lanzando `RangeError` ante argumentos inválidos) y el validador `isValidUuidV7(value: string): boolean` (valida estructura canónica, nibble de versión `7` y variante `[89ab]`).

##### 15. `core/db/migrations/001_init.ts` (Create)

*   **Type / Scope**: Migración inicial SQLite.
*   **Proposed Changes**: Exportar `migration001Init: Migration` (`{ version: 1, name: '001_init', sql: [...] }`) que crea `_schema_migrations (version, name, applied_at)` y `ui_state (key, value, updated_at)`.

##### 16. `core/db/migrations.ts` (Create)

*   **Type / Scope**: Ejecutor de migraciones SQLite.
*   **Proposed Changes**: Exportar `interface Migration { version: number; name: string; sql: readonly string[] }`, el arreglo ordenado `MIGRATIONS: readonly Migration[] = [migration001Init]` y `async function runMigrations(db: SqliteHandle, appliedAtMs = 0): Promise<void>`. Lee `PRAGMA user_version`, filtra migraciones con `version > currentVersion` en orden ascendente y ejecuta cada una en una transacción (`BEGIN` → ejecuta cada sentencia de `sql[]` → `INSERT INTO _schema_migrations` con `appliedAtMs` → `PRAGMA user_version = <version>` como entero literal, ya que SQLite no admite bind `?` en `PRAGMA` → `COMMIT`). Ante cualquier error ejecuta `ROLLBACK` y relanza la excepción.

##### 17. `core/db/client.ts` (Create)

*   **Type / Scope**: Gestor único de conexión SQLite (`core/db`).
*   **Proposed Changes**: Exportar `const DB_GRANT = 'sqlite.open app:/data/lock-in.db'` y `async function openAppDb(storage: Storage, nowMs = 0): Promise<SqliteHandle>`. Almacena la promesa del handle en un `WeakMap<Storage, Promise<SqliteHandle>>` para reutilizar la conexión dentro de una misma instancia de `storage` sin contaminar `reload` ni bases efímeras entre tests. En la primera apertura aplica `PRAGMA journal_mode = WAL`, `PRAGMA foreign_keys = ON` y ejecuta `await runMigrations(db, nowMs)`.

##### 18. `features/shell/ui.contract` (Create)

*   **Type / Scope**: Vista Contract del shell vacío (propietaria de las 5 rutas canónicas).
*   **Proposed Changes**: Declarar `shape UiState { activeRoute: string }`, el recurso `uiState = loadUiState()`, la mutación `routeSaved = saveActiveRoute(route, nowMs)` que refresca `uiState`, y el componente `Shell` con las 5 rutas (`/inbox`, `/today`, `/upcoming`, `/lists`, `/logbook`). En anchos `>= 720px` (Linux) muestra barra lateral (`236px`) con los 4 destinos raíz, la sección de listas y `accent-color` raíz; en `< 720px` (Android) muestra `tablist` inferior de 4 pestañas (`bandeja`, `hoy`, `próximo`, `listas`) con enlace a `registro` dentro de `listas`. Al montar lee `uiState.activeRoute` para posicionar la ruta inicial sin disparar `saveActiveRoute`; la escritura solo ocurre ante acción explícita del usuario (`selectRoute`, recibiendo el timestamp del reloj de Exact). Cada pantalla renderiza título en minúsculas con cursor `_` (`aria-hidden=true`), estado vacío `[ ]` y `testId` fijos (`nav-inbox`, `nav-today`, `nav-upcoming`, `nav-lists`, `nav-logbook`, `view-title`, `empty-state`).

##### 19. `features/shell/data.ts` (Create)

*   **Type / Scope**: Módulo de datos `feature-sources` del shell.
*   **Proposed Changes**: Exportar `shellGrants = [DB_GRANT]` y `shellSources: Pick<Sources, 'loadUiState' | 'saveActiveRoute'>`. `loadUiState` abre la BD con `openAppDb(storage)` (`nowMs = 0` determinista si dispara `001_init` en lectura fría) y consulta `ui_state WHERE key = 'active_route'`, saneando el resultado con `parseAppRoute`. `saveActiveRoute([route, nowMs])` abre la BD con `openAppDb(storage, nowMs)`, valida con `parseAppRoute(route)` y ejecuta `INSERT ... ON CONFLICT(key) DO UPDATE` sobre `ui_state`.

##### 20. `app.contract` (Create)

*   **Type / Scope**: Punto de entrada Contract raíz.
*   **Proposed Changes**: Importar `Shell` desde `./features/shell/ui.contract`, declarar el componente raíz `App` y montar `Shell()` aplicando los tokens de `app.forma`.

##### 21. `app.contract.d.ts` (Create — generado)

*   **Type / Scope**: Declaración de tipos de costura Contract ↔ TypeScript.
*   **Proposed Changes**: Generado mediante `bun run types:gen` (`bun exact.mjs contract types app.contract -o app.contract.d.ts`) y rastreado en Git para que `contract types --check app.contract` en CI detecte desincronizaciones.

##### 22. `app.ts` (Create)

*   **Type / Scope**: Compositor global de fuentes y permisos de Exact.
*   **Proposed Changes**: Importar `shellSources` y `shellGrants` desde `./features/shell/data.ts`, exportar `grants` deduplicado y unido por salto de línea, componer `const sources: Sources = { ...shellSources }` y exportar `answer: Answer`.

##### 23. `tests/core.test.ts` (Create)

*   **Type / Scope**: Pruebas unitarias (`bun test`) del núcleo compartido.
*   **Proposed Changes**: Verificar `parseAppRoute` (valores válidos e inválidos → fallback `'today'`), `createUuidV7` e `isValidUuidV7` (determinismo, orden cronológico, formato RFC 9562 y `RangeError` ante `entropyBytes.length < 10` o `timestampMs < 0`) e idempotencia de `runMigrations` al ejecutarse dos veces consecutivas sobre SQLite en memoria.

##### 24. `tests/shell.test.contract` (Create)

*   **Type / Scope**: Suite de pruebas Contract del shell y persistencia SQLite.
*   **Proposed Changes**: Cubrir: (a) arranque por defecto en `hoy` (`view-title`); (b) cambio a `próximo` (`nav-upcoming`), `clock data` y `reload`, afirmando persistencia en `ui_state`; (c) navegación a `bandeja`, `listas` y `registro` en ancho escritorio (`>= 720px`) y en ancho estrecho (`< 720px`, verificando acceso a `registro` desde `listas`); y (d) caso borde de ruta inválida en `ui_state` retornando a `hoy`.

*   **Checkpoint Fase 3:** `bun run check:fast` y `bun run check:linux` terminan con exit `0`.

---

#### Fase 4: Live-reload Android USB, CI y guía para agentes

##### 25. `tools/android-live.sh` (Create)

*   **Type / Scope**: Script de desarrollo en vivo para Android por USB (Bash, ejecutable).
*   **Proposed Changes**: Comprueba dispositivo activo en `adb devices`, configura `adb reverse tcp:${PORT:-8765} tcp:${PORT:-8765}`, inicia `bun exact.mjs web` propagando el puerto `${PORT:-8765}` (mediante el flag o variable soportada por Exact), espera en un bucle acotado a que `127.0.0.1:${PORT:-8765}` acepte conexiones TCP antes de ejecutar `bun exact.mjs android --run --url http://127.0.0.1:${PORT:-8765}/`, y en el `trap` de `SIGINT`/`SIGTERM` detiene el servidor web y ejecuta `adb reverse --remove tcp:${PORT:-8765}`.

##### 26. `.github/workflows/ci.yml` (Create)

*   **Type / Scope**: Pipeline de CI en GitHub Actions.
*   **Proposed Changes**: Disparar en `push` a `main` y `pull_request`. Pasos: `actions/checkout`, instalar Bun y Rust, leer `.exact-version`, restaurar/guardar `actions/cache` sobre `path: ~/.cache/lock-in/exact` con clave `exact-tools-linux-${{ hashFiles('.exact-version') }}`, ejecutar `./tools/setup-exact.sh` (compilando los binarios CLI solo en cache miss) y ejecutar `bun run check:fast`.

##### 27. `AGENTS.md` (Create)

*   **Type / Scope**: Guía operativa del repositorio para agentes.
*   **Proposed Changes**: Documentar las plataformas objetivo (`linux`, `android`; Web solo live-reload), el patrón obligatorio `features/<modulo>/ui.contract` + `data.ts`, las 4 invariantes de esquema SQLite en `core/db`, los comandos de verificación (`bun run check:fast`, `bun run check:linux`, `bun run dev:android`) y la regla de mantener `docs/features/` como documentación de solo lectura (sin código fuente).

*   **Checkpoint Fase 4:** Smoke test Android USB completo + workflow de GitHub Actions con exit `0`.

### Verification Plan

*   **Setup & Toolchain (`doctor`):** Ejecutar `./tools/setup-exact.sh && ./tools/doctor.sh --require-device` y confirmar exit `0` con Bun, `.exact/checkout` en el SHA exacto de `.exact-version`, Android SDK/NDK, `aarch64-linux-android`, librerías Linux y dispositivo `adb` detectado.
*   **Unit Tests, Static Analysis, Contract & Theme (Local y CI):** Ejecutar `bun run check:fast`:
    *   `bun test tests/core.test.ts` termina con exit `0`.
    *   `bun exact.mjs contract build app.contract --json --errors-only` devuelve `[]` y exit `0`.
    *   `bun exact.mjs contract types --check app.contract` termina con exit `0`.
    *   `bun exact.mjs forma check .` termina con exit `0` sin advertencias `forma-contrast` ni tokens faltantes.
*   **Linux Build & Automated Tests:** Ejecutar `bun run check:linux` (`bun exact.mjs linux` + `bun exact.mjs test linux`) y confirmar que `tests/shell.test.contract` termina con exit `0`. Capturar `.exact/linux-shell.png` con `bun exact.mjs agent linux "screenshot .exact/linux-shell.png"` y verificar mediante inspección visual que aplica los colores de `app.forma` (tema Turquesa Terminal) y la tipografía `JetBrains Mono`.
*   **Android Physical Device (USB) E2E Smoke Test & Verification:**
    *   Compilar e instalar el APK en el teléfono conectado por USB y levantar recarga en vivo con `./tools/android-live.sh` (`adb reverse`).
    *   Navegar a `próximo` en la barra inferior, forzar el cierre de la app en el teléfono, reabrir y verificar que inicia en `próximo` (confirmando la persistencia en SQLite `ui_state` del dispositivo).
    *   Editar un texto en `features/shell/ui.contract` y verificar recarga en vivo en el teléfono sin recompilar el APK.
    *   Ejecutar `bun exact.mjs verify android` (light/dark, `fontScale >= 1.3`, `tree --ax`) sobre el teléfono conectado y confirmar ausencia de hallazgos bloqueantes.
*   **CI Workflow Verification:** Abrir un PR o push inicial y comprobar en GitHub Actions que el primer run compila y cachea `~/.cache/lock-in/exact` por `.exact-version`, y que un re-run consecutivo completa `bun run check:fast` en menos de 60 segundos desde caché.

--------------------------------------------------------------------------------

*Drafted with EGM*

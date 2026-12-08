---
version: alpha
name: Rigor — Turquesa Terminal
description: Sistema de diseño dark-first de estética terminal en turquesa fósforo y JetBrains Mono integral, optimizado para Exact en Android y Linux.
---

# Rigor — Turquesa Terminal

## Overview

**Rigor** adopta la estética **Turquesa Terminal**: una interfaz inspirada en los monitores de fósforo y las herramientas de línea de comandos, trasladada a un gestor de tareas personal multiplataforma en **Exact** (Android y Linux).

La interfaz está pensada primero para **modo oscuro** y diseñada para minimizar la fatiga visual en sesiones largas de trabajo y estudio. Prioriza el alto contraste, la densidad informativa limpia y la ausencia total de ruido decorativo: todo se construye con una única familia tipográfica monoespaciada (**JetBrains Mono**), superficies tonales limpias sin bordes por defecto, esquinas casi rectas (`2px`) y casillas a `90°`.

El foco visual principal de cada vista diaria (`hoy_`) es una tarjeta segmentada de progreso del día que muestra cuántas tareas faltan para cerrar la jornada. El turquesa fósforo (`#20E0CC`) se reserva estrictamente para lo accionable, lo seleccionado y el progreso completado; en Android, un acento nativo turquesa profundo (`#006B66` / `#007872`) alimenta el esquema de Material 3 para que los controles del sistema y las piezas propias pertenezcan a la misma familia cromática.

## Colors

La paleta se organiza en dos capas para respetar la regla de contraste de Exact (`forma-contrast`, donde todo botón nativo relleno lleva texto blanco `#FFFFFF`):

- **Primary / Turquesa Fósforo (`#20E0CC`):** Color de marca (`brand.fill` en modo oscuro) reservado exclusivamente a piezas propias de la app: botón flotante (FAB), elemento activo de navegación, segmentos completados de progreso, casillas marcadas y cursor `_`. Sobre **Ink Abisal (`#071012`)** alcanza un contraste de `11.54:1` (WCAG AAA).
- **Accent Native / Turquesa Profundo (`#006B66` claro / `#007872` oscuro):** Semilla de `AccentColor` en `app.forma`. Garantiza `6.37:1` (claro) y `5.34:1` (oscuro) frente a texto blanco en botones rellenos nativos y genera un esquema armónico de Material 3 en Android.
- **Superficies Oscuras (`#080D0E`, `#101719`, `#0C1214`):** Negros abisales con un matiz cian-pizarra muy sutil que evitan el negro puro sin ensuciar el fósforo turquesa.
- **Superficies Claras (`#F0F5F5`, `#FAFDFD`, `#E5EFEF`):** Papel mineral frío para el modo claro. En modo claro la marca se invierte (relleno `#0A1416` con tinta `#20E0CC`, contraste `11.20:1`) porque el turquesa brillante no contrasta sobre fondos claros.
- **Semánticos (`error` y `warning`):** Rojo coral (`#FF6B6B` / `#B8252A`) para tareas vencidas (`VENCIDAS`) y acciones destructivas; ámbar cálido (`#F5B841` / `#855100`) para fechas límite (`deadline`) y tareas recurrentes pausadas (`paused`).

```yaml
colors:
  primary: "#20E0CC"
  on-primary: "#071012"
  accent-native: "#006B66"
  accent-native-dark: "#007872"
  on-accent-native: "#FFFFFF"
  dark:
    surface: "#080D0E"
    surface-container: "#101719"
    surface-container-low: "#0C1214"
    surface-sidebar: "#0B1012"
    on-surface: "#E1F0EF"
    on-surface-muted: "#829C9E"
    border: "#1E2B2E"
    checkbox-border: "#567073"
    accent-text: "#20E0CC"
    brand-fill: "#20E0CC"
    on-brand-fill: "#071012"
    error: "#FF6B6B"
    warning: "#F5B841"
  light:
    surface: "#F0F5F5"
    surface-container: "#FAFDFD"
    surface-container-low: "#E5EFEF"
    surface-sidebar: "#E5EFEF"
    on-surface: "#0A1416"
    on-surface-muted: "#455B5E"
    border: "#C4D6D6"
    checkbox-border: "#526B6E"
    accent-text: "#006B66"
    brand-fill: "#0A1416"
    on-brand-fill: "#20E0CC"
    error: "#B8252A"
    warning: "#855100"
```

## Typography

Toda la aplicación utiliza una **única familia tipográfica empaquetada**: **JetBrains Mono**. Empaquetar una sola familia reduce el peso binario y garantiza coherencia visual absoluta entre cualquier distribución de Linux y Android, independientemente de las fuentes instaladas en el sistema.

- **Títulos de vista (`headline-lg`):** En **minúsculas** (`hoy`, `bandeja`, `próximo`, `registro`), peso `700`, seguidos de un cursor decorativo `_` en `accent.text` marcado con `aria-hidden=true`.
- **Cuerpo de tareas (`body-md`):** `0.9375rem` (equivalente a `15px` en raíz `16px`), peso `400` y `lineHeight: 1.55` para sostener una lectura cómoda incluso en títulos largos de tareas y notas.
- **Encabezados de sección (`label-md`):** Mayúsculas técnicas con `letterSpacing: 0.1em` sin prefijos decorativos (`LISTAS`, `VENCIDAS`, `HOY`).
- **Números tabulares (`numeric-lg`, `label-sm`):** Activan `"tnum" 1` (`fontFeature`) para que contadores (`2/5`), horas (`10:00`) y fechas (`vie 04.12`) nunca salten al actualizarse.
- **Escala relativa (`rem`):** Todos los tamaños se expresan en `rem` (y en Exact se enlazan con estilos de texto de plataforma cuando corresponde) para respetar el tamaño de fuente del usuario en Android (`fontScale`) y evitar advertencias `forma-type-fixed`.

```yaml
typography:
  headline-display:
    fontFamily: JetBrains Mono
    fontSize: 2rem
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: -0.01em
  headline-lg:
    fontFamily: JetBrains Mono
    fontSize: 1.6rem
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: -0.01em
  headline-md:
    fontFamily: JetBrains Mono
    fontSize: 1.25rem
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: JetBrains Mono
    fontSize: 1rem
    fontWeight: 700
    lineHeight: 1.3
  body-lg:
    fontFamily: JetBrains Mono
    fontSize: 1rem
    fontWeight: 400
    lineHeight: 1.55
  body-md:
    fontFamily: JetBrains Mono
    fontSize: 0.9375rem
    fontWeight: 400
    lineHeight: 1.55
  body-sm:
    fontFamily: JetBrains Mono
    fontSize: 0.8125rem
    fontWeight: 400
    lineHeight: 1.5
  label-lg:
    fontFamily: JetBrains Mono
    fontSize: 0.8125rem
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: 0.04em
  label-md:
    fontFamily: JetBrains Mono
    fontSize: 0.75rem
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: 0.1em
    fontFeature: '"tnum" 1'
  label-sm:
    fontFamily: JetBrains Mono
    fontSize: 0.7rem
    fontWeight: 400
    lineHeight: 1.3
    letterSpacing: 0.04em
    fontFeature: '"tnum" 1'
  numeric-lg:
    fontFamily: JetBrains Mono
    fontSize: 1.5rem
    fontWeight: 700
    lineHeight: 1
    fontFeature: '"tnum" 1'
```

## Layout & Spacing

El espaciado sigue una **escala estricta de base `4px` / `8px`**, adaptando la estructura de navegación a las convenciones nativas de cada plataforma:

- **Escritorio Linux (ancho ≥ `720px`):** Disposición de **dos paneles** con barra lateral fija (`236px`) para vistas inteligentes (`bandeja`, `hoy`, `próximo`, `registro`), grupos colapsables y listas personalizadas, más área principal fluida con margen horizontal de `24px`. En vistas detalle o edición dividida se activa `navigationSplit="split"`.
- **Android (móvil estrecho, `< 720px` / `360dp`–`430dp`):** Navegación minimalista dirigida por gestos basada en **Hub + hoja modal a pantalla completa** (sin barra de pestañas inferior, eliminando cromo persistente en pantalla), preservando estrictamente la geometría recta (`0px`/`2px`) de *Turquesa Terminal*:
  - **Ruta base (`hub` / Dashboard):** Barra superior con ícono de búsqueda (`1.375rem` en botón `48×48` sin borde sobre `surface.card`) a la izquierda y ajustes a la derecha (sin avatar ni cromo de cuenta, estrictamente local-first); fila de **4 botones cuadrados (`2px`, altura `64`) de solo ícono** con `aria-label` obligatorio (`bandeja`, `hoy`, `próximo`, `registro`) y símbolo ampliado a **`1.625rem`**, que aplican la **excepción de borde** (comparten `surface.page` como fondo con borde `1px solid line.hairline`); cuadrícula de **listas del usuario** en tarjetas `2px` sin borde sobre `surface.card` con ícono (`1.375rem`), nombre y contador numérico tabular de tareas pendientes; y un único **FAB `+` (`56×56`, `2px`, símbolo `1.5rem`) centrado abajo** para crear una nueva lista.
  - **Vista de módulo / lista (hoja a pantalla completa sobre el Hub):** La app abre directamente en `bandeja` presentada sobre el Hub mediante `navigationPresentation="fullscreen"`, `navigationBar="none"`, `background-color="transparent"` y áreas seguras con `var(--exact-safe-area-inset-*)`. Tocar cualquier vista inteligente o tarjeta de lista en el Hub desliza el módulo hacia arriba (`::view-transition-new`, `cubic-bezier(0.2, 0, 0, 1)`); **arrastrar o lanzar hacia abajo desde la cabecera fijada o el estado vacío (`pan` + `panrelease` + `-exact-spring` + `-exact-translate-velocity`)** preserva la velocidad del dedo hasta el borde inferior sin pausas intermedias y revela el Hub debajo, manteniendo libre el desplazamiento vertical y el reordenamiento por arrastre de la lista de tareas, mientras que el gesto **Atrás** del sistema o el menú `⋮` → `volver al hub` cierran con `::view-transition-old`.
  - **Estructura interna del módulo:** Cabecera centrada fijada como zona de arrastre (`module-header`, sin botón `←`: ícono `1.375rem`, título en minúsculas con cursor `_` estático, contador tabular de pendientes y botón de menú `⋮` centrado debajo), lista virtualizada de tareas o estado vacío minimalista (`[ ]`) y un único **FAB `+` (`56×56`, `2px`, símbolo `1.5rem`) centrado abajo** sobre pie opaco (junto al snackbar temporal `deshacer`) para abrir el editor inferior sin título `task-editor` (sincronizado con `keyboardHeight`). La **pulsación larga (`contextmenu`)** sobre una fila entra en **modo de selección múltiple** (permitiendo seleccionar varias tareas por toque simple y sustituyendo el FAB por una barra inferior mínima de solo íconos con acciones masivas y `⋮`), mientras que el toque simple fuera de selección abre la edición de esa tarea.
- **Áreas seguras e insets:** Exact gestiona los bordes del sistema (`edges`), el teclado virtual y las barras nativas; nunca se codifican paddings fijos para la barra de estado o gestos.
- **Anchos escalables:** Todo contenedor de texto evita `width` o `max-width` fijos en `px` que recorten contenido al aumentar el tamaño de fuente (`lower-text-px-width`), prefiriendo `flex=1` con `min-width=0` o cotas en `rem`.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  2xl: 32px
  layout:
    mobile:
      columns: 4
      gutter: 12px
      margin: 16px
      fab-size: 56px
    desktop:
      columns: 12
      gutter: 24px
      margin: 24px
      sidebar-width: 236px
      max-content-width: 960px
```

## Elevation & Depth

La profundidad es **plana y tonal**: no se utilizan sombras proyectadas (`box-shadow`) ni bordes genéricos en tarjetas, listas, botones o contenedores elevados (evitando el ruido visual tipo *slop* en Android). La jerarquía visual se establece mediante:

1. **Superficies tonales sin bordes (regla general):** El contraste directo entre `surface` (`#080D0E` oscuro / `#F0F5F5` claro) y `surface-container` (`#101719` oscuro / `#FAFDFD` claro) delimita tarjetas de listas, **campos de edición (`input` y `textarea`)**, botones de acción (`hub-search`, `hub-settings`) y contenedores (`empty-state`) sin necesidad de trazos `border`. Está **prohibido** combinar fondo tonal relleno (`surface.card` / `surface-container`) con un borde en campos de edición, tarjetas o botones. `surface-container-low` se reserva para barras de navegación y cabecera de ventana.
2. **Excepción de elementos con borde (`1px solid line.hairline`):** Todo elemento o botón que conserve un borde debe **compartir exactamente el color de fondo de su superficie padre (`surface`)** en lugar de combinar relleno elevado (`surface-container`) y borde a la vez. Esta excepción se aplica a los **4 botones de módulos del menú principal (Hub)** (`bandeja`, `hoy`, `próximo`, `registro`), además del divisor estructural lateral en escritorio (`border-right` del sidebar) y etiquetas `#hashtag` sobre fondo de página.
3. **Acento de borde (`1px solid accent-text`):** Reservado exclusivamente a superficies activas de mayor prioridad: la tarjeta de enfoque diario (`focus-card`), el borde superior (`2px`) del editor inferior de tareas (`task-editor-sheet`) y la barra flotante de selección múltiple (`action-toolbar`).
4. **Diferencia por host en listas de tareas:**
   - **Linux:** El escritorio dibuja una línea divisoria de `1px` entre filas de tareas (`list` por defecto en host pintado).
   - **Android:** Las listas siguen la convención de Material 3 **sin líneas ni bordes entre filas ni alrededor del contenedor**, apoyándose en el ritmo vertical (`10px` de padding) y el contraste tonal.

## Shapes

El lenguaje de formas es **geometría de terminal**: aristas firmes y precisas que transmiten velocidad y rigor técnico.

- **Controles y contenedores (`2px`):** Botones, tarjetas, chips activos, snackbars, selector de modo y el FAB utilizan un radio mínimo de `2px`.
- **Casillas, etiquetas y puntos de lista (`0px`):** Los checkboxes de tareas, las píldoras `#lista` y los indicadores de color de cada lista en la barra lateral son **cuadrados exactos a `90°`**.
- **Íconos vectoriales:** Trazos de `1.6px` con remate recto (`stroke-linecap: square`) y uniones angulares (`stroke-linejoin: miter`), siempre mediante símbolos de Exact (`image "symbol:..."` o `app.forma` `icons`), nunca emojis ni caracteres Unicode decorativos.

```yaml
rounded:
  none: 0px
  xs: 2px
  sm: 2px
  md: 2px
  lg: 4px
  full: 9999px
```

## Motion & Micro-interaction

El movimiento es **seco, inmediato y funcional**, sin rebotes ni animaciones ornamentales. Solo se animan propiedades compuestas (`transform`, `opacity`, `color`, `background-color`).

- **Qué se mueve:** Cambio de estado al pulsar controles y filtros (`state-change`), apertura/cierre de hojas inferiores como el editor de tareas y menús (`surface-enter` / `surface-exit`), marcado de casillas con actualización de la barra segmentada (`checkbox-complete`) y reordenamiento de tareas/encabezados/subtareas por arrastre (`list-reorder`).
- **Qué NO se mueve:** El cursor `_` junto al título de pantalla es **estático** (no parpadea en bucle) para evitar distracción cognitiva. Ningún elemento gira o pulsa en reposo, salvo el indicador explícito de sincronización activa.
- **Tiempos de plataforma en Exact:** Los botones nativos conservan su respuesta propia (resorte Compose en Android, temporización GTK en Linux). En cambios de estado propios, las entradas desaceleran y las salidas aceleran.
- **Accesibilidad:** Cuando el sistema activa `prefers-reduced-motion`, toda duración de transición se reduce a `0ms` y las hojas aparecen/desaparecen instantáneamente.
- **Feedback háptico (Android):** `haptic("selection")` al alternar filtros o selección múltiple; `haptic("success")` al completar una tarea o cerrar el día.
- **Entrada continua (Batch Entry):** Al guardar una tarea nueva desde el editor inferior, la hoja permanece abierta, limpia título y notas, y conserva la lista y fecha elegidas para capturar múltiples tareas seguidas sin fricción.

```yaml
motion:
  state-change:
    duration: 90ms
    delay: 0ms
    timingFunction: ease-out
  checkbox-complete:
    duration: 120ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 140ms
    delay: 0ms
    timingFunction: cubic-bezier(0.4, 0, 1, 1)
  list-reorder:
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tono de voz:** Seco, directo y operativo. Evita exclamaciones, frases motivacionales exageradas y relleno conversacional. El foco está en el dato accionable (`3 restantes para cerrar el día`, no `¡Genial, ya casi terminas!`).
- **Mayúsculas y minúsculas:** **Minúsculas** en títulos de vista (`hoy_`, `bandeja_`, `próximo_`, `registro_`), etiquetas de botones (`guardar`, `cancelar`, `eliminar`, `ver`), ítems de navegación y nombres de listas/etiquetas con `#`. Las siglas o acrónimos en el contenido del usuario (`PR`, `API`) se respetan intactos. Los encabezados de sección (`VENCIDAS`, `HOY`, `LISTAS`) van en mayúsculas compactas con `letterSpacing: 0.1em`.
- **Terminología canónica:**
  - Vistas principales: **bandeja** (no *inbox* ni *entrada*), **hoy**, **próximo** (no *próximamente* ni *agenda*), **registro** (no *historial* ni *logbook*).
  - Organización: **grupo**, **lista**, **encabezado**, **etiqueta** (`#tag`).
  - Fechas: **fecha** (`do date`) y **límite** (`deadline`); nunca usar *vencimiento* de forma ambigua para ambos.
  - Estados de tarea: **pendiente**, **completada**, **cancelada**, **pausada**, **en espera**.
- **Etiquetas de botones y acciones:** Verbo corto orientado al resultado (`guardar`, `añadir tarea`, `mover a hoy`, `eliminar lista`, `ver`). Nunca usar etiquetas genéricas como `OK` o `Aceptar`.
- **Estados vacíos, carga y error:**
  - Vacío: símbolo ASCII mínimo (`[ ]`), una sola línea indicando qué va aquí y botón directo de creación (`bandeja vacía · pulsa + para capturar una tarea`).
  - Carga: texto breve `sincronizando…` solo cuando `not current(x)` (evitar parpadeo en recargas en segundo plano).
  - Error: indica qué falló y ofrece acción inmediata (`no se pudo guardar · reintentar`).
- **Números, fechas y unidades:** Fechas cortas con punto o abreviatura en minúscula (`vie 04.12`, `lun 30 nov`), reloj de 24 h por defecto (`10:00`, configurable a `12H` en ajustes), progreso como fracción sin espacios (`2/5`), y espacio entre valor y unidad (`5 km`, `4 días`).

## Components

Las implementaciones de referencia visual y pruebas de estado viven en `@design/turquesa-terminal.html`. Leer cada bloque antes de construir su equivalente en `.contract`:

- **Botones (nativo M3 vs marca)** → `@design/turquesa-terminal.html#button-primary` — `button-native`, `button-brand`, `button-secondary`, `button-destructive`, `fab`
- **Casillas de tarea (5 estados)** → `@design/turquesa-terminal.html#task-checkboxes` — `pending`, `completed`, `canceled`, `paused`, `waiting`
- **Tarjeta de enfoque segmentada** → `@design/turquesa-terminal.html#focus-card` — progreso diario `N/M` con segmentos
- **Chips de etiquetas y lista padre** → `@design/turquesa-terminal.html#chip-filter` — `#etiqueta` activo/inactivo y `#lista`
- **Editor inferior de tareas** → `@design/turquesa-terminal.html#task-editor-sheet` — hoja inferior con entrada continua (batch entry)
- **Barra de selección múltiple** → `@design/turquesa-terminal.html#action-toolbar` — acciones en lote (`Ctrl+Click` / `Shift+Click` / long-press)
- **Estado vacío** → `@design/turquesa-terminal.html#empty-state` — marcador `[ ]` con CTA directo

```yaml
components:
  button-native:
    backgroundColor: "{colors.accent-native-dark}"
    textColor: "{colors.on-accent-native}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.sm}"
    padding: "{spacing.md}"
  button-brand:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.sm}"
    padding: "8px 18px"
  button-secondary:
    backgroundColor: "{colors.dark.surface}"
    textColor: "{colors.dark.on-surface}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.sm}"
    padding: "8px 18px"
  button-destructive:
    backgroundColor: "{colors.dark.surface}"
    textColor: "{colors.dark.error}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.sm}"
    padding: "{spacing.md}"
  fab:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sm}"
    width: 56px
    height: 56px
  task-checkbox:
    backgroundColor: "{colors.dark.surface}"
    textColor: "{colors.dark.checkbox-border}"
    rounded: "{rounded.none}"
    size: 18px
  task-checkbox-completed:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.none}"
    size: 18px
  chip-filter:
    backgroundColor: "{colors.dark.surface}"
    textColor: "{colors.dark.on-surface-muted}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.none}"
    padding: "{spacing.xs}"
  chip-filter-active:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.none}"
    padding: "{spacing.xs}"
  focus-card:
    backgroundColor: "{colors.dark.surface}"
    textColor: "{colors.dark.on-surface}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: "{spacing.lg}"
  snackbar:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.sm}"
    padding: "6px 14px"
  task-editor-sheet:
    backgroundColor: "{colors.dark.surface}"
    textColor: "{colors.dark.on-surface}"
    typography: "{typography.body-md}"
    rounded: "{rounded.sm}"
    padding: "{spacing.lg}"
```

## Do's and Don'ts

- **Do** usar `AccentColor` (`#006B66` / `#007872`) únicamente como acento de controles nativos de plataforma (`buttonStyle="filled"`, switches, semilla Material 3) para garantizar contraste ≥ `5.3:1` sobre texto blanco y pasar `forma check`.
- **Don't** asignar el turquesa brillante (`#20E0CC`) a `AccentColor`: provocaría advertencias `forma-contrast` bajo texto blanco en botones rellenos.
- **Do** invertir la marca en modo claro (`#0A1416` de relleno con texto `#20E0CC`) para mantener contraste AAA (`11.20:1`) en selecciones, FAB y snackbars.
- **Don't** aplicar `background-color`, `border` o `font-size` directamente sobre controles de plataforma (`button` con `buttonStyle`, inputs nativos o barras) salvo cuando se declare un control propio sin `buttonStyle`.
- **Do** marcar el cursor `_` del título con `aria-hidden=true` para mantener limpio el árbol de accesibilidad (`verify` / `tree --ax`).
- **Don't** hacer parpadear el cursor `_` ni añadir sombras difuminadas (`box-shadow`) en tarjetas o botones.
- **Do** usar exclusivamente símbolos de Exact (`image "symbol:..."` o `app.forma` `icons`) para toda la iconografía, con `aria-label` en botones de solo ícono y `aria-hidden=true` junto a texto redundante.
- **Don't** usar emojis ni caracteres Unicode (como `★`, `▦`, `☑`) como íconos de interfaz.
- **Do** delimitar listas, tarjetas, campos de edición (`input` / `textarea`) y botones elevados mediante contraste tonal (`surface.card` sobre `surface.page`) sin bordes; y cuando un elemento conserve borde (`line.hairline` o `accent.text`), hacer que comparta `surface.page` como fondo (excepción aplicada a los 4 botones de módulos del Hub, filas seleccionadas en móvil y la barra de selección múltiple).
- **Don't** añadir bordes `1px` alrededor de campos de edición (`input` / `textarea`), tarjetas `surface.card`, listas o botones elevados con fondo relleno.
- **Do** mantener `width` en `rem` o `flex=1` con `min-width=0` en filas de tareas para que la vista pase la verificación de tamaño de texto máximo en Android y Linux sin desbordes.
- **Don't** mezclar radios redondeados (`12px`–`20px`) ni casillas circulares dentro del sistema: todas las aristas son `0px` o `2px`.

## Exact Platform Mapping (Android & Linux)

Referencia directa para trasladar este `DESIGN.md` a `app.forma` y `.contract` al inicializar el proyecto Exact:

```forma
forma brand

theme
  // Controles nativos y semilla Material 3 en Android (blanco >= 5.3:1)
  AccentColor    = light-dark(#006B66, #007872)

  // Turquesa fósforo de marca (piezas propias: FAB, selección, foco, done)
  brand.fill     = light-dark(#0A1416, #20E0CC)
  ink.on-brand   = light-dark(#20E0CC, #071012)  pair=brand.fill
  accent.text    = light-dark(#006B66, #20E0CC)  pair=surface.page

  // Superficies, bordes y tipografía
  surface.page    = light-dark(#F0F5F5, #080D0E)
  surface.card    = light-dark(#FAFDFD, #101719)
  surface.bar     = light-dark(#E5EFEF, #0C1214)
  surface.sidebar = light-dark(#E5EFEF, #0B1012)
  surface.scrim   = light-dark(#0A141666, #0000008C)
  line.hairline   = light-dark(#C4D6D6, #1E2B2E)
  border.checkbox = light-dark(#526B6E, #567073)
  text.primary    = light-dark(#0A1416, #E1F0EF)  pair=surface.page
  text.muted      = light-dark(#455B5E, #829C9E)  pair=surface.page

  // Estados semánticos
  status.overdue = light-dark(#B8252A, #FF6B6B)  pair=surface.page
  status.warn    = light-dark(#855100, #F5B841)  pair=surface.page

  // Tipografía empaquetada única
  family.mono    = "JetBrains Mono", monospace
```

### Reglas específicas por host

| Aspecto | Android (host pintado Material 3) | Linux (host pintado escritorio) |
| :--- | :--- | :--- |
| **Acento raíz** | `AccentColor` en `app.forma` siembra todo el esquema M3. | Definir además `accent-color` en la raíz para teñir controles. |
| **Navegación principal** | Hub base + módulos en hoja a pantalla completa (`navigationPresentation="fullscreen"`, `background-color="transparent"`, `pan`/`panrelease` + `-exact-spring` + `-exact-translate-velocity` y `::view-transition-*`, sin `tablist` inferior). Preserva el impulso al lanzar hacia abajo. | Barra lateral fija (`236px`) con vistas inteligentes, grupos y listas. |
| **Filas de lista** | `list` nativo sin líneas entre filas; long-press (`contextmenu`) inicia selección múltiple con barra inferior solo-íconos y toque simple edita o alterna selección. | `list` con línea de `1px` entre filas; click derecho (`contextmenu`) inicia selección múltiple con barra inferior solo-íconos y clic normal edita o alterna selección. |
| **Encabezado (`header`)** | En el Hub: barra superior de solo íconos (búsqueda y ajustes). En módulos: cabecera centrada propia (`navigationBar="none"`) con ícono, título minúsculas + `_`, contador y menú `...`. | Dibuja el `header` tal cual escrito; soporta atajos (`Double Shift` para búsqueda global, `Ctrl+Click` / `Shift+Click`). |
| **Verificación Exact** | `bun exact.mjs forma check .` + `bun exact.mjs verify android` (light/dark, `fontScale >= 1.3`, `tree --ax`). | `bun exact.mjs forma check .` + `bun exact.mjs linux` + `bun exact.mjs test linux` + `agent linux`. |

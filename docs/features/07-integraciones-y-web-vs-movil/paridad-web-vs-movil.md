# Paridad de Funcionalidades: Memorigi Web vs Móvil

Durante el recorrido completo de **Memorigi Web v7.4.1** y el análisis de su interfaz y código cliente, se documentaron las diferencias exactas entre lo disponible en la versión Web y lo exclusivo de la versión móvil (Android).

## 1. Funciones Visibles en el Menú Web pero Aún No Soportadas

| Función | Dónde aparece en Web | Comportamiento actual en Web v7.4.1 |
| :--- | :--- | :--- |
| **Board View (Vista Kanban / Tablero)** | Menú `⋮ → View as board` en `Inbox` y en todas las `Listas` | Muestra el snackbar **`"Board view is not yet supported on Web"`** y mantiene la vista de lista (`LIST`). Aunque existe código interno parcial para `N0.BOARD`, está bloqueado en `setViewAs`. |
| **Day View (Vista de Día)** | Menú `⋮ → Day View` en `Upcoming` | Muestra el snackbar **`"Day view is not yet supported on Web"`** y mantiene `Schedule View`. |

## 2. Funciones Marcadas Explícitamente como Exclusivas de Móvil (`(mobile)`)

En `/settings/subscription`, Memorigi identifica estas 7 capacidades como exclusivas de la app móvil:
1. **Productivity stats (mobile)** (`Dt.STATS`) — Estadísticas y gráficos de productividad.
2. **Nag me (mobile)** (`Dt.NAG_ME`) — Recordatorios persistentes repetitivos hasta completar la tarea.
3. **Pinned tasks (mobile)** (`Dt.PINNED_TASKS`) — Fijar tareas en la barra de notificaciones del teléfono.
4. **Google Calendar integration (mobile)** — La vinculación se configura en móvil; en Web los eventos sincronizados solo se muestran en modo lectura (`app-content-event-item`) dentro de `Today` y `Upcoming`.
5. **Third-party integrations (mobile)** (`Dt.INTEGRATIONS`) — Integraciones externas configuradas desde móvil.
6. **Upcoming tasks widget (mobile)** (`Dt.UPCOMING_TASKS_WIDGET`) — Widget de pantalla de inicio para Android.
7. **Read aloud notifications (mobile)** (`Dt.READ_ALOUD_NOTIFICATIONS`) — Lectura por voz de recordatorios.

## 3. Incompatibilidad Detectada con Configuración Sincronizada desde Móvil

- **Vista predeterminada `DASHBOARD`**: En móvil existe la pantalla de Dashboard como vista de inicio; en Web el Dashboard es una barra lateral fija. Si la cuenta trae `defaultView = "DASHBOARD"` sincronizado desde móvil, `/settings/theme-and-ui` emite en consola `ERROR Error: Invalid default view -> DASHBOARD`.

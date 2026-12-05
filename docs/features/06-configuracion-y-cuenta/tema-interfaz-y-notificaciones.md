# Tema, Interfaz y Notificaciones

## 1. Tema e Interfaz (`/settings/theme-and-ui`)

- **Componente**: `app-settings-theme-ui`

### Selección de Tema (`THEME`)
- Subtítulo: *"Personalize your Memorigi."*
- Presenta dos tarjetas interactivas con vista previa visual en miniatura de la aplicación (barra lateral, logo y botón FAB):
  1. **Tema Claro (`LIGHT`)** — `settings-theme-light`
  2. **Tema Oscuro (`DARK`)** — `settings-theme-dark`
- Al hacer clic en una tarjeta, el cambio de tema se aplica inmediatamente en toda la interfaz.

### Vista Predeterminada (`VIEW`)
- Permite elegir qué vista se abre por defecto al iniciar Memorigi Web (`Inbox`, `Today`, `Upcoming`, `Logbook`).
- **Hallazgo / Comportamiento anómalo observado en Web v7.4.1**: Si el usuario configuró `DASHBOARD` como vista predeterminada desde la app móvil de Memorigi, al entrar en `/settings/theme-and-ui` en Web la consola registra el error `ERROR Error: Invalid default view -> DASHBOARD` y el selector no muestra un valor válido, dado que la versión web siempre muestra el dashboard como barra lateral fija y no como vista independiente.

## 2. Notificaciones (`/settings/notifications`)

- **Componente**: `app-settings-notifications`
- Encabezado: `NOTIFICATIONS` — *"Customize notifications for due tasks and projects."*
- Contiene un único interruptor (`mat-slide-toggle`):
  - **`Reminders`**: *"Set a reminder when adding a do date or a deadline."*
  - Cuando está activado, asignar una fecha (`Do Date`) o fecha límite (`Deadline`) a una tarea o lista activa automáticamente un recordatorio sin tener que configurarlo manualmente cada vez.

# Editor de Tareas

- **Componente**: `app-task-editor` (renderizado como panel inferior `MatBottomSheet`)

## Cómo Abrirlo

- **Crear tarea**: Botón flotante `+` (FAB) en `Inbox`, `Today`, `Upcoming` o cualquier `List`; o el botón inline `New Task` en encabezados y días de `Upcoming`.
- **Editar tarea existente**: Clic normal (sin `Ctrl` ni `Shift`) sobre cualquier fila de tarea (`app-content-task-item`).

## Campos y Controles del Editor

1. **Título (`"I'm going to…"`)**: Campo multilínea con foco automático al abrir. Obligatorio para habilitar el botón `Save`.
2. **Notas (`"Notes"`)**: Campo de texto multilínea para descripciones extensas.
3. **Subtareas (`Subtasks`)**: Despliega el editor inline de subtareas (`app-subtask-editor`).
4. **Destino (`List` / Heading)**: Chip interactivo (ej. `[AUDIT] LISTA`) que abre `app-list-heading-picker` con buscador (`maxlength="50"`, soporte de `Enter`) para mover la tarea a Inbox, cualquier Lista o cualquier Encabezado.
5. **Fecha y hora (`Do Date`)**: Abre `app-date-time-picker` (con hora y recordatorio).
6. **Recurrencia (`Repeat`)**: Abre `app-repeat-picker`.
7. **Etiquetas (`Tags`)**: Abre `app-tag-picker` (plan pago).
8. **Fecha límite (`Deadline`)**: Abre el selector de fecha límite (plan pago).
9. **Adjuntos (`Attachments`)**: Abre `app-attachment-picker` (plan pago).
10. **Color (`Color`)**: Abre `app-color-picker` (54 colores).
11. **Ícono (`Icon`)**: Abre `app-icon-picker` (FontAwesome).
12. **Guardar (`Save`)**: Botón de guardado (ícono de disquete `ic_save_22px.svg`), deshabilitado mientras el título esté vacío.

## Micro-interacción de Entrada Rápida Continua (Batch Entry)

Al crear una tarea nueva y pulsar **`Save`**:
- La tarea se crea inmediatamente (snackbar `"Task created"`).
- **El editor NO se cierra automáticamente**: limpia el título y las notas, pero **conserva el contexto seleccionado** (la lista destino y la fecha `Do Date`), permitiendo escribir y guardar varias tareas consecutivas rápidamente.
- Para cerrar el editor, el usuario hace clic fuera del panel (backdrop) o presiona `Escape`.

## Estados Visuales de una Tarea (Checkboxes)

Cada fila de tarea (`app-content-task-item`) soporta 5 estados visuales de checkbox:
1. **Pending** (`ic_checkbox_pending_22px.svg`): Tarea pendiente normal.
2. **Completed** (`ic_checkbox_completed_22px.svg`): Tarea completada.
3. **Canceled** (`ic_checkbox_canceled_22px.svg`): Tarea cancelada.
4. **Paused** (`ic_checkbox_paused_22px.svg`): Tarea recurrente pausada.
5. **Waiting** (`ic_checkbox_waiting_22px.svg`): Tarea recurrente vinculada futura (no interactuable directamente).

## Indicadores de Metadatos en la Fila

- Fecha programada (`TOMORROW`, `WED, 21 OCT`, etc.) + ícono de campana (`ic_reminder_12px.svg`) si tiene recordatorio.
- Etiqueta de lista padre (en `Today`, `Upcoming`, `Logbook` y búsqueda).
- Barra de progreso circular (`round-progress-bar`) cuando tiene subtareas.
- Micro-íconos con tooltip inferior (`below`): recurrencia, etiquetas, adjuntos, notas y fecha límite (`Deadline`).

## Límites del Plan

- Límite global de tareas activas según suscripción (`"You've reached the maximum number of active tasks on your plan..."`; hasta **10,000** en Premium).
- Límite máximo de tareas por lista (`MAX_TASKS_PER_LIST`).

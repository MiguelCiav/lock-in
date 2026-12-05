# Acciones de Tarea y Selección Múltiple

- **Componentes**: `app-content-task-item`, `app-action-toolbar`, `app-action-menu`

## 1. Acciones Individuales sobre una Tarea

Accesibles mediante **click derecho** (`contextmenu`) sobre la fila o mediante los botones rápidos que aparecen al hacer **hover** (ícono de papelera roja para eliminar rápido y botón `⋮` para el menú completo):

1. **`Move to Inbox`**: Mueve la tarea a la bandeja de entrada.
2. **`Add to Today`**: Programa la tarea para el día de hoy.
3. **`Do Date` ▸**: Abre `app-date-time-picker` para cambiar fecha, hora y recordatorio.
4. **`Deadline` ▸**: Abre el selector de fecha límite (plan pago).
5. **`Pause` / `Resume`**: Pausa o reanuda tareas recurrentes.
6. **`Complete`**: Marca la tarea como completada (envía al Logbook; snackbar con botón `SHOW`).
7. **`Cancel`**: Marca la tarea como cancelada (envía al Logbook; snackbar con botón `SHOW`).
8. **`Duplicate`**: Crea una copia exacta de la tarea.
9. **`Move to…` ▸**: Abre `app-list-heading-picker` para mover la tarea a otra lista o encabezado.
10. **`Delete`**: Abre confirmación (`app-confirm-dialog`) y elimina permanentemente.

## 2. Selección Múltiple (`Ctrl + Click` y `Shift + Click`)

Memorigi Web soporta selección múltiple de tareas y listas dentro de `app-content`:
- **`Ctrl + Click`**: Alterna (añade o quita) el elemento actual de la selección (`selectionService.toggle`).
- **`Shift + Click`**: Expande la selección en rango desde el último elemento seleccionado hasta el elemento clicado (`selectionService.expand`).
- **`Escape`**: Limpia toda la selección activa (`selectionService.clear`).

## 3. Barra de Acciones Flotante (`app-action-toolbar`)

En cuanto hay uno o más elementos seleccionados, aparece un panel inferior flotante (`MatBottomSheet`) con botones rápidos y tooltips:
- **`Move to Inbox`**
- **`Add to Today`**
- **`Do Date`** (despliega `app-date-time-picker`)
- **`Move to…`** (despliega `app-list-heading-picker` para tareas o `app-group-picker` para listas)
- **`Delete`** (eliminación por lote con confirmación diferenciada para tareas, listas o mezcla de ítems)
- **`More` (`⋮`)**: Cierra la barra horizontal y abre el menú vertical completo **`app-action-menu`** con las acciones adicionales por lote (`Deadline`, `Pause`, `Resume`, `Complete`, `Cancel`, etc.).

# Recurrencia y Tareas Vinculadas

- **Componente**: `app-repeat-picker` (y soporte en `app-task-editor` / `app-content-task-item`)
- **Requisito de plan**: Función controlada por membresía (`Dt.RECURRING_TASKS`).

## Opciones de Recurrencia (`app-repeat-picker`)

Al pulsar el botón **`Repeat`** en el editor de tareas se despliegan 6 modos:
1. **`Never repeat`**: Sin repetición.
2. **`Daily`**: Repetición diaria.
3. **`Weekly`**: Repetición semanal.
4. **`Monthly`**: Repetición mensual.
5. **`Yearly`**: Repetición anual.
6. **`After completion`**: Genera la siguiente ocurrencia calculada a partir de la fecha en que se completa la tarea actual (ideal para hábitos o mantenimientos flexibles).

Cuando una tarea es recurrente, muestra el micro-ícono `ic_repeat_indicator_12px.svg` (tooltip `"Recurring"`) en su fila.

## Tareas Recurrentes Vinculadas (Linked Recurring Tasks)

Las instancias futuras proyectadas de una tarea recurrente (por ejemplo, en la vista `Upcoming`) funcionan como **tareas recurrentes vinculadas**:
- Aparecen con checkbox en estado **`Waiting`** (`ic_checkbox_waiting_22px.svg`) y **no tienen menú contextual** (`isWaiting()` bloquea `onContextMenu`).
- Al abrirlas en el editor (`app-task-editor`), aparecen en modo **solo lectura** (`task-editor-inactive`) con el ícono `ic_linked_recurrence_22px.svg` y el aviso:
  > *"This is a linked recurring task. You can see its information but you cannot update it. You can only change its values in the original task."*
- Incluyen el botón **`SHOW ORIGINAL TASK`** para saltar directamente a la tarea original y editar la serie.

## Pausar y Reanudar Recurrencia (`Pause` / `Resume`)

Desde el menú contextual de una tarea recurrente (o desde el menú de acciones en selección múltiple):
- **`Pause`**: Detiene temporalmente la generación de recurrencias y cambia el checkbox al estado `Paused` (`ic_checkbox_paused_22px.svg`). Snackbar: `"Tasks paused"`.
- **`Resume`**: Reactiva la tarea recurrente. Snackbar: `"Task resumed"` / `"Tasks resumed"`.

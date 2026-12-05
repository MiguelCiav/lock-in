# Subtareas

- **Componentes**: `app-subtask-editor`, `app-subtask-editor-item`
- **Requisito de plan**: Función controlada por membresía (`Dt.SUBTASKS`).

## Creación y Edición de Subtareas

Dentro del editor de tareas (`app-task-editor`), al pulsar el botón **`Subtasks`**:
1. Se inserta una lista interactiva de subtareas justo debajo del campo `Notes`.
2. Cada subtarea cuenta con:
   - **Checkbox individual** para marcarla como completada o pendiente.
   - **Área de texto multilínea** (placeholder `"Enter a subtask"`, longitud máxima de **200 caracteres**, autocompletado desactivado).
   - **Atajo `Enter`**: Presionar `Enter` dentro de una subtarea crea automáticamente una nueva subtarea debajo (`enterPressed()`).
   - **Botón de eliminar (`×`)**: Aparece en la fila (`ic_close_18px.svg`) para borrar esa subtarea específica.

## Reordenamiento y Micro-interacciones

- **Drag & Drop vertical**: Cada subtarea (`app-subtask-editor-item`) tiene `cdkDrag` con bloqueo de eje vertical (`cdkDragLockAxis="y"`), permitiendo arrastrar subtareas hacia arriba o abajo para cambiar su orden.
- **Hover (`mouseenter` / `mouseleave`)**: Resalta la subtarea activa y controla la visibilidad de sus controles rápidos.

## Indicador Visual de Progreso

En las vistas principales (`Inbox`, `Today`, `Upcoming`, `Lists`), cualquier tarea que contenga subtareas muestra automáticamente un **indicador circular de progreso** (`round-progress-bar` / `content-task-item-progress`) reflejando la proporción de subtareas completadas.

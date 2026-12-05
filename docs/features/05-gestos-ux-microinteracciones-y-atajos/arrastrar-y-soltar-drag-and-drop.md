# Arrastrar y Soltar (Drag & Drop)

Memorigi Web implementa arrastrar y soltar mediante **Angular CDK Drag & Drop** (`cdkDrag`, `cdkDragHandle`, `cdkDropList`, `cdkDropListDropped`), registrando el estado global de arrastre en `uiService.isDragging` (`cdkDragStarted` / `cdkDragEnded`) para suspender efectos de hover mientras se arrastra un elemento.

## Superficies con Drag & Drop Soportado

1. **Tareas dentro de una Lista o Inbox (`app-content-task-item` en `app-content`)**:
   - Permite reordenar tareas verticalmente cuando la vista está en `Default sort`.
   - Permite arrastrar una tarea hacia abajo de un **Encabezado (Heading)** para asignarla a esa sección (verificado en vivo moviendo una tarea bajo `SECCIÓN 1`).
   - Deshabilitado (`cdkDragDisabled`) en tareas vinculadas o vistas con ordenamiento automático activo.
2. **Encabezados dentro de una Lista o Inbox (`app-content-heading-item`)**:
   - Permite reordenar secciones completas; al mover un encabezado colapsado, el algoritmo `reorder()` mueve junto con él sus tareas hijas (`A.children`).
3. **Listas dentro de vistas de contenido (`app-content-list-item`)**:
   - Soporta `cdkDrag` para reordenamiento cuando corresponde.
4. **Barra lateral — Grupos y Listas (`app-dashboard-group-item` y `app-dashboard-list-item`)**:
   - Tanto los grupos como las listas cuentan con `cdkDrag` y `cdkDragHandle` para reorganizar el orden en la barra lateral y mover listas entre grupos.
5. **Subtareas (`app-subtask-editor-item`)**:
   - Reordenamiento vertical restringido estrictamente al eje Y (`cdkDragLockAxis="y"`) dentro del editor de subtareas.

## Notas Técnicas

- Al iniciar el arrastre (`cdkDragStarted`), Angular CDK crea una vista previa flotante del elemento arrastrado y actualiza el orden mediante `cdkDropListDropped` → `reorder()`.
- En el código interno existe una referencia a `dropGrid()` / `drop()` preparada para la futura vista de tablero (`BOARD`), aunque dicha vista aún no está habilitada en la versión web.

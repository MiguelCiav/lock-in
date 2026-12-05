# Etiquetas (Tags) y Filtrado

- **Componente**: `app-tag-picker` (y barra de chips en `app-content`)
- **Requisito de plan**: Función protegida por membresía (`Dt.TAGS`; disponible en planes pagos Pro/Premium; usuarios Basic ven el diálogo promocional `showFeatureTags`).

## Creación y Asignación de Etiquetas (`app-tag-picker`)

Desde el editor de tareas (`app-task-editor`), al pulsar el botón **`Tags`**:
1. Se despliega un menú con un campo de búsqueda **`Search…`** (`maxlength="50"`, foco automático, autocompletado desactivado).
2. Al escribir texto:
   - Filtra en tiempo real las etiquetas existentes.
   - Si la etiqueta no existe, pulsar **`Enter`** la crea y la asigna a la tarea.
3. Las etiquetas ya existentes aparecen en una lista (`tag-picker-items`) donde se pueden seleccionar/deseleccionar o eliminar.
4. Una tarea puede tener **múltiples etiquetas** simultáneamente.

## Filtrado por Etiquetas en Vistas

Todas las vistas basadas en `app-content` (`Inbox`, `Today`, `Upcoming`, `Logbook` y cada `List`) muestran debajo de su cabecera una barra horizontal de **chips de etiquetas** (`.tags-chip`).
- Al hacer clic en un chip de etiqueta, la vista se filtra inmediatamente para mostrar solo los elementos que contienen esa etiqueta.
- Al hacer clic nuevamente en el chip activo, se desactiva el filtro.

## Indicador Visual en Tareas y Listas

Los elementos que tienen etiquetas asignadas muestran el micro-ícono `ic_tag_indicator_12px.svg` en su fila, con tooltip informativo al hacer hover (`matTooltipPosition="below"`).

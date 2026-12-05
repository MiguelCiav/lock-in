# Búsqueda Global

- **Componente**: `app-search` (modal sobre `app-header`)

## Cómo Abrirlo

1. **Botón de lupa** en la esquina superior izquierda del encabezado (`app-header`), con tooltip `"Search (Double Shift)"`.
2. **Atajo global de teclado**: Presionar **`Shift` dos veces en menos de 180 ms** (si no hay otro diálogo o panel inferior abierto; si había una selección múltiple activa, la limpia automáticamente antes de abrir la búsqueda).

## Comportamiento y Alcance

- **Campo de búsqueda**: Placeholder `"Search…"`, longitud máxima de **100 caracteres**, autocompletado desactivado y foco automático al abrir (`cdkFocusInitial`).
- **Disparador de búsqueda**: Se ejecuta en tiempo real mediante eventos `keyup` (no solo `input`), buscando coincidencias de texto en:
  - **Listas** (`XListItem`)
  - **Tareas activas y registradas** (`XTaskItem`, incluyendo elementos en Logbook)
- **Presentación de resultados**:
  - Los resultados aparecen agrupados bajo el encabezado de su lista padre.
  - Cada resultado muestra su título, fecha (`Do Date`), lista padre e indicadores visuales (como `Deadline`).

## Navegación por Teclado

El componente implementa `handleKeyboardPressEvent` con soporte nativo para:
- **`ArrowUp` / `ArrowDown`**: Mueve el cursor de selección entre resultados con desplazamiento suave (`scrollIntoView({ behavior: "smooth" })`).
- **`Enter`**: Abre la lista o navega a la vista correspondiente de la tarea seleccionada (resaltando la tarea destino mediante `shouldHighlight`).
- **`Escape`**: Cierra el modal de búsqueda.

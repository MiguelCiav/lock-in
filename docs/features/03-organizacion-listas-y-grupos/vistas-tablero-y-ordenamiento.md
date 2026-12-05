# Vistas (Lista vs Tablero) y Ordenamiento

- **Componente**: `app-content`

## 1. Modos de Ordenamiento (`Sort By`)

Disponible en el menú `⋮` de **Today** y de cualquier **Lista** (`/list/:id`):

| Opción | Comportamiento |
| :--- | :--- |
| **`Default sort`** | Orden manual personalizado (el único modo donde el reordenamiento por Drag & Drop define la posición libremente). |
| **`By date`** | Ordena los elementos cronológicamente por fecha (`Do Date`). El menú muestra el estado `Sorted by date`. |
| **`By parent`** | Agrupa y ordena según la lista o proyecto padre (`Sorted by parent`). |
| **`By name`** | Ordena alfabéticamente por el título del elemento (`Sorted by name`). |

## 2. Visibilidad de Elementos Registrados (`Show / Hide logged items`)

Disponible en **Inbox**, **Today** y **Listas**:
- **`Show logged items`**: Muestra en línea las tareas completadas o canceladas pertenecientes a esa vista.
- **`Hide logged items`**: Oculta nuevamente los elementos completados/cancelados para mantener la vista enfocada en pendientes.
- Esta preferencia se persiste por lista (`isShowLoggedItems`) y para Inbox (`isInboxShowLoggedItems`).

## 3. Vista de Tablero (`View as board` / Kanban) — Estado en Web

Aunque el menú `⋮` de **Inbox** y de todas las **Listas** muestra la opción **`View as board`** (y el bundle de Angular contiene parte de la estructura interna para `N0.BOARD` y `[NO HEADING]`), esta vista **no está habilitada en la versión Web**:
- Al hacer clic en **`View as board`**, la aplicación mantiene la vista de lista (`N0.LIST`) y muestra el mensaje snackbar:
  > **`"Board view is not yet supported on Web"`**

Lo mismo ocurre con **`Day View`** en la vista `Upcoming`, que muestra:
  > **`"Day view is not yet supported on Web"`**

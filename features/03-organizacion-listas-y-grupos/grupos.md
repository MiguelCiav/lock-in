# Grupos

- **Componente**: `app-dashboard-group-item` (dentro de `app-dashboard`)

## Propósito

Los **Grupos** permiten agrupar múltiples listas relacionadas en carpetas colapsables dentro de la barra lateral (por ejemplo, agrupar listas de trabajo, estudios o proyectos personales).

## Creación de Grupos

1. Clic en **`New…`** al final de la barra lateral.
2. Seleccionar **`New Group`**.
3. Aparece un campo de texto inline (`New Group`) en la barra lateral; al escribir el nombre y pulsar `Enter` (o perder el foco), el grupo se crea y se muestra en mayúsculas.

## Colapsar / Expandir y Micro-interacción Visual

- **Clic sobre el grupo**: Alterna su estado entre expandido y colapsado (`toggleCollapsed()`). El estado colapsado se persiste localmente bajo la vista `DASHBOARD`.
- **Vista previa colapsada**: Cuando un grupo está colapsado y contiene listas, muestra una fila compacta con los **íconos coloreados en miniatura** de las listas hijas (`dashboard-group-item-children-item`) junto al contador.

## Micro-interacciones al Hacer Hover

Al pasar el cursor sobre un grupo en la barra lateral (`mouseenter`), aparecen botones de acción rápida:
- **Botón `+` (`New List`)**: Crea una nueva lista directamente dentro de ese grupo.
- **Botón de menú (`⋮`)**: Abre el menú contextual del grupo.

## Menú Contextual (Click Derecho o `⋮`)

1. **`New List`**: Crea una nueva lista anidada dentro del grupo.
2. **`Rename`**: Habilita la edición inline del nombre del grupo.
3. **`Delete`**: Muestra un diálogo de confirmación (`app-confirm-dialog`) y elimina el grupo (y sus listas/contenido asociado).

## Arrastrar y Soltar (Drag & Drop)

- Los grupos soportan `cdkDrag` para reordenarse en la barra lateral.
- Las listas pueden moverse hacia o desde un grupo mediante el selector **`Move to…`** (`app-group-picker`) o arrastrándolas en la barra lateral.

## Cuota

En plan Premium se permiten hasta **20 Grupos activos** (`Active Groups` en `/settings/account`).

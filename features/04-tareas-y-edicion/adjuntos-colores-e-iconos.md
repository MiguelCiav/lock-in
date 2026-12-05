# Adjuntos, Colores e Íconos

## 1. Selector de Adjuntos (`app-attachment-picker`)

- **Requisito de plan**: Función Premium (`Dt.ATTACHMENTS`).
- Disponible en el editor de tareas (`app-task-editor`). Al hacer clic en el botón **`Attachments`**, despliega un menú con 4 tipos de carga:
  1. **`Attach Image`**
  2. **`Attach Video`**
  3. **`Attach Audio`**
  4. **`Attach File`**
- Las tareas con archivos adjuntos muestran el micro-ícono de clip (`ic_attachments_indicator_12px.svg`) con tooltip en su fila.

## 2. Selector de Colores (`app-color-picker`)

- Disponible tanto para **Tareas** (en `app-task-editor`) como para **Listas** (en el menú contextual de la barra lateral).
- Presenta una paleta fija de **54 colores** basados en Material Design (18 familias cromáticas × 3 tonos cada una: oscuro, base y claro), cubriendo rojo, rosa, púrpura, morado oscuro, índigo, azul claro, cian, verde azulado, verde, verde claro, lima, amarillo, ámbar, naranja, naranja intenso, marrón, gris azulado y gris.

## 3. Selector de Íconos (`app-icon-picker`)

- Disponible tanto para **Tareas** como para **Listas** (renderizado con `app-icon` / `app-icon2` usando FontAwesome Kit).
- Controles integrados dentro del menú emergente:
  1. **Filtro de categorías**: Botón desplegable (`haspopup="menu"`) para filtrar íconos por temática.
  2. **Buscador de íconos**: Campo de texto `"Search icons…"` (`maxlength="50"`, foco automático, búsqueda en vivo por `keyup`).
  3. **Interruptor de estilo (`matSlideToggle`)**: Alterna el estilo visual de los íconos.
  4. **Barra de carga indeterminada** (`icon-picker-loading-bar`) mientras se filtran o cargan categorías.
  5. **Cuadrícula de íconos** clicables para asignación instantánea.

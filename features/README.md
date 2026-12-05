# Documentación Exhaustiva de Memorigi Web (v7.4.1)

Catálogo completo de funcionalidades, vistas, componentes, gestos UX, micro-interacciones, atajos de teclado, configuraciones, integraciones y limitaciones de **Memorigi Web** (`https://memorigi.app`, versión `7.4.1`).

## Resumen Técnico de la Plataforma

- **Arquitectura**: Single Page Application (SPA) desarrollada con **Angular** + **Angular Material** + **Angular CDK** (Drag & Drop, Clipboard, Overlay, Bottom Sheet).
- **Instalación PWA**: Compatible con instalación como Progressive Web App (PWA) de escritorio en Chrome/Chromium con actualización gestionada por Service Worker.
- **Sincronización**: Sincronización en la nube en tiempo real con **Memorigi Cloud** (estado visible en el menú de perfil e indicador giratorio sobre el avatar).
- **Pagos**: Integración con el SDK de **PayPal Subscriptions** para gestión de planes.

## Mapa de Rutas de la Aplicación

| Ruta | Componente | Descripción |
| :--- | :--- | :--- |
| `/inbox` | `app-inbox` | Bandeja de entrada de tareas sin lista asignada |
| `/today` | `app-today` | Vista de tareas vencidas, programadas para hoy y eventos del día |
| `/upcoming` | `app-upcoming` | Línea de tiempo diaria y mensual de tareas y eventos futuros |
| `/logbook` | `app-logbook` | Historial cronológico inverso de tareas y listas completadas/canceladas |
| `/list/:id` | `app-list` | Vista individual de una lista o proyecto |
| `/settings/account` | `app-settings-account` | Perfil, cuotas de uso activo, cierre de sesión y eliminación de cuenta |
| `/settings/subscription` | `app-settings-subscription` | Estado de membresía y matriz comparativa de planes |
| `/settings/theme-and-ui` | `app-settings-theme-ui` | Selección de tema (Claro/Oscuro) y vista predeterminada |
| `/settings/notifications` | `app-settings-notifications` | Activación de recordatorios automáticos |
| `/settings/dates-and-times` | `app-settings-dates-times` | Formatos de fecha/hora, inicio de semana y horarios predefinidos |
| `/settings/support` | `app-settings-support` | Envío de comentarios y reporte de errores |
| `/settings/about` | `app-settings-about` | Información legal, tiendas móviles, comunidades y versión |
| `/get-subscribed` | `app-get-subscribed` | Flujo de suscripción / actualización de plan |
| `/sign-in` | `app-sign-in` | Inicio de sesión (OAuth y Magic Link por correo) |
| `/sso/desktop` | `app-sso-desktop` | Autenticación SSO para la app de escritorio |
| `/privacy` y `/tos` | Páginas legales | Política de Privacidad y Términos de Servicio |
| `**` | `app-not-found` | Página de error `404 - Page not found` |

## Índice de Documentación por Categoría

### 01. Autenticación y Acceso
- [Inicio de sesión y autenticación](file:///home/miguel-ciavato/Documents/agy/memorigi/01-autenticacion-y-acceso/inicio-de-sesion-y-autenticacion.md)
- [SSO de escritorio y PWA](file:///home/miguel-ciavato/Documents/agy/memorigi/01-autenticacion-y-acceso/sso-escritorio-y-pwa.md)
- [Onboarding, estados de carga y errores](file:///home/miguel-ciavato/Documents/agy/memorigi/01-autenticacion-y-acceso/onboarding-y-errores.md)

### 02. Navegación y Vistas Principales
- [Barra lateral (Dashboard) y encabezado (Header)](file:///home/miguel-ciavato/Documents/agy/memorigi/02-navegacion-y-vistas-principales/barra-lateral-y-header.md)
- [Bandeja de entrada (Inbox)](file:///home/miguel-ciavato/Documents/agy/memorigi/02-navegacion-y-vistas-principales/bandeja-de-entrada-inbox.md)
- [Vista Hoy (Today)](file:///home/miguel-ciavato/Documents/agy/memorigi/02-navegacion-y-vistas-principales/vista-hoy-today.md)
- [Vista Próximamente (Upcoming)](file:///home/miguel-ciavato/Documents/agy/memorigi/02-navegacion-y-vistas-principales/vista-proximamente-upcoming.md)
- [Registro histórico (Logbook)](file:///home/miguel-ciavato/Documents/agy/memorigi/02-navegacion-y-vistas-principales/registro-logbook.md)
- [Búsqueda global](file:///home/miguel-ciavato/Documents/agy/memorigi/02-navegacion-y-vistas-principales/busqueda-global.md)

### 03. Organización: Listas, Grupos y Encabezados
- [Grupos](file:///home/miguel-ciavato/Documents/agy/memorigi/03-organizacion-listas-y-grupos/grupos.md)
- [Listas y proyectos](file:///home/miguel-ciavato/Documents/agy/memorigi/03-organizacion-listas-y-grupos/listas-y-proyectos.md)
- [Encabezados (Headings)](file:///home/miguel-ciavato/Documents/agy/memorigi/03-organizacion-listas-y-grupos/encabezados-headings.md)
- [Etiquetas (Tags) y filtrado](file:///home/miguel-ciavato/Documents/agy/memorigi/03-organizacion-listas-y-grupos/etiquetas-y-filtrado.md)
- [Vistas (Lista vs Tablero) y ordenamiento](file:///home/miguel-ciavato/Documents/agy/memorigi/03-organizacion-listas-y-grupos/vistas-tablero-y-ordenamiento.md)

### 04. Tareas y Edición
- [Editor de tareas](file:///home/miguel-ciavato/Documents/agy/memorigi/04-tareas-y-edicion/editor-de-tareas.md)
- [Fechas, horas, recordatorios y fechas límite](file:///home/miguel-ciavato/Documents/agy/memorigi/04-tareas-y-edicion/fechas-horas-y-recordatorios.md)
- [Recurrencia y tareas vinculadas](file:///home/miguel-ciavato/Documents/agy/memorigi/04-tareas-y-edicion/recurrencia-y-tareas-vinculadas.md)
- [Subtareas](file:///home/miguel-ciavato/Documents/agy/memorigi/04-tareas-y-edicion/subtareas.md)
- [Adjuntos, colores e íconos](file:///home/miguel-ciavato/Documents/agy/memorigi/04-tareas-y-edicion/adjuntos-colores-e-iconos.md)
- [Acciones de tarea y selección múltiple](file:///home/miguel-ciavato/Documents/agy/memorigi/04-tareas-y-edicion/acciones-de-tarea-y-multiseleccion.md)

### 05. Gestos UX, Micro-interacciones y Atajos
- [Gestos hover y micro-interacciones](file:///home/miguel-ciavato/Documents/agy/memorigi/05-gestos-ux-microinteracciones-y-atajos/gestos-hover-y-microinteracciones.md)
- [Arrastrar y soltar (Drag & Drop)](file:///home/miguel-ciavato/Documents/agy/memorigi/05-gestos-ux-microinteracciones-y-atajos/arrastrar-y-soltar-drag-and-drop.md)
- [Menús contextuales y atajos de teclado](file:///home/miguel-ciavato/Documents/agy/memorigi/05-gestos-ux-microinteracciones-y-atajos/menus-contextuales-y-atajos-teclado.md)
- [Limitaciones de herramientas de automatización MCP](file:///home/miguel-ciavato/Documents/agy/memorigi/05-gestos-ux-microinteracciones-y-atajos/limitaciones-de-herramientas-mcp.md)

### 06. Configuración y Cuenta
- [Cuenta, cuotas activas y eliminación](file:///home/miguel-ciavato/Documents/agy/memorigi/06-configuracion-y-cuenta/cuenta-cuotas-y-eliminacion.md)
- [Suscripción y planes](file:///home/miguel-ciavato/Documents/agy/memorigi/06-configuracion-y-cuenta/suscripcion-y-planes.md)
- [Tema, interfaz y notificaciones](file:///home/miguel-ciavato/Documents/agy/memorigi/06-configuracion-y-cuenta/tema-interfaz-y-notificaciones.md)
- [Fechas, horas y formatos](file:///home/miguel-ciavato/Documents/agy/memorigi/06-configuracion-y-cuenta/fechas-horas-y-formatos.md)
- [Soporte, Acerca de y enlaces legales](file:///home/miguel-ciavato/Documents/agy/memorigi/06-configuracion-y-cuenta/soporte-acerca-de-y-legal.md)

### 07. Integraciones y Paridad Web vs Móvil
- [Correo a tareas (Email Tasks)](file:///home/miguel-ciavato/Documents/agy/memorigi/07-integraciones-y-web-vs-movil/correo-a-tareas-email-tasks.md)
- [Paridad de funcionalidades: Web vs Móvil](file:///home/miguel-ciavato/Documents/agy/memorigi/07-integraciones-y-web-vs-movil/paridad-web-vs-movil.md)

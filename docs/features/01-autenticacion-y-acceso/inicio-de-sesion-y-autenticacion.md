# Inicio de Sesión y Autenticación

- **Ruta**: `/sign-in`
- **Componente**: `app-sign-in`

## Métodos de Autenticación

Memorigi Web soporta acceso federado (OAuth) y acceso sin contraseña por enlace mágico de correo electrónico:

1. **Proveedores OAuth (`Sign in with`)**:
   - **Google**
   - **Microsoft**
   - **Facebook**
   - **Twitter**
2. **Enlace mágico por correo electrónico (`Sign in with email`)**:
   - Campo de texto con placeholder de ejemplo (`Ex. johndoe@somedomain.com`).
   - Al enviar el correo, muestra la confirmación `"Your link is on the way!"` y envía un enlace de acceso único a la bandeja del usuario.

## Consentimiento Legal

En la parte inferior del formulario se muestra el aviso legal:
> *"By signing in to Memorigi, you agree to the **Terms of Service** and **Privacy Policy**"*

Con enlaces directos a las rutas `/tos` y `/privacy`.

## Sincronización Inicial

Tras autenticarse exitosamente, la aplicación muestra una pantalla de sincronización con el mensaje `"Syncing your account. Please wait..."` mientras descarga los datos de **Memorigi Cloud** (grupos, listas, encabezados, tareas, etiquetas y preferencias) antes de redirigir a la vista predeterminada del usuario.

## Cierre de Sesión

El cierre de sesión (`Sign Out`) está disponible desde:
- El **menú de perfil** en el encabezado superior derecho (`app-header`).
- La sección **Account** dentro de Configuración (`/settings/account`).

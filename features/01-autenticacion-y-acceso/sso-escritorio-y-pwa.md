# SSO de Escritorio y Progressive Web App (PWA)

## 1. Inicio de Sesión Único para Escritorio (SSO Desktop)

- **Ruta**: `/sso/desktop`
- **Componente**: `app-sso-desktop`

Esta ruta actúa como puente de autenticación (Single Sign-On) entre la versión web de Memorigi y el cliente de escritorio, permitiendo completar el flujo de autenticación en el navegador y transferir la sesión a la aplicación de escritorio.

## 2. Ejecución como Progressive Web App (PWA)

Memorigi Web puede instalarse desde Google Chrome / Chromium como aplicación independiente (`--app-id=...`), abriéndose en su propia ventana sin barra de direcciones ni pestañas del navegador, pero compartiendo la misma sesión, almacenamiento local y perfil del navegador.

### Gestión de Actualizaciones del Service Worker

En el menú desplegable del avatar de perfil (`app-header`) existe un ítem condicional:
- **`Update available`** (con ícono `ic_update_available_22px.svg`).
- Solo se muestra cuando el Service Worker detecta una nueva versión de Memorigi Web lista para instalarse; al hacer clic, aplica la actualización y recarga la aplicación.

# Soporte, Acerca de y Enlaces Legales

## 1. Soporte (`/settings/support`)

- **Componentes**: `app-settings-support`, `app-contact-us`, `app-report-a-bug`
- También accesible directamente desde el menú de perfil del encabezado (`app-header`).

### A. Enviar Comentarios (`Send Feedback` → `app-contact-us`)
- Se abre como panel inferior (`MatBottomSheet`).
- Campo multilínea obligatorio con placeholder: `"Tell us how we can make Memorigi awesomer"`.
- Botón de envío deshabilitado mientras el campo esté vacío.

### B. Reportar un Error (`Report a Bug` → `app-report-a-bug`)
- Se abre como panel inferior (`MatBottomSheet`).
- Recolecta y muestra automáticamente metadatos de diagnóstico del entorno:
  - **Memorigi Version** (ej. `7.4.1`)
  - **Browser** (ej. `Chrome`)
  - **Browser Version** (ej. `157.0.0.0`)
  - **OS** (ej. `Linux`)
  - **OS Version**
- Campo multilínea obligatorio: `"Describe your issue with as much detail as possible"`.
- Enlace al sitio oficial: `https://memorigi.com`.

## 2. Acerca de (`/settings/about`)

- **Componente**: `app-settings-about`
- **Descripción**: *"Organize life and goals with Memorigi® to-do list, task manager, planner, calendar, and reminder app. Memorigi is the Esperanto translation of the word remind."* (incluye un iframe embebido informativo).
- **Privacidad y Términos (`PRIVACY & TERMS OF SERVICE`)**:
  - `Privacy Policy` (`/privacy`)
  - `Terms of Service` (`/tos`)
- **Tiendas Móviles (`MEMORIGI IN THE STORES`)**:
  - `Google Play Store` (disponible)
  - `Samsung Galaxy Store` (disponible)
  - `Apple App Store (iOS)` — indicado como *"Under development."*
  - `Apple App Store (iPad)` — indicado como *"Not available yet."*
- **Comunidades (`JOIN OUR COMMUNITIES`)**:
  - Discord, Facebook, Instagram, Twitter y Reddit.
- **Pie de página**: `Memorigi® 7.4.1` — `© 2026 Memorigi. All Rights Reserved.`

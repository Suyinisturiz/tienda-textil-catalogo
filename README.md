# LOYLIZ | Diseño, Asesoría & Confección Premium

> Plataforma web interactiva de exhibición y catálogo textil para **LOYLIZ**, orientada al re-branding de alta gama: estilo premium, minimalista y con enfoque en **Asesoría de Imagen**.

---

## 1. Identidad de Marca & Brand Kit

| Elemento | Especificación | HEX / Formato | Aplicación en la Plataforma |
| :--- | :--- | :--- | :--- |
| **Color Principal** | Midnight Navy | `#152942` (`rgb(21 41 66)`) | Textos, headers, barras de navegación y tarjetas base |
| **Color Oscuro Profundo** | Azul Medianoche | `#060E11` (`rgb(6 14 17)`) | Footer, contrastes y fondos profundos |
| **Color de Acento** | Palo de Rosa | `#D48C95` (`rgb(212 140 149)`) | Botones de acción, badges, halos y detalles luminosos |
| **Color Hover Acento** | Rosa Cenizo | `#B36573` (`rgb(179 101 115)`) | Estados hover en botones interactivos y acentos |
| **Color Fondo Cálido** | Marfil Textil | `#FAECDA` (`rgb(250 236 218)`) | Marfil suave, tarjetas crema y fondo cálido |
| **Tipografía Editorial** | 'Cormorant Garamond', serif (cursiva) | Pesos Medium (500) y SemiBold (600) | Acentos artísticos en titulares clave y firma de atelier |
| **Tipografía Display** | 'Montserrat', sans-serif | Pesos Bold (700) y SemiBold (600) | Títulos principales (H1, H2, H3), logotipo y cifras |
| **Tipografía Cuerpo** | 'Open Sans', sans-serif | Peso Regular (400) y Medium (500) | Párrafos, fichas técnicas, viñetas y descripciones |

---

## 2. Arquitectura de Secciones

```
LOYLIZ
├── Top Announcement Bar ("Diseño, Asesoría & Confección Premium | Envíos a toda Venezuela" + Horario + WhatsApp)
├── Header Sticky (Logo LOYLIZ + Navegación + Botón Asesoría WhatsApp)
├── Hero Section (H1: "Tu Estilo Diario, Diseñado con Propósito." + Subtítulo + 3 Viñetas de Valor + Foto Lifestyle)
├── ✦ Cinta Infinita LOYLIZ (Marquee continuo con valores de marca y atributos técnicos)
├── Líneas de Producción (Grid de 6 tarjetas con badges, títulos y descripciones exactas):
│   ├── 1. Línea Sanitaria & Quirúrgica ("Bioseguridad & Confort")
│   ├── 2. Jerseys Deportivos LVBP ("Pasión en Movimiento")
│   ├── 3. Colecciones Temáticas & Casual ("Estilo Único")
│   ├── 4. Franelas & Básicos Premium ("Esenciales del Día a Día")
│   ├── 5. Uniformes Corporativos ("Identidad Empresarial")
│   └── 6. Infantil & Juvenil ("Comodidad para Crecer")
├── ✦ Sección de Contadores / Stats (+1000 Guardias Cómodas, 100% Confección Nacional, +50 Marcas, ∞ Opciones)
├── Catálogo de Exhibición Interactivo (Filtros por línea + Tarjetas con swatches de color + Ficha Técnica)
├── Modal Cinemático de Inspección Técnica (Lupa textil 2×, selector de color y talla, botón a WhatsApp)
├── Estándares de Calidad (Doble Pespunte, Microfibra Antifluido de 4 vías y Asesoría de Imagen)
├── Módulo de Asesoría & Formulario de Cotización
├── Footer Informativo (Valencia, Edo. Carabobo + Horarios + WhatsApp + Créditos)
├── ↑ Botón Flotante: Volver Arriba con anillo de progreso de lectura
└── 💬 Botón Flotante: WhatsApp Directo (+58 416-3329389 con mensaje prellenado)
```

---

## 3. Canales de Contacto Directo

- **WhatsApp Comercial:** `+58 416-3329389`
- **Mensaje Preconfigurado:** *"¡Hola LOYLIZ! Quiero recibir asesoría para renovar mis prendas/uniformes."*
- **Ubicación:** Valencia, Edo. Carabobo | Despachos a nivel nacional.
- **Horario de Atención:** Lunes a Viernes: 8:00 AM - 5:00 PM

---

## 4. Stack Técnico

| Área | Tecnología | Propósito |
| :--- | :--- | :--- |
| **Estructura** | HTML5 Semántico | Maquetación limpia, accesible y optimizada para SEO |
| **Estilos** | Tailwind CSS (CDN) | Framework de utilidades para layout y diseño responsivo |
| **Estilos Personalizados** | CSS3 Moderno (`css/styles.css`) | Variables CSS dinámicas, keyframes de animación y micro-interacciones |
| **Lógica & Estado** | JavaScript ES6+ (`js/main.js`, `js/catalog-service.js`) | Catálogo dinámico Supabase, variantes de color, lupa textil, selector de tallas, Scroll Spy y spotlight |
| **Panel Admin** | HTML5 + Supabase Auth & Storage (`admin.html`, `js/admin.js`) | CRUD de prendas, compresión WebP en cliente y asignación visual de colores por fotografía |
| **Contexto Multi-Equipo** | `AGENTS.md`, `docs/ESTADO_PROYECTO.md`, `ARQUITECTURA.md` | Memoria técnica y bitácora sincronizada en Git para retomar el trabajo desde cualquier PC |
| **Iconografía** | Lucide Icons (CDN) | Iconos vectoriales ligeros de alta legibilidad |
| **Tipografía** | Google Fonts | *Montserrat* (títulos) y *Open Sans* (cuerpo de lectura) |
| **Versionado** | Git | Control de versiones y sincronización en GitHub |

---

## 5. Ejecución Local y Flujo Multi-Equipo

### Ejecutar localmente (PowerShell)
```powershell
# Opción A (Node.js - recomendada sin caché):
npx http-server -p 8080 -c-1

# Opción B (Python):
py -m http.server 8080
```

- **Catálogo local:** `http://localhost:8080/`
- **Panel administrativo local:** `http://localhost:8080/admin.html`
- **Sitio en vivo (GitHub Pages):** https://suyinisturiz.github.io/tienda-textil-catalogo/
- **Panel administrativo en vivo:** https://suyinisturiz.github.io/tienda-textil-catalogo/admin.html

### Protocolo para trabajar desde varios equipos sin perder contexto
- **Con el asistente IA (Antigravity):**
  - Al llegar a un equipo, escribe en el chat: **`iniciar sesión`** (descarga cambios de GitHub, lee `docs/ESTADO_PROYECTO.md` y te resume los pendientes).
  - Al terminar de trabajar, escribe en el chat: **`cerrar sesión`** (valida sintaxis JS y caché, actualiza `docs/ESTADO_PROYECTO.md` y hace `commit` + `push` a GitHub).
- **Desde terminal PowerShell:**
  ```powershell
  .\scripts\iniciar-sesion.ps1 -StartServer
  # ... al finalizar:
  .\scripts\cerrar-sesion.ps1 -Mensaje "feat: resumen de avances"
  ```


---
name: loyliz-catalogo-imagenes
description: >-
  Genera fotografías editoriales de catálogo en alta resolución (2K) para cualquier
  modelo de prenda de LOYLIZ (sanitarios, corporativos, deportivos, casuales o infantil),
  aplicando la paleta oficial Midnight Navy y Palo de Rosa sobre fondo Marfil Cálido e
  integrando el isotipo de LOYLIZ en el color de mayor contraste. Activa esta skill
  siempre que el usuario pida fotos de catálogo para la web de LOYLIZ: cuerpo completo
  con modelo (on-model), conjunto completo en maniquí invisible, solo una pieza aislada
  (parte superior o parte inferior), variantes de color o series de rotación 360° en
  8 ángulos (0° a 315°).
---

# loyliz-catalogo-imagenes

Estándar visual y flujo de producción con agentes para crear fotografías comerciales coherentes, nítidas y de alta resolución para el catálogo web de **LOYLIZ**, adaptables a cualquier línea textil, patrón o color de prenda.

---

## 1. Cuándo usar esta skill

Activar esta skill cuando el usuario solicite:

- Fotografías editoriales o de catálogo para la web de **LOYLIZ**.
- **Cuerpo completo con modelo (`on-model`)**: plano entero de cabeza a pies (o plano americano/3/4 si se indica), manteniendo identidad real si hay foto de referencia.
- **Conjunto completo sin modelo (maniquí invisible)**: parte superior + parte inferior coordinadas.
- **Solo una pieza del conjunto o prenda aislada**:
  - Solo parte superior (blusa, camisa, chaqueta, franela, suéter, jersey).
  - Solo parte inferior (pantalón, jogger, short, falda).
- **Variantes de color** de un mismo modelo ya aprobado.
- **Series de rotación 360° en 8 ángulos** (`0°`, `45°`, `90°`, `135°`, `180°`, `225°`, `270°`, `315°`) con maniquí invisible, listas para el visor 360° del catálogo.

---

## 2. Recursos visuales de referencia (rutas locales)

Antes de delegar la generación al subagente `image-generator`, incluir estas rutas reales cuando se requiera referencia exacta de marca:

- **Paleta oficial (5 tonos):** `.agents/skills/loyliz-catalogo-imagenes/assets/paleta-loyliz.png`
- **Isotipos LOYLIZ (5 variantes cromáticas):** `.agents/skills/loyliz-catalogo-imagenes/assets/isotipos-loyliz.png`
- **Logos adicionales del proyecto:** `img/logos/` (`simbolo-azul.png`, `simbolo-rosa.png`, `AzulLogo.png`, `BlancoLogo.png`).

---

## 3. Paleta oficial LOYLIZ

Usar estos valores exactos como referencia cromática para fondos, acentos y selección del isotipo (**nunca renderizar códigos hexadecimales ni nombres de color como texto en la imagen**):

| Orden | Nombre | HEX | RGB | Rol en catálogo |
| :---: | :--- | :---: | :---: | :--- |
| 1 | Azul Noche | `#060E11` | `6, 14, 17` | Fondo profundo, máximo contraste en isotipo |
| 2 | Midnight Navy | `#152942` | `21, 41, 66` | Color principal de marca e isotipo sobre fondos claros |
| 3 | Rosa Cenizo | `#B36573` | `179, 101, 115` | Contraste, acento medio e isotipo armonizado |
| 4 | Palo de Rosa | `#D48C95` | `212, 140, 149` | Color de acento suave e isotipo sobre fondos oscuros |
| 5 | Marfil Cálido | `#FAECDA` | `250, 236, 218` | Fondo luminoso de tarjetas/estudio e isotipo sobre fondos oscuros |

---

## 4. Estándar fotográfico obligatorio

Aplicar en **todas** las generaciones para garantizar compatibilidad con el catálogo web, las tarjetas y la lupa textil (`2.05×`):

- **Relación de aspecto:** `3:4` por defecto en Antigravity (`image-generator` soporta `3:4` como proporción vertical nativa más cercana a `4:5`; usar `1:1` solo si el usuario lo pide expresamente). **Regla crítica en series 360°:** los 8 ángulos (incluido `0°`) deben compartir **exactamente la misma relación de aspecto** para que la foto no cambie de ancho al girar en el modal.
- **Resolución:** Alta nitidez (`2K` equivalente) con textura real de tela, costuras, pespuntes, pretinas, cierres, cordones y caída natural sin sobre-suavizado plástico.
- **Encuadre y aire:** Sujeto centrado con **10–15 % de margen superior limpio** (compatible con `object-top` en tarjetas y `object-contain` en el modal). Imagen *full-bleed* de borde a borde, sin marcos ni mockups.
- **Iluminación editorial:** Luz lateral suave y difusa neutra-cálida (`5000K–5300K`) con luz de relleno generosa para evitar sombras empastadas. La calidez la aporta el fondo `Marfil Cálido (#FAECDA)`, sin tintes amarillos o fríos que alteren el color real de la tela.
- **Fondo uniforme en series 360° (regla anti-parpadeo):** En rotaciones 360° (Modo E), el fondo `Marfil Cálido (#FAECDA)` debe ser **100 % plano, liso y homogéneo de borde a borde**, **sin sombra proyectada sobre la pared, sin degradados de luz y sin viñeteado**. Así, al girar la prenda en el visor, el fondo permanece completamente estático y solo rota la prenda.
- **Profundidad en tonos oscuros:** En `Midnight Navy`, `Azul Noche`, negro, grafito o vinotinto, reforzar el relleno de luz para que el color luzca rico y profundo, nunca grisáceo ni lavado.
- **Limpieza gráfica:** Sin textos, precios, etiquetas flotantes, marcas de agua genéricas ni bordes. El único elemento gráfico permitido es **un solo isotipo discreto de LOYLIZ**.

---

## 5. Reglas del isotipo LOYLIZ

El isotipo de `assets/isotipos-loyliz.png` es un emblema geométrico minimalista de trazo plano: un triángulo invertido hueco de esquinas redondeadas en la parte superior, unido por su vértice inferior a un tallo vertical corto que se abre simétricamente hacia los lados en dos arcos suaves redondeados.

- **Un solo isotipo por imagen:** Seleccionar exactamente una de las 5 variantes de color; **nunca** copiar la fila completa de 5 isotipos.
- **Ubicación fija por defecto:** Esquina **inferior derecha** (zona reservada libre de botones en el modal del catálogo LOYLIZ), tamaño aproximado **5–7 %** del ancho de la imagen y margen seguro de **4–5 %** desde los bordes inferior y derecho. Acabado plano, limpio y nítido, sin recuadro, sin sombra paralela y sin brillo.
- **Ubicación alternativa:** Solo si el usuario lo pide expresamente (por ejemplo, bordado en pecho, manga, bolsillo o pretina), integrarlo de forma realista sobre la textura de la tela.
- **Selección automática de color según el fondo detrás del isotipo:**
  - **Fondo claro** (`Marfil Cálido #FAECDA`, pared crema, estudio luminoso): **Midnight Navy (`#152942`)** como primera opción; **Azul Noche (`#060E11`)** si se requiere mayor contraste; **Rosa Cenizo (`#B36573`)** si armoniza con prendas rosadas o palo de rosa.
  - **Fondo oscuro** (`Midnight Navy`, `Azul Noche`, sombras profundas): **Marfil Cálido (`#FAECDA`)** como primera opción, o **Palo de Rosa (`#D48C95`)**.
  - **Sobre tela o fondo medio** (oliva, grafito, vinotinto, rosa cenizo): **Marfil Cálido (`#FAECDA`)** o **Azul Noche (`#060E11`)** priorizando legibilidad clara.

---

## 6. Checklist rápido antes de generar

Antes de lanzar el generador, confirmar mentalmente (o preguntar en 1 línea si falta un dato crítico):

1. **¿Qué modo se necesita?**
   - `A` — Cuerpo completo con modelo (`on-model`)
   - `B` — Conjunto completo en maniquí invisible (sin modelo)
   - `C` — Solo una pieza aislada (indicar si **parte superior** o **parte inferior**)
   - `D` — Variante de color de una foto ya aprobada
   - `E` — Serie 360° en 8 ángulos de una pieza o conjunto
2. **¿Qué color(es) de tela?** (exactos o referencia).
3. **¿Hay imagen de referencia / patrón / modelo?** (si existe, pasarla al subagente explicando qué tomar de ella y qué ignorar).
4. **¿Qué detalles NO deben aparecer?** (ej. "sin bolsillo en el pecho", "espalda completamente lisa", "sin estetoscopio ni accesorios").

---

## 7. Modos de generación (especificaciones exactas)

### Modo A — Cuerpo completo con modelo (`on-model`)
- Encuadre de **plano entero de cabeza a pies** (o el plano indicado por el usuario), dejando 10–15 % de aire superior y piso visible bajo el calzado.
- Si existe foto de referencia de la modelo, preservar estrictamente su identidad facial, tono de piel, edad, expresión, cabello, pose y proporciones; modificar únicamente entorno, iluminación o color de tela si se solicita.
- Fondo arquitectónico minimalista y luminoso en tonos `Marfil Cálido (#FAECDA)` con profundidad suavemente desenfocada y luz lateral `5000K–5300K`.

### Modo B — Conjunto completo sin modelo (maniquí invisible 3D)
- Presentar parte superior e inferior coordinadas en maniquí invisible 3D (flotantes, sin cuerpo humano, sin maniquí visible, sin perchas ni accesorios).
- Respetar fielmente el patrón: corte, cuello, mangas, franjas, costuras, pretina, cordones, bolsillos y aberturas.
- Fondo liso mate sutil en `Marfil Cálido (#FAECDA)` con sombra de contacto delicada.

### Modo C — Solo una pieza aislada (parte superior o parte inferior)
- **Solo parte superior:** Mostrar únicamente blusa, camisa, chaqueta, franela, suéter o jersey en maniquí invisible frontal (`0°`) salvo otro ángulo pedido. Eliminar pantalones, accesorios, estetoscopios o collares. Detallar cuello, abertura/cierre, bolsillos (o su ausencia explícita), mangas, costuras y caída del bajo.
- **Solo parte inferior:** Mostrar únicamente pantalón, jogger, short o falda en maniquí invisible centrado. Detallar pretina (elástica, lisa, con cordón o pasadores), pinzas, bolsillos frontales/cargo/traseros, ancho de bota y aberturas laterales.

### Modo D — Variantes de color
- Tomar como referencia directa la imagen maestra aprobada y **cambiar únicamente el color de la tela base** al nuevo tono solicitado.
- Mantener intactos los contrastes (franjas, cordones, botones, cierres, pespuntes contrastados), geometría/pose, encuadre, fondo e iluminación.
- Recalcular el color del isotipo según la sección 5 si cambia el contraste.

### Modo E — Serie de rotación 360° en 8 ángulos (maniquí invisible)
Flujo obligatorio en **2 fases** para evitar deformaciones o migración de detalles:

1. **Fase 1 — Anclar la vista maestra (`0°`):**
   - Generar o confirmar primero la vista frontal `0°` con el patrón definitivo exacto, en **relación `3:4`** y sobre **fondo Marfil Cálido (`#FAECDA`) 100 % plano y uniforme (sin sombra proyectada ni gradiente en la pared)**.
   - Si el usuario aporta un `0°` con sombra de pared o relación distinta (ej. `4:5`), igualar/limpiar el fondo o generar también `0°` en el mismo estilo plano `3:4` para que toda la serie sea 100 % homogénea.
   - **Pedir aprobación al usuario antes de generar los otros 7 ángulos** (salvo que indique explícitamente generar todo de una vez).
2. **Fase 2 — Generar los 7 ángulos restantes en tandas de 2 en 2 usando `0°` como referencia:**
   - **Límite obligatorio de concurrencia:** Lanzar **máximo 2 subagentes `image-generator` en paralelo por tanda** (nunca los 7 a la vez) para evitar errores `HTTP 503` por saturación del servidor.
   - `01` — `0°`: Frente recto simétrico (maestra).
   - `02` — `45°`: Tres cuartos frontal izquierdo.
   - `03` — `90°`: Perfil izquierdo puro (frente hacia la izquierda, espalda hacia la derecha).
   - `04` — `135°`: Tres cuartos posterior izquierdo.
   - `05` — `180°`: Espalda recta simétrica.
   - `06` — `225°`: Tres cuartos posterior derecho.
   - `07` — `270°`: Perfil derecho puro (frente hacia la derecha, espalda hacia la izquierda).
   - `08` — `315°`: Tres cuartos frontal derecho.
3. **Consistencia de fondo, escala e isotipo:** En los 8 frames deben mantenerse idénticos el **color plano `#FAECDA` del fondo (cero sombras de pared, cero degradados)**, la altura/escala de la prenda, la relación de aspecto (`3:4`) y la posición/tamaño del isotipo LOYLIZ en la esquina inferior derecha.
4. **Consistencia delantera vs. trasera:** Declarar explícitamente qué detalles existen solo en el frente (escote, botones, bolsillos frontales, franjas de pecho) para que en `90°`/`270°` terminen limpiamente en la costura lateral y en `135°`/`180°`/`225°` la espalda quede fiel al patrón real.
5. **Control de calidad:** Revisar las imágenes resultantes con `read_file` antes de entregar. Si un ángulo introduce sombra de fondo, cambia el tono del `#FAECDA`, inventa bolsillos, cambia costuras o apaga el color, regenerar solo ese ángulo tomando como referencia `0°` y otra vista ya aprobada.

---

## 8. Ejecución con agentes en Antigravity (`image-generator`)

Para ejecutar esta skill en Antigravity, delegar la generación al subagente **`image-generator`** (`invoke_subagent`, `TypeName: "image-generator"`):

- **Imagen individual (Modos A, B, C, D):** Lanzar 1 subagente `image-generator` con un brief estructurado (ver sección 9), pasando las rutas absolutas de las imágenes de referencia (prenda/modelo + `assets/isotipos-loyliz.png` cuando se requiera calco exacto del símbolo).
- **Series 360° (Modo E) o múltiples colores:** Una vez aprobada la vista maestra `0°`, lanzar los subagentes `image-generator` **estrictamente de 2 en 2** (máximo 2 en paralelo por tanda) para evitar saturación (`HTTP 503`) y aprovechar las vistas ya aprobadas (ej. `0°`, `90°`, `180°`) como referencia de los ángulos espejo.
- **Guardado organizado para el catálogo y `admin.html`:**
  Copiar o guardar los resultados finales dentro de `img/productos/<slug-modelo>/<color-slug>/` usando nombres compatibles con la auto-detección de `admin.html`:
  - Foto principal con modelo: `modelo-frente.png`, `modelo-espalda.png`
  - Pieza única: `camisa-frente.png`, `pantalon-frente.png`
  - Serie 360°: `<pieza>-01-000.png`, `<pieza>-02-045.png`, `<pieza>-03-090.png`, `<pieza>-04-135.png`, `<pieza>-05-180.png`, `<pieza>-06-225.png`, `<pieza>-07-270.png`, `<pieza>-08-315.png` (ejemplo: `camisa-01-000.png` .. `camisa-08-315.png`).

---

## 9. Plantilla obligatoria del brief para `image-generator`

Incluir siempre estos 6 bloques en orden al redactar el prompt para `image-generator`:

1. **Tipo de toma y ángulo:** (`full-length on-model catalog photograph`, `3D ghost mannequin hero shot`, `isolated upper garment ghost mannequin`, `isolated lower garment ghost mannequin`, o `360° angle rotation at XX°`), relación de aspecto `3:4`, alta nitidez `2K`.
2. **Prenda y rol de cada imagen de referencia:** Indicar con precisión qué archivo aporta el patrón/modelo y qué archivo aporta solo el isotipo o la paleta.
3. **Color textil exacto y acabados:** Color exacto, tipo de tela, costuras, bolsillos, cuello, pretina y **exclusiones explícitas** (ej. `"NO chest pocket"`, `"clean smooth back panel"`, `"NO accessories"`).
4. **Iluminación y fondo:** Luz lateral suave `5000K–5300K` con buen relleno para mantener profundidad en tonos oscuros, nitidez textil apta para zoom `2.05×`, fondo `Marfil Cálido (#FAECDA)` con margen superior de 10–15 %. **En series 360° (Modo E), añadir obligatoriamente:** `"Completely flat, even, uniform solid Warm Ivory (#FAECDA) studio background from edge to edge with ZERO cast wall shadow, ZERO lighting gradient, and ZERO vignette so the backdrop remains 100% static across all 360° rotation frames."`
5. **Isotipo LOYLIZ:** Referenciar `assets/isotipos-loyliz.png` indicando explícitamente que se renderiza **UNA SOLA unidad** del isotipo geométrico en el color seleccionado (por ejemplo, `Midnight Navy #152942`), plano y discreto en la esquina inferior derecha (`5–7 %` de ancho, `4–5 %` de margen, sin caja ni sombra).
6. **Cláusula de limpieza:** `"Full-bleed edge-to-edge photograph, no borders, no frames, no text, no prices, no watermarks. The hex codes are color values only; do not render any hex codes or color names as text in the image."`

---

## 10. Errores comunes que evitar

- **No reproducir la fila de 5 isotipos:** Aclarar siempre que se coloca un único isotipo en un solo color.
- **No inventar bolsillos ni perder simetría:** Especificar explícitamente `"NO chest pocket"`, `"solid clean back panel"` o la ubicación exacta de cada bolsillo.
- **No desaturar tonos oscuros:** En `Midnight Navy (#152942)` y `Azul Noche (#060E11)`, pedir azul marino profundo y saturado con relleno de luz suficiente para evitar aspecto gris pizarra.
- **No generar los 8 ángulos a ciegas sin aprobar `0°`:** Anclar siempre `0°` primero para no repetir trabajo si hay un ajuste de patrón.
- **No lanzar más de 2 generaciones simultáneas:** En series 360° o variantes múltiples, trabajar siempre **de 2 en 2** para evitar errores `503` por saturación.
- **No usar sombras de pared ni mezclar proporciones en series 360°:** Un sombreado de pared distinto entre ángulos o mezclar `4:5` con `3:4` rompe la ilusión de giro continuo. Usar siempre fondo `#FAECDA` completamente plano y uniforme y la misma relación `3:4` en los 8 frames.

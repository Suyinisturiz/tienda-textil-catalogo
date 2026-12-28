/**
 * ============================================================================
 * LOYLIZ | Lógica del Catálogo Dinámico & Micro-interacciones
 * ============================================================================
 * Conexión transparente con Supabase REST API vía CatalogService.
 * Filtros dinámicos de categorías, Skeleton Loading en Marfil Textil (#FAECDA),
 * Ficha Técnica en Modal Cinemático y Efecto 3D Tilt táctil preservado.
 */

// Estado global en memoria para el catálogo y modal
let allProducts = [];
let allCategories = [];
let activeFilter = 'all';
let currentModalMeta = { nombre: '', referencia: '' };
let selectedModalSize = null;
let selectedModalColor = null;
let modalHasRealPhotos = false;
let modalSpinState = {
    active: false,
    frames: [],
    groupId: '',
    groupLabel: '360°',
    frameIndex: 0,
    timer: null,
    zoomEnabled: false,
    dragging: false,
    startX: 0,
    startFrameIndex: 0
};
const cardSelectedColorMap = new Map();

// Elementos del DOM
const catalogGrid = document.getElementById('catalog-grid');
const catalogCountBadge = document.getElementById('catalog-count');
const filterContainer = document.getElementById('filter-container');
const productModal = document.getElementById('product-modal');
const modalContent = document.getElementById('modal-content');
const closeModalBtn = document.getElementById('close-modal');
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');

/**
 * Renderiza tarjetas de carga esqueleto (Skeleton Loading)
 * Diseñadas estrictamente con el color Marfil Textil (#FAECDA) del Brand Kit LOYLIZ
 */
function renderSkeletonLoading(count = 8) {
    if (!catalogGrid) return;
    catalogGrid.innerHTML = '';

    for (let i = 0; i < count; i++) {
        const skeletonCard = document.createElement('div');
        skeletonCard.className = "catalog-card bg-white rounded-2xl overflow-hidden border border-[#FAECDA] shadow-sm flex flex-col justify-between animate-pulse";
        skeletonCard.style.animationDelay = `${(i % 4) * 0.1}s`;

        skeletonCard.innerHTML = `
            <div>
                <!-- Contenedor de Imagen Esqueleto en Marfil Textil (#FAECDA) -->
                <div class="h-64 bg-[#FAECDA]/80 relative flex items-center justify-center overflow-hidden">
                    <div class="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full animate-[silkSheen_2.5s_infinite]"></div>
                    <div class="w-14 h-14 rounded-2xl bg-[#FAECDA] border border-[#D48C95]/20 flex items-center justify-center shadow-inner opacity-80">
                        <svg class="w-7 h-7 text-[#D48C95]/70" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                    </div>
                    <!-- Badge Esqueleto en Marfil Textil -->
                    <div class="absolute top-3 left-3 h-5 w-28 bg-[#FAECDA] rounded-md border border-[#D48C95]/20 shadow-sm"></div>
                </div>

                <!-- Bloque de Información Esqueleto -->
                <div class="p-5 space-y-3">
                    <div class="flex items-center justify-between">
                        <div class="h-3 w-20 bg-[#FAECDA] rounded"></div>
                        <div class="h-3 w-16 bg-[#FAECDA] rounded"></div>
                    </div>
                    <div class="h-5 w-5/6 bg-[#FAECDA] rounded mt-2"></div>
                    <div class="space-y-1.5 pt-1">
                        <div class="h-3 w-full bg-[#FAECDA]/85 rounded"></div>
                        <div class="h-3 w-3/4 bg-[#FAECDA]/85 rounded"></div>
                    </div>
                    <!-- Línea de Composición / Tela en Marfil Textil -->
                    <div class="pt-3 border-t border-gray-100 flex items-center gap-2">
                        <div class="w-3.5 h-3.5 rounded-full bg-[#FAECDA]"></div>
                        <div class="h-3 w-36 bg-[#FAECDA] rounded"></div>
                    </div>
                </div>
            </div>

            <!-- Botón Esqueleto en Marfil Textil -->
            <div class="p-5 pt-0">
                <div class="h-10 w-full bg-[#FAECDA] rounded-xl border border-[#D48C95]/20"></div>
            </div>
        `;
        catalogGrid.appendChild(skeletonCard);
    }
}

/**
 * Renderiza dinámicamente los botones de filtrado de categorías en el DOM
 */
function renderCategoryFilters(categories) {
    if (!filterContainer) return;

    filterContainer.innerHTML = '';

    // 1. Botón "Todos" siempre al inicio
    const allBtn = document.createElement('button');
    allBtn.className = `filter-btn ${activeFilter === 'all' ? 'active' : ''} px-4 py-2 rounded-full text-xs font-bold transition-all`;
    allBtn.setAttribute('data-filter', 'all');
    allBtn.textContent = 'Todos';
    allBtn.addEventListener('click', () => filterCatalog('all'));
    filterContainer.appendChild(allBtn);

    // 2. Botones dinámicos por cada categoría obtenida de la base de datos
    categories.forEach(cat => {
        if (cat.activo === false) return; // Respetar categorías inactivas
        const btn = document.createElement('button');
        btn.className = `filter-btn ${activeFilter === cat.slug ? 'active' : ''} px-4 py-2 rounded-full text-xs font-bold transition-all`;
        btn.setAttribute('data-filter', cat.slug);
        btn.textContent = cat.nombre;
        btn.addEventListener('click', () => filterCatalog(cat.slug));
        filterContainer.appendChild(btn);
    });
}

/**
 * Renderiza las tarjetas de productos en la cuadrícula del catálogo
 */
function renderCatalog(items) {
    if (!catalogGrid) return;
    catalogGrid.innerHTML = '';

    // Actualizar contador elegante de modelos visibles
    if (catalogCountBadge) {
        const total = Array.isArray(items) ? items.length : 0;
        catalogCountBadge.textContent = total === 1 ? '1 modelo disponible' : `${total} modelos disponibles`;
    }

    if (!items || items.length === 0) {
        catalogGrid.innerHTML = `
            <div class="col-span-full py-16 text-center text-gray-500 bg-white rounded-3xl border border-dashed border-[#FAECDA] p-8 shadow-sm">
                <div class="w-14 h-14 mx-auto mb-4 rounded-2xl bg-brand-cream/80 flex items-center justify-center text-brand-gold">
                    <i data-lucide="package-search" class="w-7 h-7"></i>
                </div>
                <h4 class="font-display font-bold text-lg text-brand-navy">No se encontraron modelos en este rubro por el momento.</h4>
                <p class="text-xs text-gray-500 mt-1 max-w-md mx-auto">
                    Prueba seleccionando otra línea de producción o contáctanos por WhatsApp para diseñar y confeccionar prendas a la medida de tu equipo.
                </p>
                <div class="mt-5">
                    <button onclick="filterCatalog('all')" class="px-5 py-2.5 bg-brand-navy text-brand-gold text-xs font-bold uppercase tracking-wider rounded-full hover:bg-brand-navyDark transition shadow-sm">
                        Ver Todo el Catálogo
                    </button>
                </div>
            </div>
        `;
        if (window.lucide) lucide.createIcons();
        return;
    }

    const fallbackPlaceholder = window.CatalogService ? window.CatalogService.FALLBACK_PLACEHOLDER_IMAGE : '';

    items.forEach((item, index) => {
        const card = document.createElement('div');
        card.className = "catalog-card tilt-card animate-card-enter bg-white rounded-2xl overflow-hidden border border-gray-200/80 shadow-sm flex flex-col justify-between group";
        card.style.animationDelay = `${(index % 8) * 0.05}s`;

        const hasGallery = Array.isArray(item.images) && item.images.length > 1;
        const colorVariants = Array.isArray(item.colorVariants) ? item.colorVariants : [];
        const hasColorVariants = colorVariants.length > 0;
        const mainImg = item.image || fallbackPlaceholder;
        const secondImg = hasGallery ? item.images[1] : mainImg;

        // Escape seguro para ID en atributos y llamadas de función
        const safeId = String(item.id).replace(/'/g, "\\'");
        const escapeHtmlAttr = (str) => String(str || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

        const cardSwatchesHtml = hasColorVariants ? `
            <div class="mt-2.5 flex items-center justify-between gap-2" data-card-swatches="${escapeHtmlAttr(item.id)}">
                <div class="flex items-center gap-1.5 flex-wrap">
                    ${colorVariants.map((variant, vIdx) => `
                        <button type="button"
                                class="card-color-swatch ${vIdx === 0 ? 'is-selected' : ''}"
                                data-variant-index="${vIdx}"
                                title="${escapeHtmlAttr(variant.nombre)}"
                                aria-label="Ver en color ${escapeHtmlAttr(variant.nombre)}"
                                style="background-color: ${escapeHtmlAttr(variant.hex)};"></button>
                    `).join('')}
                </div>
                <span class="card-active-color-name text-[10px] font-semibold text-gray-500 truncate max-w-[110px]">${escapeHtmlAttr(colorVariants[0].nombre)}</span>
            </div>
        ` : '';

        card.innerHTML = `
            <div>
                <!-- Contenedor de Imagen con Efecto Zoom & Previsualización Multi-vista -->
                <div class="img-zoom-container relative h-64 overflow-hidden bg-gray-100 cursor-pointer" onclick="openProductModal('${safeId}')">
                    <img src="${mainImg}" alt="${item.title}" 
                         onerror="this.onerror=null; this.src='${fallbackPlaceholder}';" 
                         class="card-primary-img w-full h-full object-cover object-top transition-opacity duration-500 ${hasGallery && !hasColorVariants ? 'group-hover:opacity-0' : ''}">
                    
                    ${hasGallery && !hasColorVariants ? `
                        <img src="${secondImg}" alt="${item.title} vista alternativa" 
                             onerror="this.onerror=null; this.src='${fallbackPlaceholder}';" 
                             class="w-full h-full object-cover object-top absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                    ` : ''}

                    <div class="absolute inset-0 bg-brand-navy/10 group-hover:bg-brand-navy/0 transition-colors pointer-events-none"></div>

                    <!-- Barra superior de badges (sin solapamiento entre categoría y vistas/colores) -->
                    <div class="absolute top-3 inset-x-3 flex items-start justify-between gap-2 z-10 pointer-events-none">
                        <span class="bg-brand-navy/90 backdrop-blur-sm text-brand-gold text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-md shadow-sm truncate min-w-0">
                            ${item.rubroLabel}
                        </span>
                        <div class="flex items-center gap-1 shrink-0">
                            ${item.hasSpin360 ? `
                                <span class="bg-brand-navy/90 backdrop-blur-sm text-brand-gold text-[10px] font-extrabold px-2 py-1 rounded-full shadow-sm border border-brand-gold/45 whitespace-nowrap">
                                    ↻ 360°
                                </span>
                            ` : ''}
                            ${hasGallery ? `
                                <span class="bg-brand-navy/85 backdrop-blur-sm text-brand-gold text-[10px] font-bold px-2 py-1 rounded-full flex items-center gap-1 shadow-sm border border-brand-gold/30 whitespace-nowrap">
                                    <i data-lucide="camera" class="w-3 h-3 text-brand-gold"></i> ${hasColorVariants ? `${colorVariants.length} colores` : `${item.images.length} vistas`}
                                </span>
                            ` : ''}
                        </div>
                    </div>

                    <!-- Acción Rápida en Hover -->
                    <div class="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-brand-navy/30 z-10">
                        <span class="px-4 py-2 bg-white text-brand-navy rounded-full text-xs font-bold tracking-wide shadow-lg flex items-center gap-1.5 transform translate-y-2 group-hover:translate-y-0 transition-transform">
                            <i data-lucide="eye" class="w-3.5 h-3.5 text-brand-navy"></i>
                            Ver Ficha & Galería
                        </span>
                    </div>
                </div>

                <!-- Bloque Informativo -->
                <div class="p-5">
                    <div class="flex items-center justify-between gap-2 text-xs text-gray-400 font-mono mb-1">
                        <span class="whitespace-nowrap shrink-0">REF: ${item.code}</span>
                        <span class="text-gray-500 font-sans font-medium text-[11px] truncate text-right">${item.gender}</span>
                    </div>

                    <h3 class="font-display font-bold text-base text-brand-navy group-hover:text-brand-navyDark transition-colors line-clamp-1 cursor-pointer" onclick="openProductModal('${safeId}')">
                        ${item.title}
                    </h3>

                    ${cardSwatchesHtml}

                    <p class="text-xs text-gray-500 mt-2 line-clamp-2 leading-relaxed">
                        ${item.desc}
                    </p>

                    <!-- Etiqueta de Tipo de Tela / Composición -->
                    <div class="mt-3 pt-3 border-t border-gray-100 flex items-center gap-2 text-[11px] text-gray-600">
                        <i data-lucide="check-circle" class="w-3.5 h-3.5 text-brand-gold shrink-0"></i>
                        <span class="truncate">${item.fabric}</span>
                    </div>
                </div>
            </div>

            <!-- Botón de Acción Inferior: Ver Ficha Técnica -->
            <div class="p-5 pt-0">
                <button onclick="openProductModal('${safeId}')" class="w-full py-2.5 rounded-xl border border-brand-navy/20 text-brand-navy hover:bg-brand-navy hover:text-brand-gold text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-2">
                    <span>Ver Ficha Técnica</span>
                    <i data-lucide="arrow-up-right" class="w-3.5 h-3.5"></i>
                </button>
            </div>
        `;

        // Conectar swatches interactivos en la tarjeta (cambio inmediato de imagen por color)
        if (hasColorVariants) {
            const primaryImgEl = card.querySelector('.card-primary-img');
            const activeColorNameEl = card.querySelector('.card-active-color-name');
            const swatchBtns = card.querySelectorAll('.card-color-swatch');

            swatchBtns.forEach(sBtn => {
                sBtn.addEventListener('click', (ev) => {
                    ev.stopPropagation();
                    const vIdx = parseInt(sBtn.dataset.variantIndex, 10);
                    const variant = colorVariants[vIdx];
                    if (!variant) return;

                    cardSelectedColorMap.set(String(item.id), variant.nombre);

                    swatchBtns.forEach(b => b.classList.toggle('is-selected', b === sBtn));
                    if (activeColorNameEl) activeColorNameEl.textContent = variant.nombre;

                    if (primaryImgEl && variant.imageUrl) {
                        primaryImgEl.style.opacity = '0.25';
                        setTimeout(() => {
                            primaryImgEl.src = variant.imageUrl;
                            primaryImgEl.alt = `${item.title} - ${variant.nombre}`;
                            primaryImgEl.style.opacity = '1';
                        }, 130);
                    }
                });
            });
        }

        catalogGrid.appendChild(card);
    });

    // Re-inicializar iconos de Lucide en el HTML inyectado
    if (window.lucide) {
        lucide.createIcons();
    }

    // Inicializar o reconectar efecto 3D tilt en las tarjetas
    initCardTilt();
}

/**
 * Resuelve equivalencias entre slugs legados de las tarjetas de portada (#rubros)
 * y los slugs reales almacenados en la tabla `categorias` de Supabase.
 */
const CATEGORY_SLUG_ALIASES = {
    sanitarios: ['sanitaria', 'sanitarios'],
    sanitaria: ['sanitaria', 'sanitarios'],
    deportivos: ['deportiva-lvbp', 'deportivos'],
    'deportiva-lvbp': ['deportiva-lvbp', 'deportivos'],
    casual: ['tematica-casual', 'casual'],
    'tematica-casual': ['tematica-casual', 'casual'],
    franelas: ['basicos-premium', 'franelas'],
    'basicos-premium': ['basicos-premium', 'franelas'],
    infantil: ['infantil-juvenil', 'infantil'],
    'infantil-juvenil': ['infantil-juvenil', 'infantil']
};

function resolveCategorySlug(category) {
    if (!category || category === 'all') return 'all';
    const normalized = String(category).toLowerCase().trim();
    const candidates = CATEGORY_SLUG_ALIASES[normalized] || [normalized];

    if (Array.isArray(allCategories) && allCategories.length > 0) {
        const match = allCategories.find(cat => candidates.includes(String(cat.slug || '').toLowerCase().trim()));
        if (match) return match.slug;
    }

    return normalized;
}

/**
 * Función de filtrado por categoría
 */
function filterCatalog(category) {
    const resolvedCategory = resolveCategorySlug(category);
    activeFilter = resolvedCategory;

    // Actualizar estado activo en todos los botones de filtro del DOM
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(btn => {
        if (btn.getAttribute('data-filter') === resolvedCategory) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    // Filtrar prendas en memoria
    if (resolvedCategory === 'all') {
        renderCatalog(allProducts);
    } else {
        const filtered = allProducts.filter(item => item.category === resolvedCategory);
        renderCatalog(filtered);
    }

    // Desplazamiento suave al catálogo si se ejecutó desde la sección de líneas de producción
    const catalogSection = document.getElementById('catalogo');
    if (catalogSection && window.scrollY < catalogSection.offsetTop - 300) {
        catalogSection.scrollIntoView({ behavior: 'smooth' });
    }
}

/**
 * Actualiza el enlace y etiqueta de WhatsApp del modal según color y talla seleccionados
 */
function updateModalWhatsappLink() {
    const { nombre, referencia } = currentModalMeta;
    const whatsappLink = document.getElementById('modal-whatsapp-link');
    const whatsappLabel = document.getElementById('modal-whatsapp-label');
    const selectedSizeBadge = document.getElementById('modal-selected-size-badge');
    const selectedColorBadge = document.getElementById('modal-selected-color-badge');
    const selectedColorDot = document.getElementById('modal-selected-color-dot');
    const selectedColorName = document.getElementById('modal-selected-color-name');

    const colorFragment = selectedModalColor ? `, color *${selectedModalColor.nombre}*` : '';
    const sizeFragment = selectedModalSize ? ` en talla *${selectedModalSize}*` : '';
    const msg = encodeURIComponent(
        `¡Hola LOYLIZ! Me interesa recibir asesoría y cotización sobre el modelo *${nombre}* (REF: *${referencia}*)${colorFragment}${sizeFragment}.`
    );

    if (whatsappLink) {
        whatsappLink.href = `https://wa.me/584163329389?text=${msg}`;
    }

    if (whatsappLabel) {
        if (selectedModalColor && selectedModalSize) {
            whatsappLabel.textContent = `Cotizar ${selectedModalColor.nombre} · Talla ${selectedModalSize}`;
        } else if (selectedModalColor) {
            whatsappLabel.textContent = `Cotizar Color ${selectedModalColor.nombre} por WhatsApp`;
        } else if (selectedModalSize) {
            whatsappLabel.textContent = `Cotizar Talla ${selectedModalSize} por WhatsApp`;
        } else {
            whatsappLabel.textContent = 'Solicitar Cotización por WhatsApp';
        }
    }

    if (selectedSizeBadge) {
        if (selectedModalSize) {
            selectedSizeBadge.textContent = `Talla elegida: ${selectedModalSize}`;
            selectedSizeBadge.classList.remove('hidden');
        } else {
            selectedSizeBadge.classList.add('hidden');
        }
    }

    if (selectedColorBadge) {
        if (selectedModalColor) {
            if (selectedColorDot) selectedColorDot.style.backgroundColor = selectedModalColor.hex || '#152942';
            if (selectedColorName) selectedColorName.textContent = selectedModalColor.nombre;
            selectedColorBadge.classList.remove('hidden');
        } else {
            selectedColorBadge.classList.add('hidden');
        }
    }
}

/**
 * Detiene el auto-giro 360° del modal si está activo
 */
function stopModalAutoSpin() {
    if (modalSpinState.timer) {
        clearInterval(modalSpinState.timer);
        modalSpinState.timer = null;
    }
    const label = document.getElementById('modal-spin-autoplay-label');
    const icon = document.getElementById('modal-spin-autoplay-icon');
    if (label) label.textContent = 'Giro auto';
    if (icon) {
        icon.setAttribute('data-lucide', 'play');
        if (window.lucide) lucide.createIcons();
    }
}

/**
 * Muestra un fotograma específico de la secuencia 360° activa en el modal
 */
function setModalSpinFrame(index) {
    const frames = modalSpinState.frames;
    if (!Array.isArray(frames) || frames.length === 0) return;
    const total = frames.length;
    modalSpinState.frameIndex = ((index % total) + total) % total;
    const modalImage = document.getElementById('modal-image');
    const angleBadge = document.getElementById('modal-spin-angle-badge');
    if (modalImage) {
        modalImage.src = frames[modalSpinState.frameIndex];
        modalImage.style.opacity = '1';
    }
    if (angleBadge) {
        const deg = Math.round((modalSpinState.frameIndex / total) * 360);
        const prefix = modalSpinState.groupLabel && modalSpinState.groupLabel !== '360°'
            ? `↻ ${modalSpinState.groupLabel}`
            : '↻ 360°';
        angleBadge.textContent = `${prefix} · ${deg}°`;
    }
}

/**
 * Activa o desactiva el modo Visor 360° dentro del modal
 */
function setModalSpinMode(enable, frames = [], preserveAngle = false, groupMeta = null) {
    const imgContainer = document.getElementById('modal-image-container');
    const spinControls = document.getElementById('modal-spin-controls');
    const angleBadge = document.getElementById('modal-spin-angle-badge');
    const zoomHintLabel = document.getElementById('modal-zoom-hint-label');
    const dragHint = document.getElementById('modal-spin-drag-hint');

    resetModalZoom();

    if (enable && Array.isArray(frames) && frames.length >= 2) {
        // Precargar fotogramas de esta secuencia 360°
        frames.forEach(u => {
            if (!u) return;
            const img = new Image();
            img.src = u;
        });

        const wasAutoSpinning = Boolean(modalSpinState.timer);
        if (!preserveAngle || !wasAutoSpinning) {
            stopModalAutoSpin();
        }
        modalSpinState.active = true;
        modalSpinState.frames = frames;
        modalSpinState.groupId = (groupMeta && groupMeta.id) || '360';
        modalSpinState.groupLabel = (groupMeta && groupMeta.label) || '360°';
        modalSpinState.zoomEnabled = false;
        modalSpinState.dragging = false;
        if (!preserveAngle) {
            modalSpinState.frameIndex = 0;
        }

        if (imgContainer) {
            imgContainer.classList.add('is-spin-mode');
            imgContainer.classList.remove('zoom-enabled', 'is-spin-zoom-enabled', 'is-spin-dragging');
        }
        if (spinControls) spinControls.classList.remove('hidden');
        if (angleBadge) angleBadge.classList.remove('hidden');
        if (dragHint) dragHint.classList.remove('opacity-0');
        if (zoomHintLabel) zoomHintLabel.textContent = 'Acercar · Zoom';

        setModalSpinFrame(modalSpinState.frameIndex);
    } else {
        stopModalAutoSpin();
        modalSpinState.active = false;
        modalSpinState.frames = [];
        modalSpinState.zoomEnabled = false;
        modalSpinState.dragging = false;

        if (imgContainer) {
            imgContainer.classList.remove('is-spin-mode', 'is-spin-zoom-enabled', 'is-spin-dragging');
            imgContainer.classList.toggle('zoom-enabled', modalHasRealPhotos);
        }
        if (spinControls) spinControls.classList.add('hidden');
        if (angleBadge) angleBadge.classList.add('hidden');
        if (zoomHintLabel) zoomHintLabel.textContent = 'Acercar · Zoom';
    }
}

/**
 * Restablece el estado visual de la lupa textil del modal
 */
function resetModalZoom() {
    const imgContainer = document.getElementById('modal-image-container');
    const modalImage = document.getElementById('modal-image');
    if (imgContainer) {
        imgContainer.classList.remove('is-zooming');
    }
    if (modalImage) {
        modalImage.style.transformOrigin = '50% 50%';
    }
}

/**
 * Lógica del Modal Cinemático de Inspección Técnica
 * Poblado dinámico con campos live de Supabase (referencia, nombre, descripción,
 * tela, selector interactivo de tallas, lupa textil, especificaciones JSONB,
 * galería multi-imagen y deep-link WhatsApp)
 */
function openProductModal(id) {
    const item = allProducts.find(p => String(p.id) === String(id));
    if (!item) return;

    // Reinicio de posición de scroll y estados interactivos al abrir
    if (modalContent) modalContent.scrollTop = 0;
    const modalBodyScroll = document.getElementById('modal-body-scroll');
    if (modalBodyScroll) modalBodyScroll.scrollTop = 0;
    selectedModalSize = null;
    selectedModalColor = null;
    resetModalZoom();

    const fallbackPlaceholder = window.CatalogService ? window.CatalogService.FALLBACK_PLACEHOLDER_IMAGE : '';
    const modalImage = document.getElementById('modal-image');
    const imgContainer = document.getElementById('modal-image-container');
    const zoomHint = document.getElementById('modal-zoom-hint');

    // Poblado de datos principales
    const nombre = item.nombre || item.title || 'Prenda LOYLIZ Confección Premium';
    const referencia = item.referencia || item.code || `LLZ-${item.id}`;
    const rubro = item.rubroLabel || (item.categorias && item.categorias.nombre) || 'Línea de Confección';
    const descripcion = item.descripcion || item.desc || 'Confección nacional de alta costura con acabados de primera calidad.';
    const tela = item.tela || item.fabric || 'Confección Nacional Premium con Doble Pespunte';
    const colores = item.colores || item.colors || 'Variedad de tonos y combinaciones a elegir';
    const uso = item.uso || item.use || 'Uso profesional, dotaciones y estilo casual diario.';

    currentModalMeta = { nombre, referencia };

    document.getElementById('modal-rubro').innerText = rubro;
    document.getElementById('modal-code').innerText = `CÓDIGO DE REFERENCIA: ${referencia}`;
    document.getElementById('modal-title').innerText = nombre;
    document.getElementById('modal-desc').innerText = descripcion;
    document.getElementById('modal-fabric').innerText = tela;

    const colorsEl = document.getElementById('modal-colors');
    if (colorsEl) colorsEl.innerText = colores;

    const useEl = document.getElementById('modal-use');
    if (useEl) useEl.innerText = uso;

    // Selector Interactivo de Tallas (chips seleccionables conectados a WhatsApp)
    const sizesContainer = document.getElementById('modal-sizes-pills');
    if (sizesContainer) {
        sizesContainer.innerHTML = '';
        let sizesList = [];
        if (Array.isArray(item.tallas) && item.tallas.length > 0) {
            sizesList = item.tallas;
        } else if (typeof item.sizes === 'string') {
            sizesList = item.sizes
                .replace(/^Tallas\s*:?\s*/i, '')
                .split(/[-–—,;/]+/)
                .map(s => s.trim())
                .filter(Boolean);
        }
        if (sizesList.length === 0) sizesList = ['A convenir'];

        sizesList.forEach(size => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'size-pill';
            btn.setAttribute('aria-pressed', 'false');
            btn.textContent = size;

            btn.addEventListener('click', () => {
                const isAlreadySelected = selectedModalSize === size;
                selectedModalSize = isAlreadySelected ? null : size;

                sizesContainer.querySelectorAll('.size-pill').forEach(pill => {
                    const active = pill === btn && !isAlreadySelected;
                    pill.classList.toggle('is-selected', active);
                    pill.setAttribute('aria-pressed', active ? 'true' : 'false');
                });

                updateModalWhatsappLink();
            });

            sizesContainer.appendChild(btn);
        });
    }

    // Renderizado dinámico de pares clave-valor de especificaciones (JSONB de Supabase)
    // Filtra claves ya mostradas arriba (colores, uso_recomendado, variantes_color) y formatea etiquetas legibles
    const specsContainer = document.getElementById('modal-specs-container');
    if (specsContainer) {
        specsContainer.innerHTML = '';
        const specs = item.especificaciones;
        const hiddenKeys = new Set(['colores', 'uso_recomendado', 'uso', 'variantes_color', 'spin_360']);
        const labelMap = {
            genero: 'Género / Corte',
            corte: 'Corte',
            costura: 'Costura',
            gramaje: 'Gramaje'
        };

        if (specs && typeof specs === 'object') {
            const visibleEntries = Object.entries(specs).filter(([k, v]) => {
                if (v === null || v === undefined || String(v).trim() === '') return false;
                return !hiddenKeys.has(String(k).trim().toLowerCase());
            });

            if (visibleEntries.length > 0) {
                specsContainer.classList.remove('hidden');
                visibleEntries.forEach(([k, v]) => {
                    const normalizedKey = String(k).trim().toLowerCase();
                    const prettyLabel = labelMap[normalizedKey]
                        || (k.replace(/_/g, ' ').replace(/^\w/, c => c.toUpperCase()));
                    const row = document.createElement('div');
                    row.className = 'flex justify-between items-start gap-4 py-1.5 border-b border-gray-100/70 last:border-b-0 text-xs';
                    row.innerHTML = `
                        <span class="text-gray-400 font-medium shrink-0">${prettyLabel}:</span>
                        <span class="font-semibold text-brand-navy text-right max-w-[65%]">${v}</span>
                    `;
                    specsContainer.appendChild(row);
                });
            } else {
                specsContainer.classList.add('hidden');
            }
        } else {
            specsContainer.classList.add('hidden');
        }
    }

    // Switcher de Galería Multi-imagen, Selector de Color, Lupa Textil & Estado Placeholder
    const allImgs = (Array.isArray(item.images) && item.images.length > 0) ? item.images : [item.image || fallbackPlaceholder];
    const hasRealPhotos = Boolean(item.hasRealImages && allImgs.length > 0 && !allImgs[0].startsWith('data:image/svg'));
    const colorVariants = Array.isArray(item.colorVariants) ? item.colorVariants : [];
    modalHasRealPhotos = hasRealPhotos;

    const emptyBadge = document.getElementById('modal-empty-photos-badge');
    if (emptyBadge) {
        emptyBadge.classList.toggle('hidden', hasRealPhotos);
    }
    if (imgContainer) {
        imgContainer.classList.toggle('zoom-enabled', hasRealPhotos);
    }
    if (zoomHint) {
        zoomHint.classList.toggle('hidden', !hasRealPhotos);
    }

    // Determinar imagen inicial (respetando el color elegido previamente en la tarjeta, si existe)
    const preselectedColorName = cardSelectedColorMap.get(String(item.id));
    let initialVariant = null;
    if (colorVariants.length > 0) {
        if (preselectedColorName) {
            initialVariant = colorVariants.find(v => v.nombre === preselectedColorName) || colorVariants[0];
        } else {
            initialVariant = colorVariants.find(v => v.imageUrl === allImgs[0]) || colorVariants[0];
        }
        selectedModalColor = initialVariant;
    }

    const initialImgUrl = (initialVariant && initialVariant.imageUrl) ? initialVariant.imageUrl : (allImgs[0] || fallbackPlaceholder);

    modalImage.onerror = function () {
        this.onerror = null;
        this.src = fallbackPlaceholder;
        modalHasRealPhotos = false;
        resetModalZoom();
        if (imgContainer) imgContainer.classList.remove('zoom-enabled');
        if (zoomHint) zoomHint.classList.add('hidden');
        if (emptyBadge) emptyBadge.classList.remove('hidden');
    };
    modalImage.src = initialImgUrl;
    modalImage.alt = initialVariant ? `${nombre} - ${initialVariant.nombre}` : nombre;
    modalImage.style.opacity = '1';

    const galleryContainer = document.getElementById('modal-gallery-container');
    const colorsWrap = document.getElementById('modal-colors-selector-wrap');
    const swatchesContainer = document.getElementById('modal-color-swatches');

    // Función auxiliar para transicionar la foto principal del modal
    function switchModalImage(targetSrc, targetAlt) {
        if (!targetSrc) return;
        resetModalZoom();
        modalImage.style.opacity = '0.2';
        setTimeout(() => {
            modalImage.src = targetSrc;
            if (targetAlt) modalImage.alt = targetAlt;
            modalImage.style.opacity = '1';
        }, 140);

        if (galleryContainer) {
            galleryContainer.querySelectorAll('button[data-img-src]').forEach(btn => {
                const active = btn.dataset.imgSrc === targetSrc;
                btn.className = active
                    ? 'w-11 h-11 md:w-14 md:h-14 rounded-xl overflow-hidden border-2 border-[#D48C95] ring-2 ring-[#D48C95]/40 shadow-sm opacity-100 transition-all shrink-0 cursor-pointer'
                    : 'w-11 h-11 md:w-14 md:h-14 rounded-xl overflow-hidden border-2 border-gray-200 hover:border-brand-navy opacity-70 hover:opacity-100 transition-all shrink-0 cursor-pointer';
            });
        }
    }

    // Precargar imágenes de variantes de color y portadas 360° para cambio instantáneo sin parpadeo
    if (hasRealPhotos && colorVariants.length > 0) {
        colorVariants.forEach(variant => {
            const urls = Array.isArray(variant.imageUrls) && variant.imageUrls.length > 0
                ? variant.imageUrls
                : (variant.imageUrl ? [variant.imageUrl] : []);
            urls.forEach(url => {
                if (!url) return;
                const preloader = new Image();
                preloader.src = url;
            });
            const groups = Array.isArray(variant.spin360Groups) ? variant.spin360Groups : [];
            groups.forEach(g => {
                if (g && Array.isArray(g.urls) && g.urls[0]) {
                    const spinThumbPreloader = new Image();
                    spinThumbPreloader.src = g.urls[0];
                }
            });
        });
    }

    // Helpers para obtener las fotos normales y los grupos 360° del color activo
    function getVariantImages(variant) {
        if (!variant) return allImgs;
        if (Array.isArray(variant.imageUrls) && variant.imageUrls.length > 0) {
            return variant.imageUrls;
        }
        if (Array.isArray(variant.spin360Groups) && variant.spin360Groups.some(g => g.urls.length >= 2)) {
            return [];
        }
        return variant.imageUrl ? [variant.imageUrl] : allImgs;
    }

    function getVariantSpinGroups(variant) {
        if (variant && Array.isArray(variant.spin360Groups) && variant.spin360Groups.length > 0) {
            return variant.spin360Groups.filter(g => g && Array.isArray(g.urls) && g.urls.length >= 2);
        }
        if (variant && Array.isArray(variant.spin360Urls) && variant.spin360Urls.length >= 2) {
            return [{ id: '360', label: '360°', urls: variant.spin360Urls }];
        }
        if (!variant && Array.isArray(item.spin360Urls) && item.spin360Urls.length >= 2) {
            return [{ id: '360', label: '360°', urls: item.spin360Urls }];
        }
        return [];
    }

    // Estado de la vista actual: fotos normales (`activeViewIndex`) o secuencia 360° (`modalSpinState.active`)
    const initialThumbs = initialVariant ? getVariantImages(initialVariant) : allImgs;
    const initialSpinGroups = getVariantSpinGroups(initialVariant);
    let activeViewIndex = Math.max(0, initialThumbs.indexOf(initialImgUrl));

    // Renderizar tira de miniaturas filtrada al color activo + 1 miniatura por cada pieza 360° (ej: Pantalón + Camisa)
    function renderModalThumbnails(imgsToShow, spinGroups, activeSrc, activeSpinGroupId) {
        if (!galleryContainer) return;
        galleryContainer.innerHTML = '';

        const uniqueImgs = Array.isArray(imgsToShow) ? imgsToShow.filter(Boolean) : [];
        const validGroups = Array.isArray(spinGroups) ? spinGroups.filter(g => g && Array.isArray(g.urls) && g.urls.length >= 2) : [];
        const totalThumbCount = uniqueImgs.length + validGroups.length;

        if (hasRealPhotos && totalThumbCount > 1) {
            galleryContainer.classList.remove('hidden');

            uniqueImgs.forEach((imgSrc, idx) => {
                const isActiveThumb = !activeSpinGroupId && imgSrc === activeSrc;
                const thumb = document.createElement('button');
                thumb.type = 'button';
                thumb.dataset.imgSrc = imgSrc;
                thumb.setAttribute('role', 'tab');
                thumb.setAttribute('aria-label', `Ver vista ${idx + 1} de ${nombre}`);
                thumb.className = isActiveThumb
                    ? 'w-11 h-11 md:w-14 md:h-14 rounded-xl overflow-hidden border-2 border-[#D48C95] ring-2 ring-[#D48C95]/40 shadow-sm opacity-100 transition-all shrink-0 cursor-pointer'
                    : 'w-11 h-11 md:w-14 md:h-14 rounded-xl overflow-hidden border-2 border-gray-200 hover:border-brand-navy opacity-70 hover:opacity-100 transition-all shrink-0 cursor-pointer';
                thumb.innerHTML = `<img src="${imgSrc}" alt="${nombre} vista ${idx + 1}" onerror="this.onerror=null; this.src='${fallbackPlaceholder}';" class="w-full h-full object-cover object-top">`;

                thumb.addEventListener('click', () => {
                    activeViewIndex = idx;
                    setModalSpinMode(false);
                    switchModalImage(imgSrc, `${nombre} vista ${idx + 1}`);
                    renderModalThumbnails(uniqueImgs, validGroups, imgSrc, '');
                });

                galleryContainer.appendChild(thumb);
            });

            validGroups.forEach(group => {
                const isActiveGroup = activeSpinGroupId === group.id;
                const badgeText = group.label && group.label !== '360°' ? `↻ ${group.label}` : '↻ 360°';
                const spinThumb = document.createElement('button');
                spinThumb.type = 'button';
                spinThumb.dataset.spinGroup = group.id;
                spinThumb.setAttribute('role', 'tab');
                spinThumb.setAttribute('aria-label', `Ver vista giratoria 360° de ${group.label} (${nombre})`);
                spinThumb.title = `${group.label} · Vista giratoria 360°`;
                spinThumb.className = isActiveGroup
                    ? 'relative w-11 h-11 md:w-14 md:h-14 rounded-xl overflow-hidden border-2 border-[#D48C95] ring-2 ring-[#D48C95]/40 shadow-sm opacity-100 transition-all shrink-0 cursor-pointer'
                    : 'relative w-11 h-11 md:w-14 md:h-14 rounded-xl overflow-hidden border-2 border-gray-200 hover:border-brand-navy opacity-80 hover:opacity-100 transition-all shrink-0 cursor-pointer';
                spinThumb.innerHTML = `
                    <img src="${group.urls[0]}" alt="${nombre} ${group.label} 360°" onerror="this.onerror=null; this.src='${fallbackPlaceholder}';" class="w-full h-full object-cover object-top">
                    <span class="absolute inset-x-0 bottom-0 bg-brand-navy/90 text-brand-gold text-[8.5px] font-extrabold tracking-tight text-center py-0.5 leading-none truncate px-0.5">
                        ${badgeText}
                    </span>
                `;

                spinThumb.addEventListener('click', () => {
                    setModalSpinMode(true, group.urls, false, group);
                    renderModalThumbnails(uniqueImgs, validGroups, '', group.id);
                });

                galleryContainer.appendChild(spinThumb);
            });
        } else {
            galleryContainer.classList.add('hidden');
        }
    }

    // Renderizar selector interactivo de colores (Swatches)
    if (colorsWrap && swatchesContainer) {
        swatchesContainer.innerHTML = '';
        if (colorVariants.length > 0) {
            colorsWrap.classList.remove('hidden');
            colorVariants.forEach(variant => {
                const btn = document.createElement('button');
                btn.type = 'button';
                const isSelected = selectedModalColor && selectedModalColor.nombre === variant.nombre;
                btn.className = `color-swatch ${isSelected ? 'is-selected' : ''}`;
                btn.style.backgroundColor = variant.hex || '#152942';
                btn.title = variant.nombre;
                btn.setAttribute('role', 'radio');
                btn.setAttribute('aria-checked', isSelected ? 'true' : 'false');
                btn.setAttribute('aria-label', `Color ${variant.nombre}`);
                btn.dataset.colorName = variant.nombre;

                btn.addEventListener('click', () => {
                    selectedModalColor = variant;
                    cardSelectedColorMap.set(String(item.id), variant.nombre);

                    swatchesContainer.querySelectorAll('.color-swatch').forEach(sw => {
                        const active = sw === btn;
                        sw.classList.toggle('is-selected', active);
                        sw.setAttribute('aria-checked', active ? 'true' : 'false');
                    });

                    const variantImgs = getVariantImages(variant);
                    const variantSpinGroups = getVariantSpinGroups(variant);

                    // Si el usuario estaba girando una pieza en 360° (ej. Camisa o Pantalón),
                    // conservar ESA MISMA PIEZA y el ÁNGULO EXACTO actual al cambiar de color
                    if ((modalSpinState.active && variantSpinGroups.length > 0) || (variantImgs.length === 0 && variantSpinGroups.length > 0)) {
                        const matchedGroup = variantSpinGroups.find(g => g.id === modalSpinState.groupId)
                            || variantSpinGroups[0];
                        setModalSpinMode(true, matchedGroup.urls, modalSpinState.active, matchedGroup);
                        renderModalThumbnails(variantImgs, variantSpinGroups, '', matchedGroup.id);
                    } else {
                        setModalSpinMode(false);
                        const targetIdx = variantImgs.length > 0
                            ? Math.min(activeViewIndex, variantImgs.length - 1)
                            : 0;
                        const targetImg = variantImgs[targetIdx] || variant.imageUrl;
                        switchModalImage(targetImg, `${nombre} - ${variant.nombre}`);
                        renderModalThumbnails(variantImgs, variantSpinGroups, targetImg, '');
                    }
                    updateModalWhatsappLink();
                });

                swatchesContainer.appendChild(btn);
            });
        } else {
            colorsWrap.classList.add('hidden');
        }
    }

    // Estado inicial: si no hay fotos planas pero sí secuencia 360°, abrir directo en Visor 360°
    if (initialThumbs.length === 0 && initialSpinGroups.length > 0) {
        const firstGroup = initialSpinGroups[0];
        setModalSpinMode(true, firstGroup.urls, false, firstGroup);
        renderModalThumbnails(initialThumbs, initialSpinGroups, '', firstGroup.id);
    } else {
        setModalSpinMode(false);
        renderModalThumbnails(initialThumbs, initialSpinGroups, initialImgUrl, '');
    }

    // Deep-Link Dinámico de Cotización hacia WhatsApp oficial
    updateModalWhatsappLink();

    // Apertura y accesibilidad del Modal
    if (productModal && modalContent) {
        productModal.classList.remove('opacity-0', 'pointer-events-none');
        modalContent.classList.remove('scale-95');
        modalContent.classList.add('scale-100');
        document.body.style.overflow = 'hidden';

        if (closeModalBtn) {
            closeModalBtn.focus();
        }
    }

    if (window.lucide) lucide.createIcons();
}

function closeModal() {
    if (!productModal || !modalContent) return;
    setModalSpinMode(false);
    resetModalZoom();
    productModal.classList.add('opacity-0', 'pointer-events-none');
    modalContent.classList.remove('scale-100');
    modalContent.classList.add('scale-95');
    document.body.style.overflow = '';
}

if (closeModalBtn) {
    closeModalBtn.addEventListener('click', closeModal);
}

if (productModal) {
    productModal.addEventListener('click', (e) => {
        if (e.target === productModal) {
            closeModal();
        }
    });
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
});

// Menú móvil con animación suave y alternancia de ícono
function setMobileMenuState(open) {
    if (!mobileMenu || !mobileMenuBtn) return;
    mobileMenu.classList.toggle('is-open', open);
    mobileMenu.setAttribute('aria-hidden', open ? 'false' : 'true');
    mobileMenuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    mobileMenuBtn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');

    const icon = document.getElementById('menu-icon');
    if (icon) {
        icon.setAttribute('data-lucide', open ? 'x' : 'menu');
        if (window.lucide) lucide.createIcons();
    }
}

if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', () => {
        const willOpen = !mobileMenu.classList.contains('is-open');
        setMobileMenuState(willOpen);
    });

    document.querySelectorAll('.mobile-link').forEach(link => {
        link.addEventListener('click', () => {
            setMobileMenuState(false);
        });
    });
}

// Manejador del Formulario de Contacto & Cotización
function handleFormSubmit(e) {
    e.preventDefault();
    const feedback = document.getElementById('form-feedback');
    if (feedback) {
        feedback.classList.remove('hidden');
        e.target.reset();
        setTimeout(() => {
            feedback.classList.add('hidden');
        }, 5000);
    }
}

// ============================================================================
// ANIMACIONES DINÁMICAS & MICRO-INTERACCIONES
// ============================================================================

/**
 * 1. Efecto 3D Tilt arquitectónico + Spotlight especular para tarjetas del catálogo
 */
function initCardTilt() {
    // Solo aplicar en dispositivos con puntero fino y sin preferencia de movimiento reducido
    if (window.matchMedia('(pointer: coarse)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const cards = document.querySelectorAll('.tilt-card:not([data-tilt-ready="true"])');
    cards.forEach(card => {
        card.setAttribute('data-tilt-ready', 'true');
        let bounds = null;

        function handleMouseMove(e) {
            if (!bounds) bounds = card.getBoundingClientRect();
            const mouseX = e.clientX - bounds.left;
            const mouseY = e.clientY - bounds.top;
            const centerX = bounds.width / 2;
            const centerY = bounds.height / 2;

            // Posición del brillo especular cálido (Spotlight)
            card.style.setProperty('--mouse-x', `${mouseX.toFixed(1)}px`);
            card.style.setProperty('--mouse-y', `${mouseY.toFixed(1)}px`);

            // Inclinación máxima sutil de 3.2 grados para elegancia arquitectónica
            const maxTilt = 3.2;
            const tiltX = ((mouseY - centerY) / centerY) * -maxTilt;
            const tiltY = ((mouseX - centerX) / centerX) * maxTilt;

            card.style.transform = `perspective(1000px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) translateY(-6px) scale3d(1.01, 1.01, 1.01)`;
        }

        card.addEventListener('mouseenter', () => {
            bounds = card.getBoundingClientRect();
            card.style.transition = 'transform 0.16s ease-out, box-shadow 0.3s ease';
        });

        card.addEventListener('mousemove', handleMouseMove);

        card.addEventListener('mouseleave', () => {
            bounds = null;
            card.style.transition = 'transform 0.55s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.5s ease';
            card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0) scale3d(1, 1, 1)';
        });
    });
}

/**
 * 1B. Lupa / Zoom Textil & Visor Giratorio 360° dentro del Modal de Ficha Técnica
 */
function initModalTextileZoom() {
    const imgContainer = document.getElementById('modal-image-container');
    const modalImage = document.getElementById('modal-image');
    const autoplayBtn = document.getElementById('modal-spin-autoplay-btn');
    const zoomHintBtn = document.getElementById('modal-zoom-hint');
    const zoomHintLabel = document.getElementById('modal-zoom-hint-label');
    const spinControls = document.getElementById('modal-spin-controls');
    const dragHint = document.getElementById('modal-spin-drag-hint');
    if (!imgContainer || !modalImage) return;

    const isCoarsePointer = () => window.matchMedia('(pointer: coarse)').matches;
    const PIXELS_PER_SPIN_FRAME = 34;

    function updateOrigin(clientX, clientY) {
        const rect = imgContainer.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const pctX = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
        const pctY = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
        modalImage.style.transformOrigin = `${pctX.toFixed(1)}% ${pctY.toFixed(1)}%`;
    }

    // Botón Giro automático en modo 360°
    if (autoplayBtn) {
        autoplayBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (!modalSpinState.active) return;
            if (modalSpinState.timer) {
                stopModalAutoSpin();
            } else {
                // Desactivar zoom si estaba activo para girar limpio
                modalSpinState.zoomEnabled = false;
                resetModalZoom();
                imgContainer.classList.remove('is-spin-zoom-enabled');
                if (zoomHintLabel) zoomHintLabel.textContent = 'Acercar · Zoom';
                if (dragHint) dragHint.classList.remove('opacity-0');

                modalSpinState.timer = setInterval(() => {
                    setModalSpinFrame(modalSpinState.frameIndex + 1);
                }, 420);
                const label = document.getElementById('modal-spin-autoplay-label');
                const icon = document.getElementById('modal-spin-autoplay-icon');
                if (label) label.textContent = 'Pausar';
                if (icon) {
                    icon.setAttribute('data-lucide', 'pause');
                    if (window.lucide) lucide.createIcons();
                }
            }
        });
    }

    // Botón alternar Zoom <-> Giro 360° cuando el Visor 360° está activo
    if (zoomHintBtn) {
        zoomHintBtn.addEventListener('click', (e) => {
            if (!modalSpinState.active) return;
            e.stopPropagation();
            stopModalAutoSpin();
            modalSpinState.zoomEnabled = !modalSpinState.zoomEnabled;
            resetModalZoom();
            imgContainer.classList.toggle('is-spin-zoom-enabled', modalSpinState.zoomEnabled);
            if (zoomHintLabel) {
                zoomHintLabel.textContent = modalSpinState.zoomEnabled ? 'Volver a Giro 360°' : 'Acercar · Zoom';
            }
            if (dragHint) {
                dragHint.classList.toggle('opacity-0', modalSpinState.zoomEnabled);
            }
        });
    }

    function isOverSpinUI(target) {
        return (spinControls && spinControls.contains(target)) || (zoomHintBtn && zoomHintBtn.contains(target));
    }

    // Arrastre horizontal con mouse en modo 360°
    imgContainer.addEventListener('mousedown', (e) => {
        if (!modalSpinState.active || modalSpinState.zoomEnabled || isOverSpinUI(e.target)) return;
        stopModalAutoSpin();
        modalSpinState.dragging = true;
        modalSpinState.startX = e.clientX;
        modalSpinState.startFrameIndex = modalSpinState.frameIndex;
        imgContainer.classList.add('is-spin-dragging');
    });

    window.addEventListener('mousemove', (e) => {
        if (!modalSpinState.active || !modalSpinState.dragging) return;
        const deltaX = e.clientX - modalSpinState.startX;
        const stepOffset = Math.round(-deltaX / PIXELS_PER_SPIN_FRAME);
        setModalSpinFrame(modalSpinState.startFrameIndex + stepOffset);
    });

    window.addEventListener('mouseup', () => {
        if (modalSpinState.dragging) {
            modalSpinState.dragging = false;
            imgContainer.classList.remove('is-spin-dragging');
        }
    });

    // Arrastre horizontal táctil en móvil/tablet en modo 360°
    imgContainer.addEventListener('touchstart', (e) => {
        if (!modalSpinState.active || modalSpinState.zoomEnabled || isOverSpinUI(e.target)) return;
        if (e.touches.length === 1) {
            stopModalAutoSpin();
            modalSpinState.dragging = true;
            modalSpinState.startX = e.touches[0].clientX;
            modalSpinState.startFrameIndex = modalSpinState.frameIndex;
        }
    }, { passive: true });

    imgContainer.addEventListener('touchmove', (e) => {
        if (!modalSpinState.active || !modalSpinState.dragging || e.touches.length !== 1) return;
        const deltaX = e.touches[0].clientX - modalSpinState.startX;
        const stepOffset = Math.round(-deltaX / PIXELS_PER_SPIN_FRAME);
        setModalSpinFrame(modalSpinState.startFrameIndex + stepOffset);
    }, { passive: true });

    imgContainer.addEventListener('touchend', () => {
        modalSpinState.dragging = false;
    });

    // Zoom en vista normal o cuando zoomEnabled=true en modo 360°
    imgContainer.addEventListener('mousemove', (e) => {
        if (!modalHasRealPhotos || isCoarsePointer()) return;
        if (isOverSpinUI(e.target)) {
            resetModalZoom();
            return;
        }
        if (modalSpinState.active && !modalSpinState.zoomEnabled) return;
        updateOrigin(e.clientX, e.clientY);
        imgContainer.classList.add('is-zooming');
    });

    imgContainer.addEventListener('mouseleave', () => {
        if (!modalSpinState.dragging) {
            resetModalZoom();
        }
    });

    imgContainer.addEventListener('click', (e) => {
        if (!modalHasRealPhotos || isOverSpinUI(e.target)) return;
        if (modalSpinState.active && !modalSpinState.zoomEnabled) return;
        if (imgContainer.classList.contains('is-zooming')) {
            resetModalZoom();
        } else {
            updateOrigin(e.clientX, e.clientY);
            imgContainer.classList.add('is-zooming');
        }
    });
}

/**
 * 1C. Header Inteligente, Barra de Progreso Editorial, Scroll Spy & Botón Volver Arriba
 */
function initScrollEnhancements() {
    const header = document.getElementById('main-header');
    const progressBar = document.getElementById('scroll-progress-bar');
    const backToTopBtn = document.getElementById('back-to-top');
    const backToTopRing = document.getElementById('back-to-top-ring');
    const navLinks = Array.from(document.querySelectorAll('#desktop-nav .nav-link[data-section]'));
    const mobileLinks = Array.from(document.querySelectorAll('#mobile-menu .mobile-link[data-section]'));

    const sectionIds = ['inicio', 'rubros', 'catalogo', 'calidad', 'contacto'];
    const sections = sectionIds
        .map(id => document.getElementById(id))
        .filter(Boolean);

    const ringCircumference = 2 * Math.PI * 21; // r=21 => 131.95
    let ticking = false;

    function updateOnScroll() {
        const scrollY = window.scrollY || window.pageYOffset || 0;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? Math.max(0, Math.min(1, scrollY / docHeight)) : 0;

        // 1. Compactación elegante del header
        if (header) {
            header.classList.toggle('header-scrolled', scrollY > 36);
        }

        // 2. Barra de progreso superior
        if (progressBar) {
            progressBar.style.width = `${(progress * 100).toFixed(2)}%`;
        }

        // 3. Botón flotante Volver Arriba + anillo de progreso SVG
        if (backToTopBtn) {
            backToTopBtn.classList.toggle('is-visible', scrollY > 420);
        }
        if (backToTopRing) {
            const offset = ringCircumference * (1 - progress);
            backToTopRing.style.strokeDashoffset = offset.toFixed(2);
        }

        // 4. Scroll Spy: determinar sección activa con margen superior del header
        const offsetCursor = scrollY + (header ? header.offsetHeight + 110 : 180);
        let activeId = sectionIds[0];

        for (let i = 0; i < sections.length; i++) {
            const sec = sections[i];
            if (offsetCursor >= sec.offsetTop) {
                activeId = sec.id;
            }
        }

        // Si el usuario llegó al fondo de la página, resaltar Contacto
        if (docHeight > 0 && scrollY >= docHeight - 60) {
            activeId = 'contacto';
        }

        navLinks.forEach(link => {
            const isActive = link.getAttribute('data-section') === activeId;
            link.classList.toggle('active', isActive);
            if (isActive) {
                link.setAttribute('aria-current', 'page');
            } else {
                link.removeAttribute('aria-current');
            }
        });

        mobileLinks.forEach(link => {
            const isActive = link.getAttribute('data-section') === activeId;
            link.classList.toggle('text-brand-navy', isActive);
            link.classList.toggle('font-bold', isActive);
        });

        ticking = false;
    }

    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(updateOnScroll);
            ticking = true;
        }
    }, { passive: true });

    window.addEventListener('resize', updateOnScroll, { passive: true });

    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // Estado inicial inmediato
    updateOnScroll();
}

/**
 * 2. Entradas Escalonadas al Scroll (Scroll Reveal Observer)
 */
function initScrollReveal() {
    const revealElements = document.querySelectorAll('.reveal-on-scroll');
    if (!('IntersectionObserver' in window)) {
        revealElements.forEach(el => el.classList.add('is-revealed'));
        return;
    }

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-revealed');
                obs.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12,
        rootMargin: '0px 0px -30px 0px'
    });

    revealElements.forEach(el => observer.observe(el));
}

/**
 * 3. Contadores Numéricos Animados (Animated Count-Up)
 */
function initAnimatedCounters() {
    const counters = document.querySelectorAll('.counter-number');
    if (!counters.length) return;

    let hasRun = false;

    function runCounters() {
        if (hasRun) return;
        hasRun = true;

        counters.forEach(counter => {
            const symbol = counter.getAttribute('data-symbol');
            if (symbol) {
                counter.textContent = symbol;
                return;
            }

            const target = parseInt(counter.getAttribute('data-target'), 10) || 0;
            const duration = 2000;
            const startTime = performance.now();

            function update(now) {
                const elapsed = now - startTime;
                const progress = Math.min(elapsed / duration, 1);
                const easeOut = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
                const current = Math.floor(easeOut * target);

                counter.textContent = current;

                if (progress < 1) {
                    requestAnimationFrame(update);
                } else {
                    counter.textContent = target;
                }
            }

            requestAnimationFrame(update);
        });
    }

    if ('IntersectionObserver' in window) {
        const statsObserver = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    runCounters();
                    obs.disconnect();
                }
            });
        }, { threshold: 0.25 });

        const firstCounter = counters[0];
        const container = firstCounter ? firstCounter.closest('section') : null;
        if (container) {
            statsObserver.observe(container);
        } else {
            runCounters();
        }
    } else {
        runCounters();
    }
}

/**
 * ============================================================================
 * INICIALIZACIÓN DINÁMICA DEL CATÁLOGO
 * ============================================================================
 */
async function initDynamicCatalog() {
    // 1. Mostrar skeleton loading inmediato en Marfil Textil (#FAECDA)
    renderSkeletonLoading(8);

    try {
        if (window.CatalogService) {
            // 2. Consultar categorías y productos de forma concurrente
            const [categories, products] = await Promise.all([
                CatalogService.getCategories(),
                CatalogService.getProducts()
            ]);

            allCategories = categories || [];
            allProducts = products || [];

            // Exponer en window para retrocompatibilidad total
            window.catalogItems = allProducts;

            // 3. Renderizar filtros dinámicos y cuadrícula de prendas
            renderCategoryFilters(allCategories);
            renderCatalog(allProducts);
        } else {
            console.warn('[LOYLIZ Catálogo] CatalogService no detectado. Cargando contingencia...');
            renderCatalog([]);
        }
    } catch (err) {
        console.error('[LOYLIZ Catálogo] Error durante la carga dinámica:', err);
        if (window.CatalogService && CatalogService.FALLBACK_PRODUCTOS) {
            allProducts = CatalogService.FALLBACK_PRODUCTOS;
            allCategories = CatalogService.FALLBACK_CATEGORIAS;
            window.catalogItems = allProducts;
            renderCategoryFilters(allCategories);
            renderCatalog(allProducts);
        }
    }
}

// Exposición de funciones en window para que los botones con onclick inline funcionen siempre
window.filterCatalog = filterCatalog;
window.openProductModal = openProductModal;
window.closeModal = closeModal;
window.handleFormSubmit = handleFormSubmit;
window.renderCatalog = renderCatalog;
window.renderSkeletonLoading = renderSkeletonLoading;

// Hidratación dinámica de las 6 tarjetas de Líneas de Confección (#rubros) desde Supabase Storage
function applyRubrosToDom(lines) {
    if (!Array.isArray(lines)) return;
    lines.forEach(item => {
        if (!item || !item.slug) return;
        const card = document.querySelector(`[data-rubro-card="${item.slug}"]`);
        if (!card) return;
        const img = card.querySelector('[data-rubro-img]');
        const badge = card.querySelector('[data-rubro-badge]');
        const title = card.querySelector('[data-rubro-title]');
        const desc = card.querySelector('[data-rubro-desc]');

        if (img && item.image) {
            img.src = item.image;
            if (item.title) img.alt = item.title;
            img.classList.remove('object-cover', 'object-contain', 'object-center', 'object-top', 'bg-[#FAECDA]/40');
            if (item.fit === 'contain') {
                img.classList.add('object-contain', 'object-center', 'bg-[#FAECDA]/40');
            } else if (item.fit === 'cover-top') {
                img.classList.add('object-cover', 'object-top');
            } else {
                img.classList.add('object-cover', 'object-center');
            }
        }
        if (badge && item.badge) badge.textContent = item.badge;
        if (title && item.title) title.textContent = item.title;
        if (desc && item.description) desc.textContent = item.description;
    });
}

async function initDynamicRubros() {
    const RUBROS_CACHE_KEY = 'loyliz_cache_rubros_v1';
    const baseUrl = window.SUPABASE_URL || (window.SUPABASE_CONFIG && window.SUPABASE_CONFIG.url) || '';

    // 1. Pintar caché local inmediatamente si existe
    try {
        const cached = localStorage.getItem(RUBROS_CACHE_KEY);
        if (cached) {
            const parsed = JSON.parse(cached);
            if (parsed && Array.isArray(parsed.lines)) {
                applyRubrosToDom(parsed.lines);
            }
        }
    } catch {}

    // 2. Consultar siempre rubros/lines.json en Supabase Storage (stale-while-revalidate)
    if (!baseUrl) return;
    const configUrl = `${baseUrl.replace(/\/+$/, '')}/storage/v1/object/public/catalogo-loyliz/rubros/lines.json?t=${Date.now()}`;
    try {
        const res = await fetch(configUrl, { cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        const lines = Array.isArray(data) ? data : (data && Array.isArray(data.lines) ? data.lines : []);
        if (lines.length > 0) {
            applyRubrosToDom(lines);
            try {
                localStorage.setItem(RUBROS_CACHE_KEY, JSON.stringify({ timestamp: Date.now(), lines }));
            } catch {}
        }
    } catch {}
}

// Inicialización al cargar el DOM
document.addEventListener('DOMContentLoaded', () => {
    initDynamicCatalog();
    initDynamicRubros();
    initScrollReveal();
    initAnimatedCounters();
    initModalTextileZoom();
    initScrollEnhancements();
});

/**
 * ============================================================================
 * LOYLIZ | Carrusel Interactivo de la Sección Hero (Vanilla JS)
 * ============================================================================
 * Carrusel ligero, accesible y autónomo (sin dependencias externas).
 * 
 * GUÍA RÁPIDA PARA EL ADMINISTRADOR / DISEÑADOR:
 * Para actualizar las fotografías o textos de las diapositivas, edita el
 * siguiente arreglo 'HERO_SLIDES'.
 * - 'image': Ruta local de la fotografía (ej: 'img/hero-1.jpg') o URL web.
 * - 'fallback': Imagen de contingencia automática si el archivo local aún no existe.
 * - 'alt': Texto alternativo descriptivo para SEO y accesibilidad.
 * - 'tag': Insignia o colección destacada (ej: 'LOYLIZ · COLECCIÓN 2026').
 * - 'title': Nombre o título de la línea textil.
 * - 'subtitle': Descripción breve destacando confort, tela y confección.
 */

(function () {
    'use strict';

    // Imagen de respaldo oficial LOYLIZ (Confección Quirúrgica & Clínica)
    const DEFAULT_HERO_FALLBACK = 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=900&q=80';

    // ========================================================================
    // 1. CONFIGURACIÓN DE RESPALDO Y CONEXIÓN SUPABASE STORAGE (HERO_SLIDES)
    // ========================================================================
    // Las diapositivas se administran en vivo desde admin.html y se guardan en
    // el bucket público 'catalogo-loyliz' en la ruta 'hero/slides.json'.
    // Si aún no hay configuración guardada o falla la red, se usa este respaldo.
    const HERO_STORAGE_BUCKET = 'catalogo-loyliz';
    const HERO_CONFIG_PATH = 'hero/slides.json';
    const HERO_CACHE_KEY = 'loyliz_cache_hero_slides_v1';
    const HERO_CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutos

    const DEFAULT_HERO_SLIDES = [
        {
            // Diapositiva 1: Sanitaria & Quirúrgica
            image: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=900&q=80',
            fallback: DEFAULT_HERO_FALLBACK,
            alt: 'LOYLIZ - Línea Sanitaria & Quirúrgica',
            tag: 'LOYLIZ · COLECCIÓN 2026',
            title: 'Línea Sanitaria & Quirúrgica',
            subtitle: 'Bioseguridad, estética clínica y confort en cada guardia médica.'
        },
        {
            // Diapositiva 2: Corporativos & Ejecutivos
            image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=900&q=80',
            fallback: DEFAULT_HERO_FALLBACK,
            alt: 'LOYLIZ - Uniformes Corporativos & Ejecutivos',
            tag: 'LOYLIZ · IDENTIDAD EMPRESARIAL',
            title: 'Uniformes Corporativos & Ejecutivos',
            subtitle: 'Elegancia sastre, durabilidad textil y presencia impecable para tu equipo.'
        },
        {
            // Diapositiva 3: Deportiva & Alto Rendimiento (Jerseys LVBP y prendas atléticas)
            image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=900&q=80',
            fallback: DEFAULT_HERO_FALLBACK,
            alt: 'LOYLIZ - Línea Deportiva & Alto Rendimiento',
            tag: 'LOYLIZ · PASIÓN EN MOVIMIENTO',
            title: 'Línea Deportiva & Alto Rendimiento',
            subtitle: 'Jerseys, telas dry-fit transpirables y máxima libertad de movimiento.'
        },
        {
            // Diapositiva 4: Confección Personalizada & Asesoría de Imagen
            image: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=900&q=80',
            fallback: DEFAULT_HERO_FALLBACK,
            alt: 'LOYLIZ - Confección Personalizada & Asesoría de Imagen',
            tag: 'LOYLIZ · ASESORÍA EXCLUSIVA',
            title: 'Confección Personalizada & Asesoría',
            subtitle: 'Acompañamiento integral en diseño, selección textil y patronaje a medida.'
        }
    ];

    // Diapositivas activas en tiempo de ejecución
    let activeSlides = DEFAULT_HERO_SLIDES.slice();

    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function normalizeSlidesList(rawSlides) {
        if (!Array.isArray(rawSlides)) return [];
        return rawSlides
            .filter(s => s && typeof s === 'object' && s.active !== false && String(s.image || '').trim())
            .map((s, idx) => ({
                image: String(s.image).trim(),
                fallback: String(s.fallback || DEFAULT_HERO_FALLBACK).trim(),
                alt: String(s.alt || s.title || `LOYLIZ - Diapositiva ${idx + 1}`).trim(),
                tag: String(s.tag || 'LOYLIZ · COLECCIÓN').trim(),
                title: String(s.title || 'Confección Premium LOYLIZ').trim(),
                subtitle: String(s.subtitle || '').trim()
            }));
    }

    function readCachedSlides() {
        try {
            const raw = localStorage.getItem(HERO_CACHE_KEY);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            if (!parsed || !Array.isArray(parsed.slides) || !parsed.timestamp) return null;
            if (Date.now() - parsed.timestamp > HERO_CACHE_TTL_MS) {
                localStorage.removeItem(HERO_CACHE_KEY);
                return null;
            }
            const normalized = normalizeSlidesList(parsed.slides);
            return normalized.length > 0 ? normalized : null;
        } catch {
            return null;
        }
    }

    function writeCachedSlides(slides) {
        try {
            localStorage.setItem(HERO_CACHE_KEY, JSON.stringify({
                timestamp: Date.now(),
                slides: slides
            }));
        } catch {
            // Ignorar si localStorage no está disponible
        }
    }

    async function fetchRemoteHeroSlides() {
        const baseUrl = (typeof window !== 'undefined' && (window.SUPABASE_URL || (window.SUPABASE_CONFIG && window.SUPABASE_CONFIG.url))) || '';
        if (!baseUrl) return null;

        const cleanBase = baseUrl.replace(/\/+$/, '');
        const configUrl = `${cleanBase}/storage/v1/object/public/${HERO_STORAGE_BUCKET}/${HERO_CONFIG_PATH}?t=${Date.now()}`;

        try {
            const response = await fetch(configUrl, { cache: 'no-store' });
            if (!response.ok) return null;
            const data = await response.json();
            const rawList = Array.isArray(data) ? data : (data && Array.isArray(data.slides) ? data.slides : []);
            const normalized = normalizeSlidesList(rawList);
            if (normalized.length === 0) return null;
            writeCachedSlides(normalized);
            return normalized;
        } catch {
            return null;
        }
    }

    // Constantes de temporización y transición
    const AUTOPLAY_INTERVAL_MS = 4500;
    const SWIPE_THRESHOLD_PX = 40;

    // Estado interno del carrusel
    let currentIndex = 0;
    let autoplayTimer = null;
    let progressStartTime = 0;
    let progressAnimationId = null;
    let isPaused = false;
    let touchStartX = 0;
    let touchEndX = 0;

    // Referencias al DOM
    let carouselContainer = null;
    let slidesTrack = null;
    let btnPrev = null;
    let btnNext = null;
    let dotsContainer = null;
    let progressBar = null;
    let slideElements = [];
    let dotElements = [];

    /**
     * Construye e inyecta dinámicamente las diapositivas en el track.
     * La primera diapositiva ya está presente en HTML para CLS = 0; esta función la hidrata
     * y genera las diapositivas 2, 3 y 4 con carga diferida (loading="lazy").
     */
    function renderSlides() {
        if (!slidesTrack) return;

        slidesTrack.innerHTML = '';
        slideElements = [];

        activeSlides.forEach((slide, idx) => {
            const isFirst = idx === 0;
            const slideEl = document.createElement('div');
            slideEl.className = `hero-slide absolute inset-0 w-full h-full transition-opacity duration-700 ease-in-out ${
                isFirst ? 'opacity-100 pointer-events-auto z-10' : 'opacity-0 pointer-events-none z-0'
            }`;
            slideEl.setAttribute('role', 'group');
            slideEl.setAttribute('aria-roledescription', 'diapositiva');
            slideEl.setAttribute('aria-label', `${idx + 1} de ${activeSlides.length}: ${slide.title}`);
            slideEl.setAttribute('aria-hidden', isFirst ? 'false' : 'true');
            slideEl.dataset.index = idx;

            // Escapar comillas en el fallback para el atributo onerror
            const fallbackUrl = escapeHtml(slide.fallback || DEFAULT_HERO_FALLBACK);
            const primaryUrl = escapeHtml(slide.image || fallbackUrl);
            const safeAlt = escapeHtml(slide.alt);
            const safeTag = escapeHtml(slide.tag);
            const safeTitle = escapeHtml(slide.title);
            const safeSubtitle = escapeHtml(slide.subtitle);

            slideEl.innerHTML = `
                <!-- Fotografía con efecto de escala suave -->
                <img src="${primaryUrl}" 
                     onerror="this.onerror=null; this.src='${fallbackUrl}';"
                     alt="${safeAlt}" 
                     loading="${isFirst ? 'eager' : 'lazy'}" 
                     ${isFirst ? 'fetchpriority="high"' : ''}
                     class="hero-slide-img w-full h-full object-cover object-center transform transition-transform duration-1000 ease-out ${
                         isFirst ? 'scale-100' : 'scale-105'
                     }">
                
                <!-- Gradiente cinematográfico de marca LOYLIZ -->
                <div class="absolute inset-0 bg-gradient-to-t from-brand-navyDark/95 via-brand-navy/40 to-transparent"></div>

                <!-- Textos elevados para despejar totalmente los badges flotantes (Cero Solapamiento) -->
                <div class="hero-slide-caption absolute bottom-0 inset-x-0 p-6 sm:p-8 pb-24 sm:pb-20 text-white z-10 flex flex-col justify-end transition-all duration-500 transform ${
                    isFirst ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
                }">
                    ${safeTag ? `<span class="inline-block self-start px-2.5 py-1 bg-brand-gold text-brand-navy font-bold text-[10px] sm:text-xs uppercase tracking-wider rounded-md mb-2 shadow-xs">
                        ${safeTag}
                    </span>` : ''}
                    <h3 class="text-xl sm:text-2xl font-display font-extrabold text-white leading-tight">
                        ${safeTitle}
                    </h3>
                    ${safeSubtitle ? `<p class="text-xs sm:text-sm text-gray-200 mt-1.5 max-w-md font-normal leading-relaxed">
                        ${safeSubtitle}
                    </p>` : ''}
                </div>
            `;

            slidesTrack.appendChild(slideEl);
            slideElements.push(slideEl);
        });
    }

    /**
     * Construye los puntos minimalistas de paginación (Dots).
     */
    function renderDots() {
        if (!dotsContainer) return;

        dotsContainer.innerHTML = '';
        dotElements = [];

        activeSlides.forEach((slide, idx) => {
            const isFirst = idx === 0;
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = `rounded-full transition-all duration-300 focus:outline-none focus:ring-1 focus:ring-brand-gold ${
                isFirst ? 'w-7 h-2 bg-brand-gold shadow-xs' : 'w-2 h-2 bg-[#FAECDA]/50 hover:bg-white/80'
            }`;
            dot.setAttribute('role', 'tab');
            dot.setAttribute('aria-selected', isFirst ? 'true' : 'false');
            dot.setAttribute('aria-label', `Ir a diapositiva ${idx + 1} de ${activeSlides.length}: ${slide.title}`);
            dot.dataset.index = idx;

            dot.addEventListener('click', () => {
                goToSlide(idx);
                restartAutoplay();
            });

            dotsContainer.appendChild(dot);
            dotElements.push(dot);
        });
    }

    /**
     * Cambia la diapositiva activa con transición suave y actualiza la accesibilidad.
     * @param {number} targetIndex - Índice destino (0 a HERO_SLIDES.length - 1)
     */
    function goToSlide(targetIndex) {
        if (activeSlides.length === 0) return;
        if (targetIndex < 0) {
            targetIndex = activeSlides.length - 1;
        } else if (targetIndex >= activeSlides.length) {
            targetIndex = 0;
        }

        if (targetIndex === currentIndex && slideElements.length > 0) return;

        // Desactivar diapositiva anterior
        const prevSlide = slideElements[currentIndex];
        if (prevSlide) {
            prevSlide.classList.remove('opacity-100', 'pointer-events-auto', 'z-10');
            prevSlide.classList.add('opacity-0', 'pointer-events-none', 'z-0');
            prevSlide.setAttribute('aria-hidden', 'true');

            const prevImg = prevSlide.querySelector('.hero-slide-img');
            if (prevImg) {
                prevImg.classList.remove('scale-100');
                prevImg.classList.add('scale-105');
            }

            const prevCaption = prevSlide.querySelector('.hero-slide-caption');
            if (prevCaption) {
                prevCaption.classList.remove('translate-y-0', 'opacity-100');
                prevCaption.classList.add('translate-y-2', 'opacity-0');
            }
        }

        // Desactivar punto anterior
        const prevDot = dotElements[currentIndex];
        if (prevDot) {
            prevDot.className = 'w-2 h-2 rounded-full bg-[#FAECDA]/50 hover:bg-white/80 transition-all duration-300 focus:outline-none focus:ring-1 focus:ring-brand-gold';
            prevDot.setAttribute('aria-selected', 'false');
        }

        currentIndex = targetIndex;

        // Activar nueva diapositiva
        const nextSlide = slideElements[currentIndex];
        if (nextSlide) {
            nextSlide.classList.remove('opacity-0', 'pointer-events-none', 'z-0');
            nextSlide.classList.add('opacity-100', 'pointer-events-auto', 'z-10');
            nextSlide.setAttribute('aria-hidden', 'false');

            const nextImg = nextSlide.querySelector('.hero-slide-img');
            if (nextImg) {
                nextImg.classList.remove('scale-105');
                nextImg.classList.add('scale-100');
            }

            const nextCaption = nextSlide.querySelector('.hero-slide-caption');
            if (nextCaption) {
                nextCaption.classList.remove('translate-y-2', 'opacity-0');
                nextCaption.classList.add('translate-y-0', 'opacity-100');
            }
        }

        // Activar nuevo punto
        const nextDot = dotElements[currentIndex];
        if (nextDot) {
            nextDot.className = 'w-7 h-2 rounded-full bg-brand-gold shadow-xs transition-all duration-300 focus:outline-none focus:ring-1 focus:ring-brand-gold';
            nextDot.setAttribute('aria-selected', 'true');
        }

        resetProgressBar();
    }

    function nextSlide() {
        goToSlide(currentIndex + 1);
    }

    function prevSlide() {
        goToSlide(currentIndex - 1);
    }

    /**
     * Gestión de Autoplay con soporte para 'prefers-reduced-motion'.
     */
    function userPrefersReducedMotion() {
        return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    function startAutoplay() {
        if (userPrefersReducedMotion() || isPaused) return;

        stopAutoplay();
        startProgressBar();

        autoplayTimer = setInterval(() => {
            if (!isPaused) {
                nextSlide();
                startProgressBar();
            }
        }, AUTOPLAY_INTERVAL_MS);
    }

    function stopAutoplay() {
        if (autoplayTimer) {
            clearInterval(autoplayTimer);
            autoplayTimer = null;
        }
        stopProgressBar();
    }

    function restartAutoplay() {
        stopAutoplay();
        startAutoplay();
    }

    function pauseAutoplay() {
        isPaused = true;
        stopProgressBar();
    }

    function resumeAutoplay() {
        isPaused = false;
        startAutoplay();
    }

    /**
     * Barra de progreso discreta superior en el carrusel.
     */
    function startProgressBar() {
        if (!progressBar || userPrefersReducedMotion()) return;

        stopProgressBar();
        progressBar.style.transition = 'none';
        progressBar.style.width = '0%';

        // Forzar reflujo para reiniciar transición CSS suave
        void progressBar.offsetWidth;

        progressBar.style.transition = `width ${AUTOPLAY_INTERVAL_MS}ms linear`;
        progressBar.style.width = '100%';
    }

    function stopProgressBar() {
        if (!progressBar) return;
        const computedWidth = window.getComputedStyle(progressBar).width;
        progressBar.style.transition = 'none';
        progressBar.style.width = computedWidth;
    }

    function resetProgressBar() {
        if (!progressBar) return;
        progressBar.style.transition = 'none';
        progressBar.style.width = '0%';
        if (!isPaused && !userPrefersReducedMotion()) {
            startProgressBar();
        }
    }

    /**
     * Soporte de gestos táctiles (Swipe) en dispositivos móviles.
     */
    function setupTouchEvents() {
        if (!carouselContainer) return;

        carouselContainer.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
            pauseAutoplay();
        }, { passive: true });

        carouselContainer.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            const diff = touchEndX - touchStartX;

            if (Math.abs(diff) >= SWIPE_THRESHOLD_PX) {
                if (diff < 0) {
                    nextSlide(); // Deslizamiento a la izquierda -> siguiente
                } else {
                    prevSlide(); // Deslizamiento a la derecha -> anterior
                }
            }

            resumeAutoplay();
        }, { passive: true });
    }

    /**
     * Enlaza eventos de ratón, foco y teclado para accesibilidad.
     */
    function setupEventListeners() {
        // Pausar en hover y reanudar al salir
        carouselContainer.addEventListener('mouseenter', pauseAutoplay);
        carouselContainer.addEventListener('mouseleave', resumeAutoplay);

        // Pausar cuando un elemento hijo recibe el foco del teclado (accesibilidad)
        carouselContainer.addEventListener('focusin', pauseAutoplay);
        carouselContainer.addEventListener('focusout', resumeAutoplay);

        // Flechas chevrons
        if (btnPrev) {
            btnPrev.addEventListener('click', () => {
                prevSlide();
                restartAutoplay();
            });
        }

        if (btnNext) {
            btnNext.addEventListener('click', () => {
                nextSlide();
                restartAutoplay();
            });
        }

        // Navegación por teclado (Flechas Izquierda / Derecha) al tener foco en el carrusel
        carouselContainer.setAttribute('tabindex', '0');
        carouselContainer.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') {
                e.preventDefault();
                prevSlide();
                restartAutoplay();
            } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                nextSlide();
                restartAutoplay();
            }
        });

        setupTouchEvents();
    }

    /**
     * Inicialización del carrusel una vez disponible el DOM.
     */
    async function initHeroCarousel() {
        carouselContainer = document.getElementById('hero-carousel');
        if (!carouselContainer) return;

        slidesTrack = document.getElementById('hero-slides-track');
        btnPrev = document.getElementById('hero-carousel-prev');
        btnNext = document.getElementById('hero-carousel-next');
        dotsContainer = document.getElementById('hero-carousel-dots');
        progressBar = document.getElementById('hero-carousel-progress');

        // 1. Usar caché de sesión si existe (carga instantánea), si no usar respaldo
        const cachedSlides = readCachedSlides();
        if (cachedSlides && cachedSlides.length > 0) {
            activeSlides = cachedSlides;
        }

        currentIndex = 0;
        renderSlides();
        renderDots();
        setupEventListeners();

        // Actualizar iconos Lucide si están presentes en chevrons
        if (window.lucide && typeof window.lucide.createIcons === 'function') {
            window.lucide.createIcons();
        }

        // Iniciar reproducción automática
        startAutoplay();

        // 2. Consultar siempre la configuración remota en Supabase Storage (stale-while-revalidate)
        // para reflejar cambios del admin de inmediato aunque exista caché de otra pestaña
        const remoteSlides = await fetchRemoteHeroSlides();
        if (remoteSlides && remoteSlides.length > 0) {
            const prevSignature = JSON.stringify(activeSlides.map(s => [s.image, s.tag, s.title, s.subtitle]));
            const nextSignature = JSON.stringify(remoteSlides.map(s => [s.image, s.tag, s.title, s.subtitle]));
            if (prevSignature !== nextSignature) {
                activeSlides = remoteSlides;
                currentIndex = 0;
                renderSlides();
                renderDots();
                restartAutoplay();
            }
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initHeroCarousel);
    } else {
        initHeroCarousel();
    }

})();

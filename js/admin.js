/**
 * ============================================================================
 * LOYLIZ | Lógica del Panel de Administración (Supabase Auth, REST & Storage)
 * ============================================================================
 * Panel seguro y minimalista para la gestión del catálogo textil LOYLIZ.
 * Integra:
 * - Autenticación con Supabase Auth (Email & Contraseña).
 * - Compresión de imágenes en cliente a WebP mediante HTML5 Canvas (< 1400px, 82%).
 * - Subida y eliminación en Storage bucket público 'catalogo-loyliz'.
 * - Operaciones CRUD alineadas con el esquema PostgreSQL ('productos', 'categorias', 'producto_imagenes').
 * - Empaquetado y desempaquetado de especificaciones técnicas JSONB.
 * - Limpieza de caché pública en sessionStorage.
 */

(function () {
    'use strict';

    // 1. Constantes y Configuración Base
    const BUCKET_NAME = 'catalogo-loyliz';
    const HERO_CONFIG_PATH = 'hero/slides.json';
    const RUBROS_CONFIG_PATH = 'rubros/lines.json';
    const CACHE_KEYS = {
        CATEGORIAS: 'loyliz_cache_categorias_v3',
        PRODUCTOS: 'loyliz_cache_productos_v3',
        HERO_SLIDES: 'loyliz_cache_hero_slides_v1',
        RUBROS: 'loyliz_cache_rubros_v1',
        BUST_TS: 'loyliz_cache_bust_ts'
    };
    const DEFAULT_RUBROS_LINES = [
        {
            slug: 'sanitarios',
            image: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=700&q=80',
            badge: 'Bioseguridad & Confort',
            title: 'Línea Sanitaria & Quirúrgica',
            description: 'Uniformes antifluido ligeros que te brindan seguridad y estilo durante tus guardias más exigentes.'
        },
        {
            slug: 'deportivos',
            image: 'https://images.unsplash.com/photo-1577223625816-7546f13df25d?auto=format&fit=crop&w=700&q=80',
            badge: 'Pasión en Movimiento',
            title: 'Jerseys Deportivos (LVBP)',
            description: 'Telas tipo mesh transpirables con diseños sublimes de alta resolución para alentar a tu equipo con clase.'
        },
        {
            slug: 'casual',
            image: 'img/productos/sweater-snoopy/snoopy-hoodie-front-model.jpg',
            badge: 'Estilo Único',
            title: 'Colecciones Temáticas & Casual',
            description: 'Prendas divertidas y exclusivas que expresan tu personalidad en el día a día.'
        },
        {
            slug: 'franelas',
            image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=700&q=80',
            badge: 'Esenciales del Día a Día',
            title: 'Franelas & Básicos Premium',
            description: 'Básicos atemporales confeccionados con algodón de máxima suavidad para tus looks más versátiles.'
        },
        {
            slug: 'corporativos',
            image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=700&q=80',
            badge: 'Identidad Empresarial',
            title: 'Uniformes Corporativos',
            description: 'Proyecta la mejor imagen de tu marca con prendas duraderas, elegantes y personalizadas.'
        },
        {
            slug: 'infantil',
            image: 'https://images.unsplash.com/photo-1503919545889-aef636e10ad4?auto=format&fit=crop&w=700&q=80',
            badge: 'Comodidad para Crecer',
            title: 'Infantil & Juvenil',
            description: 'Diseños resistentes y súper cómodos diseñados para el ritmo inagotable de los más pequeños.'
        }
    ];
    const DEFAULT_HERO_SLIDES = [
        {
            id: 'slide-default-1',
            image: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=900&q=80',
            tag: 'LOYLIZ · COLECCIÓN 2026',
            title: 'Línea Sanitaria & Quirúrgica',
            subtitle: 'Bioseguridad, estética clínica y confort en cada guardia médica.',
            active: true
        },
        {
            id: 'slide-default-2',
            image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=900&q=80',
            tag: 'LOYLIZ · IDENTIDAD EMPRESARIAL',
            title: 'Uniformes Corporativos & Ejecutivos',
            subtitle: 'Elegancia sastre, durabilidad textil y presencia impecable para tu equipo.',
            active: true
        },
        {
            id: 'slide-default-3',
            image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=900&q=80',
            tag: 'LOYLIZ · PASIÓN EN MOVIMIENTO',
            title: 'Línea Deportiva & Alto Rendimiento',
            subtitle: 'Jerseys, telas dry-fit transpirables y máxima libertad de movimiento.',
            active: true
        },
        {
            id: 'slide-default-4',
            image: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=900&q=80',
            tag: 'LOYLIZ · ASESORÍA EXCLUSIVA',
            title: 'Confección Personalizada & Asesoría',
            subtitle: 'Acompañamiento integral en diseño, selección textil y patronaje a medida.',
            active: true
        }
    ];
    const SIZES_AVAILABLE = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Única'];
    const QUICK_TEXTILE_COLORS = [
        { name: 'Azul Marino', hex: '#152942' },
        { name: 'Negro Ónix', hex: '#18181B' },
        { name: 'Blanco Puro', hex: '#F8FAFC' },
        { name: 'Palo de Rosa', hex: '#D48C95' },
        { name: 'Verde Quirúrgico', hex: '#0F766E' },
        { name: 'Vino Tinto', hex: '#7F1D1D' },
        { name: 'Gris Plomo', hex: '#64748B' },
        { name: 'Marfil Textil', hex: '#E9D8C0' }
    ];

    function escapeAttr(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/"/g, '&quot;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
    }

    // Marcador SVG institucional de contingencia
    const FALLBACK_PLACEHOLDER = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">
    <rect width="300" height="300" fill="#FAECDA"/>
    <text x="150" y="150" font-family="'Montserrat', sans-serif" font-size="14" font-weight="700" fill="#152942" text-anchor="middle">LOY<tspan fill="#D48C95">LIZ</tspan></text>
    <text x="150" y="172" font-family="'Open Sans', sans-serif" font-size="9" fill="#B36573" text-anchor="middle">Sin Imagen</text>
</svg>
`)}`;

    // 2. Estado Global de la Aplicación Administrativa
    let supabaseClient = null;
    let currentSession = null;
    let isLoadingDashboard = false;
    let isAuthInitialized = false;
    let dashboardInitialized = false;

    let categoriesList = [];
    let productsList = [];
    let stagedImages = []; // Array de { id, file, blob, previewUrl, originalSize, compressedSize, isPrincipal, isExisting, url, storagePath, selected }
    let lastSelectedImageIndex = null;
    let deletedImageIds = [];
    let deletedImagePaths = [];

    let isEditingMode = false;
    let editingProductId = null;
    let pendingDeleteProduct = null;

    // Estado del Gestor de Carrusel Hero
    let heroSlidesState = [];
    let heroDeletedPaths = [];
    let isSavingHero = false;

    // Estado del Gestor de Líneas de Confección (#rubros)
    let rubrosLinesState = [];
    let rubrosDeletedPaths = [];
    let isSavingRubros = false;

    // 3. Referencias al DOM
    const authView = document.getElementById('auth-view');
    const dashboardView = document.getElementById('dashboard-view');
    const loginForm = document.getElementById('login-form');
    const loginEmailInput = document.getElementById('login-email');
    const loginPasswordInput = document.getElementById('login-password');
    const loginAlert = document.getElementById('login-alert');
    const loginAlertText = document.getElementById('login-alert-text');
    const btnTogglePassword = document.getElementById('btn-toggle-password');
    const btnLoginSubmit = document.getElementById('btn-login-submit');

    const adminUserEmail = document.getElementById('admin-user-email');
    const btnLogout = document.getElementById('btn-logout');
    const btnClearCache = document.getElementById('btn-clear-cache');

    const metricTotal = document.getElementById('metric-total');
    const metricActive = document.getElementById('metric-active');
    const metricPaused = document.getElementById('metric-paused');

    const productForm = document.getElementById('product-form');
    const prodIdInput = document.getElementById('prod-id');
    const prodCategoriaSelect = document.getElementById('prod-categoria');
    const prodReferenciaInput = document.getElementById('prod-referencia');
    const btnAutoRef = document.getElementById('btn-auto-ref');
    const prodNombreInput = document.getElementById('prod-nombre');
    const prodTelaInput = document.getElementById('prod-tela');
    const prodGeneroInput = document.getElementById('prod-genero');
    const prodColoresInput = document.getElementById('prod-colores');
    const prodUsoInput = document.getElementById('prod-uso');
    const prodDescripcionTextarea = document.getElementById('prod-descripcion');
    const prodActivoCheckbox = document.getElementById('prod-activo');
    const prodDestacadoCheckbox = document.getElementById('prod-destacado');
    const sizesCheckboxContainer = document.getElementById('sizes-checkbox-container');
    const btnToggleAllSizes = document.getElementById('btn-toggle-all-sizes');
    const specsListContainer = document.getElementById('specs-list-container');
    const btnAddSpec = document.getElementById('btn-add-spec');

    const dropzone = document.getElementById('dropzone');
    const prodImagesInput = document.getElementById('prod-images-input');
    const stagedImagesContainer = document.getElementById('staged-images-container');
    const stagedImagesGrid = document.getElementById('staged-images-grid');

    const formTitle = document.getElementById('form-title');
    const formSubtitle = document.getElementById('form-subtitle');
    const btnCancelEdit = document.getElementById('btn-cancel-edit');
    const btnResetForm = document.getElementById('btn-reset-form');
    const btnSubmitProduct = document.getElementById('btn-submit-product');
    const btnSubmitText = document.getElementById('btn-submit-text');

    const tableSearch = document.getElementById('table-search');
    const tableFilterCat = document.getElementById('table-filter-cat');
    const tableFilterStatus = document.getElementById('table-filter-status');
    const inventoryTbody = document.getElementById('inventory-tbody');

    const confirmModal = document.getElementById('confirm-modal');
    const confirmCard = document.getElementById('confirm-card');
    const confirmTitle = document.getElementById('confirm-title');
    const confirmMessage = document.getElementById('confirm-message');
    const btnConfirmCancel = document.getElementById('btn-confirm-cancel');
    const btnConfirmAccept = document.getElementById('btn-confirm-accept');

    // Referencias DOM del Gestor de Carrusel Hero
    const heroSlidesList = document.getElementById('hero-slides-list');
    const heroSlidesCountBadge = document.getElementById('hero-slides-count-badge');
    const btnHeroAddSlide = document.getElementById('btn-hero-add-slide');
    const btnHeroSave = document.getElementById('btn-hero-save');
    const btnHeroSaveText = document.getElementById('btn-hero-save-text');

    // Referencias DOM del Gestor de Líneas de Confección
    const rubrosLinesList = document.getElementById('rubros-lines-list');
    const btnRubrosSave = document.getElementById('btn-rubros-save');

    // ========================================================================
    // NOTIFICACIONES TOAST EN ESPAÑOL
    // ========================================================================
    function showToast(message, type = 'success', duration = 4000) {
        const container = document.getElementById('toast-container');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `p-4 rounded-2xl shadow-xl flex items-center justify-between gap-3 text-xs font-semibold pointer-events-auto transform transition-all duration-300 translate-y-2 opacity-0 border ${
            type === 'success' ? 'bg-brand-navy text-white border-brand-gold/40' :
            type === 'error' ? 'bg-rose-900 text-white border-rose-500' :
            type === 'warning' ? 'bg-amber-800 text-white border-amber-400' :
            'bg-brand-navyDark text-white border-white/20'
        }`;

        let iconName = 'check-circle';
        let iconColor = 'text-brand-gold';
        if (type === 'error') { iconName = 'alert-octagon'; iconColor = 'text-rose-300'; }
        if (type === 'warning') { iconName = 'alert-triangle'; iconColor = 'text-amber-300'; }
        if (type === 'info') { iconName = 'info'; iconColor = 'text-blue-300'; }

        toast.innerHTML = `
            <div class="flex items-center gap-2.5">
                <i data-lucide="${iconName}" class="w-4 h-4 shrink-0 ${iconColor}"></i>
                <span>${message}</span>
            </div>
            <button type="button" class="text-white/60 hover:text-white transition ml-2">
                <i data-lucide="x" class="w-3.5 h-3.5"></i>
            </button>
        `;

        container.appendChild(toast);
        if (window.lucide) lucide.createIcons();

        // Animar entrada
        requestAnimationFrame(() => {
            toast.classList.remove('translate-y-2', 'opacity-0');
            toast.classList.add('translate-y-0', 'opacity-100');
        });

        const closeBtn = toast.querySelector('button');
        const dismiss = () => {
            toast.classList.add('opacity-0', 'scale-95');
            setTimeout(() => toast.remove(), 250);
        };

        closeBtn.addEventListener('click', dismiss);
        setTimeout(dismiss, duration);
    }

    // ========================================================================
    // INICIALIZACIÓN UNIFICADA DE SUPABASE CLIENT
    // ========================================================================
    function getSupabaseCredentials() {
        let url = '';
        let key = '';

        if (typeof window !== 'undefined') {
            url = window.SUPABASE_URL || (window.SUPABASE_CONFIG && window.SUPABASE_CONFIG.url) || '';
            key = window.SUPABASE_ANON_KEY || (window.SUPABASE_CONFIG && window.SUPABASE_CONFIG.anonKey) || '';
        }

        if (!url && typeof globalThis !== 'undefined') {
            url = globalThis.SUPABASE_URL || (globalThis.SUPABASE_CONFIG && globalThis.SUPABASE_CONFIG.url) || '';
        }
        if (!key && typeof globalThis !== 'undefined') {
            key = globalThis.SUPABASE_ANON_KEY || (globalThis.SUPABASE_CONFIG && globalThis.SUPABASE_CONFIG.anonKey) || '';
        }

        return {
            url: (url || '').trim(),
            key: (key || '').trim()
        };
    }

    function initSupabase() {
        const { url, key } = getSupabaseCredentials();

        if (!url || !key || url.includes('tu-proyecto') || key.includes('TU_SUPABASE')) {
            showToast('Credenciales de Supabase no configuradas en js/supabase-config.js', 'warning', 6000);
            return false;
        }

        if (typeof window.supabase === 'undefined' || typeof window.supabase.createClient !== 'function') {
            showToast('Librería de Supabase JS no pudo ser cargada desde el CDN.', 'error', 6000);
            return false;
        }

        try {
            supabaseClient = window.supabase.createClient(url, key, {
                auth: {
                    persistSession: true,
                    autoRefreshToken: true,
                    detectSessionInUrl: true,
                    storageKey: 'loyliz-admin-auth-session'
                }
            });
            return true;
        } catch (e) {
            console.error('[LOYLIZ Admin] Error creando cliente Supabase:', e);
            showToast(`Error al inicializar conexión con Supabase: ${e.message || 'Error crítico'}`, 'error');
            return false;
        }
    }

    // ========================================================================
    // GESTIÓN DE SESIÓN, AUTH & GUARD DE EJECUCIÓN DUPLICADA
    // ========================================================================
    function isSessionExpiredError(err) {
        if (!err) return false;
        const msg = (err.message || '').toLowerCase();
        const code = String(err.code || '');
        const details = (err.details || '').toLowerCase();
        return msg.includes('jwt expired') ||
               msg.includes('invalid jwt') ||
               msg.includes('token is expired') ||
               msg.includes('invalid refresh token') ||
               msg.includes('user not found') ||
               msg.includes('unauthorized') ||
               msg.includes('not authenticated') ||
               details.includes('jwt') ||
               code === 'PGRST301' ||
               err.status === 401;
    }

    async function handleSessionExpired() {
        console.warn('[LOYLIZ Admin] Sesión expirada o token inválido detectado. Redirigiendo a pantalla de acceso.');
        showToast('Tu sesión ha expirado o el token es inválido. Por favor inicia sesión nuevamente.', 'warning', 6000);
        try {
            await supabaseClient.auth.signOut();
        } catch (e) {}
        handleAuthStateChange('SIGNED_OUT', null);
    }

    async function initDashboard() {
        if (isLoadingDashboard) {
            console.warn('[LOYLIZ Admin] Carga de dashboard ya en progreso. Evitando ejecución duplicada.');
            return;
        }
        isLoadingDashboard = true;

        try {
            await Promise.all([loadCategories(), loadProducts(), loadHeroSlides(), loadRubrosLines()]);
            dashboardInitialized = true;
            if (window.lucide) lucide.createIcons();
        } catch (err) {
            console.error('[LOYLIZ Admin] Error al inicializar panel de inventario:', err);
            showToast(`Error al inicializar inventario: ${err.message || 'Error de conexión'}`, 'error');
        } finally {
            isLoadingDashboard = false;
        }
    }

    async function initAuth() {
        if (!supabaseClient) return;

        // 1. Escuchar cambios de estado en Auth de forma reactiva
        supabaseClient.auth.onAuthStateChange((event, session) => {
            handleAuthStateChange(event, session);
        });

        // 2. Verificar sesión inicial persistida si aún no ha sido procesada
        try {
            const { data: { session }, error } = await supabaseClient.auth.getSession();
            if (error) throw error;

            if (!isAuthInitialized) {
                handleAuthStateChange('INITIAL_GET_SESSION', session);
            }
        } catch (err) {
            console.error('[LOYLIZ Admin] Error verificando sesión:', err);
            showToast(`Error al verificar sesión: ${err.message || 'Error de conexión'}`, 'error');
            handleAuthStateChange('SESSION_ERROR', null);
        }
    }

    function handleAuthStateChange(event, session) {
        isAuthInitialized = true;
        currentSession = session;

        if (session && session.user) {
            authView.classList.add('hidden');
            dashboardView.classList.remove('hidden');
            adminUserEmail.textContent = session.user.email || 'Admin';

            // Ejecutar carga del panel solo si no ha sido cargado aún o si es un inicio explícito de sesión
            if (event === 'SIGNED_IN' || !dashboardInitialized) {
                initDashboard();
            } else if (window.lucide) {
                lucide.createIcons();
            }
        } else {
            dashboardInitialized = false;
            dashboardView.classList.add('hidden');
            authView.classList.remove('hidden');
            loginEmailInput.value = '';
            loginPasswordInput.value = '';
            hideLoginAlert();
            if (window.lucide) lucide.createIcons();
        }
    }

    // Iniciar Sesión con Email & Contraseña
    async function handleLoginSubmit(e) {
        e.preventDefault();
        hideLoginAlert();

        const email = loginEmailInput.value.trim();
        const password = loginPasswordInput.value.trim();

        if (!email || !password) {
            showLoginAlert('Por favor ingresa tu correo y contraseña.');
            return;
        }

        btnLoginSubmit.disabled = true;
        btnLoginSubmit.innerHTML = `
            <div class="w-4 h-4 border-2 border-brand-gold border-t-transparent rounded-full animate-spin"></div>
            <span>Autenticando...</span>
        `;

        try {
            const { data, error } = await supabaseClient.auth.signInWithPassword({
                email: email,
                password: password
            });

            if (error) {
                console.error('[LOYLIZ Admin] Error en inicio de sesión:', error);
                if (error.message.includes('Invalid login credentials')) {
                    showLoginAlert('Credenciales incorrectas. Verifica tu correo y contraseña.');
                } else if (error.message.includes('Email not confirmed')) {
                    showLoginAlert('El correo aún no ha sido confirmado en Supabase Auth.');
                } else {
                    showLoginAlert(error.message || 'Error de autenticación.');
                }
                showToast(`Acceso denegado: ${error.message || 'Revisa tus credenciales'}`, 'error');
                return;
            }

            showToast(`¡Bienvenido, ${data.user.email}!`, 'success');
        } catch (err) {
            console.error('[LOYLIZ Admin] Excepción durante inicio de sesión:', err);
            showLoginAlert('Ocurrió un error de red al intentar conectar con Supabase.');
            showToast(`Fallo de conexión: ${err.message || 'Error de red'}`, 'error');
        } finally {
            btnLoginSubmit.disabled = false;
            btnLoginSubmit.innerHTML = `
                <i data-lucide="log-in" class="w-4 h-4"></i>
                <span>Ingresar al Panel LOYLIZ</span>
            `;
            if (window.lucide) lucide.createIcons();
        }
    }

    // Cerrar Sesión
    async function handleLogout() {
        try {
            const { error } = await supabaseClient.auth.signOut();
            if (error) throw error;
            showToast('Sesión finalizada exitosamente.', 'info');
        } catch (err) {
            console.error('[LOYLIZ Admin] Error al cerrar sesión:', err);
            showToast(`Error al cerrar sesión: ${err.message || 'Error desconocido'}`, 'error');
        }
    }

    function showLoginAlert(msg) {
        loginAlertText.textContent = msg;
        loginAlert.classList.remove('hidden');
    }

    function hideLoginAlert() {
        loginAlert.classList.add('hidden');
        loginAlertText.textContent = '';
    }

    function togglePasswordVisibility() {
        const isPassword = loginPasswordInput.type === 'password';
        loginPasswordInput.type = isPassword ? 'text' : 'password';
        btnTogglePassword.innerHTML = `<i data-lucide="${isPassword ? 'eye-off' : 'eye'}" class="w-4 h-4"></i>`;
        if (window.lucide) lucide.createIcons();
    }

    // ========================================================================
    // CARGA DE DATOS ALINEADA CON EL ESQUEMA POSTGRESQL
    // ========================================================================
    async function loadCategories() {
        if (!supabaseClient) return;

        try {
            // Esquema public.categorias: id, slug, nombre, subtitulo, orden, activa
            const { data, error } = await supabaseClient
                .from('categorias')
                .select('id, slug, nombre, subtitulo, orden, activa')
                .order('orden', { ascending: true });

            if (error) throw error;

            categoriesList = data || [];
            renderCategoriesDropdown();
            renderTableCategoryFilter();
        } catch (err) {
            console.error('[LOYLIZ Admin] Error cargando categorías:', err);
            if (isSessionExpiredError(err)) {
                await handleSessionExpired();
                return;
            }
            showToast(`Error al cargar categorías: ${err.message || 'Error de conexión'}`, 'error');
        }
    }

    function renderCategoriesDropdown() {
        prodCategoriaSelect.innerHTML = '<option value="" disabled selected>Selecciona una línea textil...</option>';
        categoriesList.forEach(cat => {
            const opt = document.createElement('option');
            opt.value = cat.id; // UUID como valor
            opt.dataset.slug = cat.slug;
            opt.textContent = `${cat.nombre} (${cat.slug})`;
            prodCategoriaSelect.appendChild(opt);
        });
    }

    function renderTableCategoryFilter() {
        tableFilterCat.innerHTML = '<option value="all">Todas las Líneas</option>';
        categoriesList.forEach(cat => {
            const opt = document.createElement('option');
            opt.value = cat.id;
            opt.textContent = cat.nombre;
            tableFilterCat.appendChild(opt);
        });
    }

    async function loadProducts() {
        if (!supabaseClient) return;

        inventoryTbody.innerHTML = `
            <tr>
                <td colspan="7" class="py-12 text-center text-gray-400">
                    <div class="w-8 h-8 mx-auto mb-2 border-2 border-brand-navy border-t-brand-gold rounded-full animate-spin"></div>
                    <span>Cargando inventario desde Supabase...</span>
                </td>
            </tr>
        `;

        try {
            // Esquema public.productos alineado con columnas existentes
            const { data, error } = await supabaseClient
                .from('productos')
                .select('id, categoria_id, referencia, nombre, descripcion, tela, tallas, especificaciones, destacado, activo, created_at, categorias(id, nombre, slug), producto_imagenes(id, url_imagen, alt_text, es_principal, orden)')
                .order('created_at', { ascending: false });

            if (error) throw error;

            productsList = data || [];
            updateMetrics();
            renderInventoryTable();
        } catch (err) {
            console.error('[LOYLIZ Admin] Error cargando productos:', err);
            if (isSessionExpiredError(err)) {
                await handleSessionExpired();
                return;
            }
            inventoryTbody.innerHTML = `
                <tr>
                    <td colspan="7" class="py-10 text-center text-rose-500 font-semibold">
                        <i data-lucide="alert-circle" class="w-6 h-6 mx-auto mb-2"></i>
                        <span>Error al cargar productos: ${err.message || 'Error de permisos o tabla'}</span>
                    </td>
                </tr>
            `;
            if (window.lucide) lucide.createIcons();
            showToast(`Error al cargar productos: ${err.message || 'Error de conexión'}`, 'error');
        }
    }

    function updateMetrics() {
        const total = productsList.length;
        const active = productsList.filter(p => p.activo !== false).length;
        const paused = total - active;

        metricTotal.textContent = total;
        metricActive.textContent = active;
        metricPaused.textContent = paused;
    }

    // ========================================================================
    // RENDERIZADO DE TABLA DE INVENTARIO & ACCIONES RÁPIDAS
    // ========================================================================
    function renderInventoryTable() {
        const searchTerm = tableSearch.value.trim().toLowerCase();
        const selectedCat = tableFilterCat.value;
        const selectedStatus = tableFilterStatus.value;

        const filtered = productsList.filter(prod => {
            const ref = (prod.referencia || '').toLowerCase();
            const nom = (prod.nombre || '').toLowerCase();
            const tel = (prod.tela || '').toLowerCase();
            const catNom = (prod.categorias?.nombre || '').toLowerCase();

            const matchesSearch = !searchTerm || ref.includes(searchTerm) || nom.includes(searchTerm) || tel.includes(searchTerm) || catNom.includes(searchTerm);

            const matchesCat = (selectedCat === 'all') || (String(prod.categoria_id) === String(selectedCat)) || (String(prod.categorias?.id) === String(selectedCat));

            const isActive = prod.activo !== false;
            const matchesStatus = (selectedStatus === 'all') || (selectedStatus === 'active' && isActive) || (selectedStatus === 'paused' && !isActive);

            return matchesSearch && matchesCat && matchesStatus;
        });

        inventoryTbody.innerHTML = '';

        if (filtered.length === 0) {
            inventoryTbody.innerHTML = `
                <tr>
                    <td colspan="7" class="py-12 text-center text-gray-400">
                        <i data-lucide="package-x" class="w-8 h-8 mx-auto mb-2 text-gray-300"></i>
                        <p class="font-bold text-gray-500">No se encontraron prendas con los filtros aplicados.</p>
                        <p class="text-[11px] mt-0.5">Prueba cambiando los criterios de búsqueda o registra un nuevo modelo.</p>
                    </td>
                </tr>
            `;
            if (window.lucide) lucide.createIcons();
            return;
        }

        filtered.forEach(prod => {
            const tr = document.createElement('tr');
            tr.className = 'hover:bg-gray-50/80 transition-colors group';

            // Resolver imagen principal ordenada
            let mainImgUrl = FALLBACK_PLACEHOLDER;
            if (Array.isArray(prod.producto_imagenes) && prod.producto_imagenes.length > 0) {
                const sorted = [...prod.producto_imagenes].sort((a, b) => {
                    const aP = a.es_principal ? 1 : 0;
                    const bP = b.es_principal ? 1 : 0;
                    if (bP !== aP) return bP - aP;
                    return (a.orden || 0) - (b.orden || 0);
                });
                mainImgUrl = sorted[0].url_imagen || FALLBACK_PLACEHOLDER;
            }

            const ref = prod.referencia || `LLZ-${prod.id}`;
            const nombre = prod.nombre || 'Sin nombre';
            const tela = prod.tela || 'Confección Nacional';
            const catNombre = prod.categorias?.nombre || 'General';
            const isActive = prod.activo !== false;

            let tallasStr = '--';
            if (Array.isArray(prod.tallas) && prod.tallas.length > 0) {
                tallasStr = prod.tallas.join(', ');
            } else if (typeof prod.tallas === 'string') {
                tallasStr = prod.tallas;
            }

            const specsObj = (prod.especificaciones && typeof prod.especificaciones === 'object') ? prod.especificaciones : {};
            const colorVariants = Array.isArray(specsObj.variantes_color) ? specsObj.variantes_color : [];
            const swatchesHtml = colorVariants.length > 0
                ? `<div class="flex items-center gap-1 mt-1" title="Colores configurados: ${escapeAttr(colorVariants.map(c => c.nombre).join(', '))}">
                    ${colorVariants.slice(0, 6).map(c => `
                        <span class="inline-block w-3 h-3 rounded-full border border-gray-300 shadow-xs" style="background-color: ${escapeAttr(c.hex || '#152942')};"></span>
                    `).join('')}
                    ${colorVariants.length > 6 ? `<span class="text-[10px] text-gray-400 font-bold">+${colorVariants.length - 6}</span>` : ''}
                   </div>`
                : '';

            tr.innerHTML = `
                <!-- Miniatura -->
                <td class="py-3 px-4">
                    <div class="w-12 h-12 rounded-xl overflow-hidden bg-gray-100 border border-gray-200 shrink-0 relative">
                        <img src="${mainImgUrl}" alt="${nombre}" onerror="this.onerror=null; this.src='${FALLBACK_PLACEHOLDER}';" class="w-full h-full object-cover">
                    </div>
                </td>

                <!-- Referencia -->
                <td class="py-3 px-4 font-mono font-bold text-brand-navy">
                    <span>${ref}</span>
                </td>

                <!-- Modelo & Tela -->
                <td class="py-3 px-4 max-w-xs">
                    <span class="font-display font-bold text-brand-navy block truncate" title="${nombre}">${nombre}</span>
                    <span class="text-[11px] text-gray-500 block truncate" title="${tela}">${tela}</span>
                    ${swatchesHtml}
                </td>

                <!-- Línea / Categoría -->
                <td class="py-3 px-4 whitespace-nowrap">
                    <span class="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-brand-navy/10 text-brand-navy">
                        ${catNombre}
                    </span>
                </td>

                <!-- Tallas -->
                <td class="py-3 px-4 text-gray-600 max-w-[120px] truncate" title="${tallasStr}">
                    ${tallasStr}
                </td>

                <!-- Estado Activo / Pausado (Píldora interactiva) -->
                <td class="py-3 px-4 text-center whitespace-nowrap">
                    <button type="button" data-action="toggle-status" data-id="${prod.id}"
                            class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold transition shadow-xs cursor-pointer ${
                                isActive ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200' : 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                            }" title="Clic para alternar estado">
                        <span class="w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-500' : 'bg-amber-500'}"></span>
                        <span>${isActive ? 'Activo' : 'Pausado'}</span>
                    </button>
                </td>

                <!-- Acciones -->
                <td class="py-3 px-4 text-right whitespace-nowrap">
                    <div class="inline-flex items-center gap-1">
                        <button type="button" data-action="edit" data-id="${prod.id}" title="Editar modelo"
                                class="p-2 rounded-xl text-brand-navy hover:bg-brand-navy/10 transition">
                            <i data-lucide="edit-3" class="w-4 h-4"></i>
                        </button>
                        <button type="button" data-action="delete" data-id="${prod.id}" title="Eliminar modelo y fotos"
                                class="p-2 rounded-xl text-rose-600 hover:bg-rose-50 transition">
                            <i data-lucide="trash-2" class="w-4 h-4"></i>
                        </button>
                    </div>
                </td>
            `;

            inventoryTbody.appendChild(tr);
        });

        if (window.lucide) lucide.createIcons();
    }

    // Delegación de eventos en la tabla de inventario
    inventoryTbody.addEventListener('click', async (e) => {
        const btn = e.target.closest('button[data-action]');
        if (!btn) return;

        const action = btn.dataset.action;
        const id = btn.dataset.id;
        const product = productsList.find(p => String(p.id) === String(id));
        if (!product) return;

        if (action === 'toggle-status') {
            await handleToggleStatus(product);
        } else if (action === 'edit') {
            startEditProduct(product);
        } else if (action === 'delete') {
            askDeleteProduct(product);
        }
    });

    // Alternar visibilidad (Activo / Pausado)
    async function handleToggleStatus(product) {
        const newStatus = !(product.activo !== false);

        try {
            const { error } = await supabaseClient
                .from('productos')
                .update({ activo: newStatus })
                .eq('id', product.id);

            if (error) throw error;

            product.activo = newStatus;
            invalidatePublicCache();
            updateMetrics();
            renderInventoryTable();
            showToast(`Modelo '${product.nombre || product.referencia}' ${newStatus ? 'activado' : 'pausado'} con éxito.`, 'success');
        } catch (err) {
            console.error('[LOYLIZ Admin] Error cambiando estado del producto:', err);
            showToast(`Error al actualizar estado: ${err.message || 'Error de conexión'}`, 'error');
        }
    }

    // ========================================================================
    // EDICIÓN DE PRENDAS & DESEMPAQUETADO DE ESPECIFICACIONES JSONB
    // ========================================================================
    function startEditProduct(product) {
        isEditingMode = true;
        editingProductId = product.id;
        deletedImageIds = [];
        deletedImagePaths = [];

        // Actualizar UI del formulario
        formTitle.textContent = `Editar Modelo: ${product.nombre || product.referencia}`;
        formSubtitle.textContent = `Modificando registro ID #${product.id} (REF: ${product.referencia})`;
        btnCancelEdit.classList.remove('hidden');
        btnSubmitText.textContent = 'Actualizar Modelo';

        // Llenar campos directos del esquema PostgreSQL
        prodIdInput.value = product.id;
        prodCategoriaSelect.value = product.categoria_id || '';
        prodReferenciaInput.value = product.referencia || '';
        prodNombreInput.value = product.nombre || '';
        prodTelaInput.value = product.tela || '';
        prodDescripcionTextarea.value = product.descripcion || '';
        prodActivoCheckbox.checked = product.activo !== false;
        prodDestacadoCheckbox.checked = Boolean(product.destacado);

        // Desempaquetar especificaciones JSONB (genero, colores, uso_recomendado y pares clave-valor)
        const specs = (product.especificaciones && typeof product.especificaciones === 'object')
            ? product.especificaciones
            : {};

        prodGeneroInput.value = specs.genero || '';
        prodColoresInput.value = specs.colores || '';
        prodUsoInput.value = specs.uso_recomendado || specs.uso || '';

        // Filtrar campos estándar de UI, variantes_color y spin_360 para no duplicarlos en la lista de especificaciones libres
        const reservedKeys = ['genero', 'gender', 'colores', 'colors', 'uso_recomendado', 'uso', 'use', 'variantes_color', 'spin_360', 'spin_360_groups'];
        const customSpecs = {};
        Object.entries(specs).forEach(([k, v]) => {
            if (!reservedKeys.includes(k.toLowerCase().trim())) {
                customSpecs[k] = v;
            }
        });
        renderSpecsBuilder(customSpecs);

        // Llenar tallas
        let selectedSizes = [];
        if (Array.isArray(product.tallas)) {
            selectedSizes = product.tallas;
        } else if (typeof product.tallas === 'string') {
            try {
                const parsed = JSON.parse(product.tallas);
                selectedSizes = Array.isArray(parsed) ? parsed : [product.tallas];
            } catch {
                selectedSizes = product.tallas.split(/[-–—,;/]+/).map(s => s.trim());
            }
        }
        document.querySelectorAll('input[name="prod_size"]').forEach(cb => {
            cb.checked = selectedSizes.includes(cb.value);
        });

        // Mapear variantes de color y secuencias 360° (incluyendo múltiples piezas por color como Pantalón + Camisa)
        const existingVariants = Array.isArray(specs.variantes_color) ? specs.variantes_color : [];
        const spinMetaByUrl = new Map();
        (Array.isArray(specs.spin_360) ? specs.spin_360 : []).forEach(u => {
            if (u) spinMetaByUrl.set(String(u).trim(), '');
        });
        const colorByUrl = new Map();
        existingVariants.forEach(v => {
            if (!v || typeof v !== 'object') return;
            const normalUrls = Array.isArray(v.imageUrls) && v.imageUrls.length > 0
                ? v.imageUrls
                : (v.imageUrl ? [v.imageUrl] : []);
            const spinUrlsLegacy = Array.isArray(v.spin360Urls) ? v.spin360Urls : [];
            const spinGroups = Array.isArray(v.spin360Groups) ? v.spin360Groups : [];

            spinUrlsLegacy.forEach(su => {
                if (su) spinMetaByUrl.set(String(su).trim(), spinMetaByUrl.get(String(su).trim()) || '');
            });

            spinGroups.forEach(grp => {
                if (!grp || !Array.isArray(grp.urls)) return;
                const grpLabel = String(grp.label || '').trim();
                grp.urls.forEach(su => {
                    if (!su) return;
                    const key = String(su).trim();
                    spinMetaByUrl.set(key, grpLabel);
                    colorByUrl.set(key, {
                        colorName: v.nombre || '',
                        colorHex: v.hex || '#152942'
                    });
                });
            });

            [...normalUrls, ...spinUrlsLegacy].forEach(u => {
                if (u) {
                    colorByUrl.set(String(u).trim(), {
                        colorName: v.nombre || '',
                        colorHex: v.hex || '#152942'
                    });
                }
            });
        });

        // Llenar imágenes existentes ordenadas
        stagedImages = [];
        if (Array.isArray(product.producto_imagenes)) {
            const sortedImgs = [...product.producto_imagenes].sort((a, b) => (a.orden || 999) - (b.orden || 999));
            sortedImgs.forEach((img, idx) => {
                const cleanUrl = String(img.url_imagen || '').trim();
                const matchedColor = colorByUrl.get(cleanUrl);
                const isSpin = spinMetaByUrl.has(cleanUrl);
                let restoredGroupLabel = isSpin ? (spinMetaByUrl.get(cleanUrl) || '') : '';
                if (isSpin && !restoredGroupLabel && /camisa|filipina|blusa/i.test(img.alt_text || '')) {
                    restoredGroupLabel = 'Camisa';
                } else if (isSpin && !restoredGroupLabel && /pantalon|pantalón|jogger/i.test(img.alt_text || '')) {
                    restoredGroupLabel = 'Pantalón';
                }
                stagedImages.push({
                    id: img.id,
                    isExisting: true,
                    url: img.url_imagen,
                    previewUrl: img.url_imagen,
                    isPrincipal: Boolean(img.es_principal),
                    orden: typeof img.orden === 'number' ? img.orden : idx + 1,
                    altText: img.alt_text || '',
                    colorName: matchedColor ? matchedColor.colorName : '',
                    colorHex: matchedColor ? matchedColor.colorHex : '#152942',
                    isSpin360: isSpin,
                    spinGroupLabel: restoredGroupLabel
                });
            });
        }
        renderStagedImages();

        // Desplazamiento al formulario
        document.getElementById('formulario-prenda').scrollIntoView({ behavior: 'smooth' });
        showToast(`Datos de '${product.nombre || product.referencia}' cargados para edición.`, 'info');
        if (window.lucide) lucide.createIcons();
    }

    function cancelEditMode() {
        isEditingMode = false;
        editingProductId = null;
        deletedImageIds = [];
        deletedImagePaths = [];
        formTitle.textContent = 'Registrar Nuevo Modelo Textil';
        formSubtitle.textContent = 'Completa la ficha técnica para publicar la prenda en el catálogo público';
        btnCancelEdit.classList.add('hidden');
        btnSubmitText.textContent = 'Guardar y Publicar Prenda';
        resetForm();
    }

    // Modal de confirmación para eliminar
    function askDeleteProduct(product) {
        pendingDeleteProduct = product;
        confirmTitle.textContent = `¿Eliminar '${product.nombre || product.referencia}'?`;
        confirmMessage.textContent = `Esta acción eliminará el registro de la base de datos y purgará todas sus fotografías asociadas en el bucket '${BUCKET_NAME}'. No se puede deshacer.`;

        confirmModal.classList.remove('opacity-0', 'pointer-events-none');
        confirmCard.classList.remove('scale-95');
        confirmCard.classList.add('scale-100');
    }

    function closeConfirmModal() {
        confirmModal.classList.add('opacity-0', 'pointer-events-none');
        confirmCard.classList.remove('scale-100');
        confirmCard.classList.add('scale-95');
        pendingDeleteProduct = null;
    }

    btnConfirmCancel.addEventListener('click', closeConfirmModal);
    confirmModal.addEventListener('click', (e) => {
        if (e.target === confirmModal) closeConfirmModal();
    });

    btnConfirmAccept.addEventListener('click', async () => {
        if (!pendingDeleteProduct) return;
        const prod = pendingDeleteProduct;
        closeConfirmModal();

        try {
            // 1. Limpiar imágenes del bucket en Storage si existen
            if (Array.isArray(prod.producto_imagenes) && prod.producto_imagenes.length > 0) {
                const pathsToDelete = prod.producto_imagenes
                    .map(img => extractStoragePath(img.url_imagen))
                    .filter(Boolean);

                if (pathsToDelete.length > 0) {
                    const { error: storageErr } = await supabaseClient.storage.from(BUCKET_NAME).remove(pathsToDelete);
                    if (storageErr) console.warn('[LOYLIZ Admin] Advertencia purgando fotos en Storage:', storageErr);
                }
            }

            // 2. Eliminar filas asociadas en 'producto_imagenes'
            const { error: imgDelError } = await supabaseClient.from('producto_imagenes').delete().eq('producto_id', prod.id);
            if (imgDelError) console.warn('[LOYLIZ Admin] Advertencia eliminando filas de producto_imagenes:', imgDelError);

            // 3. Eliminar el producto de la tabla 'productos'
            const { error } = await supabaseClient.from('productos').delete().eq('id', prod.id);
            if (error) throw error;

            productsList = productsList.filter(p => p.id !== prod.id);
            invalidatePublicCache();
            updateMetrics();
            renderInventoryTable();
            showToast(`Modelo '${prod.nombre || prod.referencia}' eliminado correctamente.`, 'success');
        } catch (err) {
            console.error('[LOYLIZ Admin] Error al eliminar producto:', err);
            showToast(`Error al eliminar modelo: ${err.message || 'Error de conexión'}`, 'error');
        }
    });

    function extractStoragePath(url) {
        if (!url || typeof url !== 'string') return null;
        const marker = `/storage/v1/object/public/${BUCKET_NAME}/`;
        const idx = url.indexOf(marker);
        if (idx !== -1) {
            return url.substring(idx + marker.length);
        }
        return null;
    }

    // ========================================================================
    // TALLAS (CHECKBOXES INTERACTIVOS)
    // ========================================================================
    function renderSizesCheckboxes() {
        sizesCheckboxContainer.innerHTML = '';
        SIZES_AVAILABLE.forEach(size => {
            const label = document.createElement('label');
            label.className = 'inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-gray-200 text-xs font-bold cursor-pointer hover:border-brand-navy transition shadow-xs select-none';
            label.innerHTML = `
                <input type="checkbox" name="prod_size" value="${size}" class="w-4 h-4 rounded text-brand-navy focus:ring-brand-gold accent-brand-navy">
                <span class="text-brand-navy">${size}</span>
            `;
            sizesCheckboxContainer.appendChild(label);
        });
    }

    btnToggleAllSizes.addEventListener('click', () => {
        const checkboxes = document.querySelectorAll('input[name="prod_size"]');
        const allChecked = Array.from(checkboxes).every(cb => cb.checked);
        checkboxes.forEach(cb => { cb.checked = !allChecked; });
    });

    function getSelectedSizes() {
        const checked = document.querySelectorAll('input[name="prod_size"]:checked');
        return Array.from(checked).map(cb => cb.value);
    }

    // ========================================================================
    // CONSTRUCTOR DE ESPECIFICACIONES DINÁMICAS (JSONB BUILDER)
    // ========================================================================
    function renderSpecsBuilder(existingSpecs = null) {
        specsListContainer.innerHTML = '';

        const defaults = {
            "Costura": "Doble pespunte industrial reforzado",
            "Gramaje": "180 gsm"
        };

        const specs = (existingSpecs && typeof existingSpecs === 'object' && Object.keys(existingSpecs).length > 0)
            ? existingSpecs
            : (existingSpecs !== null ? {} : defaults);

        Object.entries(specs).forEach(([k, v]) => {
            addSpecRow(k, v);
        });
    }

    function addSpecRow(key = '', val = '') {
        const row = document.createElement('div');
        row.className = 'spec-row flex items-center gap-2.5';
        row.innerHTML = `
            <div class="w-1/3">
                <input type="text" placeholder="Atributo (ej: Cuello)" value="${key}"
                       class="spec-key w-full px-3 py-2 rounded-lg border border-gray-200 text-xs font-semibold focus:outline-none focus:border-brand-navy focus:ring-1 focus:ring-brand-gold/30 bg-white">
            </div>
            <div class="flex-1">
                <input type="text" placeholder="Valor (ej: Redondo con rib 1x1)" value="${val}"
                       class="spec-val w-full px-3 py-2 rounded-lg border border-gray-200 text-xs focus:outline-none focus:border-brand-navy focus:ring-1 focus:ring-brand-gold/30 bg-white">
            </div>
            <button type="button" class="btn-remove-spec p-2 text-gray-400 hover:text-rose-600 transition" title="Quitar atributo">
                <i data-lucide="trash" class="w-4 h-4"></i>
            </button>
        `;

        row.querySelector('.btn-remove-spec').addEventListener('click', () => {
            row.remove();
        });

        specsListContainer.appendChild(row);
        if (window.lucide) lucide.createIcons();
    }

    btnAddSpec.addEventListener('click', () => {
        addSpecRow('', '');
    });

    function getSpecsObject() {
        const result = {};
        const rows = specsListContainer.querySelectorAll('.spec-row');
        rows.forEach(r => {
            const k = r.querySelector('.spec-key')?.value.trim();
            const v = r.querySelector('.spec-val')?.value.trim();
            if (k && v) {
                result[k] = v;
            }
        });
        return result;
    }

    // ========================================================================
    // AUTO-GENERADOR DE CÓDIGO DE REFERENCIA
    // ========================================================================
    btnAutoRef.addEventListener('click', () => {
        const selectedOpt = prodCategoriaSelect.options[prodCategoriaSelect.selectedIndex];
        let prefix = 'LLZ';

        if (selectedOpt && selectedOpt.dataset.slug) {
            const s = selectedOpt.dataset.slug.toUpperCase();
            if (s.includes('SANITAR') || s.includes('MED')) prefix = 'LLZ-MED';
            else if (s.includes('DEPORT') || s.includes('DEP')) prefix = 'LLZ-DEP';
            else if (s.includes('CASUAL') || s.includes('TEMAT')) prefix = 'LLZ-CAS';
            else if (s.includes('FRANEL') || s.includes('BAS')) prefix = 'LLZ-BAS';
            else if (s.includes('CORP')) prefix = 'LLZ-CORP';
            else if (s.includes('INFANT') || s.includes('JUV')) prefix = 'LLZ-KID';
            else prefix = `LLZ-${s.substring(0, 3)}`;
        }

        const randomNum = String(Math.floor(Math.random() * 90) + 10).padStart(2, '0');
        prodReferenciaInput.value = `${prefix}-${randomNum}`;
    });

    // ========================================================================
    // COMPRESIÓN WEBP EN CLIENTE & GESTIÓN MULTIMEDIA
    // ========================================================================
    async function compressImageToWebP(file, maxWidth = 1400, quality = 0.82) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = (event) => {
                const img = new Image();
                img.src = event.target.result;
                img.onload = () => {
                    let width = img.width;
                    let height = img.height;

                    if (width > maxWidth) {
                        height = Math.round((height * maxWidth) / width);
                        width = maxWidth;
                    }

                    const canvas = document.createElement('canvas');
                    canvas.width = width;
                    canvas.height = height;

                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, width, height);

                    canvas.toBlob((blob) => {
                        if (!blob) {
                            reject(new Error('No se pudo comprimir la imagen en WebP.'));
                            return;
                        }

                        const baseName = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
                        const cleanName = baseName.toLowerCase().replace(/[^a-z0-9_-]/g, '-');
                        const webpFileName = `${cleanName}-${Date.now()}.webp`;

                        const webpFile = new File([blob], webpFileName, { type: 'image/webp' });

                        resolve({
                            file: webpFile,
                            blob: blob,
                            previewUrl: URL.createObjectURL(blob),
                            originalSize: file.size,
                            compressedSize: blob.size,
                            width: width,
                            height: height
                        });
                    }, 'image/webp', quality);
                };
                img.onerror = () => reject(new Error('Error al procesar el archivo de imagen.'));
            };
            reader.onerror = () => reject(new Error('Error al leer el archivo.'));
        });
    }

    function formatFileSize(bytes) {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    }

    // Drag and Drop & File Input
    dropzone.addEventListener('click', () => prodImagesInput.click());
    dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzone.classList.add('border-brand-navy', 'bg-[#FAECDA]/40');
    });
    dropzone.addEventListener('dragleave', () => {
        dropzone.classList.remove('border-brand-navy', 'bg-[#FAECDA]/40');
    });
    dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.classList.remove('border-brand-navy', 'bg-[#FAECDA]/40');
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            handleFilesSelected(e.dataTransfer.files);
        }
    });

    prodImagesInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files.length > 0) {
            handleFilesSelected(e.target.files);
        }
    });

    async function handleFilesSelected(fileList) {
        // Ordenar alfabéticamente/numéricamente para que lotes 01..08 de giro 360° conserven su orden exacto
        const files = Array.from(fileList).sort((a, b) =>
            a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' })
        );
        showToast(`Comprimiendo ${files.length} imagen(es) a WebP...`, 'info', 2500);

        // Construir mapa de colores ya presentes en la prenda para auto-asignar si el nombre del archivo coincide (ej. verde-oliva)
        const normalizeSlug = (str) => String(str || '')
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
        const existingColors = [];
        stagedImages.forEach(si => {
            const cn = (si.colorName || '').trim();
            if (cn && !existingColors.some(ec => ec.slug === normalizeSlug(cn))) {
                existingColors.push({ slug: normalizeSlug(cn), name: cn, hex: si.colorHex || '#152942' });
            }
        });

        for (const file of files) {
            if (!file.type.startsWith('image/')) continue;

            try {
                const compressed = await compressImageToWebP(file);
                const isFirst = stagedImages.length === 0;
                const autoSpin360 = /(\b360\b|\d{3}deg)/i.test(file.name);
                const fileSlug = normalizeSlug(file.name);
                const matchedExistingColor = existingColors.find(ec => ec.slug && fileSlug.includes(ec.slug));

                let autoSpinLabel = '';
                if (autoSpin360) {
                    if (/camisa|filipina|blusa|top|tunic/i.test(fileSlug)) autoSpinLabel = 'Camisa';
                    else if (/pantalon|jogger|pant/i.test(fileSlug)) autoSpinLabel = 'Pantalón';
                    else if (/chaqueta|jacket|bata/i.test(fileSlug)) autoSpinLabel = 'Chaqueta';
                    else if (/short/i.test(fileSlug)) autoSpinLabel = 'Short';
                }

                stagedImages.push({
                    id: `new-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
                    isExisting: false,
                    file: compressed.file,
                    blob: compressed.blob,
                    previewUrl: compressed.previewUrl,
                    originalSize: compressed.originalSize,
                    compressedSize: compressed.compressedSize,
                    isPrincipal: isFirst,
                    colorName: matchedExistingColor ? matchedExistingColor.name : '',
                    colorHex: matchedExistingColor ? matchedExistingColor.hex : '#152942',
                    isSpin360: autoSpin360,
                    spinGroupLabel: autoSpinLabel
                });
            } catch (err) {
                console.error('[LOYLIZ Admin] Error comprimiendo imagen:', err);
                showToast(`Error al comprimir ${file.name}: ${err.message}`, 'error');
            }
        }

        renderStagedImages();
        showToast('Imágenes procesadas en WebP listas para subir.', 'success');
    }

    function renderStagedImages() {
        if (stagedImages.length === 0) {
            stagedImagesContainer.classList.add('hidden');
            stagedImagesGrid.innerHTML = '';
            return;
        }

        stagedImagesContainer.classList.remove('hidden');
        stagedImagesGrid.innerHTML = '';

        // Asegurar que al menos una imagen sea la principal
        const hasPrincipal = stagedImages.some(img => img.isPrincipal);
        if (!hasPrincipal && stagedImages.length > 0) {
            stagedImages[0].isPrincipal = true;
        }

        stagedImages.forEach((img, idx) => {
            const isSelected = Boolean(img.selected);
            const card = document.createElement('div');
            card.className = `relative rounded-2xl overflow-hidden border-2 transition-all p-2 shadow-xs group flex flex-col gap-2 ${
                isSelected
                    ? 'border-brand-navy ring-2 ring-brand-navy/25 bg-brand-cream/25'
                    : (img.isPrincipal ? 'border-brand-gold ring-2 ring-brand-gold/40 bg-white' : 'border-gray-200 bg-white')
            }`;

            let sizePill = '';
            if (!img.isExisting && img.originalSize && img.compressedSize) {
                const savings = Math.round((1 - (img.compressedSize / img.originalSize)) * 100);
                sizePill = `<span class="text-[9px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                    ${formatFileSize(img.compressedSize)} (-${savings}%)
                </span>`;
            }

            const currentHex = img.colorHex || '#152942';
            const currentName = img.colorName || '';

            const quickDotsHtml = QUICK_TEXTILE_COLORS.map(preset => `
                <button type="button"
                        data-action="quick-color"
                        data-hex="${preset.hex}"
                        data-name="${escapeAttr(preset.name)}"
                        title="${escapeAttr(preset.name)}"
                        class="w-4 h-4 rounded-full border border-gray-300 hover:scale-125 transition-transform shrink-0 focus:outline-none focus:ring-1 focus:ring-brand-navy"
                        style="background-color: ${preset.hex};"></button>
            `).join('');

            card.innerHTML = `
                <div class="h-36 rounded-xl overflow-hidden bg-gray-100 relative">
                    <img src="${img.previewUrl}" alt="Foto ${idx + 1}" class="w-full h-full object-cover object-top">
                    <!-- Checkbox de Selección para Acciones por Lote -->
                    <label class="absolute top-1.5 left-1.5 z-10 w-6 h-6 rounded-lg flex items-center justify-center cursor-pointer backdrop-blur-sm transition ${
                        isSelected ? 'bg-brand-navy text-white shadow' : 'bg-white/90 text-brand-navy hover:bg-white shadow-sm'
                    }" title="Seleccionar para editar en lote (Shift + clic para rango)">
                        <input type="checkbox" data-action="select-thumb" ${isSelected ? 'checked' : ''} class="w-3.5 h-3.5 accent-brand-navy cursor-pointer">
                    </label>
                    <!-- Botón Estrella para Foto Principal -->
                    <button type="button" data-action="set-principal" data-index="${idx}"
                            class="absolute top-1.5 left-9 p-1.5 rounded-lg backdrop-blur-sm transition ${
                                img.isPrincipal ? 'bg-brand-navy text-brand-gold shadow' : 'bg-black/45 text-white/85 hover:text-white'
                            }" title="${img.isPrincipal ? 'Foto Principal Oficial' : 'Marcar como Foto Principal'}">
                        <i data-lucide="star" class="w-3.5 h-3.5 ${img.isPrincipal ? 'fill-brand-gold' : ''}"></i>
                    </button>
                    <!-- Botón Eliminar Miniatura -->
                    <button type="button" data-action="remove-thumb" data-index="${idx}"
                            class="absolute top-1.5 right-1.5 p-1.5 rounded-lg bg-black/45 text-white hover:bg-rose-600 transition" title="Quitar foto">
                        <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                    </button>
                    <!-- Etiqueta visual de color asignado sobre la foto -->
                    <div class="color-preview-pill ${currentName ? '' : 'hidden'} absolute bottom-1.5 left-1.5 right-1.5 px-2 py-0.5 rounded-full bg-brand-navy/85 backdrop-blur-sm text-white text-[10px] font-bold flex items-center gap-1.5 truncate border border-white/20">
                        <span class="color-preview-dot w-2.5 h-2.5 rounded-full border border-white/70 shrink-0" style="background-color: ${escapeAttr(currentHex)};"></span>
                        <span class="color-preview-text truncate">${escapeAttr(currentName)}</span>
                    </div>
                </div>

                <!-- Encabezado de orden, botón 360° y ahorro WebP -->
                <div class="flex items-center justify-between gap-1 px-0.5">
                    <span class="text-[10px] font-bold text-brand-navy truncate">
                        ${img.isPrincipal ? '★ Portada' : `Vista ${idx + 1}`}
                    </span>
                    <div class="flex items-center gap-1 shrink-0">
                        <button type="button" data-action="toggle-spin360" title="Marcar esta foto como parte de una secuencia giratoria 360°"
                                class="px-1.5 py-0.5 rounded text-[9px] font-extrabold tracking-tight border transition ${
                                    img.isSpin360
                                        ? 'bg-brand-navy text-brand-gold border-brand-gold/60 shadow-xs'
                                        : 'bg-gray-100 text-gray-500 border-gray-200 hover:border-brand-navy hover:text-brand-navy'
                                }">
                            ↻ 360°
                        </button>
                        ${sizePill}
                    </div>
                </div>

                <!-- Campo opcional de Pieza 360° (para separar ej. Pantalón y Camisa en el mismo color) -->
                <div class="spin-group-wrap ${img.isSpin360 ? '' : 'hidden'} px-0.5">
                    <input type="text"
                           value="${escapeAttr(img.spinGroupLabel || '')}"
                           placeholder="Pieza 360° (ej: Camisa, Pantalón)"
                           title="Si el color tiene más de una prenda en 360°, escribe el nombre de la pieza para agruparlas por separado"
                           class="img-spin-group w-full px-2 py-1 rounded-lg border border-brand-gold/45 bg-brand-cream/40 text-[10px] font-bold text-brand-navy placeholder:font-normal placeholder:text-gray-400 focus:outline-none focus:border-brand-navy">
                </div>

                <!-- Selector de Color de la Prenda en esta Foto -->
                <div class="p-2 rounded-xl bg-gray-50 border border-gray-200/80 space-y-2">
                    <div class="flex items-center gap-1.5">
                        <input type="color"
                               value="${escapeAttr(currentHex)}"
                               title="Elegir tono exacto"
                               class="img-color-hex w-7 h-7 rounded-lg border border-gray-300 cursor-pointer bg-white p-0.5 shrink-0">
                        <input type="text"
                               value="${escapeAttr(currentName)}"
                               placeholder="Color (ej: Azul Marino)"
                               class="img-color-name flex-1 min-w-0 px-2 py-1 rounded-lg border border-gray-200 bg-white text-[11px] font-medium text-brand-navy focus:outline-none focus:border-brand-navy">
                    </div>
                    <div class="flex items-center justify-between gap-1">
                        <div class="flex items-center gap-1 flex-wrap">
                            ${quickDotsHtml}
                        </div>
                        <button type="button" data-action="clear-color" title="Quitar color de esta foto"
                                class="text-[10px] text-gray-400 hover:text-rose-600 font-bold px-1">✕</button>
                    </div>
                </div>
            `;

            const selectCheckbox = card.querySelector('input[data-action="select-thumb"]');
            const hexInput = card.querySelector('.img-color-hex');
            const nameInput = card.querySelector('.img-color-name');
            const spinGroupInput = card.querySelector('.img-spin-group');
            const previewPill = card.querySelector('.color-preview-pill');
            const previewDot = card.querySelector('.color-preview-dot');
            const previewText = card.querySelector('.color-preview-text');

            if (selectCheckbox) {
                selectCheckbox.addEventListener('click', (ev) => {
                    const checked = ev.target.checked;
                    if (ev.shiftKey && lastSelectedImageIndex !== null && lastSelectedImageIndex < stagedImages.length) {
                        const start = Math.min(lastSelectedImageIndex, idx);
                        const end = Math.max(lastSelectedImageIndex, idx);
                        for (let i = start; i <= end; i++) {
                            stagedImages[i].selected = checked;
                        }
                    } else {
                        img.selected = checked;
                    }
                    lastSelectedImageIndex = idx;
                    renderStagedImages();
                });
            }

            function syncColorUI() {
                const nameVal = (img.colorName || '').trim();
                const hexVal = img.colorHex || '#152942';
                if (previewDot) previewDot.style.backgroundColor = hexVal;
                if (previewText) previewText.textContent = nameVal;
                if (previewPill) previewPill.classList.toggle('hidden', !nameVal);
            }

            hexInput.addEventListener('input', (ev) => {
                img.colorHex = ev.target.value;
                syncColorUI();
            });

            nameInput.addEventListener('input', (ev) => {
                img.colorName = ev.target.value;
                syncColorUI();
            });

            if (spinGroupInput) {
                spinGroupInput.addEventListener('input', (ev) => {
                    img.spinGroupLabel = ev.target.value;
                });
            }

            card.querySelectorAll('button[data-action="quick-color"]').forEach(qBtn => {
                qBtn.addEventListener('click', () => {
                    img.colorHex = qBtn.dataset.hex;
                    img.colorName = qBtn.dataset.name;
                    hexInput.value = img.colorHex;
                    nameInput.value = img.colorName;
                    syncColorUI();
                });
            });

            card.querySelector('button[data-action="clear-color"]').addEventListener('click', () => {
                img.colorName = '';
                nameInput.value = '';
                syncColorUI();
            });

            card.querySelector('button[data-action="toggle-spin360"]').addEventListener('click', () => {
                img.isSpin360 = !img.isSpin360;
                renderStagedImages();
            });

            card.querySelector('button[data-action="set-principal"]').addEventListener('click', () => {
                stagedImages.forEach((item, i) => { item.isPrincipal = (i === idx); });
                renderStagedImages();
            });

            card.querySelector('button[data-action="remove-thumb"]').addEventListener('click', () => {
                const removed = stagedImages.splice(idx, 1)[0];
                if (removed && removed.isExisting && removed.id) {
                    deletedImageIds.push(removed.id);
                    if (removed.url) {
                        deletedImagePaths.push(extractStoragePath(removed.url));
                    }
                }
                lastSelectedImageIndex = null;
                renderStagedImages();
            });

            stagedImagesGrid.appendChild(card);
        });

        updateBatchToolbarUI();
        if (window.lucide) lucide.createIcons();
    }

    // ========================================================================
    // BARRA DE ACCIONES POR LOTE (SELECCIÓN MÚLTIPLE + COLOR + CONJUNTO 360°)
    // ========================================================================
    function updateBatchToolbarUI() {
        const selectedCount = stagedImages.filter(img => img.selected).length;
        const countBadge = document.getElementById('batch-selected-count');
        const applyBtn = document.getElementById('btn-batch-apply');
        const applyLabel = document.getElementById('btn-batch-apply-label');
        const deleteBtn = document.getElementById('btn-batch-delete');

        if (countBadge) {
            countBadge.textContent = selectedCount === 1 ? '1 seleccionada' : `${selectedCount} seleccionadas`;
        }
        if (applyBtn) applyBtn.disabled = selectedCount === 0;
        if (applyLabel) {
            applyLabel.textContent = selectedCount > 0 ? `Aplicar a ${selectedCount} seleccionadas` : 'Aplicar a seleccionadas';
        }
        if (deleteBtn) deleteBtn.disabled = selectedCount === 0;
    }

    (function initBatchToolbar() {
        const btnAll = document.getElementById('btn-batch-select-all');
        const btnUncolored = document.getElementById('btn-batch-select-uncolored');
        const btnNone = document.getElementById('btn-batch-select-none');
        const btnDelete = document.getElementById('btn-batch-delete');
        const btnApply = document.getElementById('btn-batch-apply');
        const batchHex = document.getElementById('batch-color-hex');
        const batchName = document.getElementById('batch-color-name');
        const batchQuickWrap = document.getElementById('batch-quick-colors');
        const batchSpinAction = document.getElementById('batch-spin-action');
        const batchSpinLabel = document.getElementById('batch-spin-label');

        if (batchQuickWrap && QUICK_TEXTILE_COLORS) {
            batchQuickWrap.innerHTML = QUICK_TEXTILE_COLORS.map(preset => `
                <button type="button"
                        data-hex="${preset.hex}"
                        data-name="${escapeAttr(preset.name)}"
                        title="${escapeAttr(preset.name)}"
                        class="w-4 h-4 rounded-full border border-gray-300 hover:scale-125 transition-transform shrink-0 cursor-pointer"
                        style="background-color: ${preset.hex};"></button>
            `).join('');
            batchQuickWrap.querySelectorAll('button').forEach(btn => {
                btn.addEventListener('click', () => {
                    if (batchHex) batchHex.value = btn.dataset.hex;
                    if (batchName) batchName.value = btn.dataset.name;
                });
            });
        }

        if (batchSpinAction && batchSpinLabel) {
            batchSpinAction.addEventListener('change', () => {
                const isEnable = batchSpinAction.value === 'enable';
                batchSpinLabel.classList.toggle('hidden', !isEnable);
                if (isEnable) batchSpinLabel.focus();
            });
        }

        if (btnAll) {
            btnAll.addEventListener('click', () => {
                stagedImages.forEach(img => { img.selected = true; });
                renderStagedImages();
            });
        }

        if (btnUncolored) {
            btnUncolored.addEventListener('click', () => {
                stagedImages.forEach(img => { img.selected = !(img.colorName || '').trim(); });
                renderStagedImages();
            });
        }

        if (btnNone) {
            btnNone.addEventListener('click', () => {
                stagedImages.forEach(img => { img.selected = false; });
                lastSelectedImageIndex = null;
                renderStagedImages();
            });
        }

        if (btnApply) {
            btnApply.addEventListener('click', () => {
                const targets = stagedImages.filter(img => img.selected);
                if (targets.length === 0) {
                    showToast('Selecciona al menos una foto primero.', 'warning');
                    return;
                }
                const colorNameVal = batchName ? batchName.value.trim() : '';
                const colorHexVal = batchHex ? batchHex.value : '#152942';
                const spinAction = batchSpinAction ? batchSpinAction.value : 'keep';
                const spinLabelVal = batchSpinLabel ? batchSpinLabel.value.trim() : '';

                if (!colorNameVal && spinAction === 'keep') {
                    showToast('Indica un color o elige una acción de 360° para aplicar al lote.', 'warning');
                    return;
                }

                targets.forEach(img => {
                    if (colorNameVal) {
                        img.colorName = colorNameVal;
                        img.colorHex = colorHexVal;
                    }
                    if (spinAction === 'enable') {
                        img.isSpin360 = true;
                        img.spinGroupLabel = spinLabelVal;
                    } else if (spinAction === 'disable') {
                        img.isSpin360 = false;
                        img.spinGroupLabel = '';
                    }
                });

                const summary = [];
                if (colorNameVal) summary.push(`Color "${colorNameVal}"`);
                if (spinAction === 'enable') summary.push(`↻ 360°${spinLabelVal ? ` (${spinLabelVal})` : ''}`);
                if (spinAction === 'disable') summary.push('Sin 360°');

                renderStagedImages();
                showToast(`${summary.join(' + ')} aplicado a ${targets.length} foto(s).`, 'success');
            });
        }

        if (btnDelete) {
            btnDelete.addEventListener('click', () => {
                const selectedCount = stagedImages.filter(img => img.selected).length;
                if (selectedCount === 0) return;
                const remaining = [];
                stagedImages.forEach(img => {
                    if (img.selected) {
                        if (img.isExisting && img.id) {
                            deletedImageIds.push(img.id);
                            if (img.url) deletedImagePaths.push(extractStoragePath(img.url));
                        }
                    } else {
                        remaining.push(img);
                    }
                });
                stagedImages = remaining;
                lastSelectedImageIndex = null;
                renderStagedImages();
                showToast(`${selectedCount} foto(s) eliminada(s) del lote.`, 'info');
            });
        }
    })();

    // ========================================================================
    // ENVÍO DEL FORMULARIO: REGISTRAR / EDITAR MODELO
    // ========================================================================
    async function handleProductFormSubmit(e) {
        e.preventDefault();

        const referencia = prodReferenciaInput.value.trim().toUpperCase();
        const nombre = prodNombreInput.value.trim();
        const categoriaId = prodCategoriaSelect.value; // UUID string
        const tela = prodTelaInput.value.trim();
        const genero = prodGeneroInput.value.trim() || 'Unisex / Confección Premium';
        const colores = prodColoresInput.value.trim() || 'A convenir';
        const uso = prodUsoInput.value.trim() || 'Uso profesional y casual';
        const descripcion = prodDescripcionTextarea.value.trim();
        const activo = prodActivoCheckbox.checked;
        const destacado = prodDestacadoCheckbox.checked;
        const tallas = getSelectedSizes();

        if (!referencia || !nombre || !categoriaId || !tela) {
            showToast('Por favor completa los campos obligatorios (*).', 'warning');
            return;
        }

        if (tallas.length === 0) {
            showToast('Selecciona al menos una talla disponible para el modelo.', 'warning');
            return;
        }

        btnSubmitProduct.disabled = true;
        btnSubmitProduct.innerHTML = `
            <div class="w-4 h-4 border-2 border-brand-gold border-t-transparent rounded-full animate-spin"></div>
            <span>Guardando en Supabase...</span>
        `;

        try {
            // Conservar variantes_color existentes durante la subida de fotos para evitar estados intermedios sin colores
            const prevProd = isEditingMode && editingProductId
                ? productsList.find(p => String(p.id) === String(editingProductId))
                : null;
            const prevSpecs = (prevProd && prevProd.especificaciones && typeof prevProd.especificaciones === 'object')
                ? prevProd.especificaciones
                : {};

            // Empaquetar genero, colores y uso_recomendado junto a las especificaciones clave-valor
            const customSpecs = getSpecsObject();
            const especificaciones = {
                ...customSpecs,
                genero: genero,
                colores: colores,
                uso_recomendado: uso
            };
            if (Array.isArray(prevSpecs.variantes_color)) {
                especificaciones.variantes_color = prevSpecs.variantes_color;
            }
            if (Array.isArray(prevSpecs.spin_360)) {
                especificaciones.spin_360 = prevSpecs.spin_360;
            }

            // Payload alineado 100% con las columnas de public.productos
            const productPayload = {
                categoria_id: categoriaId,
                referencia: referencia,
                nombre: nombre,
                descripcion: descripcion,
                tela: tela,
                tallas: tallas,
                especificaciones: especificaciones,
                destacado: Boolean(destacado),
                activo: Boolean(activo)
            };

            let savedProduct = null;

            if (isEditingMode && editingProductId) {
                // Actualizar registro existente
                const { data, error } = await supabaseClient
                    .from('productos')
                    .update(productPayload)
                    .eq('id', editingProductId)
                    .select('id, categoria_id, referencia, nombre, descripcion, tela, tallas, especificaciones, destacado, activo, created_at')
                    .single();

                if (error) throw error;
                savedProduct = data;
                showToast(`Modelo '${nombre}' actualizado con éxito.`, 'success');
            } else {
                // Insertar nuevo registro
                const { data, error } = await supabaseClient
                    .from('productos')
                    .insert([productPayload])
                    .select('id, categoria_id, referencia, nombre, descripcion, tela, tallas, especificaciones, destacado, activo, created_at')
                    .single();

                if (error) throw error;
                savedProduct = data;
                showToast(`Nuevo modelo '${nombre}' publicado con éxito.`, 'success');
            }

            // Purgar imágenes existentes que fueron eliminadas del staged grid
            if (isEditingMode && deletedImageIds.length > 0) {
                try {
                    const { error: delImgsErr } = await supabaseClient
                        .from('producto_imagenes')
                        .delete()
                        .in('id', deletedImageIds);
                    if (delImgsErr) throw delImgsErr;

                    const paths = deletedImagePaths.filter(Boolean);
                    if (paths.length > 0) {
                        await supabaseClient.storage.from(BUCKET_NAME).remove(paths);
                    }
                } catch (delErr) {
                    console.error('[LOYLIZ Admin] Error eliminando imágenes anteriores:', delErr);
                    showToast(`Advertencia al remover imágenes anteriores: ${delErr.message}`, 'warning');
                }
            }

            // Subir nuevas imágenes al Storage y registrar en producto_imagenes
            const newImagesToUpload = stagedImages.filter(img => !img.isExisting && img.file);
            if (newImagesToUpload.length > 0) {
                showToast(`Subiendo ${newImagesToUpload.length} foto(s) a Supabase Storage (${BUCKET_NAME})...`, 'info', 3000);

                for (let i = 0; i < newImagesToUpload.length; i++) {
                    const imgItem = newImagesToUpload[i];
                    const cleanRef = referencia.toLowerCase().replace(/[^a-z0-9_-]/g, '-');
                    const filePath = `productos/${cleanRef}-${Date.now()}-${i + 1}.webp`;

                    const { error: uploadError } = await supabaseClient
                        .storage
                        .from(BUCKET_NAME)
                        .upload(filePath, imgItem.file, {
                            contentType: 'image/webp',
                            upsert: true
                        });

                    if (uploadError) {
                        console.error('[LOYLIZ Admin] Error subiendo foto a Storage:', uploadError);
                        showToast(`Fallo al subir foto ${i + 1} a Storage: ${uploadError.message}`, 'error');
                        continue;
                    }

                    // Obtener URL pública absoluta
                    const { data: urlData } = supabaseClient
                        .storage
                        .from(BUCKET_NAME)
                        .getPublicUrl(filePath);

                    const publicUrl = urlData?.publicUrl || '';
                    imgItem.uploadedUrl = publicUrl;

                    // Insertar fila en 'producto_imagenes'
                    const globalIndex = stagedImages.indexOf(imgItem);
                    const colorTag = (imgItem.colorName || '').trim();
                    const { error: imgInsertError } = await supabaseClient
                        .from('producto_imagenes')
                        .insert([{
                            producto_id: savedProduct.id,
                            url_imagen: publicUrl,
                            alt_text: colorTag ? `${nombre} - ${colorTag}` : `${nombre} - Vista ${i + 1}`,
                            es_principal: Boolean(imgItem.isPrincipal),
                            orden: globalIndex >= 0 ? globalIndex + 1 : i + 1
                        }]);

                    if (imgInsertError) {
                        console.error('[LOYLIZ Admin] Error registrando foto en base de datos:', imgInsertError);
                        showToast(`Error al asociar foto en BD: ${imgInsertError.message}`, 'error');
                    }
                }
            }

            // Si se editó la foto principal, alt_text u orden de imágenes existentes
            if (isEditingMode) {
                for (let idx = 0; idx < stagedImages.length; idx++) {
                    const item = stagedImages[idx];
                    if (item.isExisting && item.id) {
                        const colorTag = (item.colorName || '').trim();
                        const pieceTag = item.isSpin360 ? (item.spinGroupLabel || '').trim() : '';
                        const composedAlt = [nombre, colorTag, pieceTag].filter(Boolean).join(' - ');
                        const { error: updErr } = await supabaseClient
                            .from('producto_imagenes')
                            .update({
                                es_principal: Boolean(item.isPrincipal),
                                orden: idx + 1,
                                alt_text: composedAlt || item.altText || `${nombre} - Vista ${idx + 1}`
                            })
                            .eq('id', item.id);
                        if (updErr) console.warn('[LOYLIZ Admin] Error actualizando orden de imagen:', updErr);
                    }
                }
            }

            // Construir variantes_color y grupos 360° independientes por color (ej. Pantalón + Camisa)
            const normalizeGroupKey = (label) => String(label || '360')
                .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
                .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || '360';

            const variantsMap = new Map();
            const globalSpin360Urls = [];

            stagedImages.forEach(item => {
                const cName = (item.colorName || '').trim();
                const finalUrl = item.isExisting ? item.url : item.uploadedUrl;
                if (!finalUrl) return;

                if (!cName) {
                    if (item.isSpin360 && !globalSpin360Urls.includes(finalUrl)) {
                        globalSpin360Urls.push(finalUrl);
                    }
                    return;
                }

                const mapKey = cName.toLowerCase();
                if (!variantsMap.has(mapKey)) {
                    variantsMap.set(mapKey, {
                        nombre: cName,
                        hex: item.colorHex || '#152942',
                        primaryCandidate: item.isPrincipal ? finalUrl : '',
                        normalUrls: [],
                        spinGroupsMap: new Map()
                    });
                }

                const existingVar = variantsMap.get(mapKey);
                if (item.isSpin360) {
                    const grpLabel = (item.spinGroupLabel || '').trim() || '360°';
                    const grpId = normalizeGroupKey(grpLabel);
                    if (!existingVar.spinGroupsMap.has(grpId)) {
                        existingVar.spinGroupsMap.set(grpId, {
                            id: grpId,
                            label: grpLabel,
                            urls: []
                        });
                    }
                    const grp = existingVar.spinGroupsMap.get(grpId);
                    if (!grp.urls.includes(finalUrl)) {
                        grp.urls.push(finalUrl);
                    }
                } else {
                    if (!existingVar.normalUrls.includes(finalUrl)) {
                        existingVar.normalUrls.push(finalUrl);
                    }
                }

                if (item.isPrincipal) {
                    existingVar.primaryCandidate = finalUrl;
                }
            });

            const colorVariantsList = Array.from(variantsMap.values()).map(v => {
                const spinGroups = Array.from(v.spinGroupsMap.values()).filter(g => g.urls.length > 0);
                const firstGroupUrls = spinGroups.length > 0 ? spinGroups[0].urls : [];
                const effectiveNormalUrls = v.normalUrls.length > 0
                    ? v.normalUrls
                    : (firstGroupUrls.length > 0 ? [firstGroupUrls[0]] : []);
                const coverUrl = v.primaryCandidate || effectiveNormalUrls[0] || firstGroupUrls[0] || '';
                const out = {
                    nombre: v.nombre,
                    hex: v.hex,
                    imageUrl: coverUrl,
                    imageUrls: effectiveNormalUrls
                };
                if (spinGroups.length > 0) {
                    out.spin360Urls = firstGroupUrls;
                    out.spin360Groups = spinGroups;
                }
                return out;
            });

            const autoColorsText = colorVariantsList.length > 0
                ? colorVariantsList.map(v => v.nombre).join(', ')
                : '';

            const finalSpecs = {
                ...especificaciones,
                colores: (prodColoresInput.value.trim() || autoColorsText || 'A convenir'),
                variantes_color: colorVariantsList
            };
            if (globalSpin360Urls.length > 0) {
                finalSpecs.spin_360 = globalSpin360Urls;
            } else {
                delete finalSpecs.spin_360;
            }

            const { error: variantSyncErr } = await supabaseClient
                .from('productos')
                .update({ especificaciones: finalSpecs })
                .eq('id', savedProduct.id);

            if (variantSyncErr) {
                console.warn('[LOYLIZ Admin] Advertencia guardando variantes de color:', variantSyncErr);
            }

            // Limpiar caché pública de sessionStorage para reflejar cambios inmediatos
            invalidatePublicCache();

            // Resetear formulario y recargar inventario
            cancelEditMode();
            await loadProducts();
        } catch (err) {
            console.error('[LOYLIZ Admin] Error guardando producto:', err);
            showToast(`Error al guardar modelo: ${err.message || 'Verifica permisos RLS'}`, 'error', 6000);
        } finally {
            btnSubmitProduct.disabled = false;
            btnSubmitProduct.innerHTML = `
                <i data-lucide="check" class="w-4 h-4"></i>
                <span>${isEditingMode ? 'Actualizar Modelo' : 'Guardar y Publicar Prenda'}</span>
            `;
            if (window.lucide) lucide.createIcons();
        }
    }

    function resetForm() {
        productForm.reset();
        prodIdInput.value = '';
        prodActivoCheckbox.checked = true;
        prodDestacadoCheckbox.checked = false;
        stagedImages = [];
        deletedImageIds = [];
        deletedImagePaths = [];
        renderStagedImages();
        renderSizesCheckboxes();
        renderSpecsBuilder();
        if (window.lucide) lucide.createIcons();
    }

    function invalidatePublicCache() {
        try {
            sessionStorage.removeItem(CACHE_KEYS.PRODUCTOS);
            sessionStorage.removeItem(CACHE_KEYS.CATEGORIAS);
            sessionStorage.removeItem(CACHE_KEYS.HERO_SLIDES);
            localStorage.removeItem(CACHE_KEYS.HERO_SLIDES);
            localStorage.removeItem(CACHE_KEYS.RUBROS);
            localStorage.setItem(CACHE_KEYS.BUST_TS, String(Date.now()));
            console.info('[LOYLIZ Admin] Caché pública limpiada exitosamente en todas las pestañas.');
        } catch (e) {
            console.warn('[LOYLIZ Admin] No se pudo limpiar el almacenamiento local:', e);
        }
    }

    // ========================================================================
    // GESTOR DEL CARRUSEL PRINCIPAL (HERO DE PORTADA) - SUPABASE STORAGE
    // ========================================================================
    async function loadHeroSlides() {
        if (!heroSlidesList) return;

        const { url } = getSupabaseCredentials();
        const cleanBase = (url || '').replace(/\/+$/, '');
        const configUrl = cleanBase
            ? `${cleanBase}/storage/v1/object/public/${BUCKET_NAME}/${HERO_CONFIG_PATH}?t=${Date.now()}`
            : '';

        heroDeletedPaths = [];

        try {
            if (configUrl) {
                const response = await fetch(configUrl, { cache: 'no-store' });
                if (response.ok) {
                    const data = await response.json();
                    const rawList = Array.isArray(data) ? data : (data && Array.isArray(data.slides) ? data.slides : []);
                    if (rawList.length > 0) {
                        heroSlidesState = rawList.map((s, idx) => ({
                            id: s.id || `slide-${Date.now()}-${idx}`,
                            image: String(s.image || '').trim(),
                            previewUrl: String(s.image || '').trim(),
                            tag: String(s.tag || '').trim(),
                            title: String(s.title || '').trim(),
                            subtitle: String(s.subtitle || '').trim(),
                            active: s.active !== false,
                            pendingFile: null,
                            compressedInfo: ''
                        }));
                        renderHeroSlidesManager();
                        return;
                    }
                }
            }
        } catch (err) {
            console.warn('[LOYLIZ Admin] No se encontró hero/slides.json remoto; cargando plantilla inicial:', err);
        }

        // Si aún no existe configuración guardada en Storage, precargar las 4 diapositivas base
        heroSlidesState = DEFAULT_HERO_SLIDES.map((s, idx) => ({
            id: s.id || `slide-default-${idx + 1}`,
            image: s.image,
            previewUrl: s.image,
            tag: s.tag,
            title: s.title,
            subtitle: s.subtitle,
            active: true,
            pendingFile: null,
            compressedInfo: ''
        }));
        renderHeroSlidesManager();
    }

    function updateHeroBadgeCount() {
        if (!heroSlidesCountBadge) return;
        const total = heroSlidesState.length;
        const activeCount = heroSlidesState.filter(s => s.active !== false).length;
        heroSlidesCountBadge.textContent = `${total} diapositiva${total === 1 ? '' : 's'} · ${activeCount} activa${activeCount === 1 ? '' : 's'}`;
    }

    function renderHeroSlidesManager() {
        if (!heroSlidesList) return;
        updateHeroBadgeCount();

        if (heroSlidesState.length === 0) {
            heroSlidesList.innerHTML = `
                <div class="lg:col-span-2 py-12 text-center border-2 border-dashed border-gray-200 rounded-2xl bg-gray-50/50 space-y-3">
                    <p class="text-xs font-semibold text-gray-500">No hay diapositivas configuradas en el carrusel.</p>
                    <button type="button" id="btn-hero-empty-add" class="px-4 py-2 rounded-xl bg-brand-navy text-brand-gold text-xs font-bold hover:bg-brand-navyDark transition">
                        + Añadir Primera Diapositiva
                    </button>
                </div>
            `;
            const emptyAddBtn = document.getElementById('btn-hero-empty-add');
            if (emptyAddBtn) emptyAddBtn.addEventListener('click', addHeroSlide);
            return;
        }

        heroSlidesList.innerHTML = '';

        heroSlidesState.forEach((slide, index) => {
            const card = document.createElement('div');
            card.className = `rounded-2xl border overflow-hidden transition-all shadow-xs flex flex-col bg-white ${
                slide.active === false ? 'border-amber-200 opacity-80' : 'border-gray-200 hover:border-brand-gold/60'
            }`;

            const imgSrc = slide.previewUrl || slide.image || FALLBACK_PLACEHOLDER;

            card.innerHTML = `
                <!-- Barra Superior de Control de la Diapositiva -->
                <div class="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between gap-2">
                    <div class="flex items-center gap-2">
                        <span class="w-6 h-6 rounded-lg bg-brand-navy text-brand-gold font-display font-extrabold text-[11px] flex items-center justify-center">
                            ${index + 1}
                        </span>
                        <span class="text-xs font-bold text-brand-navy">Diapositiva ${index + 1}</span>
                        ${slide.pendingFile ? `<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">Nueva foto WebP${slide.compressedInfo ? ' · ' + escapeAttr(slide.compressedInfo) : ''}</span>` : ''}
                    </div>
                    <div class="flex items-center gap-1">
                        <button type="button" class="btn-hero-up p-1.5 rounded-lg text-gray-500 hover:bg-gray-200 hover:text-brand-navy transition disabled:opacity-30" title="Subir posición" ${index === 0 ? 'disabled' : ''}>
                            <i data-lucide="arrow-up" class="w-3.5 h-3.5"></i>
                        </button>
                        <button type="button" class="btn-hero-down p-1.5 rounded-lg text-gray-500 hover:bg-gray-200 hover:text-brand-navy transition disabled:opacity-30" title="Bajar posición" ${index === heroSlidesState.length - 1 ? 'disabled' : ''}>
                            <i data-lucide="arrow-down" class="w-3.5 h-3.5"></i>
                        </button>
                        <label class="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white border border-gray-200 cursor-pointer text-[11px] font-bold text-gray-600 ml-1" title="Mostrar u ocultar en portada">
                            <input type="checkbox" class="hero-slide-active accent-brand-navy rounded" ${slide.active !== false ? 'checked' : ''}>
                            <span>Activa</span>
                        </label>
                        <button type="button" class="btn-hero-delete p-1.5 rounded-lg text-gray-400 hover:bg-rose-50 hover:text-rose-600 transition ml-1" title="Eliminar diapositiva">
                            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                        </button>
                    </div>
                </div>

                <!-- Vista Previa en Vivo del Carrusel -->
                <div class="relative h-52 bg-brand-navyDark overflow-hidden">
                    <img src="${escapeAttr(imgSrc)}"
                         onerror="this.onerror=null; this.src='${FALLBACK_PLACEHOLDER}';"
                         alt="Vista previa diapositiva ${index + 1}"
                         class="hero-preview-img w-full h-full object-cover object-center">
                    <div class="absolute inset-0 bg-gradient-to-t from-brand-navyDark/95 via-brand-navy/35 to-transparent"></div>
                    <div class="hero-inactive-overlay ${slide.active === false ? '' : 'hidden'} absolute top-3 right-3 px-2.5 py-1 rounded-full bg-amber-500/90 text-white text-[10px] font-bold uppercase tracking-wider shadow">
                        Oculta en portada
                    </div>
                    <div class="absolute bottom-0 inset-x-0 p-4 text-white flex flex-col justify-end">
                        <span class="hero-preview-tag inline-block self-start px-2 py-0.5 bg-brand-gold text-brand-navy font-bold text-[10px] uppercase tracking-wider rounded mb-1.5 ${slide.tag ? '' : 'hidden'}">
                            ${escapeAttr(slide.tag)}
                        </span>
                        <h4 class="hero-preview-title text-base font-display font-extrabold text-white leading-tight">
                            ${escapeAttr(slide.title || 'Sin título')}
                        </h4>
                        <p class="hero-preview-subtitle text-[11px] text-gray-200 mt-1 line-clamp-2 ${slide.subtitle ? '' : 'hidden'}">
                            ${escapeAttr(slide.subtitle)}
                        </p>
                    </div>
                </div>

                <!-- Controles Editables -->
                <div class="p-4 space-y-3 flex-1 bg-white">
                    <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                        <input type="file" accept="image/jpeg,image/png,image/webp" class="hero-file-input hidden">
                        <button type="button" class="btn-hero-upload shrink-0 px-3.5 py-2 rounded-xl bg-brand-navy text-brand-gold hover:bg-brand-navyDark text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-xs">
                            <i data-lucide="upload" class="w-3.5 h-3.5"></i>
                            <span>Subir Foto</span>
                        </button>
                        <input type="text" value="${escapeAttr(slide.image)}" placeholder="O pega una URL de imagen (https://...)"
                               class="hero-input-url flex-1 px-3 py-2 rounded-xl border border-gray-200 text-xs font-mono text-gray-600 focus:outline-none focus:border-brand-navy focus:ring-1 focus:ring-brand-gold/30">
                    </div>

                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                            <label class="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Etiqueta (Badge Rosa)</label>
                            <input type="text" value="${escapeAttr(slide.tag)}" placeholder="Ej: LOYLIZ · COLECCIÓN 2026"
                                   class="hero-input-tag w-full px-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-brand-navy focus:ring-1 focus:ring-brand-gold/30">
                        </div>
                        <div>
                            <label class="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Título Principal</label>
                            <input type="text" value="${escapeAttr(slide.title)}" placeholder="Ej: Uniformes Corporativos"
                                   class="hero-input-title w-full px-3 py-2 rounded-xl border border-gray-200 text-xs font-semibold focus:outline-none focus:border-brand-navy focus:ring-1 focus:ring-brand-gold/30">
                        </div>
                    </div>

                    <div>
                        <label class="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Subtítulo / Descripción Breve</label>
                        <input type="text" value="${escapeAttr(slide.subtitle)}" placeholder="Describe brevemente esta línea o colección..."
                               class="hero-input-subtitle w-full px-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-brand-navy focus:ring-1 focus:ring-brand-gold/30">
                    </div>
                </div>
            `;

            // Referencias internas de la tarjeta
            const previewImg = card.querySelector('.hero-preview-img');
            const previewTag = card.querySelector('.hero-preview-tag');
            const previewTitle = card.querySelector('.hero-preview-title');
            const previewSubtitle = card.querySelector('.hero-preview-subtitle');
            const inactiveOverlay = card.querySelector('.hero-inactive-overlay');

            const fileInput = card.querySelector('.hero-file-input');
            const btnUpload = card.querySelector('.btn-hero-upload');
            const inputUrl = card.querySelector('.hero-input-url');
            const inputTag = card.querySelector('.hero-input-tag');
            const inputTitle = card.querySelector('.hero-input-title');
            const inputSubtitle = card.querySelector('.hero-input-subtitle');
            const activeCheckbox = card.querySelector('.hero-slide-active');

            // Subida y compresión WebP de imagen para la diapositiva
            btnUpload.addEventListener('click', () => fileInput.click());
            fileInput.addEventListener('change', async (e) => {
                const file = e.target.files && e.target.files[0];
                if (!file) return;
                if (!file.type.startsWith('image/')) {
                    showToast('Selecciona una imagen válida (JPG, PNG o WebP).', 'warning');
                    return;
                }

                btnUpload.disabled = true;
                btnUpload.innerHTML = `<div class="w-3.5 h-3.5 border-2 border-brand-gold border-t-transparent rounded-full animate-spin"></div><span>Comprimiendo...</span>`;

                try {
                    const compressed = await compressImageToWebP(file, 1400, 0.84);
                    // Si había una foto previa guardada en nuestro Storage hero/, anotarla para limpieza al guardar
                    const prevPath = extractStoragePath(heroSlidesState[index].image);
                    if (prevPath && prevPath.startsWith('hero/') && prevPath !== HERO_CONFIG_PATH) {
                        heroDeletedPaths.push(prevPath);
                    }

                    heroSlidesState[index].pendingFile = compressed.file;
                    heroSlidesState[index].previewUrl = compressed.previewUrl;
                    heroSlidesState[index].compressedInfo = formatFileSize(compressed.compressedSize);
                    renderHeroSlidesManager();
                    showToast(`Foto optimizada a WebP (${formatFileSize(compressed.compressedSize)}). Haz clic en "Guardar Carrusel" para publicar.`, 'info');
                } catch (err) {
                    console.error('[LOYLIZ Admin] Error comprimiendo foto del carrusel:', err);
                    showToast(`No se pudo procesar la foto: ${err.message}`, 'error');
                    renderHeroSlidesManager();
                }
            });

            // Sincronización en vivo de campos
            inputUrl.addEventListener('input', (e) => {
                const val = e.target.value.trim();
                heroSlidesState[index].image = val;
                if (!heroSlidesState[index].pendingFile) {
                    heroSlidesState[index].previewUrl = val;
                    previewImg.src = val || FALLBACK_PLACEHOLDER;
                }
            });

            inputTag.addEventListener('input', (e) => {
                const val = e.target.value;
                heroSlidesState[index].tag = val;
                previewTag.textContent = val;
                previewTag.classList.toggle('hidden', !val.trim());
            });

            inputTitle.addEventListener('input', (e) => {
                const val = e.target.value;
                heroSlidesState[index].title = val;
                previewTitle.textContent = val.trim() || 'Sin título';
            });

            inputSubtitle.addEventListener('input', (e) => {
                const val = e.target.value;
                heroSlidesState[index].subtitle = val;
                previewSubtitle.textContent = val;
                previewSubtitle.classList.toggle('hidden', !val.trim());
            });

            activeCheckbox.addEventListener('change', (e) => {
                const isChecked = e.target.checked;
                heroSlidesState[index].active = isChecked;
                inactiveOverlay.classList.toggle('hidden', isChecked);
                card.classList.toggle('opacity-80', !isChecked);
                card.classList.toggle('border-amber-200', !isChecked);
                updateHeroBadgeCount();
            });

            // Reordenar hacia arriba / abajo
            card.querySelector('.btn-hero-up').addEventListener('click', () => {
                if (index === 0) return;
                const temp = heroSlidesState[index - 1];
                heroSlidesState[index - 1] = heroSlidesState[index];
                heroSlidesState[index] = temp;
                renderHeroSlidesManager();
            });

            card.querySelector('.btn-hero-down').addEventListener('click', () => {
                if (index >= heroSlidesState.length - 1) return;
                const temp = heroSlidesState[index + 1];
                heroSlidesState[index + 1] = heroSlidesState[index];
                heroSlidesState[index] = temp;
                renderHeroSlidesManager();
            });

            // Eliminar diapositiva
            card.querySelector('.btn-hero-delete').addEventListener('click', () => {
                const removed = heroSlidesState.splice(index, 1)[0];
                if (removed && removed.image) {
                    const oldPath = extractStoragePath(removed.image);
                    if (oldPath && oldPath.startsWith('hero/') && oldPath !== HERO_CONFIG_PATH) {
                        heroDeletedPaths.push(oldPath);
                    }
                }
                renderHeroSlidesManager();
                showToast('Diapositiva quitada. Haz clic en "Guardar Carrusel" para confirmar.', 'info');
            });

            heroSlidesList.appendChild(card);
        });

        if (window.lucide) lucide.createIcons();
    }

    function addHeroSlide() {
        heroSlidesState.push({
            id: `slide-${Date.now()}`,
            image: '',
            previewUrl: '',
            tag: 'LOYLIZ · NUEVA COLECCIÓN',
            title: '',
            subtitle: '',
            active: true,
            pendingFile: null,
            compressedInfo: ''
        });
        renderHeroSlidesManager();
        if (heroSlidesList && heroSlidesList.lastElementChild) {
            heroSlidesList.lastElementChild.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }

    async function saveHeroSlides() {
        if (isSavingHero || !supabaseClient) return;

        // Validar que haya al menos una diapositiva activa con imagen
        const validActiveSlides = heroSlidesState.filter(s => s.active !== false && (s.pendingFile || (s.image && s.image.trim())));
        if (validActiveSlides.length === 0) {
            showToast('Debes tener al menos 1 diapositiva activa con fotografía antes de guardar.', 'warning', 5000);
            return;
        }

        isSavingHero = true;
        btnHeroSave.disabled = true;
        btnHeroSave.innerHTML = `
            <div class="w-4 h-4 border-2 border-brand-navy border-t-transparent rounded-full animate-spin"></div>
            <span>Guardando...</span>
        `;

        try {
            // 1. Subir fotografías nuevas en WebP a catalogo-loyliz/hero/
            for (let i = 0; i < heroSlidesState.length; i++) {
                const slide = heroSlidesState[i];
                if (slide.pendingFile) {
                    const filePath = `hero/slide-${Date.now()}-${i + 1}-${Math.random().toString(36).substring(2, 7)}.webp`;
                    const { error: uploadErr } = await supabaseClient.storage
                        .from(BUCKET_NAME)
                        .upload(filePath, slide.pendingFile, {
                            contentType: 'image/webp',
                            cacheControl: '31536000',
                            upsert: false
                        });

                    if (uploadErr) {
                        throw new Error(`Error subiendo foto de diapositiva ${i + 1}: ${uploadErr.message}`);
                    }

                    const { data: pubData } = supabaseClient.storage.from(BUCKET_NAME).getPublicUrl(filePath);
                    slide.image = pubData.publicUrl;
                    slide.previewUrl = pubData.publicUrl;
                    slide.pendingFile = null;
                    slide.compressedInfo = '';
                }
            }

            // 2. Empaquetar y subir hero/slides.json (upsert)
            const payload = {
                updatedAt: new Date().toISOString(),
                slides: heroSlidesState
                    .filter(s => (s.image || '').trim())
                    .map((s, idx) => ({
                        id: s.id || `slide-${idx + 1}`,
                        image: String(s.image || '').trim(),
                        tag: String(s.tag || '').trim(),
                        title: String(s.title || `LOYLIZ · Diapositiva ${idx + 1}`).trim(),
                        subtitle: String(s.subtitle || '').trim(),
                        alt: `LOYLIZ - ${String(s.title || 'Confección Premium').trim()}`,
                        active: s.active !== false
                    }))
            };

            const jsonBlob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
            const { error: jsonErr } = await supabaseClient.storage
                .from(BUCKET_NAME)
                .upload(HERO_CONFIG_PATH, jsonBlob, {
                    contentType: 'application/json',
                    cacheControl: '60',
                    upsert: true
                });

            if (jsonErr) {
                throw new Error(`Error guardando configuración del carrusel: ${jsonErr.message}`);
            }

            // 3. Limpiar fotos viejas reemplazadas o eliminadas dentro de hero/
            const activePaths = new Set(
                heroSlidesState.map(s => extractStoragePath(s.image)).filter(Boolean)
            );
            const pathsToPurge = [...new Set(heroDeletedPaths)].filter(
                p => p && p.startsWith('hero/') && p !== HERO_CONFIG_PATH && !activePaths.has(p)
            );
            if (pathsToPurge.length > 0) {
                const { error: purgeErr } = await supabaseClient.storage.from(BUCKET_NAME).remove(pathsToPurge);
                if (purgeErr) console.warn('[LOYLIZ Admin] Advertencia limpiando fotos antiguas del carrusel:', purgeErr);
            }
            heroDeletedPaths = [];

            // 4. Invalidar caché pública y actualizar vista
            invalidatePublicCache();
            renderHeroSlidesManager();
            showToast('¡Carrusel Hero guardado y publicado en vivo!', 'success', 4500);
        } catch (err) {
            console.error('[LOYLIZ Admin] Error guardando carrusel Hero:', err);
            if (isSessionExpiredError(err)) {
                await handleSessionExpired();
                return;
            }
            showToast(`Error al guardar carrusel: ${err.message || 'Verifica permisos de Storage'}`, 'error', 6000);
        } finally {
            isSavingHero = false;
            btnHeroSave.disabled = false;
            btnHeroSave.innerHTML = `
                <i data-lucide="save" class="w-4 h-4"></i>
                <span id="btn-hero-save-text">Guardar Carrusel</span>
            `;
            if (window.lucide) lucide.createIcons();
        }
    }

    // ========================================================================
    // LISTENERS GLOBALES
    // ========================================================================
    function setupEventListeners() {
        loginForm.addEventListener('submit', handleLoginSubmit);
        btnTogglePassword.addEventListener('click', togglePasswordVisibility);
        btnLogout.addEventListener('click', handleLogout);

        btnClearCache.addEventListener('click', () => {
            invalidatePublicCache();
            showToast('Caché del catálogo limpiada. Los visitantes verán los cambios inmediatamente.', 'success');
        });

        productForm.addEventListener('submit', handleProductFormSubmit);
        btnResetForm.addEventListener('click', resetForm);
        btnCancelEdit.addEventListener('click', cancelEditMode);

        // Búsqueda y filtros de tabla
        tableSearch.addEventListener('input', renderInventoryTable);
        tableFilterCat.addEventListener('change', renderInventoryTable);
        tableFilterStatus.addEventListener('change', renderInventoryTable);

        // Gestor del Carrusel Principal (Hero)
        if (btnHeroAddSlide) btnHeroAddSlide.addEventListener('click', addHeroSlide);
        if (btnHeroSave) btnHeroSave.addEventListener('click', saveHeroSlides);

        // Gestor de Líneas de Confección (#rubros)
        if (btnRubrosSave) btnRubrosSave.addEventListener('click', saveRubrosLines);
    }

    // ========================================================================
    // GESTOR DE LÍNEAS DE CONFECCIÓN (6 TARJETAS PORTADA) - SUPABASE STORAGE
    // ========================================================================
    async function loadRubrosLines() {
        if (!rubrosLinesList) return;

        const { url } = getSupabaseCredentials();
        const cleanBase = (url || '').replace(/\/+$/, '');
        const configUrl = cleanBase
            ? `${cleanBase}/storage/v1/object/public/${BUCKET_NAME}/${RUBROS_CONFIG_PATH}?t=${Date.now()}`
            : '';

        rubrosDeletedPaths = [];
        const remoteMap = new Map();

        try {
            if (configUrl) {
                const res = await fetch(configUrl, { cache: 'no-store' });
                if (res.ok) {
                    const data = await res.json();
                    const list = Array.isArray(data) ? data : (data && Array.isArray(data.lines) ? data.lines : []);
                    list.forEach(item => {
                        if (item && item.slug) remoteMap.set(item.slug, item);
                    });
                }
            }
        } catch (err) {
            console.warn('[LOYLIZ Admin] Usando líneas base para #rubros:', err);
        }

        rubrosLinesState = DEFAULT_RUBROS_LINES.map(def => {
            const saved = remoteMap.get(def.slug);
            const img = saved && saved.image ? String(saved.image).trim() : def.image;
            return {
                slug: def.slug,
                image: img,
                previewUrl: img,
                badge: saved && saved.badge ? String(saved.badge).trim() : def.badge,
                title: saved && saved.title ? String(saved.title).trim() : def.title,
                description: saved && saved.description ? String(saved.description).trim() : def.description,
                fit: (saved && saved.fit) || 'cover-center',
                pendingFile: null,
                compressedInfo: ''
            };
        });

        renderRubrosManager();
    }

    function renderRubrosManager() {
        if (!rubrosLinesList) return;
        rubrosLinesList.innerHTML = '';

        rubrosLinesState.forEach((line, index) => {
            const card = document.createElement('div');
            card.className = 'rounded-2xl border border-gray-200 hover:border-brand-gold/60 overflow-hidden bg-white shadow-xs flex flex-col transition-all';
            const imgSrc = line.previewUrl || line.image || FALLBACK_PLACEHOLDER;

            const fitClass = line.fit === 'contain'
                ? 'object-contain object-center bg-[#FAECDA]/40'
                : (line.fit === 'cover-top' ? 'object-cover object-top' : 'object-cover object-center');

            card.innerHTML = `
                <div class="relative aspect-[3/2] bg-brand-navyDark/10 overflow-hidden">
                    <img src="${escapeAttr(imgSrc)}"
                         onerror="this.onerror=null; this.src='${FALLBACK_PLACEHOLDER}';"
                         alt="${escapeAttr(line.title)}"
                         class="rubro-preview-img w-full h-full ${fitClass}">
                    <div class="absolute inset-0 bg-brand-navy/10 pointer-events-none"></div>
                    <span class="rubro-preview-badge absolute top-3 left-3 bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-full text-[10px] font-bold text-brand-navy shadow-sm">
                        ${escapeAttr(line.badge)}
                    </span>
                    ${line.pendingFile ? `<span class="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-bold shadow">WebP · ${escapeAttr(line.compressedInfo)}</span>` : ''}
                </div>

                <div class="p-4 space-y-2.5 flex-1">
                    <div class="flex items-center gap-2">
                        <input type="file" accept="image/jpeg,image/png,image/webp" class="rubro-file-input hidden">
                        <button type="button" class="btn-rubro-upload shrink-0 px-3 py-1.5 rounded-xl bg-brand-navy text-brand-gold hover:bg-brand-navyDark text-[11px] font-bold transition flex items-center gap-1.5">
                            <i data-lucide="upload" class="w-3.5 h-3.5"></i>
                            <span>Subir Foto</span>
                        </button>
                        <input type="text" value="${escapeAttr(line.image)}" placeholder="URL de imagen..."
                               class="rubro-input-url flex-1 min-w-0 px-2.5 py-1.5 rounded-xl border border-gray-200 text-[11px] font-mono text-gray-600 focus:outline-none focus:border-brand-navy">
                    </div>

                    <div class="grid grid-cols-2 gap-2">
                        <div>
                            <label class="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Etiqueta superior</label>
                            <input type="text" value="${escapeAttr(line.badge)}"
                                   class="rubro-input-badge w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-brand-navy">
                        </div>
                        <div>
                            <label class="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Encuadre de foto</label>
                            <select class="rubro-input-fit w-full px-2.5 py-1.5 rounded-xl border border-gray-200 text-xs bg-white focus:outline-none focus:border-brand-navy">
                                <option value="cover-center" ${line.fit === 'cover-center' ? 'selected' : ''}>Llenar (Centro)</option>
                                <option value="cover-top" ${line.fit === 'cover-top' ? 'selected' : ''}>Llenar (Arriba)</option>
                                <option value="contain" ${line.fit === 'contain' ? 'selected' : ''}>Completa (Sin recortar)</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label class="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Título de la Línea</label>
                        <input type="text" value="${escapeAttr(line.title)}"
                               class="rubro-input-title w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-semibold focus:outline-none focus:border-brand-navy">
                    </div>

                    <div>
                        <label class="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Descripción</label>
                        <textarea rows="2" class="rubro-input-desc w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-brand-navy resize-none">${escapeAttr(line.description)}</textarea>
                    </div>
                </div>
            `;

            const previewImg = card.querySelector('.rubro-preview-img');
            const previewBadge = card.querySelector('.rubro-preview-badge');
            const fileInput = card.querySelector('.rubro-file-input');
            const btnUpload = card.querySelector('.btn-rubro-upload');
            const inputUrl = card.querySelector('.rubro-input-url');
            const inputBadge = card.querySelector('.rubro-input-badge');
            const inputFit = card.querySelector('.rubro-input-fit');
            const inputTitle = card.querySelector('.rubro-input-title');
            const inputDesc = card.querySelector('.rubro-input-desc');

            btnUpload.addEventListener('click', () => fileInput.click());
            fileInput.addEventListener('change', async (e) => {
                const file = e.target.files && e.target.files[0];
                if (!file) return;
                if (!file.type.startsWith('image/')) {
                    showToast('Selecciona una imagen válida (JPG, PNG o WebP).', 'warning');
                    return;
                }

                btnUpload.disabled = true;
                btnUpload.innerHTML = `<div class="w-3 h-3 border-2 border-brand-gold border-t-transparent rounded-full animate-spin"></div><span>WebP...</span>`;

                try {
                    const compressed = await compressImageToWebP(file, 1200, 0.84);
                    const prevPath = extractStoragePath(rubrosLinesState[index].image);
                    if (prevPath && prevPath.startsWith('rubros/') && prevPath !== RUBROS_CONFIG_PATH) {
                        rubrosDeletedPaths.push(prevPath);
                    }
                    rubrosLinesState[index].pendingFile = compressed.file;
                    rubrosLinesState[index].previewUrl = compressed.previewUrl;
                    rubrosLinesState[index].compressedInfo = formatFileSize(compressed.compressedSize);
                    renderRubrosManager();
                    showToast(`Foto de "${rubrosLinesState[index].title}" optimizada (${formatFileSize(compressed.compressedSize)}). Pulsa "Guardar Líneas" para publicar.`, 'info');
                } catch (err) {
                    showToast(`Error procesando imagen: ${err.message}`, 'error');
                    renderRubrosManager();
                }
            });

            inputUrl.addEventListener('input', (e) => {
                const val = e.target.value.trim();
                rubrosLinesState[index].image = val;
                if (!rubrosLinesState[index].pendingFile) {
                    rubrosLinesState[index].previewUrl = val;
                    previewImg.src = val || FALLBACK_PLACEHOLDER;
                }
            });

            inputBadge.addEventListener('input', (e) => {
                rubrosLinesState[index].badge = e.target.value;
                previewBadge.textContent = e.target.value;
            });

            inputFit.addEventListener('change', (e) => {
                const fit = e.target.value;
                rubrosLinesState[index].fit = fit;
                previewImg.classList.remove('object-cover', 'object-contain', 'object-center', 'object-top', 'bg-[#FAECDA]/40');
                if (fit === 'contain') {
                    previewImg.classList.add('object-contain', 'object-center', 'bg-[#FAECDA]/40');
                } else if (fit === 'cover-top') {
                    previewImg.classList.add('object-cover', 'object-top');
                } else {
                    previewImg.classList.add('object-cover', 'object-center');
                }
            });

            inputTitle.addEventListener('input', (e) => {
                rubrosLinesState[index].title = e.target.value;
            });

            inputDesc.addEventListener('input', (e) => {
                rubrosLinesState[index].description = e.target.value;
            });

            rubrosLinesList.appendChild(card);
        });

        if (window.lucide) lucide.createIcons();
    }

    async function saveRubrosLines() {
        if (isSavingRubros || !supabaseClient) return;

        isSavingRubros = true;
        btnRubrosSave.disabled = true;
        btnRubrosSave.innerHTML = `
            <div class="w-4 h-4 border-2 border-brand-navy border-t-transparent rounded-full animate-spin"></div>
            <span>Guardando...</span>
        `;

        try {
            for (let i = 0; i < rubrosLinesState.length; i++) {
                const line = rubrosLinesState[i];
                if (line.pendingFile) {
                    const filePath = `rubros/${line.slug}-${Date.now()}.webp`;
                    const { error: uploadErr } = await supabaseClient.storage
                        .from(BUCKET_NAME)
                        .upload(filePath, line.pendingFile, {
                            contentType: 'image/webp',
                            cacheControl: '31536000',
                            upsert: false
                        });
                    if (uploadErr) {
                        throw new Error(`Error subiendo foto de "${line.title}": ${uploadErr.message}`);
                    }
                    const { data: pubData } = supabaseClient.storage.from(BUCKET_NAME).getPublicUrl(filePath);
                    line.image = pubData.publicUrl;
                    line.previewUrl = pubData.publicUrl;
                    line.pendingFile = null;
                    line.compressedInfo = '';
                }
            }

            const payload = {
                updatedAt: new Date().toISOString(),
                lines: rubrosLinesState.map(l => ({
                    slug: l.slug,
                    image: String(l.image || '').trim(),
                    badge: String(l.badge || '').trim(),
                    title: String(l.title || '').trim(),
                    description: String(l.description || '').trim(),
                    fit: l.fit || 'cover-center'
                }))
            };

            const jsonBlob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
            const { error: jsonErr } = await supabaseClient.storage
                .from(BUCKET_NAME)
                .upload(RUBROS_CONFIG_PATH, jsonBlob, {
                    contentType: 'application/json',
                    cacheControl: '60',
                    upsert: true
                });
            if (jsonErr) {
                throw new Error(`Error guardando líneas: ${jsonErr.message}`);
            }

            const activePaths = new Set(rubrosLinesState.map(l => extractStoragePath(l.image)).filter(Boolean));
            const pathsToPurge = [...new Set(rubrosDeletedPaths)].filter(
                p => p && p.startsWith('rubros/') && p !== RUBROS_CONFIG_PATH && !activePaths.has(p)
            );
            if (pathsToPurge.length > 0) {
                await supabaseClient.storage.from(BUCKET_NAME).remove(pathsToPurge);
            }
            rubrosDeletedPaths = [];

            invalidatePublicCache();
            renderRubrosManager();
            showToast('¡Líneas de Confección guardadas y publicadas en vivo!', 'success', 4500);
        } catch (err) {
            console.error('[LOYLIZ Admin] Error guardando líneas de confección:', err);
            if (isSessionExpiredError(err)) {
                await handleSessionExpired();
                return;
            }
            showToast(`Error al guardar líneas: ${err.message || 'Verifica permisos de Storage'}`, 'error', 6000);
        } finally {
            isSavingRubros = false;
            btnRubrosSave.disabled = false;
            btnRubrosSave.innerHTML = `
                <i data-lucide="save" class="w-4 h-4"></i>
                <span>Guardar Líneas</span>
            `;
            if (window.lucide) lucide.createIcons();
        }
    }

    // Inicialización al cargar el DOM
    document.addEventListener('DOMContentLoaded', () => {
        setupEventListeners();
        renderSizesCheckboxes();
        renderSpecsBuilder();

        const isSupabaseReady = initSupabase();
        if (isSupabaseReady) {
            initAuth();
        }

        if (window.lucide) lucide.createIcons();
    });

})();

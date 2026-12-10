-- ============================================================================
-- LOYLIZ | Esquema de Permisos, RLS y Storage para Supabase / PostgreSQL
-- Instancia: https://coedkmgwbuxskconzbdp.supabase.co
-- Ejecutar en: https://supabase.com/dashboard/project/coedkmgwbuxskconzbdp/sql/new
-- ============================================================================

-- 1. Permisos en Esquema y Tablas
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;

GRANT SELECT ON public.categorias TO anon;
GRANT ALL ON public.categorias TO authenticated;

GRANT SELECT ON public.productos TO anon;
GRANT ALL ON public.productos TO authenticated;

GRANT SELECT ON public.producto_imagenes TO anon;
GRANT ALL ON public.producto_imagenes TO authenticated;

-- 2. Habilitar Row Level Security (RLS) y Políticas
ALTER TABLE public.categorias ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.productos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.producto_imagenes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Lectura publica categorias" ON public.categorias;
CREATE POLICY "Lectura publica categorias"
    ON public.categorias FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "Gestion total categorias admin" ON public.categorias;
CREATE POLICY "Gestion total categorias admin"
    ON public.categorias FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Lectura publica productos" ON public.productos;
CREATE POLICY "Lectura publica productos"
    ON public.productos FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "Gestion total productos admin" ON public.productos;
CREATE POLICY "Gestion total productos admin"
    ON public.productos FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Lectura publica imagenes" ON public.producto_imagenes;
CREATE POLICY "Lectura publica imagenes"
    ON public.producto_imagenes FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "Gestion total imagenes admin" ON public.producto_imagenes;
CREATE POLICY "Gestion total imagenes admin"
    ON public.producto_imagenes FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- 3. Bucket de Almacenamiento Público y Políticas de Storage
INSERT INTO storage.buckets (id, name, public)
VALUES ('catalogo-loyliz', 'catalogo-loyliz', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "Lectura publica fotos storage" ON storage.objects;
CREATE POLICY "Lectura publica fotos storage"
    ON storage.objects FOR SELECT TO public
    USING (bucket_id = 'catalogo-loyliz');

DROP POLICY IF EXISTS "Gestion fotos storage admin" ON storage.objects;
CREATE POLICY "Gestion fotos storage admin"
    ON storage.objects FOR ALL TO authenticated
    USING (bucket_id = 'catalogo-loyliz')
    WITH CHECK (bucket_id = 'catalogo-loyliz');

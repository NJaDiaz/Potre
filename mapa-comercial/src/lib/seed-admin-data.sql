-- ============================================================
-- CREAR ADMINISTRADOR + DATOS DE PRUEBA
-- Potrero de los Funes - Mapa Comercial
--
-- INSTRUCCIONES PASO A PASO:
-- 1. Abrí la app en /auth/login y registrate con tu email
-- 2. Confirmá tu email (revisá la bandeja de entrada)
-- 3. Ejecutá este script en Supabase → SQL Editor
-- 4. Reemplazá 'TU_EMAIL@email.com' con tu email real
-- ============================================================

-- ── PASO 1: Hacerte administrador ─────────────────────────
UPDATE public.profiles
SET role = 'admin'
WHERE email = 'TU_EMAIL@email.com';

-- Verificar
SELECT id, email, full_name, role
FROM public.profiles
WHERE email = 'TU_EMAIL@email.com';

-- ── PASO 2: Datos de ejemplo ──────────────────────────────
DO $$
DECLARE
  admin_id UUID;
BEGIN
  SELECT id INTO admin_id FROM public.profiles WHERE email = 'TU_EMAIL@email.com';

  -- Comercios de ejemplo
  INSERT INTO public.businesses (owner_id, name, slug, description, short_description, category, status, is_featured, is_verified, address, latitude, longitude, phone, whatsapp, instagram, rating_avg, rating_count, view_count, schedule, tags)
  VALUES
  (admin_id, 'La Costa Restaurante', 'la-costa-restaurante',
   'Restaurante frente al lago con una vista increíble. Ofrecemos una experiencia gastronómica única con platos de autor, pescados de la zona y opciones para toda la familia.',
   'Frente al lago · Platos de autor · Vista única',
   'gastronomia', 'activo', TRUE, TRUE,
   'Avenida del Lago 450', -33.1820, -66.2150,
   '266 456-7890', '+5492664567890', 'lacosta.potrero',
   4.7, 128, 430,
   '{"monday":{"open":"10:00","close":"00:00","closed":false},"tuesday":{"open":"10:00","close":"00:00","closed":false},"wednesday":{"open":"10:00","close":"00:00","closed":false},"thursday":{"open":"10:00","close":"00:00","closed":false},"friday":{"open":"10:00","close":"01:00","closed":false},"saturday":{"open":"10:00","close":"01:00","closed":false},"sunday":{"open":"10:00","close":"23:00","closed":false}}',
   ARRAY['lago','vista','pescados','familiar']),

  (admin_id, 'La Casona del Lago', 'la-casona-del-lago',
   'Cocina regional y tradicional en un ambiente acogedor. Los mejores asados y empanadas caseras de Potrero.',
   'Cocina regional · Asados · Empanadas caseras',
   'gastronomia', 'activo', TRUE, TRUE,
   'Ruta Provincial 18 Km 3', -33.1850, -66.2200,
   '266 412-3456', '+5492664123456', 'lacasonadelago',
   4.5, 89, 312,
   '{"monday":{"open":"12:00","close":"23:00","closed":false},"tuesday":{"open":"12:00","close":"23:00","closed":false},"wednesday":{"open":"12:00","close":"23:00","closed":false},"thursday":{"open":"12:00","close":"23:00","closed":false},"friday":{"open":"12:00","close":"00:00","closed":false},"saturday":{"open":"12:00","close":"00:00","closed":false},"sunday":{"open":"12:00","close":"22:00","closed":false}}',
   ARRAY['asado','regional','empanadas']),

  (admin_id, 'Café del Lago', 'cafe-del-lago',
   'El mejor café con vista al lago. Desayunos, meriendas, medialunas artesanales y la mejor torta de la ciudad.',
   'Café · Desayunos · Tortas artesanales',
   'gastronomia', 'activo', FALSE, TRUE,
   'Costanera Avenida del Lago 120', -33.1810, -66.2100,
   '266 423-9090', '+5492664239090', 'cafedellago.potrero',
   4.8, 67, 198,
   '{"monday":{"open":"08:00","close":"22:00","closed":false},"tuesday":{"open":"08:00","close":"22:00","closed":false},"wednesday":{"open":"08:00","close":"22:00","closed":false},"thursday":{"open":"08:00","close":"22:00","closed":false},"friday":{"open":"08:00","close":"23:00","closed":false},"saturday":{"open":"08:00","close":"23:00","closed":false},"sunday":{"open":"09:00","close":"21:00","closed":false}}',
   ARRAY['cafe','desayuno','tortas','vista']),

  (admin_id, 'Mirador del Lago Tours', 'mirador-del-lago-tours',
   'Excursiones guiadas por el lago y los cerros. Alquiler de kayaks, bicicletas y paseos en lancha.',
   'Excursiones · Kayaks · Paseos en lancha',
   'turismo', 'activo', TRUE, TRUE,
   'Mirador del Lago, Acceso Sur', -33.1780, -66.2050,
   '266 478-1234', '+5492664781234', 'miradordellagotours',
   4.9, 201, 567,
   '{"monday":{"open":"08:00","close":"19:00","closed":false},"tuesday":{"open":"08:00","close":"19:00","closed":false},"wednesday":{"open":"08:00","close":"19:00","closed":false},"thursday":{"open":"08:00","close":"19:00","closed":false},"friday":{"open":"08:00","close":"20:00","closed":false},"saturday":{"open":"07:00","close":"20:00","closed":false},"sunday":{"open":"07:00","close":"19:00","closed":false}}',
   ARRAY['kayak','lancha','excursion','naturaleza']),

  (admin_id, 'Serena Spa & Bienestar', 'serena-spa-bienestar',
   'Spa de relajación completo con masajes, tratamientos faciales, hidroterapia y meditación.',
   'Masajes · Facial · Hidroterapia',
   'salud', 'activo', TRUE, FALSE,
   'Calle Los Cipreses 234', -33.1870, -66.2180,
   '266 491-5678', '+5492664915678', 'serenaspa.potrero',
   4.6, 44, 156,
   '{"monday":{"open":"09:00","close":"20:00","closed":false},"tuesday":{"open":"09:00","close":"20:00","closed":false},"wednesday":{"open":"09:00","close":"20:00","closed":false},"thursday":{"open":"09:00","close":"20:00","closed":false},"friday":{"open":"09:00","close":"21:00","closed":false},"saturday":{"open":"10:00","close":"20:00","closed":false},"sunday":{"closed":true}}',
   ARRAY['spa','masajes','relajacion','bienestar']),

  (admin_id, 'Despensa El Lago', 'despensa-el-lago',
   'Almacén y despensa con productos regionales, fiambres artesanales, vinos y todo lo que necesitás.',
   'Almacén · Fiambres · Vinos regionales',
   'comercios', 'activo', FALSE, FALSE,
   'Av. San Martín 456', -33.1900, -66.2220,
   '266 432-1111', '+5492664321111', NULL,
   4.2, 33, 88,
   '{"monday":{"open":"08:00","close":"21:00","closed":false},"tuesday":{"open":"08:00","close":"21:00","closed":false},"wednesday":{"open":"08:00","close":"21:00","closed":false},"thursday":{"open":"08:00","close":"21:00","closed":false},"friday":{"open":"08:00","close":"22:00","closed":false},"saturday":{"open":"08:00","close":"22:00","closed":false},"sunday":{"open":"09:00","close":"20:00","closed":false}}',
   ARRAY['almacen','vinos','fiambres','regional']),

  (admin_id, 'Servicios Potrero', 'servicios-potrero',
   'Servicios de mantenimiento, electricidad, plomería y construcción.',
   'Electricidad · Plomería · Mantenimiento',
   'servicios', 'activo', FALSE, FALSE,
   'Barrio Residencial, Calle 3 N°120', -33.1950, -66.2300,
   '266 467-8899', '+5492664678899', NULL,
   4.3, 21, 67,
   '{"monday":{"open":"08:00","close":"18:00","closed":false},"tuesday":{"open":"08:00","close":"18:00","closed":false},"wednesday":{"open":"08:00","close":"18:00","closed":false},"thursday":{"open":"08:00","close":"18:00","closed":false},"friday":{"open":"08:00","close":"17:00","closed":false},"saturday":{"open":"09:00","close":"13:00","closed":false},"sunday":{"closed":true}}',
   ARRAY['electricidad','plomeria','mantenimiento']),

  (admin_id, 'Hotel Internacional Potrero', 'hotel-internacional-potrero',
   'El hotel más completo de la ciudad con vista al lago, piscina, restaurante y salones para eventos. 4 estrellas.',
   '4 estrellas · Vista al lago · Piscina',
   'alojamiento', 'activo', TRUE, TRUE,
   'Ruta 18 s/n, Acceso Hotel Internacional', -33.1960, -66.1980,
   '266 444-5500', '+5492664445500', 'hotel.internacional.potrero',
   4.4, 312, 891,
   '{"monday":{"open":"00:00","close":"23:59","closed":false},"tuesday":{"open":"00:00","close":"23:59","closed":false},"wednesday":{"open":"00:00","close":"23:59","closed":false},"thursday":{"open":"00:00","close":"23:59","closed":false},"friday":{"open":"00:00","close":"23:59","closed":false},"saturday":{"open":"00:00","close":"23:59","closed":false},"sunday":{"open":"00:00","close":"23:59","closed":false}}',
   ARRAY['hotel','4estrellas','lago','piscina','eventos']);

  -- Promociones de ejemplo
  INSERT INTO public.promotions (business_id, title, description, discount_type, discount_value, is_active, valid_from, valid_until, terms)
  SELECT id, '20% OFF en almuerzos', 'Todos los platos de almuerzo con 20% de descuento.', 'percentage', 20, TRUE, NOW(), NOW() + INTERVAL '30 days', 'Válido todos los días'
  FROM public.businesses WHERE slug = 'la-costa-restaurante';

  INSERT INTO public.promotions (business_id, title, description, discount_type, discount_value, is_active, valid_from, valid_until, terms)
  SELECT id, '2x1 en cafés', 'Pedís 2 cafés y pagás 1. Lunes a viernes de 8 a 12 hs.', '2x1', NULL, TRUE, NOW(), NOW() + INTERVAL '25 days', 'Lunes a viernes 8:00 a 12:00 hs'
  FROM public.businesses WHERE slug = 'cafe-del-lago';

  INSERT INTO public.promotions (business_id, title, description, discount_type, discount_value, is_active, valid_from, valid_until, terms)
  SELECT id, '15% OFF en masajes', 'Todos nuestros servicios de masajes con 15% de descuento.', 'percentage', 15, TRUE, NOW(), NOW() + INTERVAL '30 days', 'Con reserva previa'
  FROM public.businesses WHERE slug = 'serena-spa-bienestar';

  INSERT INTO public.promotions (business_id, title, description, discount_type, discount_value, is_active, valid_from, valid_until)
  SELECT id, '2da noche GRATIS', 'Reservá 2 noches y la segunda es gratis.', 'custom', NULL, TRUE, NOW(), NOW() + INTERVAL '15 days'
  FROM public.businesses WHERE slug = 'hotel-internacional-potrero';

  INSERT INTO public.promotions (business_id, title, description, discount_type, discount_value, is_active, valid_from, valid_until)
  SELECT id, '10% OFF excursión lago', 'Descuento en todos los paseos en kayak y lancha.', 'percentage', 10, TRUE, NOW(), NOW() + INTERVAL '45 days'
  FROM public.businesses WHERE slug = 'mirador-del-lago-tours';

  -- Eventos de ejemplo
  INSERT INTO public.events (organizer_id, title, description, location, latitude, longitude, starts_at, ends_at, is_free, price)
  VALUES
  (admin_id, 'Festival de Música del Lago', 'La gran fiesta musical de Potrero de los Funes. Bandas en vivo, gastronomía y mucho más frente al lago.', 'Anfiteatro Municipal, Potrero de los Funes', -33.1830, -66.2130, NOW() + INTERVAL '15 days', NOW() + INTERVAL '16 days', FALSE, 1500),
  (admin_id, 'Regata Anual del Lago', 'La tradicional regata del Lago Potrero. Podés participar o disfrutar desde la orilla.', 'Embarcadero Municipal, Av. del Lago', -33.1820, -66.2100, NOW() + INTERVAL '22 days', NOW() + INTERVAL '22 days', TRUE, NULL),
  (admin_id, 'Feria de Artesanos', 'Artesanos locales y regionales: cerámica, tejidos, cuero y más.', 'Plaza Central de Potrero de los Funes', -33.1840, -66.2160, NOW() + INTERVAL '8 days', NOW() + INTERVAL '9 days', TRUE, NULL);

  RAISE NOTICE '✅ Todo listo: admin, 8 comercios, 5 promociones y 3 eventos creados.';
END $$;

-- ── VERIFICACIÓN ────────────────────────────────────────────
SELECT 'ADMIN' as tipo, email, role FROM public.profiles WHERE role = 'admin'
UNION ALL
SELECT 'COMERCIOS ACTIVOS', COUNT(*)::text, '' FROM public.businesses WHERE status = 'activo'
UNION ALL
SELECT 'PROMOCIONES', COUNT(*)::text, '' FROM public.promotions WHERE is_active = TRUE
UNION ALL
SELECT 'EVENTOS', COUNT(*)::text, '' FROM public.events WHERE is_active = TRUE;

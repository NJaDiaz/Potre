-- =============================================
-- MAPA COMERCIAL POTRERO DE LOS FUNES
-- Schema completo para Supabase
-- =============================================

-- Extensiones necesarias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- =============================================
-- TABLA: profiles (extiende auth.users)
-- =============================================
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  role TEXT NOT NULL DEFAULT 'usuario' CHECK (role IN ('visitante', 'usuario', 'comercio', 'admin')),
  phone TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Trigger para crear perfil automáticamente al registrarse
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =============================================
-- TABLA: businesses
-- =============================================
CREATE TABLE public.businesses (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  owner_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  short_description TEXT,
  category TEXT NOT NULL CHECK (category IN (
    'gastronomia', 'turismo', 'salud', 'comercios',
    'servicios', 'deportes', 'entretenimiento', 'alojamiento'
  )),
  subcategory TEXT,
  status TEXT NOT NULL DEFAULT 'pendiente' CHECK (status IN ('pendiente', 'activo', 'suspendido', 'inactivo')),
  is_featured BOOLEAN DEFAULT FALSE,
  is_verified BOOLEAN DEFAULT FALSE,
  logo_url TEXT,
  cover_url TEXT,
  address TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT 'Potrero de los Funes',
  province TEXT NOT NULL DEFAULT 'San Luis',
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  phone TEXT,
  whatsapp TEXT,
  email TEXT,
  website TEXT,
  instagram TEXT,
  facebook TEXT,
  rating_avg DECIMAL(3, 2) DEFAULT 0,
  rating_count INTEGER DEFAULT 0,
  view_count INTEGER DEFAULT 0,
  qr_code TEXT,
  schedule JSONB DEFAULT '{}',
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para búsqueda eficiente
CREATE INDEX idx_businesses_category ON public.businesses(category);
CREATE INDEX idx_businesses_status ON public.businesses(status);
CREATE INDEX idx_businesses_slug ON public.businesses(slug);
CREATE INDEX idx_businesses_location ON public.businesses USING GIST (
  ST_MakePoint(longitude, latitude)
) WHERE status = 'activo';
CREATE INDEX idx_businesses_name_trgm ON public.businesses USING GIN (name gin_trgm_ops);

-- =============================================
-- TABLA: business_media (galería)
-- =============================================
CREATE TABLE public.business_media (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  business_id UUID REFERENCES public.businesses(id) ON DELETE CASCADE NOT NULL,
  url TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'image' CHECK (type IN ('image', 'video')),
  caption TEXT,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_business_media_business ON public.business_media(business_id);

-- =============================================
-- TABLA: promotions
-- =============================================
CREATE TABLE public.promotions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  business_id UUID REFERENCES public.businesses(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  discount_type TEXT NOT NULL CHECK (discount_type IN ('percentage', 'fixed', '2x1', 'custom')),
  discount_value DECIMAL(10, 2),
  image_url TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  valid_from TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  valid_until TIMESTAMPTZ NOT NULL,
  terms TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_promotions_business ON public.promotions(business_id);
CREATE INDEX idx_promotions_active ON public.promotions(is_active, valid_until);

-- =============================================
-- TABLA: events
-- =============================================
CREATE TABLE public.events (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  business_id UUID REFERENCES public.businesses(id) ON DELETE SET NULL,
  organizer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  image_url TEXT,
  location TEXT NOT NULL,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ,
  price DECIMAL(10, 2),
  is_free BOOLEAN DEFAULT TRUE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_events_starts_at ON public.events(starts_at);
CREATE INDEX idx_events_active ON public.events(is_active);

-- =============================================
-- TABLA: reviews
-- =============================================
CREATE TABLE public.reviews (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  business_id UUID REFERENCES public.businesses(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  is_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(business_id, user_id)
);

CREATE INDEX idx_reviews_business ON public.reviews(business_id);

-- Función para actualizar rating promedio
CREATE OR REPLACE FUNCTION update_business_rating()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.businesses
  SET
    rating_avg = (SELECT COALESCE(AVG(rating), 0) FROM public.reviews WHERE business_id = COALESCE(NEW.business_id, OLD.business_id)),
    rating_count = (SELECT COUNT(*) FROM public.reviews WHERE business_id = COALESCE(NEW.business_id, OLD.business_id))
  WHERE id = COALESCE(NEW.business_id, OLD.business_id);
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_rating_on_review
  AFTER INSERT OR UPDATE OR DELETE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION update_business_rating();

-- =============================================
-- TABLA: visit_stats (analíticas)
-- =============================================
CREATE TABLE public.visit_stats (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  business_id UUID REFERENCES public.businesses(id) ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  visits INTEGER DEFAULT 0,
  whatsapp_clicks INTEGER DEFAULT 0,
  calls INTEGER DEFAULT 0,
  map_views INTEGER DEFAULT 0,
  UNIQUE(business_id, date)
);

CREATE INDEX idx_visit_stats_business ON public.visit_stats(business_id, date);

-- Función para registrar visita (upsert diario)
CREATE OR REPLACE FUNCTION record_business_visit(
  p_business_id UUID,
  p_action TEXT DEFAULT 'visit'
)
RETURNS VOID AS $$
BEGIN
  INSERT INTO public.visit_stats (business_id, date, visits, whatsapp_clicks, calls, map_views)
  VALUES (p_business_id, CURRENT_DATE, 0, 0, 0, 0)
  ON CONFLICT (business_id, date) DO NOTHING;

  IF p_action = 'visit' THEN
    UPDATE public.visit_stats SET visits = visits + 1
    WHERE business_id = p_business_id AND date = CURRENT_DATE;
    UPDATE public.businesses SET view_count = view_count + 1 WHERE id = p_business_id;
  ELSIF p_action = 'whatsapp' THEN
    UPDATE public.visit_stats SET whatsapp_clicks = whatsapp_clicks + 1
    WHERE business_id = p_business_id AND date = CURRENT_DATE;
  ELSIF p_action = 'call' THEN
    UPDATE public.visit_stats SET calls = calls + 1
    WHERE business_id = p_business_id AND date = CURRENT_DATE;
  ELSIF p_action = 'map' THEN
    UPDATE public.visit_stats SET map_views = map_views + 1
    WHERE business_id = p_business_id AND date = CURRENT_DATE;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =============================================
-- TABLA: favorites
-- =============================================
CREATE TABLE public.favorites (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  business_id UUID REFERENCES public.businesses(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, business_id)
);

-- =============================================
-- TABLA: banners (para home)
-- =============================================
CREATE TABLE public.banners (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  title TEXT NOT NULL,
  subtitle TEXT,
  image_url TEXT NOT NULL,
  link_url TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- ROW LEVEL SECURITY (RLS)
-- =============================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promotions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.visit_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.banners ENABLE ROW LEVEL SECURITY;

-- Profiles
CREATE POLICY "Profiles son públicos" ON public.profiles FOR SELECT USING (TRUE);
CREATE POLICY "Usuarios editan su propio perfil" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Businesses - lectura pública de activos
CREATE POLICY "Negocios activos son públicos" ON public.businesses FOR SELECT USING (status = 'activo' OR auth.uid() = owner_id OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Dueño puede editar su negocio" ON public.businesses FOR UPDATE USING (auth.uid() = owner_id OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Usuarios autenticados pueden crear negocio" ON public.businesses FOR INSERT WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Admin puede eliminar negocios" ON public.businesses FOR DELETE USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Promotions
CREATE POLICY "Promociones activas son públicas" ON public.promotions FOR SELECT USING (is_active = TRUE OR EXISTS (SELECT 1 FROM businesses WHERE id = business_id AND owner_id = auth.uid()) OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Dueño gestiona sus promociones" ON public.promotions FOR ALL USING (EXISTS (SELECT 1 FROM businesses WHERE id = business_id AND owner_id = auth.uid()) OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Events
CREATE POLICY "Eventos activos son públicos" ON public.events FOR SELECT USING (is_active = TRUE OR auth.uid() = organizer_id OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Gestión de eventos" ON public.events FOR ALL USING (auth.uid() = organizer_id OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Reviews
CREATE POLICY "Reviews son públicas" ON public.reviews FOR SELECT USING (TRUE);
CREATE POLICY "Usuarios autenticados pueden reseñar" ON public.reviews FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Usuarios editan su reseña" ON public.reviews FOR UPDATE USING (auth.uid() = user_id);

-- Favorites
CREATE POLICY "Favoritos privados" ON public.favorites FOR ALL USING (auth.uid() = user_id);

-- Visit Stats
CREATE POLICY "Stats públicas para dueños" ON public.visit_stats FOR SELECT USING (EXISTS (SELECT 1 FROM businesses WHERE id = business_id AND owner_id = auth.uid()) OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Banners
CREATE POLICY "Banners activos son públicos" ON public.banners FOR SELECT USING (is_active = TRUE OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Admin gestiona banners" ON public.banners FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Business Media
CREATE POLICY "Media pública de negocios activos" ON public.business_media FOR SELECT USING (TRUE);
CREATE POLICY "Dueño gestiona su media" ON public.business_media FOR ALL USING (EXISTS (SELECT 1 FROM businesses WHERE id = business_id AND (owner_id = auth.uid() OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'))));

-- =============================================
-- SEED DATA - Categorías y datos de ejemplo
-- =============================================
INSERT INTO public.banners (title, subtitle, image_url, is_active, order_index) VALUES
('Descubrí lo mejor de Potrero de los Funes', 'Comercios, servicios, promociones y mucho más', 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800', TRUE, 1),
('Semana del Turismo', 'Descuentos especiales en toda la ciudad', 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800', TRUE, 2);

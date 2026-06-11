# 🗺️ Mapa Comercial Inteligente — Centro Comercial Potrero de los Funes

PWA/Web app para descubrir comercios, servicios y atracciones turísticas de Potrero de los Funes, San Luis, Argentina.

---

## ✨ Características

- **Landing pública** (`/landing`) para mostrar el Centro Comercial con todos los comercios y promociones
- **Mapa interactivo** con marcadores por categoría (Leaflet)
- **Fichas completas** de comercios: galería, promociones, horarios, WhatsApp, reseñas
- **Promociones en tiempo real** con descuentos, 2x1, etc.
- **Eventos** de la ciudad
- **Panel de comerciantes** con estadísticas de visitas y gestión de promociones
- **Panel de administración** para crear y gestionar comercios, eventos y banners
- **Geolocalización** del usuario en el mapa
- **PWA** — instalable como app en Android e iOS

---

## 🏗️ Modelo de gestión

> **Los comercios son creados y administrados exclusivamente por el admin.**
> No existe registro público de comercios. La incorporación al directorio depende de la cuota de membresía y es gestionada manualmente desde el panel de administración.

**Flujo:**
1. El admin crea el comercio desde `/admin/comercios`
2. Opcionalmente vincula un email de dueño (que debe haber creado cuenta previamente)
3. El dueño vinculado puede acceder a `/dashboard` para gestionar sus promociones y ver estadísticas

---

## 🚀 Stack

| Tecnología | Uso |
|---|---|
| Next.js 14 (App Router) | Framework principal |
| TypeScript | Tipado |
| Tailwind CSS | Estilos |
| Leaflet + React-Leaflet | Mapa interactivo |
| Supabase | Backend, Auth, Base de datos |
| Zustand | Estado global |
| next-pwa | PWA |
| Vercel | Deploy |

---

## 📁 Estructura

```
src/
├── app/
│   ├── page.tsx / HomeClient.tsx   # App principal - Home
│   ├── landing/                    # Landing pública del Centro Comercial
│   ├── mapa/                       # Mapa interactivo
│   ├── buscar/                     # Búsqueda
│   ├── comercio/[slug]/            # Perfil de comercio
│   ├── promociones/                # Listado de promociones
│   ├── eventos/                    # Eventos (lista + detalle)
│   ├── categoria/[slug]/           # Comercios por categoría
│   ├── favoritos/                  # Favoritos del usuario
│   ├── perfil/                     # Perfil de usuario
│   ├── notificaciones/             # Notificaciones
│   ├── auth/login/                 # Login + registro de usuarios
│   ├── dashboard/                  # Panel del comerciante
│   │   ├── page.tsx                # Dashboard principal
│   │   ├── perfil/                 # Editar perfil del negocio
│   │   ├── promociones/            # Gestión de promociones
│   │   └── estadisticas/           # Estadísticas
│   └── admin/                      # Panel de administración
│       ├── page.tsx                # Dashboard admin
│       ├── comercios/              # ✅ Crear y gestionar comercios
│       ├── usuarios/               # Gestión de roles
│       ├── eventos/                # Crear y gestionar eventos
│       └── banners/                # Banners del home
├── components/
│   ├── business/BusinessCard.tsx
│   ├── map/InteractiveMap.tsx
│   ├── map/BusinessMapSheet.tsx
│   └── shared/BottomNav.tsx, TopNav.tsx
├── lib/
│   ├── schema.sql                  # Schema completo de BD
│   ├── seed-admin-data.sql         # Script para crear admin + datos de prueba
│   └── utils.ts
└── middleware.ts                   # Protección de rutas /dashboard y /admin
```

---

## ⚙️ Instalación

### 1. Descomprimí el ZIP e instalá dependencias

```bash
npm install
```

### 2. Configurá Supabase

Creá un proyecto en [supabase.com](https://supabase.com) y copiá las credenciales:

```bash
cp .env.example .env.local
# Editá .env.local con tus valores
```

### 3. Creá la base de datos

En **Supabase → SQL Editor**, ejecutá el contenido de `src/lib/schema.sql`.

Esto crea todas las tablas, políticas RLS, triggers y funciones.

### 4. Creá el administrador y datos de prueba

1. Abrí la app en `/auth/login` y registrate con tu email
2. En **Supabase → SQL Editor**, ejecutá `src/lib/seed-admin-data.sql`
3. Reemplazá `TU_EMAIL@email.com` con tu email real antes de ejecutar

### 5. Configurá Storage

En Supabase → Storage, creá estos buckets **públicos**:
- `business-images`
- `business-logos`
- `promotion-images`

### 6. Correlo en desarrollo

```bash
npm run dev
```

---

## 🌐 URLs importantes

| URL | Descripción |
|---|---|
| `/` | App PWA — home |
| `/landing` | Landing pública del Centro Comercial |
| `/mapa` | Mapa interactivo |
| `/comercio/[slug]` | Perfil de un comercio |
| `/buscar` | Búsqueda |
| `/promociones` | Todas las promociones activas |
| `/eventos` | Calendario de eventos |
| `/auth/login` | Login y registro de usuarios |
| `/dashboard` | Panel del comerciante |
| `/admin` | Panel de administración |
| `/admin/comercios` | ✅ Crear/gestionar comercios |

---

## 👤 Roles

| Rol | Acceso |
|---|---|
| `usuario` | Favoritos, reseñas |
| `comercio` | Panel comerciante (asignado por admin) |
| `admin` | Todo: crear comercios, eventos, banners, gestionar usuarios |

> El admin asigna el rol `comercio` automáticamente al vincular un email al crear un comercio.

---

## 🗺️ Coordenadas de Potrero de los Funes

Centro por defecto: `-33.1833, -66.2167` · Zoom: `14`

Para obtener coordenadas exactas de un local: buscalo en Google Maps → clic derecho → "¿Qué hay aquí?".

---

## 📱 Instalar la PWA

**Android (Chrome):** Menú ⋮ → "Agregar a pantalla de inicio"  
**iOS (Safari):** Compartir → "Agregar a pantalla de inicio"

---

## 🚀 Deploy en Vercel

```bash
vercel
```

Agregá las variables de `.env.local` en el dashboard de Vercel.


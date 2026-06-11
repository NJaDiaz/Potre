// src/app/landing/LandingClient.tsx
'use client'
import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  MapPin, Phone, MessageCircle, Star, Tag, CalendarDays,
  Map, ChevronRight, Menu, X, ArrowRight, CheckCircle,
  Store, Clock
} from 'lucide-react'
import { CATEGORIES, CATEGORY_MAP } from '@/types'
import { getDiscountLabel } from '@/lib/utils'
import type { Business, Promotion, Event, Category } from '@/types'

interface Props {
  businesses: Business[]
  promotions: Promotion[]
  events: Event[]
  totalBusinesses: number
}

export default function LandingClient({ businesses, promotions, events, totalBusinesses }: Props) {
  const [menuOpen, setMenuOpen]         = useState(false)
  const [activeCategory, setActiveCategory] = useState<Category | 'all'>('all')
  const [scrolled, setScrolled]         = useState(false)

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])

  const filtered = activeCategory === 'all'
    ? businesses
    : businesses.filter(b => b.category === activeCategory)

  const stats = [
    { value: `${totalBusinesses}+`, label: 'Comercios adheridos', icon: Store },
    { value: `${promotions.length}`, label: 'Promociones activas', icon: Tag },
    { value: '4.7★', label: 'Calificación promedio', icon: Star },
    { value: '100%', label: 'Local y gratuito', icon: CheckCircle },
  ]

  return (
    <div className="min-h-screen bg-white font-sans">

      {/* ── NAVBAR ── */}
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-white/95 backdrop-blur-md shadow-sm' : 'bg-transparent'}`}>
        <div className="max-w-6xl mx-auto px-5 py-3 flex items-center justify-between">

          {/* Logo */}
          <Link href="/landing" className="flex items-center gap-3">
            <Image src="/logo-ccta.jpeg" alt="CCTA" width={44} height={44}
              className="rounded-xl object-contain" />
            <div className="leading-tight">
              <div className={`font-display font-black text-base tracking-tight transition-colors ${scrolled ? 'text-gray-900' : 'text-white'}`}>
                CCTA
              </div>
              <div className="font-semibold text-[9px] text-brand-500 -mt-0.5 tracking-wide">
                Potrero de los Funes
              </div>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-7">
            {[
              { href:'#comercios',   label:'Comercios' },
              { href:'#promociones', label:'Promociones' },
              { href:'#eventos',     label:'Eventos' },
              { href:'#adherirse',   label:'Adherirse' },
            ].map(({ href, label }) => (
              <a key={href} href={href}
                className={`text-sm font-semibold transition-colors hover:text-brand-400 ${scrolled ? 'text-gray-700' : 'text-white/90'}`}>
                {label}
              </a>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <Link href="/auth/login"
              className={`text-sm font-bold px-4 py-2 rounded-xl transition-colors ${scrolled ? 'text-brand-500 hover:bg-brand-50' : 'text-white/90 hover:text-white'}`}>
              Iniciar sesión
            </Link>
            <Link href="/app"
              className="bg-brand-500 text-white font-bold text-sm px-5 py-2.5 rounded-xl shadow-brand hover:bg-brand-600 transition-colors">
              Abrir App →
            </Link>
          </div>

          <button onClick={() => setMenuOpen(!menuOpen)}
            className={`md:hidden ${scrolled ? 'text-gray-700' : 'text-white'}`}>
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden bg-white border-t border-gray-100 shadow-lg">
            <div className="px-5 py-4 space-y-4">
              {[
                { href:'#comercios',   label:'Comercios' },
                { href:'#promociones', label:'Promociones' },
                { href:'#eventos',     label:'Eventos' },
                { href:'#adherirse',   label:'Adherirse' },
              ].map(({ href, label }) => (
                <a key={href} href={href} onClick={() => setMenuOpen(false)}
                  className="block text-gray-700 font-semibold text-sm py-1">{label}</a>
              ))}
              <div className="pt-3 border-t border-gray-100 space-y-2">
                <Link href="/auth/login"
                  className="block text-center text-brand-500 font-bold text-sm py-2.5 border border-brand-200 rounded-xl">
                  Iniciar sesión
                </Link>
                <Link href="/app"
                  className="block text-center bg-brand-500 text-white font-bold text-sm py-2.5 rounded-xl">
                  Abrir App
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* ── HERO ── */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <Image src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1600&q=80"
            alt="Potrero de los Funes" fill className="object-cover" priority />
          <div className="absolute inset-0 bg-gradient-to-br from-orange-900/80 via-brand-600/60 to-black/50" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-5 pt-28 pb-16 w-full">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 text-white/90 text-xs font-bold px-4 py-2 rounded-full mb-6">
              <span className="w-2 h-2 bg-brand-400 rounded-full animate-pulse" />
              Cámara de Comercio, Turismo y Afines · Potrero de los Funes
            </div>

            <div className="flex items-center gap-4 mb-6">
              <Image src="/logo-ccta.jpeg" alt="CCTA" width={80} height={80}
                className="rounded-2xl shadow-2xl border-2 border-white/30 flex-shrink-0" />
              <h1 className="font-display font-black text-white text-4xl sm:text-5xl lg:text-6xl leading-[1.05]">
                CCTA<br />
                <span className="text-brand-300">Potrero</span><br />
                <span className="text-brand-300">de los Funes</span>
              </h1>
            </div>

            <p className="text-white/75 text-lg max-w-xl leading-relaxed mb-10">
              Cámara de Comercio, Turismo y Afines. Comercios locales, restaurantes, servicios, promociones exclusivas y mucho más.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/mapa"
                className="inline-flex items-center justify-center gap-2 bg-brand-500 hover:bg-brand-400 text-white font-display font-bold text-lg px-8 py-4 rounded-2xl shadow-brand transition-all hover:scale-105">
                <Map className="w-5 h-5" />
                Explorar el mapa
              </Link>
              <a href="#comercios"
                className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/30 text-white font-bold text-lg px-8 py-4 rounded-2xl transition-all">
                Ver comercios <ChevronRight className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>

        {/* Scroll hint */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 animate-bounce">
          <div className="w-6 h-10 border-2 border-white/40 rounded-full flex items-start justify-center p-1.5">
            <div className="w-1 h-2 bg-white/60 rounded-full" />
          </div>
        </div>
      </section>

      {/* ── STATS ── */}
      <section className="bg-brand-500 py-12">
        <div className="max-w-5xl mx-auto px-5 grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map(({ value, label, icon: Icon }) => (
            <div key={label} className="text-center">
              <div className="w-12 h-12 bg-white/15 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <Icon className="w-6 h-6 text-white" />
              </div>
              <div className="font-display font-black text-white text-3xl">{value}</div>
              <div className="text-white/70 text-sm mt-1">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── ABOUT ── */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-6xl mx-auto px-5">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 mb-4">
                <Image src="/logo-ccta.jpeg" alt="CCTA" width={36} height={36} className="rounded-lg" />
                <span className="bg-brand-50 text-brand-600 text-xs font-bold px-3 py-1 rounded-full">
                  Sobre la Cámara
                </span>
              </div>
              <h2 className="font-display font-black text-gray-900 text-4xl leading-tight mb-5">
                Cámara de Comercio,<br />Turismo y Afines
              </h2>
              <p className="text-gray-600 text-lg leading-relaxed mb-5">
                La CCTA de Potrero de los Funes reúne a todos los comercios, emprendimientos turísticos y negocios de la ciudad en un directorio digital moderno. Descubrí todo lo que Potrero tiene para ofrecer.
              </p>
              <div className="space-y-3">
                {[
                  'Mapa interactivo con todos los comercios adheridos',
                  'Promociones y descuentos exclusivos para la comunidad',
                  'Perfil completo de cada negocio con contacto directo',
                  'Integración directa con WhatsApp',
                  'Disponible como app en tu celular (PWA)',
                ].map(item => (
                  <div key={item} className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-brand-500 flex-shrink-0" />
                    <span className="text-gray-700 font-medium text-sm">{item}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className="relative h-[440px] rounded-3xl overflow-hidden shadow-2xl">
                <Image src="https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&q=80"
                  alt="Potrero de los Funes" fill className="object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-900/60 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5">
                  <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-4 shadow-lg flex items-center gap-3">
                    <div className="w-10 h-10 bg-brand-500 rounded-xl flex items-center justify-center">
                      <Map className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-gray-900 text-sm">Potrero de los Funes</p>
                      <p className="text-xs text-gray-500">{totalBusinesses} comercios en el mapa</p>
                    </div>
                    <Link href="/mapa" className="text-brand-500 font-bold text-xs flex items-center gap-1">
                      Ver <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CATEGORÍAS ── */}
      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-5">
          <div className="text-center mb-10">
            <h2 className="font-display font-black text-gray-900 text-4xl mb-3">Explorá por categoría</h2>
            <p className="text-gray-500 text-lg">Encontrá exactamente lo que buscás</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {CATEGORIES.map(cat => {
              const count = businesses.filter(b => b.category === cat.key).length
              return (
                <Link key={cat.key} href={`/categoria/${cat.key}`}>
                  <div className="group p-5 rounded-2xl border-2 border-gray-100 hover:border-brand-200 transition-all cursor-pointer card-hover text-center"
                    style={{ background: cat.bgColor }}>
                    <div className="text-4xl mb-3">{cat.icon}</div>
                    <h3 className="font-bold text-gray-900 text-sm">{cat.label}</h3>
                    <p className="text-xs text-gray-500 mt-1">{count} {count === 1 ? 'comercio' : 'comercios'}</p>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── PROMOCIONES ── */}
      {promotions.length > 0 && (
        <section id="promociones" className="py-20 bg-gray-50">
          <div className="max-w-6xl mx-auto px-5">
            <div className="flex items-end justify-between mb-10">
              <div>
                <div className="inline-block bg-brand-50 text-brand-600 text-xs font-bold px-4 py-1.5 rounded-full mb-3 uppercase tracking-wide">
                  Ofertas de esta semana
                </div>
                <h2 className="font-display font-black text-gray-900 text-4xl">Promociones activas</h2>
              </div>
              <Link href="/promociones" className="hidden sm:flex items-center gap-1.5 text-brand-500 font-bold text-sm">
                Ver todas <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {promotions.slice(0, 6).map(promo => {
                const cat = promo.business ? CATEGORY_MAP[promo.business.category as Category] : null
                return (
                  <Link key={promo.id} href={`/comercio/${promo.business?.slug}`}>
                    <div className="bg-white rounded-2xl overflow-hidden shadow-card card-hover h-full">
                      <div className="relative h-44">
                        {promo.image_url
                          ? <Image src={promo.image_url} alt={promo.title} fill className="object-cover" />
                          : <div className="w-full h-full flex items-center justify-center text-5xl"
                              style={{ background: cat?.bgColor || '#fff7ed' }}>{cat?.icon || '🏷️'}</div>
                        }
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                        <div className="absolute top-3 left-3">
                          <span className="font-display font-black text-white text-sm px-3 py-1.5 rounded-xl bg-brand-500">
                            {getDiscountLabel(promo.discount_type, promo.discount_value)}
                          </span>
                        </div>
                        <div className="absolute bottom-3 left-3">
                          <p className="text-white font-bold text-xs">{promo.business?.name}</p>
                          <p className="text-white/70 text-[10px]">{cat?.label}</p>
                        </div>
                      </div>
                      <div className="p-4">
                        <h3 className="font-bold text-gray-900">{promo.title}</h3>
                        <p className="text-sm text-gray-500 mt-1 line-clamp-2">{promo.description}</p>
                        <p className="text-xs text-gray-400 mt-2">
                          🗓 Hasta {new Date(promo.valid_until).toLocaleDateString('es-AR', { day: 'numeric', month: 'long' })}
                        </p>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── COMERCIOS ── */}
      <section id="comercios" className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-5">
          <div className="text-center mb-10">
            <div className="inline-block bg-brand-50 text-brand-600 text-xs font-bold px-4 py-1.5 rounded-full mb-3 uppercase tracking-wide">
              Directorio completo
            </div>
            <h2 className="font-display font-black text-gray-900 text-4xl mb-3">Comercios adheridos</h2>
            <p className="text-gray-500 text-lg">Todos los negocios de Potrero de los Funes</p>
          </div>

          {/* Filtro categorías */}
          <div className="flex flex-wrap justify-center gap-2 mb-10">
            <button onClick={() => setActiveCategory('all')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-bold transition-all ${
                activeCategory === 'all' ? 'bg-brand-500 text-white shadow-brand' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              🗺️ Todos
            </button>
            {CATEGORIES.map(cat => (
              <button key={cat.key} onClick={() => setActiveCategory(cat.key)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-bold transition-all ${
                  activeCategory === cat.key ? 'text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                style={activeCategory === cat.key ? { background: cat.color } : {}}>
                {cat.icon} {cat.label}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <Store className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="font-semibold">Sin comercios en esta categoría</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {filtered.map(biz => {
                const cat = CATEGORY_MAP[biz.category]
                return (
                  <Link key={biz.id} href={`/comercio/${biz.slug}`}>
                    <div className="bg-white rounded-2xl overflow-hidden shadow-card card-hover border border-gray-100 h-full">
                      <div className="relative h-40">
                        {biz.cover_url
                          ? <Image src={biz.cover_url} alt={biz.name} fill className="object-cover" />
                          : <div className="w-full h-full flex items-center justify-center text-5xl"
                              style={{ background: cat?.bgColor }}>{cat?.icon}</div>
                        }
                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                        {biz.is_featured && (
                          <div className="absolute top-2 left-2 bg-brand-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-lg">
                            ★ Destacado
                          </div>
                        )}
                      </div>
                      <div className="p-3.5">
                        <h3 className="font-bold text-gray-900 text-sm leading-tight">{biz.name}</h3>
                        <span className="text-xs font-semibold" style={{ color: cat?.color }}>{cat?.label}</span>
                        <div className="flex items-center gap-3 mt-1.5">
                          <div className="flex items-center gap-1">
                            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                            <span className="text-xs font-bold text-gray-700">{biz.rating_avg.toFixed(1)}</span>
                          </div>
                          <span className="text-xs text-emerald-600 font-semibold">● Abierto</span>
                        </div>
                        <div className="flex gap-1.5 mt-3">
                          {biz.whatsapp && (
                            <a href={`https://wa.me/${biz.whatsapp.replace(/\D/g,'')}`} target="_blank"
                              onClick={e => e.stopPropagation()}
                              className="flex-1 flex items-center justify-center gap-1 py-2 bg-emerald-50 text-emerald-600 rounded-xl text-[10px] font-bold">
                              <MessageCircle className="w-3.5 h-3.5" /> WA
                            </a>
                          )}
                          {biz.phone && (
                            <a href={`tel:${biz.phone}`} onClick={e => e.stopPropagation()}
                              className="flex-1 flex items-center justify-center gap-1 py-2 bg-blue-50 text-blue-600 rounded-xl text-[10px] font-bold">
                              <Phone className="w-3.5 h-3.5" /> Llamar
                            </a>
                          )}
                          <span className="flex-1 flex items-center justify-center py-2 bg-brand-50 text-brand-600 rounded-xl text-[10px] font-bold">
                            Ver →
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}

          <div className="text-center mt-10">
            <Link href="/mapa"
              className="inline-flex items-center gap-2 bg-brand-500 text-white font-bold px-8 py-4 rounded-2xl shadow-brand text-lg hover:bg-brand-600 transition-colors">
              <Map className="w-5 h-5" /> Ver en el mapa interactivo
            </Link>
          </div>
        </div>
      </section>

      {/* ── EVENTOS ── */}
      {events.length > 0 && (
        <section id="eventos" className="py-20 bg-gray-50">
          <div className="max-w-6xl mx-auto px-5">
            <div className="flex items-end justify-between mb-10">
              <div>
                <div className="inline-block bg-brand-50 text-brand-600 text-xs font-bold px-4 py-1.5 rounded-full mb-3 uppercase tracking-wide">
                  Agenda
                </div>
                <h2 className="font-display font-black text-gray-900 text-4xl">Próximos eventos</h2>
              </div>
              <Link href="/eventos" className="hidden sm:flex items-center gap-1.5 text-brand-500 font-bold text-sm">
                Ver todos <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid sm:grid-cols-2 gap-5">
              {events.map(ev => {
                const d = new Date(ev.starts_at)
                return (
                  <Link key={ev.id} href={`/eventos/${ev.id}`}>
                    <div className="bg-white rounded-2xl overflow-hidden shadow-card card-hover flex">
                      {ev.image_url && (
                        <div className="relative w-28 flex-shrink-0">
                          <Image src={ev.image_url} alt={ev.title} fill className="object-cover" />
                        </div>
                      )}
                      <div className="p-4 flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="text-center flex-shrink-0">
                            <div className="font-display font-black text-brand-500 text-2xl leading-none">{d.getDate()}</div>
                            <div className="text-gray-400 text-[9px] font-bold uppercase">
                              {d.toLocaleDateString('es-AR', { month: 'short' })}
                            </div>
                          </div>
                          <div>
                            <h3 className="font-bold text-gray-900 text-sm">{ev.title}</h3>
                            <div className="flex items-center gap-1 mt-0.5">
                              <MapPin className="w-3 h-3 text-gray-400" />
                              <span className="text-xs text-gray-500">{ev.location}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-400 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {d.toLocaleTimeString('es-AR', { hour:'2-digit', minute:'2-digit' })} hs
                          </span>
                          {ev.is_free && (
                            <span className="bg-emerald-100 text-emerald-700 text-[9px] font-bold px-2 py-0.5 rounded-md">
                              GRATIS
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── ADHERIRSE ── */}
      <section id="adherirse" className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-5 text-center">
          <div className="inline-block bg-brand-50 text-brand-600 text-xs font-bold px-4 py-1.5 rounded-full mb-4 uppercase tracking-wide">
            Para comerciantes
          </div>
          <h2 className="font-display font-black text-gray-900 text-4xl sm:text-5xl leading-tight mb-5">
            ¿Querés que tu negocio<br />aparezca aquí?
          </h2>
          <p className="text-gray-600 text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
            Contactanos y te incorporamos al directorio. Los comercios adheridos llegan a miles de vecinos y turistas todos los días.
          </p>
          <div className="grid sm:grid-cols-3 gap-6 mb-12">
            {[
              { icon:'🗺️', title:'Aparecés en el mapa', desc:'Tu local visible para todos los visitantes' },
              { icon:'📊', title:'Estadísticas reales',  desc:'Sabé cuántas personas vieron tu perfil y llamaron' },
              { icon:'🏷️', title:'Publicá promociones', desc:'Cargá descuentos que se muestran en tiempo real' },
            ].map(({ icon, title, desc }) => (
              <div key={title} className="bg-gray-50 rounded-2xl p-6 text-center">
                <div className="text-4xl mb-3">{icon}</div>
                <h3 className="font-bold text-gray-900 mb-2">{title}</h3>
                <p className="text-gray-500 text-sm">{desc}</p>
              </div>
            ))}
          </div>
          <div className="bg-brand-50 rounded-3xl p-8 max-w-xl mx-auto border border-brand-100">
            <Image src="/logo-ccta.jpeg" alt="CCTA" width={56} height={56} className="rounded-xl mx-auto mb-4" />
            <h3 className="font-display font-bold text-gray-900 text-xl mb-2">Contactá a la Cámara</h3>
            <p className="text-gray-500 text-sm mb-6">
              Escribinos por WhatsApp y un administrador creará tu perfil y configurará todo.
            </p>
            <a href="https://wa.me/5492664000000?text=Hola!%20Quiero%20adherirme%20a%20la%20CCTA%20Potrero%20de%20los%20Funes"
              target="_blank"
              className="inline-flex items-center justify-center gap-2 bg-emerald-500 text-white font-bold px-6 py-3.5 rounded-2xl hover:bg-emerald-600 transition-colors w-full">
              <MessageCircle className="w-5 h-5" />
              WhatsApp de la CCTA
            </a>
            <p className="text-gray-400 text-xs mt-4">Sujeto a cuota de membresía de la Cámara.</p>
          </div>
        </div>
      </section>

      {/* ── APP CTA ── */}
      <section className="py-20 bg-brand-500 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-96 h-96 bg-brand-400/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="max-w-4xl mx-auto px-5 text-center relative z-10">
          <h2 className="font-display font-black text-white text-4xl sm:text-5xl mb-4">
            Instalá la app en tu celular
          </h2>
          <p className="text-white/75 text-xl mb-8">Funciona como una app nativa. Sin descargar nada de la tienda.</p>
          <Link href="/app"
            className="inline-flex items-center gap-3 bg-white text-brand-600 font-display font-bold text-lg px-8 py-4 rounded-2xl shadow-lg hover:shadow-xl transition-all hover:scale-105">
            <span className="text-2xl">📱</span> Abrir la App
          </Link>
          <p className="text-white/50 text-sm mt-4">Compartir → "Agregar a inicio" para instalarla</p>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="bg-gray-900 text-white py-14">
        <div className="max-w-6xl mx-auto px-5">
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-8 mb-10">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-3 mb-4">
                <Image src="/logo-ccta.jpeg" alt="CCTA" width={44} height={44} className="rounded-xl" />
                <div>
                  <div className="font-display font-black text-sm">CCTA</div>
                  <div className="text-[9px] text-brand-400 font-semibold">Potrero de los Funes</div>
                </div>
              </div>
              <p className="text-gray-400 text-sm leading-relaxed">
                Cámara de Comercio, Turismo y Afines de Potrero de los Funes, San Luis, Argentina.
              </p>
            </div>
            <div>
              <h4 className="font-bold text-sm mb-4 text-gray-300 uppercase tracking-wide">Explorar</h4>
              <div className="space-y-2.5">
                {[
                  { href:'/app',         label:'App' },
                  { href:'/mapa',        label:'Mapa interactivo' },
                  { href:'/promociones', label:'Promociones' },
                  { href:'/eventos',     label:'Eventos' },
                ].map(({ href, label }) => (
                  <Link key={href} href={href}
                    className="block text-gray-400 hover:text-white text-sm transition-colors">{label}</Link>
                ))}
              </div>
            </div>
            <div>
              <h4 className="font-bold text-sm mb-4 text-gray-300 uppercase tracking-wide">Para comercios</h4>
              <div className="space-y-2.5">
                {[
                  { href:'#adherirse',  label:'Cómo adherirse' },
                  { href:'/auth/login', label:'Iniciar sesión' },
                  { href:'/dashboard',  label:'Panel comerciante' },
                ].map(({ href, label }) => (
                  <a key={href} href={href}
                    className="block text-gray-400 hover:text-white text-sm transition-colors">{label}</a>
                ))}
              </div>
            </div>
            <div>
              <h4 className="font-bold text-sm mb-4 text-gray-300 uppercase tracking-wide">Contacto</h4>
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-gray-400 text-sm">
                  <MapPin className="w-4 h-4 text-brand-400 flex-shrink-0" />
                  Potrero de los Funes, San Luis
                </div>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-gray-500 text-sm">© 2024 CCTA Potrero de los Funes. Todos los derechos reservados.</p>
            <p className="text-gray-600 text-xs">Hecho con ❤️ para Potrero de los Funes 🇦🇷</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

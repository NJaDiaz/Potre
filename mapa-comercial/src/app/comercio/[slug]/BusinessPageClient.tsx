// src/app/comercio/[slug]/BusinessPageClient.tsx
'use client'
import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowLeft, Heart, Share2, Star, MapPin, Clock, Phone, Globe,
  MessageCircle, Instagram, Navigation, Tag, ChevronRight,
  CheckCircle, Images
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import { cn, getWhatsAppUrl, getDiscountLabel, timeAgo } from '@/lib/utils'
import { CATEGORY_MAP } from '@/types'
import type { Business, Promotion, Review, BusinessMedia } from '@/types'
import BottomNav from '@/components/shared/BottomNav'
import Logo from '@/components/shared/Logo'

interface Props {
  business: Business
  media: BusinessMedia[]
  promotions: Promotion[]
  reviews: Review[]
}

const DAY_LABELS: Record<string, string> = {
  monday: 'Lunes', tuesday: 'Martes', wednesday: 'Miércoles',
  thursday: 'Jueves', friday: 'Viernes', saturday: 'Sábado', sunday: 'Domingo'
}

export default function BusinessPageClient({ business, media, promotions, reviews }: Props) {
  const [isFav, setIsFav] = useState(false)
  const [activeTab, setActiveTab] = useState<'info' | 'promos' | 'galeria' | 'opiniones'>('info')
  const router = useRouter()
  const category = CATEGORY_MAP[business.category]
  const isOpen = true

  const handleWhatsApp = () => {
    if (business.whatsapp) {
      window.open(getWhatsAppUrl(business.whatsapp, `Hola ${business.name}! Te contacto desde el Mapa Comercial de Potrero de los Funes`), '_blank')
    }
  }

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({
        title: business.name,
        text: business.short_description || business.name,
        url: window.location.href,
      })
    } else {
      await navigator.clipboard.writeText(window.location.href)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Cover image */}
      <div className="relative h-64 bg-gray-200">
        {business.cover_url ? (
          <Image src={business.cover_url} alt={business.name} fill className="object-cover" priority />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-6xl" style={{ background: category?.bgColor }}>
            {category?.icon}
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />

        {/* Image count */}
        {media.length > 0 && (
          <div className="absolute bottom-4 right-4 bg-black/50 backdrop-blur-sm text-white text-xs font-semibold px-2 py-1 rounded-lg flex items-center gap-1">
            <Images className="w-3.5 h-3.5" />
            1/{media.length + 1}
          </div>
        )}

        {/* Nav buttons */}
        <div className="absolute top-0 left-0 right-0 flex items-center justify-between p-4">
          <button
            onClick={() => router.back()}
            className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex gap-2">
            <button
              onClick={() => setIsFav(!isFav)}
              className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center"
            >
              <Heart className={cn('w-5 h-5', isFav ? 'fill-red-500 text-red-500' : 'text-white')} />
            </button>
            <button
              onClick={handleShare}
              className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center"
            >
              <Share2 className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>

        {/* Featured badge */}
        {business.is_featured && (
          <div className="absolute bottom-4 left-4 bg-brand-500 text-white text-xs font-bold px-2.5 py-1 rounded-lg flex items-center gap-1">
            ☆ Destacado
          </div>
        )}
      </div>

      {/* Business header */}
      <div className="bg-white px-4 pt-4 pb-3 shadow-sm">
        <div className="flex items-start gap-3 max-w-lg mx-auto">
          {business.logo_url && (
            <div className="relative w-16 h-16 rounded-2xl overflow-hidden border-2 border-white shadow-md flex-shrink-0 -mt-8 bg-white">
              <Image src={business.logo_url} alt={business.name} fill className="object-cover" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-display font-black text-gray-900 text-xl">{business.name}</h1>
              {business.is_verified && (
                <CheckCircle className="w-5 h-5 text-brand-500 flex-shrink-0" />
              )}
            </div>
            <span className="text-sm font-semibold" style={{ color: category?.color }}>{category?.label}</span>
            <div className="flex items-center gap-3 mt-1">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span className="font-bold text-gray-800">{business.rating_avg.toFixed(1)}</span>
                <span className="text-sm text-gray-400">({business.rating_count} reseñas)</span>
              </div>
              <span className={cn('text-sm font-semibold flex items-center gap-1', isOpen ? 'text-emerald-600' : 'text-red-500')}>
                <span className="w-2 h-2 rounded-full bg-current" />
                {isOpen ? 'Abierto' : 'Cerrado'}
              </span>
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-2 mt-4 max-w-lg mx-auto overflow-x-auto scrollbar-hide">
          <button
            onClick={() => window.open(`https://www.google.com/maps/dir/?api=1&destination=${business.latitude},${business.longitude}`, '_blank')}
            className="flex flex-col items-center gap-1.5 min-w-[72px] py-3 bg-brand-50 rounded-2xl text-brand-600"
          >
            <Navigation className="w-5 h-5" />
            <span className="text-[10px] font-bold">Cómo llegar</span>
          </button>
          {business.whatsapp && (
            <button
              onClick={handleWhatsApp}
              className="flex flex-col items-center gap-1.5 min-w-[72px] py-3 bg-emerald-50 rounded-2xl text-emerald-600"
            >
              <MessageCircle className="w-5 h-5" />
              <span className="text-[10px] font-bold">WhatsApp</span>
            </button>
          )}
          {business.phone && (
            <button
              onClick={() => window.open(`tel:${business.phone}`, '_self')}
              className="flex flex-col items-center gap-1.5 min-w-[72px] py-3 bg-blue-50 rounded-2xl text-blue-600"
            >
              <Phone className="w-5 h-5" />
              <span className="text-[10px] font-bold">Llamar</span>
            </button>
          )}
          {business.instagram && (
            <button
              onClick={() => window.open(`https://instagram.com/${business.instagram}`, '_blank')}
              className="flex flex-col items-center gap-1.5 min-w-[72px] py-3 bg-pink-50 rounded-2xl text-pink-600"
            >
              <Instagram className="w-5 h-5" />
              <span className="text-[10px] font-bold">Instagram</span>
            </button>
          )}
          {business.website && (
            <button
              onClick={() => window.open(business.website!, '_blank')}
              className="flex flex-col items-center gap-1.5 min-w-[72px] py-3 bg-gray-50 rounded-2xl text-gray-600"
            >
              <Globe className="w-5 h-5" />
              <span className="text-[10px] font-bold">Web</span>
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-30">
        <div className="flex max-w-lg mx-auto">
          {(['info', 'promos', 'galeria', 'opiniones'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                'flex-1 py-3 text-xs font-bold capitalize transition-colors relative',
                activeTab === tab ? 'text-brand-500' : 'text-gray-400'
              )}
            >
              {tab === 'promos' ? `Promos${promotions.length > 0 ? ` (${promotions.length})` : ''}` :
               tab === 'galeria' ? 'Galería' :
               tab === 'opiniones' ? 'Opiniones' : 'Info'}
              {activeTab === tab && (
                <div className="absolute bottom-0 left-1/4 right-1/4 h-0.5 bg-brand-500 rounded-full" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Tab content */}
      <div className="max-w-lg mx-auto px-4 mt-4">

        {/* INFO TAB */}
        {activeTab === 'info' && (
          <div className="space-y-4">
            {/* Description */}
            {business.description && (
              <div className="bg-white rounded-2xl p-4">
                <h3 className="font-bold text-gray-900 mb-2">Descripción</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{business.description}</p>
              </div>
            )}

            {/* Contact info */}
            <div className="bg-white rounded-2xl p-4 space-y-3">
              <h3 className="font-bold text-gray-900">Información de contacto</h3>
              <div className="flex items-center gap-3 text-sm">
                <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0" />
                <span className="text-gray-700">{business.address}, {business.city}</span>
              </div>
              {business.phone && (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 text-sm">
                    <Phone className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <span className="text-gray-700">{business.phone}</span>
                  </div>
                  <button
                    onClick={() => navigator.clipboard.writeText(business.phone!)}
                    className="text-brand-500 text-xs font-bold"
                  >
                    Copiar
                  </button>
                </div>
              )}
              {business.website && (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 text-sm">
                    <Globe className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <span className="text-brand-500 truncate">{business.website}</span>
                  </div>
                  <a href={business.website} target="_blank" className="text-brand-500 text-xs font-bold">
                    Visitar
                  </a>
                </div>
              )}
            </div>

            {/* Schedule */}
            {business.schedule && Object.keys(business.schedule).length > 0 && (
              <div className="bg-white rounded-2xl p-4">
                <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-gray-400" />
                  Horarios
                </h3>
                <div className="space-y-2">
                  {Object.entries(business.schedule as Record<string, any>).map(([day, schedule]) => (
                    <div key={day} className="flex items-center justify-between text-sm">
                      <span className="text-gray-600 font-medium">{DAY_LABELS[day]}</span>
                      {schedule?.closed ? (
                        <span className="text-red-500 font-semibold">Cerrado</span>
                      ) : schedule ? (
                        <span className="text-gray-800 font-semibold">{schedule.open} - {schedule.close} hs</span>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tags */}
            {business.tags?.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {business.tags.map((tag) => (
                  <span key={tag} className="bg-brand-50 text-brand-600 text-xs font-semibold px-3 py-1.5 rounded-full">
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* PROMOTIONS TAB */}
        {activeTab === 'promos' && (
          <div className="space-y-3">
            {promotions.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                <Tag className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p className="font-semibold">Sin promociones activas</p>
              </div>
            ) : (
              promotions.map((promo) => (
                <div key={promo.id} className="bg-white rounded-2xl overflow-hidden shadow-card">
                  {promo.image_url && (
                    <div className="relative h-40">
                      <Image src={promo.image_url} alt={promo.title} fill className="object-cover" />
                      <div className="absolute top-3 left-3">
                        <span className="discount-badge bg-brand-500">
                          {getDiscountLabel(promo.discount_type, promo.discount_value)}
                        </span>
                      </div>
                    </div>
                  )}
                  <div className="p-4">
                    {!promo.image_url && (
                      <span className="discount-badge bg-brand-500 inline-block mb-2">
                        {getDiscountLabel(promo.discount_type, promo.discount_value)}
                      </span>
                    )}
                    <h3 className="font-bold text-gray-900">{promo.title}</h3>
                    <p className="text-gray-600 text-sm mt-1">{promo.description}</p>
                    <div className="flex items-center gap-1 mt-2 text-xs text-gray-400">
                      <span>🗓</span>
                      <span>Hasta {new Date(promo.valid_until).toLocaleDateString('es-AR', { day: 'numeric', month: 'long' })}</span>
                    </div>
                    {promo.terms && (
                      <p className="text-xs text-gray-400 mt-1 italic">{promo.terms}</p>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* GALLERY TAB */}
        {activeTab === 'galeria' && (
          <div>
            {media.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                <Images className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p className="font-semibold">Sin galería disponible</p>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-1">
                {media.map((item, i) => (
                  <div key={item.id} className={cn('relative bg-gray-100 overflow-hidden rounded-xl', i === 0 ? 'col-span-2 row-span-2 aspect-square' : 'aspect-square')}>
                    <Image src={item.url} alt={item.caption || ''} fill className="object-cover" />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* REVIEWS TAB */}
        {activeTab === 'opiniones' && (
          <div className="space-y-4">
            {/* Rating summary */}
            <div className="bg-white rounded-2xl p-4 flex items-center gap-4">
              <div className="text-center">
                <div className="font-display font-black text-5xl text-gray-900">{business.rating_avg.toFixed(1)}</div>
                <div className="flex justify-center mt-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} className={cn('w-4 h-4', s <= Math.round(business.rating_avg) ? 'fill-amber-400 text-amber-400' : 'text-gray-200')} />
                  ))}
                </div>
                <p className="text-xs text-gray-400 mt-1">{business.rating_count} reseñas</p>
              </div>
              <div className="flex-1 space-y-1">
                {[5, 4, 3, 2, 1].map((n) => {
                  const count = reviews.filter(r => r.rating === n).length
                  const pct = reviews.length > 0 ? (count / reviews.length) * 100 : 0
                  return (
                    <div key={n} className="flex items-center gap-2">
                      <span className="text-xs text-gray-500 w-3">{n}</span>
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      <div className="flex-1 bg-gray-100 rounded-full h-1.5">
                        <div className="bg-amber-400 h-1.5 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-xs text-gray-400 w-4">{count}</span>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Reviews list */}
            {reviews.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <Star className="w-10 h-10 mx-auto mb-2 opacity-30" />
                <p className="font-semibold text-sm">Sé el primero en opinar</p>
              </div>
            ) : (
              reviews.map((review) => (
                <div key={review.id} className="bg-white rounded-2xl p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-full bg-brand-100 flex items-center justify-center font-bold text-brand-600 text-sm flex-shrink-0">
                      {review.profile?.full_name?.[0] || 'U'}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-gray-900 text-sm">{review.profile?.full_name || 'Usuario'}</span>
                        <span className="text-xs text-gray-400">{timeAgo(review.created_at)}</span>
                      </div>
                      <div className="flex mt-0.5 mb-2">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star key={s} className={cn('w-3.5 h-3.5', s <= review.rating ? 'fill-amber-400 text-amber-400' : 'text-gray-200')} />
                        ))}
                      </div>
                      {review.comment && <p className="text-gray-600 text-sm">{review.comment}</p>}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  )
}

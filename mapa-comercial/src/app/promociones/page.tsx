export const dynamic = 'force-dynamic'
// src/app/promociones/page.tsx
'use client'
import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Tag, ChevronRight } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import BottomNav from '@/components/shared/BottomNav'
import PageHeader from '@/components/shared/PageHeader'
import { CATEGORY_MAP, CATEGORIES } from '@/types'
import { getDiscountLabel } from '@/lib/utils'
import type { Category } from '@/types'

export default function PromocionesPage() {
  const [promotions, setPromotions] = useState<any[]>([])
  const [activeCategory, setActiveCategory] = useState<Category | 'all'>('all')
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => { loadPromos() }, [activeCategory])

  async function loadPromos() {
    setLoading(true)
    let query = supabase
      .from('promotions')
      .select('*, business:businesses(*)')
      .eq('is_active', true)
      .gte('valid_until', new Date().toISOString())
      .order('created_at', { ascending: false })

    if (activeCategory !== 'all') {
      query = query.eq('business.category', activeCategory)
    }

    const { data } = await query
    const filtered = activeCategory !== 'all'
      ? (data || []).filter(p => p.business?.category === activeCategory)
      : data || []
    setPromotions(filtered)
    setLoading(false)
  }

  const DISCOUNT_COLORS: Record<string, string> = {
    percentage: '#7c3aed',
    fixed: '#d97706',
    '2x1': '#7c3aed',
    custom: '#059669',
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <header className="bg-white border-b border-gray-100 px-4 py-3 sticky top-0 z-10">
        <div className="max-w-lg mx-auto">
          <h1 className="font-display font-black text-gray-900 text-lg mb-3">Promociones</h1>
          <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-0.5">
            <button
              onClick={() => setActiveCategory('all')}
              className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${activeCategory === 'all' ? 'bg-brand-500 text-white' : 'bg-gray-100 text-gray-600'}`}
            >
              Todas
            </button>
            {CATEGORIES.map(cat => (
              <button
                key={cat.key}
                onClick={() => setActiveCategory(cat.key)}
                className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${activeCategory === cat.key ? 'text-white' : 'bg-gray-100 text-gray-600'}`}
                style={activeCategory === cat.key ? { background: cat.color } : {}}
              >
                {cat.icon} {cat.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-5 space-y-4">
        {loading ? (
          Array(4).fill(0).map((_, i) => <div key={i} className="h-48 bg-gray-100 rounded-2xl skeleton" />)
        ) : promotions.length === 0 ? (
          <div className="text-center py-16">
            <Tag className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <h3 className="font-bold text-gray-600">Sin promociones en esta categoría</h3>
          </div>
        ) : (
          promotions.map((promo) => {
            const cat = promo.business ? CATEGORY_MAP[promo.business.category as Category] : null
            const discountColor = DISCOUNT_COLORS[promo.discount_type] || '#7c3aed'
            return (
              <Link key={promo.id} href={`/comercio/${promo.business?.slug}`}>
                <div className="bg-white rounded-2xl overflow-hidden shadow-card card-hover">
                  <div className="relative h-44">
                    {promo.image_url ? (
                      <Image src={promo.image_url} alt={promo.title} fill className="object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center" style={{ background: cat?.bgColor || '#f3f0ff' }}>
                        <span className="text-5xl">{cat?.icon || '🏷️'}</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                    <div className="absolute top-3 left-3">
                      <span className="font-display font-black text-white text-sm px-3 py-1.5 rounded-xl"
                        style={{ background: discountColor }}>
                        {getDiscountLabel(promo.discount_type, promo.discount_value)}
                      </span>
                    </div>
                    {promo.business && (
                      <div className="absolute bottom-3 left-3 flex items-center gap-2">
                        {promo.business.logo_url && (
                          <div className="w-7 h-7 rounded-full overflow-hidden border-2 border-white bg-white">
                            <Image src={promo.business.logo_url} alt="" width={28} height={28} className="object-cover" />
                          </div>
                        )}
                        <div>
                          <p className="text-white font-bold text-xs">{promo.business.name}</p>
                          <p className="text-white/70 text-[10px]">{cat?.label}</p>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-gray-900">{promo.title}</h3>
                    <p className="text-sm text-gray-500 mt-1">{promo.description}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-gray-400">
                        🗓 Hasta {new Date(promo.valid_until).toLocaleDateString('es-AR', { day: 'numeric', month: 'long' })}
                      </span>
                      <span className="text-brand-500 text-xs font-bold flex items-center gap-0.5">
                        Ver local <ChevronRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            )
          })
        )}
      </div>

      <BottomNav />
    </div>
  )
}

export const dynamic = 'force-dynamic'
// src/app/categoria/[slug]/page.tsx
'use client'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import BusinessCard from '@/components/business/BusinessCard'
import BottomNav from '@/components/shared/BottomNav'
import { CATEGORIES, CATEGORY_MAP } from '@/types'
import type { Business, Category } from '@/types'

export default function CategoryPage() {
  const { slug } = useParams<{ slug: string }>()
  const [businesses, setBusinesses] = useState<Business[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  const cat = CATEGORY_MAP[slug as Category]

  useEffect(() => {
    if (!slug) return
    supabase.from('businesses').select('*')
      .eq('status', 'activo').eq('category', slug)
      .order('is_featured', { ascending: false })
      .order('rating_avg', { ascending: false })
      .then(({ data }) => { setBusinesses(data || []); setLoading(false) })
  }, [slug])

  if (!cat) return <div className="min-h-screen flex items-center justify-center text-gray-400">Categoría no encontrada</div>

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Header with category color */}
      <div className="relative overflow-hidden" style={{ background: `linear-gradient(135deg, ${cat.color}, ${cat.color}99)` }}>
        <div className="px-4 pt-safe pt-4 pb-8 max-w-lg mx-auto">
          <div className="flex items-center gap-3 mb-4">
            <Link href="/" className="w-9 h-9 flex items-center justify-center rounded-xl bg-white/20 text-white">
              <ArrowLeft className="w-5 h-5" />
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center text-4xl">
              {cat.icon}
            </div>
            <div>
              <h1 className="font-display font-black text-white text-2xl">{cat.label}</h1>
              <p className="text-white/70 text-sm">{businesses.length} comercios</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 -mt-4 space-y-3">
        {loading ? (
          Array(4).fill(0).map((_, i) => <div key={i} className="h-24 bg-white rounded-2xl skeleton" />)
        ) : businesses.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow-card mt-4">
            <span className="text-5xl">{cat.icon}</span>
            <h3 className="font-bold text-gray-600 mt-3 mb-1">Sin comercios aún</h3>
            <p className="text-sm text-gray-400">No hay comercios en esta categoría todavía</p>
          </div>
        ) : (
          businesses.map(b => <BusinessCard key={b.id} business={b} variant="horizontal" />)
        )}
      </div>

      <BottomNav />
    </div>
  )
}

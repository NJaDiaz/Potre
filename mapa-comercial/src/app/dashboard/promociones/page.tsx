export const dynamic = 'force-dynamic'
// src/app/dashboard/promociones/page.tsx
'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Plus, Tag, Trash2, Edit2, ToggleLeft, ToggleRight } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/hooks/useAuth'
import { getDiscountLabel } from '@/lib/utils'
import { toast } from 'sonner'
import type { Promotion, Business } from '@/types'

export default function PromocionesPage() {
  const { profile } = useAuth()
  const [promotions, setPromotions] = useState<Promotion[]>([])
  const [business, setBusiness] = useState<Business | null>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => { loadData() }, [profile])

  async function loadData() {
    if (!profile) return
    const { data: biz } = await supabase.from('businesses').select('*').eq('owner_id', profile.id).single()
    if (!biz) { setLoading(false); return }
    setBusiness(biz)
    const { data } = await supabase.from('promotions').select('*').eq('business_id', biz.id).order('created_at', { ascending: false })
    setPromotions(data || [])
    setLoading(false)
  }

  const toggleActive = async (promo: Promotion) => {
    await supabase.from('promotions').update({ is_active: !promo.is_active }).eq('id', promo.id)
    setPromotions(prev => prev.map(p => p.id === promo.id ? { ...p, is_active: !p.is_active } : p))
    toast.success(promo.is_active ? 'Promoción pausada' : 'Promoción activada')
  }

  const deletePromo = async (id: string) => {
    if (!confirm('¿Eliminar esta promoción?')) return
    await supabase.from('promotions').delete().eq('id', id)
    setPromotions(prev => prev.filter(p => p.id !== id))
    toast.success('Promoción eliminada')
  }

  const isExpired = (promo: Promotion) => new Date(promo.valid_until) < new Date()

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 px-4 py-3">
        <div className="flex items-center justify-between max-w-lg mx-auto">
          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="w-9 h-9 flex items-center justify-center rounded-xl text-gray-600 hover:bg-gray-100">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="font-display font-bold text-gray-900">Mis Promociones</h1>
          </div>
          <Link href="/dashboard/promociones/nueva" className="flex items-center gap-1.5 bg-brand-500 text-white font-bold text-sm px-3 py-2 rounded-xl shadow-brand">
            <Plus className="w-4 h-4" />
            Nueva
          </Link>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-5 space-y-3">
        {loading ? (
          Array(3).fill(0).map((_, i) => <div key={i} className="h-24 bg-gray-100 rounded-2xl skeleton" />)
        ) : promotions.length === 0 ? (
          <div className="text-center py-16">
            <Tag className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <h3 className="font-bold text-gray-700 mb-1">Sin promociones</h3>
            <p className="text-sm text-gray-400 mb-5">Creá tu primera promoción para atraer más clientes</p>
            <Link href="/dashboard/promociones/nueva" className="bg-brand-500 text-white font-bold px-5 py-3 rounded-2xl shadow-brand text-sm">
              Crear promoción
            </Link>
          </div>
        ) : (
          promotions.map((promo) => {
            const expired = isExpired(promo)
            return (
              <div key={promo.id} className="bg-white rounded-2xl p-4 shadow-card">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className="w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Tag className="w-5 h-5 text-brand-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-gray-900 text-sm">{promo.title}</span>
                        <span className="bg-brand-100 text-brand-700 text-[10px] font-bold px-2 py-0.5 rounded-lg">
                          {getDiscountLabel(promo.discount_type, promo.discount_value)}
                        </span>
                        {expired && <span className="bg-red-100 text-red-600 text-[10px] font-bold px-2 py-0.5 rounded-lg">Vencida</span>}
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5 truncate">{promo.description}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        {new Date(promo.valid_from).toLocaleDateString('es-AR', { day: 'numeric', month: 'short' })} →{' '}
                        {new Date(promo.valid_until).toLocaleDateString('es-AR', { day: 'numeric', month: 'short' })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button onClick={() => toggleActive(promo)} className="p-1.5 text-gray-400 hover:text-brand-500">
                      {promo.is_active ? <ToggleRight className="w-5 h-5 text-brand-500" /> : <ToggleLeft className="w-5 h-5" />}
                    </button>
                    <Link href={`/dashboard/promociones/${promo.id}`} className="p-1.5 text-gray-400 hover:text-brand-500">
                      <Edit2 className="w-4 h-4" />
                    </Link>
                    <button onClick={() => deletePromo(promo.id)} className="p-1.5 text-gray-400 hover:text-red-500">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

export const dynamic = 'force-dynamic'
// src/app/dashboard/page.tsx
'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  BarChart2, Eye, MessageCircle, Phone, Tag, CalendarDays,
  ChevronRight, Star, Settings,
  CheckCircle, Clock, AlertCircle, Store
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/hooks/useAuth'
import { useRouter } from 'next/navigation'
import type { Business, VisitStat, Promotion } from '@/types'

export default function DashboardPage() {
  const { profile, isAuthenticated, isBusiness } = useAuth()
  const [business, setBusiness] = useState<Business | null>(null)
  const [stats, setStats] = useState<VisitStat[]>([])
  const [promotions, setPromotions] = useState<Promotion[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    if (!isAuthenticated) { router.push('/auth/login'); return }
    if (!isBusiness) { router.push('/app'); return }
    loadData()
  }, [isAuthenticated, isBusiness])

  async function loadData() {
    setLoading(true)
    const { data: biz } = await supabase
      .from('businesses')
      .select('*')
      .eq('owner_id', profile!.id)
      .single()

    if (biz) {
      setBusiness(biz)
      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

      const [statsRes, promosRes] = await Promise.all([
        supabase.from('visit_stats').select('*').eq('business_id', biz.id)
          .gte('date', thirtyDaysAgo.toISOString().split('T')[0])
          .order('date', { ascending: false }),
        supabase.from('promotions').select('*').eq('business_id', biz.id)
          .order('created_at', { ascending: false }),
      ])
      setStats(statsRes.data || [])
      setPromotions(promosRes.data || [])
    }
    setLoading(false)
  }

  const totalVisits = stats.reduce((a, s) => a + s.visits, 0)
  const totalWhatsApp = stats.reduce((a, s) => a + s.whatsapp_clicks, 0)
  const totalCalls = stats.reduce((a, s) => a + s.calls, 0)
  const activePromos = promotions.filter(p => p.is_active && new Date(p.valid_until) > new Date())

  const statusConfig = {
    pendiente: { label: 'Pendiente de aprobación', color: 'text-amber-600', bg: 'bg-amber-50', icon: Clock },
    activo: { label: 'Perfil activo', color: 'text-emerald-600', bg: 'bg-emerald-50', icon: CheckCircle },
    suspendido: { label: 'Perfil suspendido', color: 'text-red-600', bg: 'bg-red-50', icon: AlertCircle },
    inactivo: { label: 'Perfil inactivo', color: 'text-gray-600', bg: 'bg-gray-50', icon: AlertCircle },
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-3 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-gray-500 text-sm">Cargando tu panel...</p>
        </div>
      </div>
    )
  }

  if (!business) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-6 text-center">
        <div className="w-16 h-16 bg-brand-50 rounded-2xl flex items-center justify-center mb-4">
          <Store className="w-8 h-8 text-brand-300" />
        </div>
        <h2 className="font-display font-bold text-xl text-gray-900 mb-2">Sin comercio asignado</h2>
        <p className="text-gray-500 text-sm mb-2">Tu cuenta aún no tiene un comercio vinculado.</p>
        <p className="text-gray-400 text-sm">Contactá al administrador del Centro Comercial para que configure tu perfil.</p>
      </div>
    )
  }

  const status = statusConfig[business.status]
  const StatusIcon = status.icon

  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 px-4 py-4">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-400 font-semibold">Panel de</p>
            <h1 className="font-display font-black text-gray-900 text-lg">{business.name}</h1>
          </div>
          <div className="flex gap-2">
            <Link href="/dashboard/configuracion" className="w-9 h-9 flex items-center justify-center rounded-xl bg-gray-100 text-gray-600">
              <Settings className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-5 space-y-5">

        {/* Status banner */}
        <div className={`flex items-center gap-3 p-3.5 rounded-2xl ${status.bg}`}>
          <StatusIcon className={`w-5 h-5 ${status.color} flex-shrink-0`} />
          <div className="flex-1">
            <p className={`text-sm font-bold ${status.color}`}>{status.label}</p>
            {business.status === 'pendiente' && (
              <p className="text-xs text-amber-500 mt-0.5">Revisaremos tu solicitud en 24-48hs</p>
            )}
          </div>
          {business.status === 'activo' && (
            <Link href={`/comercio/${business.slug}`} className="text-emerald-600 text-xs font-bold flex items-center gap-1">
              Ver <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>

        {/* Stats grid */}
        <div>
          <h2 className="font-display font-bold text-gray-900 mb-3">Últimos 30 días</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Visitas al perfil', value: totalVisits, icon: Eye, color: 'text-brand-500', bg: 'bg-brand-50' },
              { label: 'Clicks WhatsApp', value: totalWhatsApp, icon: MessageCircle, color: 'text-emerald-500', bg: 'bg-emerald-50' },
              { label: 'Llamadas', value: totalCalls, icon: Phone, color: 'text-blue-500', bg: 'bg-blue-50' },
              { label: 'Rating promedio', value: business.rating_avg.toFixed(1), icon: Star, color: 'text-amber-500', bg: 'bg-amber-50' },
            ].map(({ label, value, icon: Icon, color, bg }) => (
              <div key={label} className="bg-white rounded-2xl p-4 shadow-card">
                <div className={`w-9 h-9 rounded-xl ${bg} flex items-center justify-center mb-3`}>
                  <Icon className={`w-5 h-5 ${color}`} />
                </div>
                <div className="font-display font-black text-2xl text-gray-900">{value}</div>
                <div className="text-xs text-gray-500 mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick actions */}
        <div>
          <h2 className="font-display font-bold text-gray-900 mb-3">Acciones rápidas</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { href: '/dashboard/promociones/nueva', label: 'Nueva promoción', icon: Tag, color: 'bg-brand-500' },
              { href: '/dashboard/eventos/nuevo', label: 'Nuevo evento', icon: CalendarDays, color: 'bg-emerald-500' },
              { href: '/dashboard/estadisticas', label: 'Ver estadísticas', icon: BarChart2, color: 'bg-blue-500' },
              { href: '/dashboard/perfil', label: 'Editar perfil', icon: Settings, color: 'bg-gray-500' },
            ].map(({ href, label, icon: Icon, color }) => (
              <Link key={href} href={href}>
                <div className="bg-white rounded-2xl p-4 shadow-card flex items-center gap-3 card-hover">
                  <div className={`w-10 h-10 ${color} rounded-xl flex items-center justify-center flex-shrink-0`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <span className="font-bold text-gray-800 text-sm">{label}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Active promotions */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display font-bold text-gray-900">Mis promociones</h2>
            <Link href="/dashboard/promociones" className="text-brand-500 text-xs font-bold">Ver todas</Link>
          </div>
          {activePromos.length === 0 ? (
            <div className="bg-white rounded-2xl p-6 text-center shadow-card">
              <Tag className="w-8 h-8 text-gray-200 mx-auto mb-2" />
              <p className="text-sm text-gray-500 mb-3">Sin promociones activas</p>
              <Link href="/dashboard/promociones/nueva" className="text-brand-500 text-sm font-bold">
                + Crear primera promoción
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {activePromos.slice(0, 3).map((promo) => (
                <Link key={promo.id} href={`/dashboard/promociones/${promo.id}`}>
                  <div className="bg-white rounded-2xl p-3.5 shadow-card flex items-center gap-3">
                    <div className="w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Tag className="w-5 h-5 text-brand-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-gray-900 text-sm truncate">{promo.title}</p>
                      <p className="text-xs text-gray-400">Hasta {new Date(promo.valid_until).toLocaleDateString('es-AR', { day: 'numeric', month: 'short' })}</p>
                    </div>
                    <span className="bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-lg">Activa</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

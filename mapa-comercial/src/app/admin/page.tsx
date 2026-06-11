export const dynamic = 'force-dynamic'
// src/app/admin/page.tsx
'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Users, Store, Tag, CalendarDays, CheckCircle, Clock, AlertCircle, TrendingUp, Shield } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/hooks/useAuth'

interface AdminStats {
  totalBusinesses: number
  pendingBusinesses: number
  activeBusinesses: number
  totalUsers: number
  totalPromos: number
  totalEvents: number
  totalVisits: number
}

export default function AdminPage() {
  const { isAdmin, isLoading } = useAuth()
  const router = useRouter()
  const supabase = createClient()
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [pendingBusinesses, setPendingBusinesses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isLoading && !isAdmin) { router.push('/'); return }
    if (isAdmin) loadData()
  }, [isAdmin, isLoading])

  async function loadData() {
    const [bizRes, usersRes, promosRes, eventsRes, statsRes] = await Promise.all([
      supabase.from('businesses').select('id, status'),
      supabase.from('profiles').select('id', { count: 'exact', head: true }),
      supabase.from('promotions').select('id', { count: 'exact', head: true }),
      supabase.from('events').select('id', { count: 'exact', head: true }),
      supabase.from('visit_stats').select('visits'),
    ])

    const businesses = bizRes.data || []
    setStats({
      totalBusinesses: businesses.length,
      pendingBusinesses: businesses.filter(b => b.status === 'pendiente').length,
      activeBusinesses: businesses.filter(b => b.status === 'activo').length,
      totalUsers: usersRes.count || 0,
      totalPromos: promosRes.count || 0,
      totalEvents: eventsRes.count || 0,
      totalVisits: (statsRes.data || []).reduce((a, s) => a + s.visits, 0),
    })

    const { data: pending } = await supabase
      .from('businesses')
      .select('*, owner:profiles(full_name, email)')
      .eq('status', 'pendiente')
      .order('created_at', { ascending: false })
      .limit(5)
    setPendingBusinesses(pending || [])
    setLoading(false)
  }

  const approveBusinesses = async (id: string) => {
    await supabase.from('businesses').update({ status: 'activo' }).eq('id', id)
    await supabase.from('profiles').update({ role: 'comercio' }).eq('id',
      pendingBusinesses.find(b => b.id === id)?.owner_id
    )
    setPendingBusinesses(prev => prev.filter(b => b.id !== id))
    setStats(prev => prev ? { ...prev, pendingBusinesses: prev.pendingBusinesses - 1, activeBusinesses: prev.activeBusinesses + 1 } : prev)
  }

  const rejectBusiness = async (id: string) => {
    await supabase.from('businesses').update({ status: 'suspendido' }).eq('id', id)
    setPendingBusinesses(prev => prev.filter(b => b.id !== id))
    setStats(prev => prev ? { ...prev, pendingBusinesses: prev.pendingBusinesses - 1 } : prev)
  }

  if (isLoading || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 px-4 py-4">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <div className="w-9 h-9 bg-brand-500 rounded-xl flex items-center justify-center">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-display font-black text-gray-900">Panel de Admin</h1>
            <p className="text-xs text-gray-400">Potrero de los Funes</p>
          </div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-5 space-y-6">

        {/* Stats grid */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Comercios', value: stats.totalBusinesses, icon: Store, color: 'text-brand-500', bg: 'bg-brand-50' },
              { label: 'Pendientes', value: stats.pendingBusinesses, icon: Clock, color: 'text-amber-500', bg: 'bg-amber-50' },
              { label: 'Usuarios', value: stats.totalUsers, icon: Users, color: 'text-blue-500', bg: 'bg-blue-50' },
              { label: 'Total visitas', value: stats.totalVisits, icon: TrendingUp, color: 'text-emerald-500', bg: 'bg-emerald-50' },
            ].map(({ label, value, icon: Icon, color, bg }) => (
              <div key={label} className="bg-white rounded-2xl p-4 shadow-card">
                <div className={`w-9 h-9 ${bg} rounded-xl flex items-center justify-center mb-2`}>
                  <Icon className={`w-5 h-5 ${color}`} />
                </div>
                <div className="font-display font-black text-2xl text-gray-900">{value}</div>
                <div className="text-xs text-gray-500">{label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Admin nav */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { href: '/admin/comercios', label: 'Gestionar comercios', icon: Store, desc: 'Ver, aprobar, editar' },
            { href: '/admin/usuarios', label: 'Usuarios', icon: Users, desc: 'Gestionar roles' },
            { href: '/admin/eventos', label: 'Eventos', icon: CalendarDays, desc: 'Crear y moderar' },
            { href: '/admin/banners', label: 'Banners home', icon: Tag, desc: 'Slides de inicio' },
          ].map(({ href, label, icon: Icon, desc }) => (
            <Link key={href} href={href}>
              <div className="bg-white rounded-2xl p-4 shadow-card card-hover h-full">
                <Icon className="w-6 h-6 text-brand-500 mb-2" />
                <p className="font-bold text-gray-900 text-sm">{label}</p>
                <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
              </div>
            </Link>
          ))}
        </div>

        {/* Pending businesses */}
        {pendingBusinesses.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Clock className="w-5 h-5 text-amber-500" />
              <h2 className="font-display font-bold text-gray-900">Solicitudes pendientes</h2>
              <span className="bg-amber-100 text-amber-700 text-xs font-bold px-2 py-0.5 rounded-full">{pendingBusinesses.length}</span>
            </div>
            <div className="space-y-3">
              {pendingBusinesses.map((biz) => (
                <div key={biz.id} className="bg-white rounded-2xl p-4 shadow-card">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                      <h3 className="font-bold text-gray-900">{biz.name}</h3>
                      <p className="text-xs text-gray-500">{biz.category} · {biz.address}</p>
                      <p className="text-xs text-gray-400">{biz.owner?.full_name} · {biz.owner?.email}</p>
                    </div>
                    <span className="bg-amber-100 text-amber-700 text-[10px] font-bold px-2 py-0.5 rounded-lg flex-shrink-0">Pendiente</span>
                  </div>
                  {biz.short_description && (
                    <p className="text-xs text-gray-500 mb-3 bg-gray-50 rounded-lg p-2">{biz.short_description}</p>
                  )}
                  <div className="flex gap-2">
                    <button
                      onClick={() => approveBusinesses(biz.id)}
                      className="flex-1 bg-emerald-500 text-white font-bold py-2.5 rounded-xl text-sm flex items-center justify-center gap-1.5"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Aprobar
                    </button>
                    <button
                      onClick={() => rejectBusiness(biz.id)}
                      className="flex-1 bg-red-50 text-red-600 font-bold py-2.5 rounded-xl text-sm flex items-center justify-center gap-1.5"
                    >
                      <AlertCircle className="w-4 h-4" />
                      Rechazar
                    </button>
                    <Link
                      href={`/admin/comercios/${biz.id}`}
                      className="w-10 h-10 bg-gray-100 text-gray-600 rounded-xl flex items-center justify-center"
                    >
                      →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {pendingBusinesses.length === 0 && (
          <div className="bg-emerald-50 rounded-2xl p-4 flex items-center gap-3">
            <CheckCircle className="w-6 h-6 text-emerald-500" />
            <div>
              <p className="font-bold text-emerald-800 text-sm">Todo al día</p>
              <p className="text-xs text-emerald-600">No hay solicitudes pendientes</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

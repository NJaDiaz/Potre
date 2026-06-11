export const dynamic = 'force-dynamic'
// src/app/dashboard/estadisticas/page.tsx
'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Eye, MessageCircle, Phone, Map, TrendingUp } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/hooks/useAuth'
import type { VisitStat } from '@/types'

function SimpleBarChart({ data, color }: { data: { label: string; value: number }[]; color: string }) {
  const max = Math.max(...data.map(d => d.value), 1)
  return (
    <div className="flex items-end gap-1 h-24">
      {data.map((d, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1">
          <div
            className="w-full rounded-t-md transition-all"
            style={{
              height: `${(d.value / max) * 80}px`,
              minHeight: d.value > 0 ? '4px' : '0',
              background: color,
              opacity: 0.85,
            }}
          />
          <span className="text-[9px] text-gray-400 font-medium">{d.label}</span>
        </div>
      ))}
    </div>
  )
}

export default function EstadisticasPage() {
  const { profile } = useAuth()
  const [stats, setStats] = useState<VisitStat[]>([])
  const [period, setPeriod] = useState<7 | 30>(30)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => { loadStats() }, [profile, period])

  async function loadStats() {
    if (!profile) return
    setLoading(true)
    const { data: biz } = await supabase.from('businesses').select('id').eq('owner_id', profile.id).single()
    if (!biz) { setLoading(false); return }

    const from = new Date()
    from.setDate(from.getDate() - period)

    const { data } = await supabase
      .from('visit_stats')
      .select('*')
      .eq('business_id', biz.id)
      .gte('date', from.toISOString().split('T')[0])
      .order('date', { ascending: true })

    setStats(data || [])
    setLoading(false)
  }

  const total = (key: keyof VisitStat) => stats.reduce((a, s) => a + (s[key] as number || 0), 0)

  const chartData = stats.slice(-14).map(s => ({
    label: new Date(s.date).toLocaleDateString('es-AR', { day: 'numeric', month: 'numeric' }).replace('/', '/'),
    value: s.visits,
  }))

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 px-4 py-3">
        <div className="flex items-center gap-3 max-w-lg mx-auto">
          <Link href="/dashboard" className="w-9 h-9 flex items-center justify-center rounded-xl text-gray-600 hover:bg-gray-100">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="font-display font-bold text-gray-900">Estadísticas</h1>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-5 space-y-5">
        {/* Period selector */}
        <div className="bg-gray-100 rounded-2xl p-1 flex">
          {([7, 30] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${period === p ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'}`}
            >
              Últimos {p} días
            </button>
          ))}
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Visitas', value: total('visits'), icon: Eye, color: 'text-brand-500', bg: 'bg-brand-50' },
            { label: 'WhatsApp', value: total('whatsapp_clicks'), icon: MessageCircle, color: 'text-emerald-500', bg: 'bg-emerald-50' },
            { label: 'Llamadas', value: total('calls'), icon: Phone, color: 'text-blue-500', bg: 'bg-blue-50' },
            { label: 'Vistas mapa', value: total('map_views'), icon: Map, color: 'text-orange-500', bg: 'bg-orange-50' },
          ].map(({ label, value, icon: Icon, color, bg }) => (
            <div key={label} className="bg-white rounded-2xl p-4 shadow-card">
              <div className={`w-9 h-9 ${bg} rounded-xl flex items-center justify-center mb-2`}>
                <Icon className={`w-5 h-5 ${color}`} />
              </div>
              <div className="font-display font-black text-2xl text-gray-900">{loading ? '—' : value}</div>
              <div className="text-xs text-gray-500">{label}</div>
            </div>
          ))}
        </div>

        {/* Chart */}
        <div className="bg-white rounded-2xl p-4 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-gray-900">Visitas al perfil</h3>
              <p className="text-xs text-gray-400">Últimos 14 días</p>
            </div>
            <TrendingUp className="w-5 h-5 text-brand-500" />
          </div>
          {loading ? (
            <div className="h-24 bg-gray-100 rounded-xl skeleton" />
          ) : chartData.length === 0 ? (
            <div className="h-24 flex items-center justify-center text-gray-400 text-sm">Sin datos aún</div>
          ) : (
            <SimpleBarChart data={chartData} color="#7c3aed" />
          )}
        </div>

        {/* Detail table */}
        <div className="bg-white rounded-2xl p-4 shadow-card">
          <h3 className="font-bold text-gray-900 mb-3">Detalle por día</h3>
          {loading ? (
            <div className="space-y-2">
              {Array(5).fill(0).map((_, i) => <div key={i} className="h-8 bg-gray-100 rounded-lg skeleton" />)}
            </div>
          ) : stats.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">Sin datos para este período</p>
          ) : (
            <div className="space-y-1">
              <div className="grid grid-cols-5 text-[10px] font-bold text-gray-400 uppercase tracking-wide pb-2 border-b border-gray-100">
                <span className="col-span-2">Fecha</span>
                <span className="text-center">Visitas</span>
                <span className="text-center">WA</span>
                <span className="text-center">Tel</span>
              </div>
              {[...stats].reverse().slice(0, 10).map((s) => (
                <div key={s.id} className="grid grid-cols-5 text-sm py-1.5 border-b border-gray-50">
                  <span className="col-span-2 text-gray-600 text-xs">
                    {new Date(s.date).toLocaleDateString('es-AR', { weekday: 'short', day: 'numeric', month: 'short' })}
                  </span>
                  <span className="text-center font-bold text-gray-900">{s.visits}</span>
                  <span className="text-center text-emerald-600 font-semibold">{s.whatsapp_clicks}</span>
                  <span className="text-center text-blue-600 font-semibold">{s.calls}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

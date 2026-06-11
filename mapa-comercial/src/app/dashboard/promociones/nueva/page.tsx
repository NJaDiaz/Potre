export const dynamic = 'force-dynamic'
// src/app/dashboard/promociones/nueva/page.tsx
'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Loader2, Check } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/hooks/useAuth'
import { toast } from 'sonner'

const DISCOUNT_TYPES = [
  { key: 'percentage', label: '% Descuento', example: 'Ej: 20% OFF' },
  { key: 'fixed', label: '$ Monto fijo', example: 'Ej: $500 OFF' },
  { key: '2x1', label: '2x1', example: '2 por el precio de 1' },
  { key: 'custom', label: 'Personalizado', example: 'Ej: Café gratis' },
]

export default function NuevaPromocionPage() {
  const { profile } = useAuth()
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)

  const [form, setForm] = useState({
    title: '',
    description: '',
    discount_type: 'percentage',
    discount_value: '',
    valid_from: new Date().toISOString().split('T')[0],
    valid_until: '',
    terms: '',
    is_active: true,
  })

  const set = (k: string, v: any) => setForm(p => ({ ...p, [k]: v }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const { data: biz } = await supabase.from('businesses').select('id').eq('owner_id', profile!.id).single()
    if (!biz) { toast.error('No se encontró tu comercio'); setLoading(false); return }

    const { error } = await supabase.from('promotions').insert({
      business_id: biz.id,
      title: form.title,
      description: form.description,
      discount_type: form.discount_type,
      discount_value: form.discount_value ? parseFloat(form.discount_value) : null,
      valid_from: form.valid_from,
      valid_until: form.valid_until,
      terms: form.terms || null,
      is_active: form.is_active,
    })

    if (error) {
      toast.error('Error al crear la promoción')
    } else {
      toast.success('¡Promoción creada!')
      router.push('/dashboard/promociones')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 px-4 py-3">
        <div className="flex items-center gap-3 max-w-lg mx-auto">
          <Link href="/dashboard/promociones" className="w-9 h-9 flex items-center justify-center rounded-xl text-gray-600 hover:bg-gray-100">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="font-display font-bold text-gray-900">Nueva Promoción</h1>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="max-w-lg mx-auto px-4 py-5 space-y-5">

        <div className="bg-white rounded-2xl p-4 shadow-card space-y-4">
          <h2 className="font-bold text-gray-900">Información básica</h2>
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5 block">Título de la promoción *</label>
            <input
              required
              value={form.title}
              onChange={e => set('title', e.target.value)}
              placeholder="Ej: 20% OFF en almuerzos"
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5 block">Descripción *</label>
            <textarea
              required
              value={form.description}
              onChange={e => set('description', e.target.value)}
              placeholder="Describí los detalles de la promoción"
              rows={3}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 resize-none"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5 block">Términos y condiciones</label>
            <input
              value={form.terms}
              onChange={e => set('terms', e.target.value)}
              placeholder="Ej: Válido solo con reserva previa"
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-card space-y-4">
          <h2 className="font-bold text-gray-900">Tipo de descuento</h2>
          <div className="grid grid-cols-2 gap-2">
            {DISCOUNT_TYPES.map(({ key, label, example }) => (
              <button
                key={key}
                type="button"
                onClick={() => set('discount_type', key)}
                className={`p-3 rounded-xl border-2 text-left transition-all ${
                  form.discount_type === key ? 'border-brand-500 bg-brand-50' : 'border-gray-100 bg-white'
                }`}
              >
                <p className={`text-sm font-bold ${form.discount_type === key ? 'text-brand-700' : 'text-gray-700'}`}>{label}</p>
                <p className="text-xs text-gray-400 mt-0.5">{example}</p>
              </button>
            ))}
          </div>
          {(form.discount_type === 'percentage' || form.discount_type === 'fixed') && (
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5 block">
                {form.discount_type === 'percentage' ? 'Porcentaje (%)' : 'Monto ($)'}
              </label>
              <input
                type="number"
                value={form.discount_value}
                onChange={e => set('discount_value', e.target.value)}
                placeholder={form.discount_type === 'percentage' ? '20' : '500'}
                min={0}
                max={form.discount_type === 'percentage' ? 100 : undefined}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
              />
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-card space-y-4">
          <h2 className="font-bold text-gray-900">Vigencia</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5 block">Desde *</label>
              <input
                required
                type="date"
                value={form.valid_from}
                onChange={e => set('valid_from', e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5 block">Hasta *</label>
              <input
                required
                type="date"
                value={form.valid_until}
                onChange={e => set('valid_until', e.target.value)}
                min={form.valid_from}
                className="w-full border border-gray-200 rounded-xl px-3 py-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-card flex items-center justify-between">
          <div>
            <p className="font-bold text-gray-900 text-sm">Activar inmediatamente</p>
            <p className="text-xs text-gray-400">La promoción se mostrará desde ahora</p>
          </div>
          <button
            type="button"
            onClick={() => set('is_active', !form.is_active)}
            className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${form.is_active ? 'bg-brand-500' : 'bg-gray-200'}`}
          >
            <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform ${form.is_active ? 'translate-x-6' : 'translate-x-1'}`} />
          </button>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-brand-500 text-white font-display font-bold py-4 rounded-2xl shadow-brand flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Check className="w-5 h-5" />}
          Crear promoción
        </button>
      </form>
    </div>
  )
}

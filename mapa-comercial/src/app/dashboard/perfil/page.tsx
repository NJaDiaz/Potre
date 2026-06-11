export const dynamic = 'force-dynamic'
// src/app/dashboard/perfil/page.tsx
'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Loader2, Check, MapPin } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/hooks/useAuth'
import { toast } from 'sonner'
import { CATEGORIES } from '@/types'
import type { Business } from '@/types'

const DAY_LABELS: Record<string, string> = {
  monday: 'Lunes', tuesday: 'Martes', wednesday: 'Miércoles',
  thursday: 'Jueves', friday: 'Viernes', saturday: 'Sábado', sunday: 'Domingo'
}
const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']

export default function EditProfilePage() {
  const { profile } = useAuth()
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [business, setBusiness] = useState<Business | null>(null)
  const [form, setForm] = useState<Partial<Business>>({})
  const [schedule, setSchedule] = useState<Record<string, any>>({})

  useEffect(() => {
    if (!profile) return
    supabase.from('businesses').select('*').eq('owner_id', profile.id).single()
      .then(({ data }) => {
        if (data) {
          setBusiness(data)
          setForm(data)
          setSchedule(data.schedule || {})
        }
        setLoading(false)
      })
  }, [profile])

  const set = (k: string, v: any) => setForm(p => ({ ...p, [k]: v }))

  const handleSave = async () => {
    if (!business) return
    setSaving(true)
    const { error } = await supabase.from('businesses').update({
      name: form.name,
      short_description: form.short_description,
      description: form.description,
      category: form.category,
      phone: form.phone,
      whatsapp: form.whatsapp,
      website: form.website,
      instagram: form.instagram,
      address: form.address,
      schedule,
      updated_at: new Date().toISOString(),
    }).eq('id', business.id)

    if (error) toast.error('Error al guardar')
    else { toast.success('¡Perfil actualizado!'); router.push('/dashboard') }
    setSaving(false)
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" /></div>
  if (!business) return <div className="min-h-screen flex items-center justify-center"><p className="text-gray-400">No encontrado</p></div>

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 px-4 py-3 sticky top-0 z-10">
        <div className="flex items-center justify-between max-w-lg mx-auto">
          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="w-9 h-9 flex items-center justify-center rounded-xl text-gray-600 hover:bg-gray-100">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="font-display font-bold text-gray-900">Editar perfil</h1>
          </div>
          <button onClick={handleSave} disabled={saving} className="flex items-center gap-1.5 bg-brand-500 text-white font-bold text-sm px-4 py-2 rounded-xl shadow-brand disabled:opacity-60">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
            Guardar
          </button>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-5 space-y-5">

        {/* Info básica */}
        <div className="bg-white rounded-2xl p-4 shadow-card space-y-4">
          <h2 className="font-bold text-gray-900">Información básica</h2>
          {[
            { label: 'Nombre del local', key: 'name', placeholder: 'Nombre' },
            { label: 'Descripción corta', key: 'short_description', placeholder: '100 caracteres máx.' },
          ].map(({ label, key, placeholder }) => (
            <div key={key}>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5 block">{label}</label>
              <input
                value={(form as any)[key] || ''}
                onChange={e => set(key, e.target.value)}
                placeholder={placeholder}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
              />
            </div>
          ))}
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5 block">Descripción completa</label>
            <textarea
              value={form.description || ''}
              onChange={e => set('description', e.target.value)}
              rows={4}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 resize-none"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5 block">Categoría</label>
            <div className="grid grid-cols-2 gap-2">
              {CATEGORIES.map(cat => (
                <button key={cat.key} type="button" onClick={() => set('category', cat.key)}
                  className={`flex items-center gap-2 p-2.5 rounded-xl border-2 text-xs font-semibold transition-all ${form.category === cat.key ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-gray-100 bg-white text-gray-600'}`}>
                  <span>{cat.icon}</span>{cat.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Contacto */}
        <div className="bg-white rounded-2xl p-4 shadow-card space-y-4">
          <h2 className="font-bold text-gray-900">Contacto</h2>
          {[
            { label: 'Teléfono', key: 'phone', placeholder: '266 456-7890', type: 'tel' },
            { label: 'WhatsApp (con código país)', key: 'whatsapp', placeholder: '+5492664567890', type: 'tel' },
            { label: 'Sitio web', key: 'website', placeholder: 'https://...', type: 'url' },
            { label: 'Instagram', key: 'instagram', placeholder: '@milocal', type: 'text' },
          ].map(({ label, key, placeholder, type }) => (
            <div key={key}>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5 block">{label}</label>
              <input
                type={type}
                value={(form as any)[key] || ''}
                onChange={e => set(key, e.target.value)}
                placeholder={placeholder}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
              />
            </div>
          ))}
        </div>

        {/* Dirección */}
        <div className="bg-white rounded-2xl p-4 shadow-card space-y-4">
          <h2 className="font-bold text-gray-900">Ubicación</h2>
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5 block">Dirección</label>
            <input
              value={form.address || ''}
              onChange={e => set('address', e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5 block">Latitud</label>
              <input type="number" step="any" value={form.latitude || ''} onChange={e => set('latitude', parseFloat(e.target.value))}
                className="w-full border border-gray-200 rounded-xl px-3 py-3 text-sm outline-none focus:border-brand-400" />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5 block">Longitud</label>
              <input type="number" step="any" value={form.longitude || ''} onChange={e => set('longitude', parseFloat(e.target.value))}
                className="w-full border border-gray-200 rounded-xl px-3 py-3 text-sm outline-none focus:border-brand-400" />
            </div>
          </div>
          <button
            onClick={() => navigator.geolocation.getCurrentPosition(p => { set('latitude', p.coords.latitude); set('longitude', p.coords.longitude); toast.success('Ubicación actualizada') })}
            className="w-full flex items-center justify-center gap-2 bg-brand-50 text-brand-600 font-bold py-3 rounded-xl text-sm"
          >
            <MapPin className="w-4 h-4" /> Usar mi ubicación actual
          </button>
        </div>

        {/* Horarios */}
        <div className="bg-white rounded-2xl p-4 shadow-card">
          <h2 className="font-bold text-gray-900 mb-4">Horarios de atención</h2>
          <div className="space-y-3">
            {DAYS.map(day => {
              const s = schedule[day] || { open: '09:00', close: '18:00', closed: false }
              return (
                <div key={day} className="flex items-center gap-3">
                  <div className="w-16 flex-shrink-0">
                    <span className="text-xs font-bold text-gray-600">{DAY_LABELS[day].slice(0, 3)}</span>
                  </div>
                  <button
                    onClick={() => setSchedule(p => ({ ...p, [day]: { ...s, closed: !s.closed } }))}
                    className={`w-8 h-4 rounded-full relative transition-colors ${!s.closed ? 'bg-brand-500' : 'bg-gray-200'}`}
                  >
                    <span className={`absolute top-0.5 w-3 h-3 rounded-full bg-white shadow-sm transition-transform ${!s.closed ? 'translate-x-4' : 'translate-x-0.5'}`} />
                  </button>
                  {!s.closed ? (
                    <div className="flex items-center gap-2 flex-1">
                      <input type="time" value={s.open || '09:00'} onChange={e => setSchedule(p => ({ ...p, [day]: { ...s, open: e.target.value } }))}
                        className="flex-1 border border-gray-200 rounded-lg px-2 py-1 text-xs outline-none focus:border-brand-400" />
                      <span className="text-gray-400 text-xs">a</span>
                      <input type="time" value={s.close || '18:00'} onChange={e => setSchedule(p => ({ ...p, [day]: { ...s, close: e.target.value } }))}
                        className="flex-1 border border-gray-200 rounded-lg px-2 py-1 text-xs outline-none focus:border-brand-400" />
                    </div>
                  ) : (
                    <span className="text-xs text-gray-400 font-semibold">Cerrado</span>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        <button onClick={handleSave} disabled={saving}
          className="w-full bg-brand-500 text-white font-display font-bold py-4 rounded-2xl shadow-brand flex items-center justify-center gap-2 disabled:opacity-60">
          {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Check className="w-5 h-5" />}
          Guardar cambios
        </button>
      </div>
    </div>
  )
}

export const dynamic = 'force-dynamic'
// src/app/admin/comercios/page.tsx
'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  ArrowLeft, Search, CheckCircle, XCircle, Star, MapPin,
  Plus, Loader2, X
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { CATEGORIES, CATEGORY_MAP } from '@/types'
import { generateSlug } from '@/lib/utils'
import { toast } from 'sonner'
import type { Business, BusinessStatus, Category } from '@/types'

const STATUS_LABELS: Record<BusinessStatus, string> = {
  pendiente: 'Pendiente', activo: 'Activo', suspendido: 'Suspendido', inactivo: 'Inactivo',
}
const STATUS_COLORS: Record<BusinessStatus, string> = {
  pendiente: 'bg-amber-100 text-amber-700',
  activo: 'bg-emerald-100 text-emerald-700',
  suspendido: 'bg-red-100 text-red-600',
  inactivo: 'bg-gray-100 text-gray-600',
}
const DAYS = ['monday','tuesday','wednesday','thursday','friday','saturday','sunday']
const DAY_LABELS: Record<string, string> = {
  monday:'Lun', tuesday:'Mar', wednesday:'Mié', thursday:'Jue', friday:'Vie', saturday:'Sáb', sunday:'Dom'
}

const EMPTY_FORM = {
  name: '', category: '' as Category, short_description: '', description: '',
  phone: '', whatsapp: '', website: '', instagram: '', email_contact: '',
  address: '', latitude: '-33.1833', longitude: '-66.2167',
  cover_url: '', logo_url: '',
  is_featured: false, is_verified: false,
  owner_email: '',
}

export default function AdminComerciosPage() {
  const [businesses, setBusinesses] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<BusinessStatus | 'all'>('all')
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [schedule, setSchedule] = useState<Record<string, any>>({})
  const supabase = createClient()

  useEffect(() => { loadBusinesses() }, [filterStatus])

  async function loadBusinesses() {
    setLoading(true)
    let query = supabase
      .from('businesses')
      .select('*, owner:profiles(full_name, email)')
      .order('created_at', { ascending: false })
    if (filterStatus !== 'all') query = query.eq('status', filterStatus)
    const { data } = await query
    setBusinesses(data || [])
    setLoading(false)
  }

  const set = (k: string, v: any) => setForm(p => ({ ...p, [k]: v }))

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.category) { toast.error('Elegí una categoría'); return }
    setSaving(true)

    try {
      // 1. Si viene con email de dueño, buscamos o creamos el usuario
      let ownerId: string | null = null
      if (form.owner_email) {
        const { data: existingProfile } = await supabase
          .from('profiles').select('id').eq('email', form.owner_email.trim()).single()
        if (existingProfile) {
          ownerId = existingProfile.id
          // Promovemos a comercio
          await supabase.from('profiles').update({ role: 'comercio' }).eq('id', ownerId)
        } else {
          toast.error('No se encontró ese email. El usuario debe registrarse primero en /auth/login.')
          setSaving(false)
          return
        }
      }

      // 2. Crear el negocio
      const slug = generateSlug(form.name) + '-' + Date.now().toString(36)
      const { error } = await supabase.from('businesses').insert({
        owner_id: ownerId,
        name: form.name.trim(),
        slug,
        category: form.category,
        short_description: form.short_description || null,
        description: form.description || null,
        phone: form.phone || null,
        whatsapp: form.whatsapp || null,
        website: form.website || null,
        instagram: form.instagram?.replace('@', '') || null,
        email: form.email_contact || null,
        address: form.address.trim(),
        city: 'Potrero de los Funes',
        province: 'San Luis',
        latitude: parseFloat(form.latitude),
        longitude: parseFloat(form.longitude),
        cover_url: form.cover_url || null,
        logo_url: form.logo_url || null,
        is_featured: form.is_featured,
        is_verified: form.is_verified,
        status: 'activo',
        schedule: Object.keys(schedule).length > 0 ? schedule : null,
      })

      if (error) throw error
      toast.success(`¡Comercio "${form.name}" creado y activo!`)
      setShowForm(false)
      setForm(EMPTY_FORM)
      setSchedule({})
      loadBusinesses()
    } catch (err: any) {
      toast.error(err.message || 'Error al crear comercio')
    }
    setSaving(false)
  }

  const updateStatus = async (id: string, status: BusinessStatus) => {
    await supabase.from('businesses').update({ status }).eq('id', id)
    setBusinesses(prev => prev.map(b => b.id === id ? { ...b, status } : b))
    toast.success(`Estado: ${STATUS_LABELS[status]}`)
  }

  const toggleFeatured = async (b: any) => {
    await supabase.from('businesses').update({ is_featured: !b.is_featured }).eq('id', b.id)
    setBusinesses(prev => prev.map(x => x.id === b.id ? { ...x, is_featured: !x.is_featured } : x))
    toast.success(b.is_featured ? 'Quitado de destacados' : 'Marcado como destacado')
  }

  const filtered = search
    ? businesses.filter(b =>
        b.name.toLowerCase().includes(search.toLowerCase()) ||
        b.address?.toLowerCase().includes(search.toLowerCase()) ||
        b.owner?.email?.toLowerCase().includes(search.toLowerCase())
      )
    : businesses

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 px-4 py-3 sticky top-0 z-20">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <Link href="/admin" className="w-9 h-9 flex items-center justify-center rounded-xl text-gray-600 hover:bg-gray-100">
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <h1 className="font-display font-bold text-gray-900">Comercios</h1>
              <span className="bg-gray-100 text-gray-600 text-xs font-bold px-2 py-1 rounded-lg">{filtered.length}</span>
            </div>
            <button
              onClick={() => setShowForm(!showForm)}
              className={`flex items-center gap-1.5 font-bold text-sm px-3 py-2 rounded-xl shadow-brand transition-colors ${showForm ? 'bg-gray-200 text-gray-700' : 'bg-brand-500 text-white'}`}
            >
              {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              {showForm ? 'Cancelar' : 'Nuevo comercio'}
            </button>
          </div>
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar..."
                className="w-full bg-gray-100 rounded-xl pl-9 pr-3 py-2.5 text-sm outline-none" />
            </div>
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value as any)}
              className="bg-gray-100 rounded-xl px-3 py-2.5 text-sm font-semibold text-gray-700 outline-none">
              <option value="all">Todos</option>
              <option value="activo">Activos</option>
              <option value="suspendido">Suspendidos</option>
              <option value="inactivo">Inactivos</option>
            </select>
          </div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-4 space-y-4">

        {/* ── FORMULARIO CREAR COMERCIO ── */}
        {showForm && (
          <form onSubmit={handleCreate} className="bg-white rounded-2xl shadow-card overflow-hidden">
            <div className="bg-brand-500 px-5 py-4">
              <h2 className="font-display font-bold text-white text-lg">Nuevo comercio</h2>
              <p className="text-white/70 text-xs mt-0.5">El comercio se crea directamente como activo</p>
            </div>

            <div className="p-5 space-y-5">

              {/* Info básica */}
              <div className="space-y-3">
                <h3 className="font-bold text-gray-700 text-sm uppercase tracking-wide">Información básica</h3>
                <div>
                  <label className="text-xs font-bold text-gray-500 mb-1 block">Nombre del comercio *</label>
                  <input required value={form.name} onChange={e => set('name', e.target.value)}
                    placeholder="Ej: La Costa Restaurante"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100" />
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-500 mb-1 block">Categoría *</label>
                  <div className="grid grid-cols-2 gap-2">
                    {CATEGORIES.map(cat => (
                      <button key={cat.key} type="button" onClick={() => set('category', cat.key)}
                        className={`flex items-center gap-2 p-2.5 rounded-xl border-2 text-xs font-semibold transition-all text-left ${form.category === cat.key ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-gray-100 bg-gray-50 text-gray-600 hover:border-gray-200'}`}>
                        <span className="text-lg">{cat.icon}</span>{cat.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-500 mb-1 block">Descripción corta</label>
                  <input value={form.short_description} onChange={e => set('short_description', e.target.value)}
                    placeholder="Una frase que describa el negocio (máx. 100 caracteres)" maxLength={100}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100" />
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-500 mb-1 block">Descripción completa</label>
                  <textarea value={form.description} onChange={e => set('description', e.target.value)}
                    rows={3} placeholder="Historia del negocio, especialidades, servicios..."
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 resize-none" />
                </div>

                <div className="flex gap-4">
                  <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 cursor-pointer">
                    <input type="checkbox" checked={form.is_featured} onChange={e => set('is_featured', e.target.checked)}
                      className="w-4 h-4 rounded accent-brand-500" />
                    ☆ Destacado
                  </label>
                  <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 cursor-pointer">
                    <input type="checkbox" checked={form.is_verified} onChange={e => set('is_verified', e.target.checked)}
                      className="w-4 h-4 rounded accent-brand-500" />
                    ✓ Verificado
                  </label>
                </div>
              </div>

              {/* Imágenes */}
              <div className="space-y-3 pt-2 border-t border-gray-100">
                <h3 className="font-bold text-gray-700 text-sm uppercase tracking-wide">Imágenes (URLs)</h3>
                <div>
                  <label className="text-xs font-bold text-gray-500 mb-1 block">URL imagen de portada</label>
                  <input value={form.cover_url} onChange={e => set('cover_url', e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100" />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 mb-1 block">URL logo</label>
                  <input value={form.logo_url} onChange={e => set('logo_url', e.target.value)}
                    placeholder="https://..."
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100" />
                </div>
              </div>

              {/* Contacto */}
              <div className="space-y-3 pt-2 border-t border-gray-100">
                <h3 className="font-bold text-gray-700 text-sm uppercase tracking-wide">Contacto</h3>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: 'Teléfono', key: 'phone', placeholder: '266 456-7890' },
                    { label: 'WhatsApp', key: 'whatsapp', placeholder: '+5492664567890' },
                    { label: 'Instagram', key: 'instagram', placeholder: '@milocal' },
                    { label: 'Email del local', key: 'email_contact', placeholder: 'local@email.com' },
                  ].map(({ label, key, placeholder }) => (
                    <div key={key}>
                      <label className="text-xs font-bold text-gray-500 mb-1 block">{label}</label>
                      <input value={(form as any)[key]} onChange={e => set(key, e.target.value)} placeholder={placeholder}
                        className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100" />
                    </div>
                  ))}
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 mb-1 block">Sitio web</label>
                  <input value={form.website} onChange={e => set('website', e.target.value)}
                    placeholder="https://www.milocal.com.ar"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100" />
                </div>
              </div>

              {/* Ubicación */}
              <div className="space-y-3 pt-2 border-t border-gray-100">
                <h3 className="font-bold text-gray-700 text-sm uppercase tracking-wide">Ubicación</h3>
                <div>
                  <label className="text-xs font-bold text-gray-500 mb-1 block">Dirección *</label>
                  <input required value={form.address} onChange={e => set('address', e.target.value)}
                    placeholder="Av. del Lago 450"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-gray-500 mb-1 block">Latitud *</label>
                    <input required value={form.latitude} onChange={e => set('latitude', e.target.value)}
                      placeholder="-33.1833"
                      className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-brand-400 font-mono" />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-500 mb-1 block">Longitud *</label>
                    <input required value={form.longitude} onChange={e => set('longitude', e.target.value)}
                      placeholder="-66.2167"
                      className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-brand-400 font-mono" />
                  </div>
                </div>
                <button type="button"
                  onClick={() => navigator.geolocation?.getCurrentPosition(p => {
                    set('latitude', p.coords.latitude.toFixed(6))
                    set('longitude', p.coords.longitude.toFixed(6))
                    toast.success('Coordenadas obtenidas')
                  })}
                  className="w-full flex items-center justify-center gap-2 bg-brand-50 text-brand-600 font-bold py-2.5 rounded-xl text-sm">
                  <MapPin className="w-4 h-4" /> Usar mi ubicación actual
                </button>
                <p className="text-xs text-gray-400">
                  💡 Tip: buscá el local en <a href="https://maps.google.com" target="_blank" className="text-brand-500 font-semibold">Google Maps</a>, clic derecho → "¿Qué hay aquí?" para copiar las coordenadas exactas.
                </p>
              </div>

              {/* Horarios */}
              <div className="space-y-3 pt-2 border-t border-gray-100">
                <h3 className="font-bold text-gray-700 text-sm uppercase tracking-wide">Horarios (opcional)</h3>
                <div className="space-y-2">
                  {DAYS.map(day => {
                    const s = schedule[day] || { open: '09:00', close: '18:00', closed: false }
                    const isSet = !!schedule[day]
                    return (
                      <div key={day} className="flex items-center gap-3">
                        <span className="w-10 text-xs font-bold text-gray-500">{DAY_LABELS[day]}</span>
                        <button type="button"
                          onClick={() => {
                            if (isSet && s.closed !== false) {
                              setSchedule(p => { const n = {...p}; delete n[day]; return n })
                            } else {
                              setSchedule(p => ({ ...p, [day]: { ...(p[day] || { open:'09:00', close:'18:00' }), closed: !s.closed } }))
                            }
                            if (!isSet) setSchedule(p => ({ ...p, [day]: { open:'09:00', close:'18:00', closed: false } }))
                          }}
                          className={`relative w-8 h-4 rounded-full transition-colors flex-shrink-0 ${isSet && !s.closed ? 'bg-brand-500' : 'bg-gray-200'}`}>
                          <span className={`absolute top-0.5 w-3 h-3 rounded-full bg-white shadow-sm transition-transform ${isSet && !s.closed ? 'translate-x-4' : 'translate-x-0.5'}`} />
                        </button>
                        {isSet && !s.closed ? (
                          <div className="flex items-center gap-2 flex-1">
                            <input type="time" value={s.open} onChange={e => setSchedule(p => ({ ...p, [day]: { ...s, open: e.target.value } }))}
                              className="flex-1 border border-gray-200 rounded-lg px-2 py-1 text-xs outline-none focus:border-brand-400" />
                            <span className="text-gray-400 text-xs">a</span>
                            <input type="time" value={s.close} onChange={e => setSchedule(p => ({ ...p, [day]: { ...s, close: e.target.value } }))}
                              className="flex-1 border border-gray-200 rounded-lg px-2 py-1 text-xs outline-none focus:border-brand-400" />
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400">{isSet && s.closed ? 'Cerrado' : 'Sin configurar'}</span>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Vincular dueño */}
              <div className="space-y-3 pt-2 border-t border-gray-100">
                <h3 className="font-bold text-gray-700 text-sm uppercase tracking-wide">Dueño / Comerciante (opcional)</h3>
                <div>
                  <label className="text-xs font-bold text-gray-500 mb-1 block">Email del dueño</label>
                  <input value={form.owner_email} onChange={e => set('owner_email', e.target.value)}
                    type="email" placeholder="dueno@email.com"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100" />
                  <p className="text-xs text-gray-400 mt-1">Si completás este campo, el dueño tendrá acceso al panel de comerciante. Debe haber creado su cuenta previamente.</p>
                </div>
              </div>

              <button type="submit" disabled={saving}
                className="w-full bg-brand-500 text-white font-display font-bold py-4 rounded-2xl shadow-brand flex items-center justify-center gap-2 disabled:opacity-60 text-base">
                {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
                Crear comercio activo
              </button>
            </div>
          </form>
        )}

        {/* ── LISTA DE COMERCIOS ── */}
        {loading ? (
          Array(4).fill(0).map((_, i) => <div key={i} className="h-28 bg-gray-100 rounded-2xl skeleton" />)
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="font-semibold">Sin resultados</p>
          </div>
        ) : (
          filtered.map((biz) => {
            const cat = CATEGORY_MAP[biz.category as Category]
            return (
              <div key={biz.id} className="bg-white rounded-2xl p-4 shadow-card">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                    style={{ background: cat?.bgColor || '#f3f0ff' }}>
                    {cat?.icon || '🏪'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div>
                        <h3 className="font-bold text-gray-900 text-sm flex items-center gap-1.5">
                          {biz.name}
                          {biz.is_featured && <span className="text-amber-500 text-xs">★</span>}
                          {biz.is_verified && <span className="text-brand-500 text-xs">✓</span>}
                        </h3>
                        <p className="text-xs text-gray-500">{biz.owner?.full_name || 'Sin dueño asignado'} · {biz.owner?.email || ''}</p>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-lg flex-shrink-0 ${STATUS_COLORS[biz.status as BusinessStatus]}`}>
                        {STATUS_LABELS[biz.status as BusinessStatus]}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-gray-400 flex-wrap">
                      <span className="font-medium" style={{ color: cat?.color }}>{cat?.label}</span>
                      <span className="flex items-center gap-0.5"><Star className="w-3 h-3 fill-amber-400 text-amber-400" />{biz.rating_avg?.toFixed(1)}</span>
                      <span>{biz.view_count} vistas</span>
                    </div>
                    <div className="flex items-center gap-1 mt-1">
                      <MapPin className="w-3 h-3 text-gray-300" />
                      <span className="text-xs text-gray-400 truncate">{biz.address}</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 mt-3 flex-wrap">
                  {biz.status !== 'activo' && (
                    <button onClick={() => updateStatus(biz.id, 'activo')}
                      className="flex-1 min-w-[80px] bg-emerald-50 text-emerald-700 font-bold py-2 rounded-xl text-xs flex items-center justify-center gap-1">
                      <CheckCircle className="w-3.5 h-3.5" /> Activar
                    </button>
                  )}
                  {biz.status !== 'suspendido' && (
                    <button onClick={() => updateStatus(biz.id, 'suspendido')}
                      className="flex-1 min-w-[80px] bg-red-50 text-red-600 font-bold py-2 rounded-xl text-xs flex items-center justify-center gap-1">
                      <XCircle className="w-3.5 h-3.5" /> Suspender
                    </button>
                  )}
                  <button onClick={() => toggleFeatured(biz)}
                    className={`flex-1 min-w-[80px] font-bold py-2 rounded-xl text-xs flex items-center justify-center gap-1 ${biz.is_featured ? 'bg-amber-50 text-amber-600' : 'bg-gray-50 text-gray-500'}`}>
                    ★ {biz.is_featured ? 'Quitar' : 'Destacar'}
                  </button>
                  <Link href={`/comercio/${biz.slug}`} target="_blank"
                    className="flex-1 min-w-[80px] bg-brand-50 text-brand-600 font-bold py-2 rounded-xl text-xs text-center">
                    Ver →
                  </Link>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

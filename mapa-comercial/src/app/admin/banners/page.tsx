export const dynamic = 'force-dynamic'
// src/app/admin/banners/page.tsx
'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowLeft, Plus, Trash2, ToggleLeft, ToggleRight, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

export default function AdminBannersPage() {
  const [banners, setBanners] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ title: '', subtitle: '', image_url: '', link_url: '' })
  const supabase = createClient()

  useEffect(() => { loadBanners() }, [])

  async function loadBanners() {
    const { data } = await supabase.from('banners').select('*').order('order_index')
    setBanners(data || [])
    setLoading(false)
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const { error } = await supabase.from('banners').insert({
      title: form.title,
      subtitle: form.subtitle || null,
      image_url: form.image_url,
      link_url: form.link_url || null,
      is_active: true,
      order_index: banners.length,
    })
    if (error) toast.error('Error al crear banner')
    else { toast.success('Banner creado'); setShowForm(false); setForm({ title: '', subtitle: '', image_url: '', link_url: '' }); loadBanners() }
    setSaving(false)
  }

  const toggleBanner = async (b: any) => {
    await supabase.from('banners').update({ is_active: !b.is_active }).eq('id', b.id)
    setBanners(prev => prev.map(x => x.id === b.id ? { ...x, is_active: !x.is_active } : x))
  }

  const deleteBanner = async (id: string) => {
    if (!confirm('¿Eliminar?')) return
    await supabase.from('banners').delete().eq('id', id)
    setBanners(prev => prev.filter(x => x.id !== id))
    toast.success('Banner eliminado')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 px-4 py-3">
        <div className="flex items-center justify-between max-w-2xl mx-auto">
          <div className="flex items-center gap-3">
            <Link href="/admin" className="w-9 h-9 flex items-center justify-center rounded-xl text-gray-600 hover:bg-gray-100"><ArrowLeft className="w-5 h-5" /></Link>
            <h1 className="font-display font-bold text-gray-900">Banners del Home</h1>
          </div>
          <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-1.5 bg-brand-500 text-white font-bold text-sm px-3 py-2 rounded-xl shadow-brand">
            <Plus className="w-4 h-4" /> Nuevo
          </button>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-5 space-y-4">

        {showForm && (
          <form onSubmit={handleCreate} className="bg-white rounded-2xl p-4 shadow-card space-y-4">
            <h2 className="font-bold text-gray-900">Nuevo banner</h2>
            {[
              { label: 'Título', key: 'title', placeholder: 'Descubrí Potrero' },
              { label: 'Subtítulo (opcional)', key: 'subtitle', placeholder: 'Comercios y servicios' },
              { label: 'URL de imagen *', key: 'image_url', placeholder: 'https://images.unsplash.com/...' },
              { label: 'Link al hacer click (opcional)', key: 'link_url', placeholder: '/mapa' },
            ].map(({ label, key, placeholder }) => (
              <div key={key}>
                <label className="text-xs font-bold text-gray-500 uppercase mb-1.5 block">{label}</label>
                <input
                  value={(form as any)[key]}
                  onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                  placeholder={placeholder}
                  required={key === 'title' || key === 'image_url'}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-400"
                />
              </div>
            ))}
            {form.image_url && (
              <div className="relative h-32 rounded-xl overflow-hidden bg-gray-100">
                <Image src={form.image_url} alt="Preview" fill className="object-cover" onError={() => {}} />
              </div>
            )}
            <div className="flex gap-2">
              <button type="button" onClick={() => setShowForm(false)} className="flex-1 bg-gray-100 text-gray-700 font-bold py-3 rounded-xl text-sm">Cancelar</button>
              <button type="submit" disabled={saving} className="flex-1 bg-brand-500 text-white font-bold py-3 rounded-xl text-sm flex items-center justify-center gap-2 disabled:opacity-60">
                {saving && <Loader2 className="w-4 h-4 animate-spin" />} Crear banner
              </button>
            </div>
          </form>
        )}

        {loading ? (
          Array(2).fill(0).map((_, i) => <div key={i} className="h-36 bg-gray-100 rounded-2xl skeleton" />)
        ) : banners.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <p className="font-semibold">Sin banners</p>
          </div>
        ) : (
          banners.map((b) => (
            <div key={b.id} className="bg-white rounded-2xl overflow-hidden shadow-card">
              <div className="relative h-32">
                <Image src={b.image_url} alt={b.title} fill className="object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <div className="absolute bottom-3 left-3">
                  <p className="text-white font-bold text-sm">{b.title}</p>
                  {b.subtitle && <p className="text-white/70 text-xs">{b.subtitle}</p>}
                </div>
                <div className="absolute top-2 right-2">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-lg ${b.is_active ? 'bg-emerald-500 text-white' : 'bg-gray-500 text-white'}`}>
                    {b.is_active ? 'Activo' : 'Oculto'}
                  </span>
                </div>
              </div>
              <div className="p-3 flex gap-2">
                <button onClick={() => toggleBanner(b)} className="flex-1 flex items-center justify-center gap-1 py-2 bg-gray-50 text-gray-600 rounded-xl text-xs font-bold">
                  {b.is_active ? <ToggleRight className="w-4 h-4 text-brand-500" /> : <ToggleLeft className="w-4 h-4" />}
                  {b.is_active ? 'Ocultar' : 'Mostrar'}
                </button>
                <button onClick={() => deleteBanner(b.id)} className="flex-1 flex items-center justify-center gap-1 py-2 bg-red-50 text-red-600 rounded-xl text-xs font-bold">
                  <Trash2 className="w-4 h-4" /> Eliminar
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export const dynamic = 'force-dynamic'
// src/app/landing/page.tsx
import { createClient } from '@/lib/supabase/server'
import LandingClient from './LandingClient'

export const metadata = {
  title: 'CCTA – Cámara de Comercio, Turismo y Afines | Potrero de los Funes',
  description: 'Comercios, restaurantes, turismo, servicios y descuentos en Potrero de los Funes, San Luis, Argentina.',
}

export default async function LandingPage() {
  const supabase = createClient()
  const [bizRes, promosRes, eventsRes, statsRes] = await Promise.all([
    supabase.from('businesses').select('*').eq('status', 'activo')
      .order('is_featured', { ascending: false })
      .order('rating_avg', { ascending: false }).limit(12),
    supabase.from('promotions').select('*, business:businesses(name,slug,logo_url,category)')
      .eq('is_active', true).gte('valid_until', new Date().toISOString())
      .order('created_at', { ascending: false }).limit(9),
    supabase.from('events').select('*').eq('is_active', true)
      .gte('starts_at', new Date().toISOString())
      .order('starts_at', { ascending: true }).limit(4),
    supabase.from('businesses').select('id', { count: 'exact', head: true }).eq('status', 'activo'),
  ])
  return (
    <LandingClient
      businesses={bizRes.data || []}
      promotions={promosRes.data || []}
      events={eventsRes.data || []}
      totalBusinesses={statsRes.count || 0}
    />
  )
}

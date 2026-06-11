export const dynamic = 'force-dynamic'
// src/app/app/page.tsx — app PWA home
import { createClient } from '@/lib/supabase/server'
import HomeClient from './HomeClient'

export default async function AppHome() {
  const supabase = createClient()
  const [bizRes, promosRes, eventsRes, bannersRes] = await Promise.all([
    supabase.from('businesses').select('*').eq('status','activo')
      .order('is_featured',{ascending:false}).order('rating_avg',{ascending:false}).limit(20),
    supabase.from('promotions').select('*, business:businesses(*)')
      .eq('is_active',true).gte('valid_until', new Date().toISOString())
      .order('created_at',{ascending:false}).limit(10),
    supabase.from('events').select('*').eq('is_active',true)
      .gte('starts_at', new Date().toISOString()).order('starts_at',{ascending:true}).limit(5),
    supabase.from('banners').select('*').eq('is_active',true).order('order_index',{ascending:true}),
  ])
  return (
    <HomeClient
      businesses={bizRes.data || []}
      promotions={promosRes.data || []}
      events={eventsRes.data || []}
      banners={bannersRes.data || []}
    />
  )
}

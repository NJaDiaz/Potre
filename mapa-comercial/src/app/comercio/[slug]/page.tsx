export const dynamic = 'force-dynamic'
// src/app/comercio/[slug]/page.tsx
import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import BusinessPageClient from './BusinessPageClient'

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const supabase = createClient()
  const { data: business } = await supabase
    .from('businesses')
    .select('name, short_description, cover_url')
    .eq('slug', params.slug)
    .single()

  if (!business) return { title: 'Comercio no encontrado' }

  return {
    title: business.name,
    description: business.short_description || `Visitá ${business.name} en Potrero de los Funes`,
    openGraph: {
      title: business.name,
      description: business.short_description || '',
      images: business.cover_url ? [business.cover_url] : [],
    },
  }
}

export default async function BusinessPage({ params }: { params: { slug: string } }) {
  const supabase = createClient()

  const [businessRes, mediaRes, promotionsRes, reviewsRes] = await Promise.all([
    supabase.from('businesses').select('*').eq('slug', params.slug).single(),
    supabase.from('business_media').select('*').eq('business_id', (await supabase.from('businesses').select('id').eq('slug', params.slug).single()).data?.id || '').order('order_index'),
    supabase.from('promotions').select('*').eq('is_active', true).gte('valid_until', new Date().toISOString()),
    supabase.from('reviews').select('*, profile:profiles(*)').order('created_at', { ascending: false }).limit(10),
  ])

  if (!businessRes.data) notFound()

  // Register view
  await supabase.rpc('record_business_visit', {
    p_business_id: businessRes.data.id,
    p_action: 'visit',
  })

  const businessPromotions = promotionsRes.data?.filter(p => p.business_id === businessRes.data.id) || []
  const businessReviews = reviewsRes.data?.filter(r => r.business_id === businessRes.data.id) || []

  return (
    <BusinessPageClient
      business={businessRes.data}
      media={mediaRes.data || []}
      promotions={businessPromotions}
      reviews={businessReviews}
    />
  )
}

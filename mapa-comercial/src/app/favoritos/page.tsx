export const dynamic = 'force-dynamic'
// src/app/favoritos/page.tsx
'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Heart } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/hooks/useAuth'
import BusinessCard from '@/components/business/BusinessCard'
import BottomNav from '@/components/shared/BottomNav'
import PageHeader from '@/components/shared/PageHeader'
import type { Business } from '@/types'

export default function FavoritosPage() {
  const { profile, isAuthenticated } = useAuth()
  const [favorites, setFavorites] = useState<Business[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    if (!isAuthenticated) { setLoading(false); return }
    supabase.from('favorites')
      .select('business:businesses(*)')
      .eq('user_id', profile!.id)
      .then(({ data }) => {
        setFavorites((data || []).map((f: any) => f.business).filter(Boolean))
        setLoading(false)
      })
  }, [isAuthenticated, profile])

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <header className="bg-white border-b border-gray-100 px-4 py-3">
        <div className="max-w-lg mx-auto">
          <h1 className="font-display font-black text-gray-900 text-lg">Mis Favoritos</h1>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-5">
        {!isAuthenticated ? (
          <div className="text-center py-16">
            <Heart className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <h3 className="font-bold text-gray-600 mb-1">Guardá tus favoritos</h3>
            <p className="text-sm text-gray-400 mb-5">Iniciá sesión para guardar comercios</p>
            <Link href="/auth/login" className="bg-brand-500 text-white font-bold px-5 py-3 rounded-2xl shadow-brand text-sm">
              Iniciar sesión
            </Link>
          </div>
        ) : loading ? (
          <div className="space-y-3">
            {Array(3).fill(0).map((_, i) => <div key={i} className="h-24 bg-gray-100 rounded-2xl skeleton" />)}
          </div>
        ) : favorites.length === 0 ? (
          <div className="text-center py-16">
            <Heart className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <h3 className="font-bold text-gray-600 mb-1">Sin favoritos aún</h3>
            <p className="text-sm text-gray-400 mb-5">Tocá el ♥ en cualquier comercio para guardarlo</p>
            <Link href="/" className="bg-brand-500 text-white font-bold px-5 py-3 rounded-2xl shadow-brand text-sm">
              Explorar comercios
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {favorites.map(b => <BusinessCard key={b.id} business={b} variant="horizontal" />)}
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  )
}

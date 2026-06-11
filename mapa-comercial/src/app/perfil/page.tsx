export const dynamic = 'force-dynamic'
// src/app/perfil/page.tsx
'use client'
import Link from 'next/link'
import {
  User, BarChart2, Tag, Heart, Bell, Settings,
  LogOut, ChevronRight, Shield, MapPin
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import BottomNav from '@/components/shared/BottomNav'
import PageHeader from '@/components/shared/PageHeader'

export default function PerfilPage() {
  const { profile, isAuthenticated, isAdmin, isBusiness, signOut } = useAuth()

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 pb-24">
        <header className="bg-white border-b border-gray-100 px-4 py-3">
          <div className="max-w-lg mx-auto">
            <h1 className="font-display font-black text-gray-900 text-lg">Perfil</h1>
          </div>
        </header>
        <div className="max-w-lg mx-auto px-4 py-8 text-center">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <User className="w-10 h-10 text-gray-300" />
          </div>
          <h2 className="font-display font-bold text-gray-900 text-xl mb-2">¡Hola!</h2>
          <p className="text-gray-500 text-sm mb-6">Iniciá sesión para acceder a todas las funciones</p>
          <Link href="/auth/login" className="block bg-brand-500 text-white font-bold py-4 rounded-2xl shadow-brand text-sm">
            Iniciar sesión
          </Link>
        </div>
        <BottomNav />
      </div>
    )
  }

  const menuItems = [
    ...(isBusiness ? [
      { href: '/dashboard', icon: BarChart2, label: 'Mi panel de comerciante', sub: 'Estadísticas y gestión', color: 'text-brand-500', bg: 'bg-brand-50' },
      { href: '/dashboard/promociones', icon: Tag, label: 'Mis promociones', sub: 'Gestionar ofertas', color: 'text-purple-500', bg: 'bg-purple-50' },
      { href: '/dashboard/estadisticas', icon: BarChart2, label: 'Estadísticas', sub: 'Ver rendimiento', color: 'text-blue-500', bg: 'bg-blue-50' },
    ] : []),
    ...(isAdmin ? [
      { href: '/admin', icon: Shield, label: 'Panel de administración', sub: 'Gestionar la plataforma', color: 'text-red-500', bg: 'bg-red-50' },
    ] : []),
    { href: '/favoritos', icon: Heart, label: 'Mis favoritos', sub: 'Comercios guardados', color: 'text-pink-500', bg: 'bg-pink-50' },
    { href: '/notificaciones', icon: Bell, label: 'Notificaciones', sub: 'Alertas y novedades', color: 'text-amber-500', bg: 'bg-amber-50' },
    { href: '/perfil/configuracion', icon: Settings, label: 'Configuración', sub: 'Cuenta y preferencias', color: 'text-gray-500', bg: 'bg-gray-50' },
  ]

  const roleLabel = {
    admin: 'Administrador',
    comercio: 'Comerciante',
    usuario: 'Usuario',
    visitante: 'Visitante',
  }[profile?.role || 'visitante']

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
<PageHeader title="Mi perfil" backHref="/app" showBack={true} />

      <div className="max-w-lg mx-auto px-4 py-5 space-y-4">
        {/* Profile card */}
        <div className="bg-white rounded-2xl p-5 shadow-card">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-brand-100 flex items-center justify-center text-2xl font-black text-brand-600 flex-shrink-0">
              {profile?.full_name?.[0]?.toUpperCase() || profile?.email?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="font-display font-bold text-gray-900 text-lg truncate">
                {profile?.full_name || 'Usuario'}
              </h2>
              <p className="text-gray-500 text-sm truncate">{profile?.email}</p>
              <span className="inline-block mt-1 bg-brand-50 text-brand-600 text-xs font-bold px-2.5 py-0.5 rounded-full">
                {roleLabel}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 mt-3 text-xs text-gray-400">
            <MapPin className="w-3.5 h-3.5" />
            Potrero de los Funes, San Luis
          </div>
        </div>

        {/* Menu */}
        <div className="bg-white rounded-2xl shadow-card overflow-hidden">
          {menuItems.map(({ href, icon: Icon, label, sub, color, bg }, i) => (
            <Link key={href} href={href}>
              <div className={`flex items-center gap-3 px-4 py-4 hover:bg-gray-50 active:bg-gray-100 transition-colors ${i > 0 ? 'border-t border-gray-100' : ''}`}>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${color} ${bg}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-gray-900 text-sm">{label}</p>
                  <p className="text-xs text-gray-400">{sub}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-300 flex-shrink-0" />
              </div>
            </Link>
          ))}
        </div>

        <button
          onClick={signOut}
          className="w-full flex items-center justify-center gap-2 bg-red-50 text-red-600 font-bold py-4 rounded-2xl text-sm"
        >
          <LogOut className="w-4 h-4" />
          Cerrar sesión
        </button>

        <p className="text-center text-xs text-gray-300 pb-2">
          Centro Comercial Potrero de los Funes · v1.0
        </p>
      </div>

      <BottomNav />
    </div>
  )
}

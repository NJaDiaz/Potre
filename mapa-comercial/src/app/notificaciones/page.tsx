export const dynamic = 'force-dynamic'
// src/app/notificaciones/page.tsx
'use client'
import Link from 'next/link'
import { ArrowLeft, Bell, Tag, CalendarDays, Store } from 'lucide-react'
import BottomNav from '@/components/shared/BottomNav'
import PageHeader from '@/components/shared/PageHeader'

const MOCK_NOTIFICATIONS = [
  { id: 1, icon: Tag, color: 'bg-brand-50 text-brand-500', title: 'Nueva promoción', body: 'La Costa Restaurante agregó 20% OFF en almuerzos', time: 'Hace 2 horas', href: '/comercio/la-costa-restaurante' },
  { id: 2, icon: CalendarDays, color: 'bg-blue-50 text-blue-500', title: 'Nuevo evento', body: 'Festival de Música del Lago este sábado', time: 'Hace 5 horas', href: '/eventos' },
  { id: 3, icon: Store, color: 'bg-emerald-50 text-emerald-500', title: 'Nuevo comercio', body: 'Serena Spa & Bienestar se unió al directorio', time: 'Ayer', href: '/comercio/serena-spa-bienestar' },
]

export default function NotificacionesPage() {
  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <header className="bg-white border-b border-gray-100 px-4 py-3">
        <div className="flex items-center gap-3 max-w-lg mx-auto">
          <Link href="/" className="w-9 h-9 flex items-center justify-center rounded-xl text-gray-600 hover:bg-gray-100">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="font-display font-bold text-gray-900">Notificaciones</h1>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-5 space-y-3">
        {MOCK_NOTIFICATIONS.map(({ id, icon: Icon, color, title, body, time, href }) => (
          <Link key={id} href={href}>
            <div className="bg-white rounded-2xl p-4 shadow-card flex items-start gap-3 card-hover">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-gray-900 text-sm">{title}</p>
                <p className="text-xs text-gray-500 mt-0.5">{body}</p>
                <p className="text-xs text-gray-400 mt-1">{time}</p>
              </div>
              <div className="w-2 h-2 bg-brand-500 rounded-full mt-1.5 flex-shrink-0" />
            </div>
          </Link>
        ))}
      </div>

      <BottomNav />
    </div>
  )
}

export const dynamic = 'force-dynamic'
// src/app/admin/usuarios/page.tsx
'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Search, Shield, Store, User } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import type { Profile, UserRole } from '@/types'

const ROLE_CONFIG: Record<UserRole, { label: string; color: string; icon: any }> = {
  admin: { label: 'Admin', color: 'bg-red-100 text-red-700', icon: Shield },
  comercio: { label: 'Comercio', color: 'bg-brand-100 text-brand-700', icon: Store },
  usuario: { label: 'Usuario', color: 'bg-blue-100 text-blue-700', icon: User },
  visitante: { label: 'Visitante', color: 'bg-gray-100 text-gray-600', icon: User },
}

export default function AdminUsuariosPage() {
  const [users, setUsers] = useState<Profile[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => { loadUsers() }, [])

  async function loadUsers() {
    const { data } = await supabase.from('profiles').select('*').order('created_at', { ascending: false })
    setUsers(data || [])
    setLoading(false)
  }

  const updateRole = async (id: string, role: UserRole) => {
    await supabase.from('profiles').update({ role }).eq('id', id)
    setUsers(prev => prev.map(u => u.id === id ? { ...u, role } : u))
    toast.success(`Rol actualizado: ${ROLE_CONFIG[role].label}`)
  }

  const filtered = search
    ? users.filter(u => u.email?.toLowerCase().includes(search.toLowerCase()) || u.full_name?.toLowerCase().includes(search.toLowerCase()))
    : users

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 px-4 py-3 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center gap-3 mb-3">
            <Link href="/admin" className="w-9 h-9 flex items-center justify-center rounded-xl text-gray-600 hover:bg-gray-100"><ArrowLeft className="w-5 h-5" /></Link>
            <h1 className="font-display font-bold text-gray-900">Usuarios</h1>
            <span className="ml-auto bg-gray-100 text-gray-600 text-xs font-bold px-2 py-1 rounded-lg">{filtered.length}</span>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por email o nombre..."
              className="w-full bg-gray-100 rounded-xl pl-9 pr-3 py-2.5 text-sm outline-none" />
          </div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-4 space-y-2">
        {loading ? (
          Array(5).fill(0).map((_, i) => <div key={i} className="h-16 bg-gray-100 rounded-xl skeleton" />)
        ) : (
          filtered.map((user) => {
            const role = ROLE_CONFIG[user.role]
            const RoleIcon = role.icon
            return (
              <div key={user.id} className="bg-white rounded-2xl p-3.5 shadow-card flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand-100 flex items-center justify-center font-bold text-brand-600 flex-shrink-0">
                  {user.full_name?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || '?'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-gray-900 text-sm truncate">{user.full_name || 'Sin nombre'}</p>
                  <p className="text-xs text-gray-400 truncate">{user.email}</p>
                </div>
                <select
                  value={user.role}
                  onChange={e => updateRole(user.id, e.target.value as UserRole)}
                  className={`text-xs font-bold px-2.5 py-1.5 rounded-xl border-0 outline-none cursor-pointer ${role.color}`}
                >
                  <option value="visitante">Visitante</option>
                  <option value="usuario">Usuario</option>
                  <option value="comercio">Comercio</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

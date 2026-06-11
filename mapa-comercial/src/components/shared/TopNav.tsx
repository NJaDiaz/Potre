// src/components/shared/TopNav.tsx
'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Bell, Search, SlidersHorizontal, Menu } from 'lucide-react'
import { cn } from '@/lib/utils'

interface TopNavProps {
  title?: string
  showSearch?: boolean
  showFilters?: boolean
  showMenu?: boolean
  onSearchClick?: () => void
  onFiltersClick?: () => void
  onMenuClick?: () => void
}

export default function TopNav({
  title,
  showSearch = false,
  showFilters = false,
  showMenu = false,
  onSearchClick,
  onFiltersClick,
  onMenuClick,
}: TopNavProps) {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-100">
      <div className="flex items-center justify-between px-4 py-3 max-w-lg mx-auto">
        {/* Left */}
        <div className="flex items-center gap-3">
          {showMenu && (
            <button
              onClick={onMenuClick}
              className="w-9 h-9 flex items-center justify-center rounded-xl text-gray-600 hover:bg-gray-100 active:bg-gray-200 transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}
          {title ? (
            <h1 className="font-display font-bold text-lg text-gray-900">{title}</h1>
          ) : (
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-brand-500 rounded-xl flex items-center justify-center">
                <span className="text-white font-display font-bold text-sm">P</span>
              </div>
              <div className="leading-tight">
                <div className="font-display font-bold text-sm text-gray-900">POTRERO</div>
                <div className="font-display font-semibold text-[10px] text-brand-500 -mt-0.5">DE LOS FUNES</div>
              </div>
            </Link>
          )}
        </div>

        {/* Right */}
        <div className="flex items-center gap-1">
          {showSearch && (
            <button
              onClick={onSearchClick}
              className="w-9 h-9 flex items-center justify-center rounded-xl text-gray-600 hover:bg-gray-100 active:bg-gray-200 transition-colors"
            >
              <Search className="w-5 h-5" />
            </button>
          )}
          {showFilters && (
            <button
              onClick={onFiltersClick}
              className="flex items-center gap-1.5 bg-gray-100 text-gray-700 font-semibold text-sm px-3 py-1.5 rounded-xl hover:bg-gray-200 active:bg-gray-300 transition-colors"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filtros
            </button>
          )}
          <Link
            href="/notificaciones"
            className="relative w-9 h-9 flex items-center justify-center rounded-xl text-gray-600 hover:bg-gray-100 active:bg-gray-200 transition-colors"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-brand-500 rounded-full animate-pulse-dot" />
          </Link>
        </div>
      </div>
    </header>
  )
}

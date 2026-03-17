'use client'

import React from 'react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { GiWheat } from 'react-icons/gi'
import { FiHome, FiPackage, FiActivity, FiDollarSign, FiTruck, FiGrid, FiPlay, FiBell, FiMenu, FiX } from 'react-icons/fi'

export type ViewType = 'dashboard' | 'crops' | 'activity' | 'expenses' | 'supply-chain' | 'qr-codes'

interface SidebarProps {
  activeView: ViewType
  onViewChange: (view: ViewType) => void
  alertCount: number
  farmerName: string
  demoMode: boolean
  onToggleDemo: () => void
  sidebarOpen: boolean
  onToggleSidebar: () => void
}

const navItems: { id: ViewType; label: string; icon: React.ElementType }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: FiHome },
  { id: 'crops', label: 'My Crops', icon: FiPackage },
  { id: 'activity', label: 'Log Activity', icon: FiActivity },
  { id: 'expenses', label: 'Expenses', icon: FiDollarSign },
  { id: 'supply-chain', label: 'Supply Chain', icon: FiTruck },
  { id: 'qr-codes', label: 'QR Codes', icon: FiGrid },
]

export default function Sidebar({
  activeView,
  onViewChange,
  alertCount,
  farmerName,
  demoMode,
  onToggleDemo,
  sidebarOpen,
  onToggleSidebar,
}: SidebarProps) {
  return (
    <>
      {/* Mobile top bar */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-card border-b border-border/30 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button onClick={onToggleSidebar} className="p-1">
            {sidebarOpen ? <FiX className="w-5 h-5" /> : <FiMenu className="w-5 h-5" />}
          </button>
          <GiWheat className="w-5 h-5 text-primary" />
          <span className="font-serif font-bold text-lg tracking-wide">TrueFarm</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <FiBell className="w-5 h-5 text-muted-foreground" />
            {alertCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-destructive text-destructive-foreground text-[10px] rounded-full flex items-center justify-center font-sans">{alertCount}</span>
            )}
          </div>
        </div>
      </div>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-black/30" onClick={onToggleSidebar} />
      )}

      {/* Desktop sidebar / Mobile slide-out */}
      <aside className={cn(
        "fixed top-0 left-0 z-40 h-full bg-card border-r border-border/30 flex flex-col transition-transform duration-300",
        "w-64",
        "md:translate-x-0",
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        {/* Logo */}
        <div className="p-5 border-b border-border/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <GiWheat className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-serif font-bold text-xl tracking-wide">TrueFarm</h1>
              <p className="text-[11px] text-muted-foreground font-sans tracking-wider uppercase">Blockchain Tracker</p>
            </div>
          </div>
        </div>

        {/* Farmer profile */}
        <div className="px-5 py-3 border-b border-border/20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-sm font-sans font-semibold">
              {farmerName.charAt(0)}
            </div>
            <div>
              <p className="text-sm font-semibold font-sans">{farmerName}</p>
              <p className="text-[10px] text-muted-foreground font-sans">Farmer</p>
            </div>
          </div>
          <div className="relative">
            <FiBell className="w-4 h-4 text-muted-foreground" />
            {alertCount > 0 && (
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-destructive text-destructive-foreground text-[9px] rounded-full flex items-center justify-center font-sans">{alertCount}</span>
            )}
          </div>
        </div>

        {/* Navigation */}
        <ScrollArea className="flex-1 py-2">
          <nav className="px-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = activeView === item.id
              return (
                <button
                  key={item.id}
                  onClick={() => { onViewChange(item.id); onToggleSidebar() }}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-sans transition-all duration-200",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  )}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span>{item.label}</span>
                </button>
              )
            })}
          </nav>
        </ScrollArea>

        {/* Demo mode button */}
        <div className="p-4 border-t border-border/20">
          <Button
            onClick={onToggleDemo}
            variant={demoMode ? "default" : "outline"}
            className="w-full gap-2 font-sans text-sm"
          >
            <FiPlay className="w-4 h-4" />
            {demoMode ? 'Exit Demo' : 'Demo Mode'}
          </Button>
          {demoMode && (
            <p className="text-[10px] text-center text-muted-foreground mt-2 font-sans">Sample data loaded</p>
          )}
        </div>
      </aside>

      {/* Mobile bottom tabs */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border/30 flex">
        {navItems.slice(0, 5).map((item) => {
          const Icon = item.icon
          const isActive = activeView === item.id
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={cn(
                "flex-1 flex flex-col items-center gap-0.5 py-2 text-[10px] font-sans transition-colors",
                isActive ? "text-primary" : "text-muted-foreground"
              )}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label.split(' ').pop()}</span>
            </button>
          )
        })}
      </div>
    </>
  )
}

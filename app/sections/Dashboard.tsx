'use client'

import React, { useState } from 'react'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { FiPackage, FiAlertTriangle, FiDollarSign, FiEye, FiGrid, FiLoader, FiPlus } from 'react-icons/fi'
import { GiPlantSeed, GiWheat } from 'react-icons/gi'

interface Crop {
  id: string
  name: string
  seedType: string
  location: string
  landArea: number
  landAreaUnit: string
  status: 'planted' | 'growing' | 'harvested' | 'in-transit' | 'delivered'
  registeredDate: string
  batchId: string
  blockchainHash: string
  activities: Activity[]
  supplyChain: SupplyChainEntry[]
  aiAnalysis: AIAnalysisResult | null
}

interface Activity {
  id: string; type: string; description: string; quantity: number; unit: string; cost: number; date: string; notes: string
}
interface SupplyChainEntry {
  id: string; status: string; location: string; notes: string; date: string
}
interface AIAnalysisResult {
  batch_id: string; crop_name: string; overall_safety_score: string; total_activities_analyzed: number
  alerts: AIAlert[]; summary: string
}
interface AIAlert {
  severity: string; title: string; description: string; recommendation: string; affected_activity: string
}

interface DashboardProps {
  crops: Crop[]
  onViewCrop: (cropId: string) => void
  onGenerateQR: (cropId: string) => void
  onRunAnalysis: () => void
  analysisLoading: boolean
  analysisError: string | null
  onRegisterCrop?: (data: { name: string; seedType: string; location: string; landArea: number; landAreaUnit: string }) => void
}

const statusColors: Record<string, string> = {
  planted: 'bg-blue-100 text-blue-800 border-blue-200',
  growing: 'bg-green-100 text-green-800 border-green-200',
  harvested: 'bg-amber-100 text-amber-800 border-amber-200',
  'in-transit': 'bg-purple-100 text-purple-800 border-purple-200',
  delivered: 'bg-emerald-100 text-emerald-800 border-emerald-200',
}

const severityColors: Record<string, string> = {
  critical: 'bg-red-50 border-red-200 text-red-800',
  warning: 'bg-amber-50 border-amber-200 text-amber-800',
  info: 'bg-blue-50 border-blue-200 text-blue-800',
}

const severityBadge: Record<string, string> = {
  critical: 'bg-red-500 text-white',
  warning: 'bg-amber-500 text-white',
  info: 'bg-blue-500 text-white',
}

export default function Dashboard({ crops, onViewCrop, onGenerateQR, onRunAnalysis, analysisLoading, analysisError, onRegisterCrop }: DashboardProps) {
  const [showRegister, setShowRegister] = useState(false)
  const [registerForm, setRegisterForm] = useState({ name: '', seedType: '', location: '', landArea: '', landAreaUnit: 'acres' })
  const [registerSuccess, setRegisterSuccess] = useState('')

  const totalCrops = crops.length
  const allAlerts: (AIAlert & { cropName: string })[] = []
  crops.forEach(c => {
    const alerts = Array.isArray(c.aiAnalysis?.alerts) ? c.aiAnalysis!.alerts : []
    alerts.forEach(a => allAlerts.push({ ...a, cropName: c.name }))
  })
  const totalExpenses = crops.reduce((sum, c) => {
    const acts = Array.isArray(c.activities) ? c.activities : []
    return sum + acts.reduce((s, a) => s + (a.cost ?? 0), 0)
  }, 0)

  const handleRegister = () => {
    if (!registerForm.name || !registerForm.seedType || !registerForm.location || !registerForm.landArea) return
    onRegisterCrop?.({
      name: registerForm.name,
      seedType: registerForm.seedType,
      location: registerForm.location,
      landArea: parseFloat(registerForm.landArea),
      landAreaUnit: registerForm.landAreaUnit || 'acres',
    })
    setRegisterForm({ name: '', seedType: '', location: '', landArea: '', landAreaUnit: 'acres' })
    setShowRegister(false)
    setRegisterSuccess('Crop registered successfully! Blockchain batch created.')
    setTimeout(() => setRegisterSuccess(''), 4000)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-serif font-bold tracking-wide">Farm Dashboard</h2>
          <p className="text-sm text-muted-foreground font-sans mt-1">Overview of your agricultural operations</p>
        </div>
        <Button onClick={() => setShowRegister(true)} className="gap-2 font-sans text-sm">
          <FiPlus className="w-4 h-4" /> Register New Crop
        </Button>
      </div>

      {registerSuccess && (
        <p className="text-sm text-green-700 font-sans bg-green-50 px-4 py-2 rounded-lg border border-green-200">{registerSuccess}</p>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-border/30 shadow-sm">
          <CardContent className="pt-5 pb-4 px-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-sans uppercase tracking-wider">Total Crops</p>
                <p className="text-3xl font-serif font-bold mt-1">{totalCrops}</p>
              </div>
              <div className="w-11 h-11 rounded-lg bg-primary/10 flex items-center justify-center">
                <GiPlantSeed className="w-5 h-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/30 shadow-sm">
          <CardContent className="pt-5 pb-4 px-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-sans uppercase tracking-wider">Active Alerts</p>
                <p className="text-3xl font-serif font-bold mt-1">{allAlerts.length}</p>
              </div>
              <div className="w-11 h-11 rounded-lg bg-destructive/10 flex items-center justify-center">
                <FiAlertTriangle className="w-5 h-5 text-destructive" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/30 shadow-sm">
          <CardContent className="pt-5 pb-4 px-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-sans uppercase tracking-wider">Total Expenses</p>
                <p className="text-3xl font-serif font-bold mt-1">&#8377;{totalExpenses.toLocaleString()}</p>
              </div>
              <div className="w-11 h-11 rounded-lg bg-accent/10 flex items-center justify-center">
                <FiDollarSign className="w-5 h-5 text-accent" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* AI Analysis CTA */}
      <Card className="border-primary/20 bg-primary/5 shadow-sm">
        <CardContent className="py-4 px-5 flex items-center justify-between flex-wrap gap-3">
          <div>
            <p className="font-sans font-semibold text-sm">AI Safety Analysis</p>
            <p className="text-xs text-muted-foreground font-sans mt-0.5">
              {totalCrops > 0
                ? `Analyze ${totalCrops} crop(s) for pesticide overuse, safety risks, and compliance`
                : 'Register crops first to run AI analysis'}
            </p>
          </div>
          <Button onClick={onRunAnalysis} disabled={analysisLoading || totalCrops === 0} className="gap-2 font-sans text-sm">
            {analysisLoading ? <FiLoader className="w-4 h-4 animate-spin" /> : <GiWheat className="w-4 h-4" />}
            {analysisLoading ? 'Analyzing...' : 'Run AI Analysis'}
          </Button>
        </CardContent>
      </Card>
      {analysisError && (
        <p className="text-sm text-destructive font-sans bg-destructive/10 px-4 py-2 rounded-lg">{analysisError}</p>
      )}

      {/* 2-col grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Crops list */}
        <Card className="border-border/30 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-serif flex items-center gap-2">
              <FiPackage className="w-4 h-4 text-primary" />
              My Crops
            </CardTitle>
          </CardHeader>
          <CardContent>
            {crops.length === 0 ? (
              <div className="text-center py-8">
                <GiPlantSeed className="w-10 h-10 text-muted-foreground/40 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground font-sans">No crops yet -- register your first crop or enable Demo Mode.</p>
              </div>
            ) : (
              <ScrollArea className="max-h-[360px]">
                <div className="space-y-3 pr-2">
                  {crops.map(crop => {
                    const safetyScore = crop.aiAnalysis?.overall_safety_score
                    return (
                      <div key={crop.id} className="p-3 rounded-lg border border-border/30 bg-background hover:shadow-sm transition-shadow">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <p className="font-sans font-semibold text-sm">{crop.name}</p>
                            <p className="text-xs text-muted-foreground font-sans">{crop.location}</p>
                          </div>
                          <div className="flex items-center gap-1.5">
                            {safetyScore && (
                              <Badge className={cn("text-[10px] font-sans border", safetyScore === 'safe' ? 'bg-green-100 text-green-800 border-green-200' : safetyScore === 'warning' ? 'bg-amber-100 text-amber-800 border-amber-200' : 'bg-red-100 text-red-800 border-red-200')}>
                                {safetyScore}
                              </Badge>
                            )}
                            <Badge className={cn("text-[10px] font-sans border", statusColors[crop.status] ?? 'bg-muted text-muted-foreground')}>
                              {crop.status}
                            </Badge>
                          </div>
                        </div>
                        <p className="text-[11px] text-muted-foreground font-sans mb-2">Batch: {crop.batchId}</p>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" className="text-xs font-sans h-7 gap-1" onClick={() => onViewCrop(crop.id)}>
                            <FiEye className="w-3 h-3" /> Details
                          </Button>
                          <Button size="sm" variant="outline" className="text-xs font-sans h-7 gap-1" onClick={() => onGenerateQR(crop.id)}>
                            <FiGrid className="w-3 h-3" /> QR
                          </Button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>

        {/* AI Alerts panel */}
        <Card className="border-border/30 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-serif flex items-center gap-2">
              <FiAlertTriangle className="w-4 h-4 text-destructive" />
              AI Safety Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            {allAlerts.length === 0 ? (
              <div className="text-center py-8">
                <FiAlertTriangle className="w-10 h-10 text-muted-foreground/40 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground font-sans">
                  {totalCrops > 0 ? 'No alerts yet. Run AI Analysis to check your farm.' : 'No crops registered. Enable Demo Mode to see sample alerts.'}
                </p>
              </div>
            ) : (
              <ScrollArea className="max-h-[360px]">
                <div className="space-y-3 pr-2">
                  {allAlerts.map((alert, i) => (
                    <div key={i} className={cn("p-3 rounded-lg border", severityColors[alert.severity] ?? 'bg-muted border-border')}>
                      <div className="flex items-start justify-between mb-1">
                        <p className="font-sans font-semibold text-sm">{alert.title ?? 'Alert'}</p>
                        <Badge className={cn("text-[10px] font-sans", severityBadge[alert.severity] ?? 'bg-muted')}>
                          {alert.severity ?? 'info'}
                        </Badge>
                      </div>
                      <p className="text-xs font-sans mb-1.5">{alert.description ?? ''}</p>
                      {alert.recommendation && (
                        <p className="text-xs font-sans italic text-muted-foreground">Rec: {alert.recommendation}</p>
                      )}
                      <p className="text-[10px] text-muted-foreground font-sans mt-1">Crop: {alert.cropName} | Activity: {alert.affected_activity ?? 'N/A'}</p>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Register Crop Dialog */}
      <Dialog open={showRegister} onOpenChange={setShowRegister}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif text-lg">Register New Crop</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 mt-2">
            <div>
              <Label className="text-xs font-sans">Crop Name *</Label>
              <Input className="h-9 text-sm font-sans" placeholder="e.g., Organic Basmati Rice" value={registerForm.name} onChange={e => setRegisterForm(p => ({ ...p, name: e.target.value }))} />
            </div>
            <div>
              <Label className="text-xs font-sans">Seed Type *</Label>
              <Input className="h-9 text-sm font-sans" placeholder="e.g., Pusa Basmati 1121" value={registerForm.seedType} onChange={e => setRegisterForm(p => ({ ...p, seedType: e.target.value }))} />
            </div>
            <div>
              <Label className="text-xs font-sans">Location *</Label>
              <Input className="h-9 text-sm font-sans" placeholder="e.g., Punjab, India" value={registerForm.location} onChange={e => setRegisterForm(p => ({ ...p, location: e.target.value }))} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-sans">Land Area *</Label>
                <Input type="number" className="h-9 text-sm font-sans" placeholder="5" value={registerForm.landArea} onChange={e => setRegisterForm(p => ({ ...p, landArea: e.target.value }))} />
              </div>
              <div>
                <Label className="text-xs font-sans">Unit</Label>
                <Input className="h-9 text-sm font-sans" placeholder="acres" value={registerForm.landAreaUnit} onChange={e => setRegisterForm(p => ({ ...p, landAreaUnit: e.target.value }))} />
              </div>
            </div>
            <Button
              onClick={handleRegister}
              disabled={!registerForm.name || !registerForm.seedType || !registerForm.location || !registerForm.landArea}
              className="w-full font-sans text-sm gap-2"
            >
              <GiPlantSeed className="w-4 h-4" />
              Register Crop
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

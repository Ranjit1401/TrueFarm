'use client'

import React, { useState } from 'react'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { FiDroplet, FiSun, FiUsers, FiAlertCircle, FiPlus, FiArrowLeft, FiCopy, FiCheck } from 'react-icons/fi'
import { GiChemicalDrop, GiPlantSeed } from 'react-icons/gi'

interface Activity {
  id: string; type: string; description: string; quantity: number; unit: string; cost: number; date: string; notes: string
}
interface SupplyChainEntry {
  id: string; status: string; location: string; notes: string; date: string
}
interface AIAnalysisResult {
  batch_id: string; crop_name: string; overall_safety_score: string; total_activities_analyzed: number
  alerts: { severity: string; title: string; description: string; recommendation: string; affected_activity: string }[]; summary: string
}
interface Crop {
  id: string; name: string; seedType: string; location: string; landArea: number; landAreaUnit: string
  status: string; registeredDate: string; batchId: string; blockchainHash: string
  activities: Activity[]; supplyChain: SupplyChainEntry[]; aiAnalysis: AIAnalysisResult | null
}

interface CropDetailProps {
  crop: Crop
  onBack: () => void
  onAddActivity: (cropId: string, activity: Omit<Activity, 'id'>) => void
}

const typeIcons: Record<string, React.ElementType> = {
  fertilizer: GiChemicalDrop,
  pesticide: FiAlertCircle,
  irrigation: FiDroplet,
  labor: FiUsers,
}
const typeColors: Record<string, string> = {
  fertilizer: 'bg-green-100 text-green-700 border-green-200',
  pesticide: 'bg-red-100 text-red-700 border-red-200',
  irrigation: 'bg-blue-100 text-blue-700 border-blue-200',
  labor: 'bg-purple-100 text-purple-700 border-purple-200',
}
const typeDotColors: Record<string, string> = {
  fertilizer: 'bg-green-500',
  pesticide: 'bg-red-500',
  irrigation: 'bg-blue-500',
  labor: 'bg-purple-500',
}

export default function CropDetail({ crop, onBack, onAddActivity }: CropDetailProps) {
  const [showForm, setShowForm] = useState(false)
  const [copied, setCopied] = useState(false)
  const [formData, setFormData] = useState({
    type: 'fertilizer',
    description: '',
    quantity: '',
    unit: '',
    cost: '',
    date: '',
    notes: '',
  })
  const [successMsg, setSuccessMsg] = useState('')

  const activities = Array.isArray(crop.activities) ? crop.activities : []
  const totalCost = activities.reduce((s, a) => s + (a.cost ?? 0), 0)
  const safetyScore = crop.aiAnalysis?.overall_safety_score

  const handleCopy = () => {
    navigator.clipboard.writeText(crop.blockchainHash ?? '')
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleSubmit = () => {
    if (!formData.description || !formData.quantity || !formData.cost || !formData.date) return
    onAddActivity(crop.id, {
      type: formData.type,
      description: formData.description,
      quantity: parseFloat(formData.quantity),
      unit: formData.unit || 'units',
      cost: parseFloat(formData.cost),
      date: formData.date,
      notes: formData.notes,
    })
    setFormData({ type: 'fertilizer', description: '', quantity: '', unit: '', cost: '', date: '', notes: '' })
    setSuccessMsg('Activity logged successfully!')
    setTimeout(() => setSuccessMsg(''), 3000)
    setShowForm(false)
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="outline" size="sm" onClick={onBack} className="gap-1 font-sans text-sm">
          <FiArrowLeft className="w-4 h-4" /> Back
        </Button>
        <h2 className="text-2xl font-serif font-bold tracking-wide">{crop.name}</h2>
        {safetyScore && (
          <Badge className={cn("font-sans text-xs border", safetyScore === 'safe' ? 'bg-green-100 text-green-800 border-green-200' : safetyScore === 'warning' ? 'bg-amber-100 text-amber-800 border-amber-200' : 'bg-red-100 text-red-800 border-red-200')}>
            {safetyScore}
          </Badge>
        )}
      </div>

      {successMsg && (
        <p className="text-sm text-green-700 font-sans bg-green-50 px-4 py-2 rounded-lg border border-green-200">{successMsg}</p>
      )}

      {/* Crop info */}
      <Card className="border-border/30 shadow-sm">
        <CardContent className="pt-5 pb-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-[10px] text-muted-foreground font-sans uppercase tracking-wider">Seed Type</p>
              <p className="text-sm font-sans font-medium mt-0.5">{crop.seedType}</p>
            </div>
            <div>
              <p className="text-[10px] text-muted-foreground font-sans uppercase tracking-wider">Location</p>
              <p className="text-sm font-sans font-medium mt-0.5">{crop.location}</p>
            </div>
            <div>
              <p className="text-[10px] text-muted-foreground font-sans uppercase tracking-wider">Land Area</p>
              <p className="text-sm font-sans font-medium mt-0.5">{crop.landArea} {crop.landAreaUnit}</p>
            </div>
            <div>
              <p className="text-[10px] text-muted-foreground font-sans uppercase tracking-wider">Registered</p>
              <p className="text-sm font-sans font-medium mt-0.5">{crop.registeredDate}</p>
            </div>
          </div>
          <Separator className="my-3 bg-border/20" />
          <div className="flex items-center gap-2">
            <p className="text-[10px] text-muted-foreground font-sans uppercase tracking-wider">Blockchain Hash:</p>
            <code className="text-xs font-mono bg-muted px-2 py-0.5 rounded">{crop.blockchainHash}</code>
            <button onClick={handleCopy} className="text-muted-foreground hover:text-foreground transition-colors">
              {copied ? <FiCheck className="w-3.5 h-3.5 text-green-600" /> : <FiCopy className="w-3.5 h-3.5" />}
            </button>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <p className="text-[10px] text-muted-foreground font-sans uppercase tracking-wider">Batch ID:</p>
            <code className="text-xs font-mono bg-muted px-2 py-0.5 rounded">{crop.batchId}</code>
          </div>
        </CardContent>
      </Card>

      {/* AI Analysis summary if present */}
      {crop.aiAnalysis?.summary && (
        <Card className="border-primary/20 bg-primary/5 shadow-sm">
          <CardContent className="pt-4 pb-3">
            <p className="text-xs text-muted-foreground font-sans uppercase tracking-wider mb-1">AI Analysis Summary</p>
            <p className="text-sm font-sans leading-relaxed">{crop.aiAnalysis.summary}</p>
            <p className="text-xs text-muted-foreground font-sans mt-2">Activities analyzed: {crop.aiAnalysis.total_activities_analyzed ?? 0}</p>
          </CardContent>
        </Card>
      )}

      {/* Activity timeline */}
      <Card className="border-border/30 shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-serif">Activity Timeline</CardTitle>
            <Button size="sm" onClick={() => setShowForm(!showForm)} className="gap-1 font-sans text-xs h-7">
              <FiPlus className="w-3 h-3" /> Log Activity
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {activities.length === 0 ? (
            <p className="text-sm text-muted-foreground font-sans text-center py-6">No activities logged yet.</p>
          ) : (
            <ScrollArea className="max-h-[400px]">
              <div className="relative pl-6 space-y-4 pr-2">
                <div className="absolute left-2.5 top-2 bottom-2 w-px bg-border/40" />
                {activities.map((act) => {
                  const Icon = typeIcons[act.type] ?? GiPlantSeed
                  return (
                    <div key={act.id} className="relative">
                      <div className={cn("absolute left-[-18px] top-1 w-5 h-5 rounded-full flex items-center justify-center border-2 border-background", typeDotColors[act.type] ?? 'bg-muted')} />
                      <div className={cn("p-3 rounded-lg border", typeColors[act.type] ?? 'bg-muted border-border')}>
                        <div className="flex items-start justify-between mb-1">
                          <div className="flex items-center gap-2">
                            <Icon className="w-4 h-4" />
                            <p className="font-sans font-semibold text-sm capitalize">{act.type}</p>
                          </div>
                          <p className="text-[11px] font-sans text-muted-foreground">{act.date}</p>
                        </div>
                        <p className="text-sm font-sans">{act.description}</p>
                        <div className="flex items-center gap-4 mt-1.5">
                          <span className="text-xs font-sans text-muted-foreground">Qty: {act.quantity} {act.unit}</span>
                          <span className="text-xs font-sans font-medium">&#8377;{(act.cost ?? 0).toLocaleString()}</span>
                        </div>
                        {act.notes && <p className="text-[11px] font-sans text-muted-foreground mt-1 italic">{act.notes}</p>}
                      </div>
                    </div>
                  )
                })}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      {/* Log activity form */}
      {showForm && (
        <Card className="border-border/30 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-serif">Log New Activity</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-sans">Type *</Label>
                <Select value={formData.type} onValueChange={(v) => setFormData(p => ({ ...p, type: v }))}>
                  <SelectTrigger className="h-9 text-sm font-sans"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="fertilizer">Fertilizer</SelectItem>
                    <SelectItem value="pesticide">Pesticide</SelectItem>
                    <SelectItem value="irrigation">Irrigation</SelectItem>
                    <SelectItem value="labor">Labor</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs font-sans">Date *</Label>
                <Input type="date" className="h-9 text-sm font-sans" value={formData.date} onChange={e => setFormData(p => ({ ...p, date: e.target.value }))} />
              </div>
            </div>
            <div>
              <Label className="text-xs font-sans">Description *</Label>
              <Input className="h-9 text-sm font-sans" placeholder="e.g., NPK 20-20-20 application" value={formData.description} onChange={e => setFormData(p => ({ ...p, description: e.target.value }))} />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label className="text-xs font-sans">Quantity *</Label>
                <Input type="number" className="h-9 text-sm font-sans" placeholder="50" value={formData.quantity} onChange={e => setFormData(p => ({ ...p, quantity: e.target.value }))} />
              </div>
              <div>
                <Label className="text-xs font-sans">Unit</Label>
                <Input className="h-9 text-sm font-sans" placeholder="kg" value={formData.unit} onChange={e => setFormData(p => ({ ...p, unit: e.target.value }))} />
              </div>
              <div>
                <Label className="text-xs font-sans">Cost (INR) *</Label>
                <Input type="number" className="h-9 text-sm font-sans" placeholder="1200" value={formData.cost} onChange={e => setFormData(p => ({ ...p, cost: e.target.value }))} />
              </div>
            </div>
            <div>
              <Label className="text-xs font-sans">Notes</Label>
              <Textarea className="text-sm font-sans resize-none" rows={2} placeholder="Optional notes..." value={formData.notes} onChange={e => setFormData(p => ({ ...p, notes: e.target.value }))} />
            </div>
            <div className="flex gap-2 pt-1">
              <Button onClick={handleSubmit} disabled={!formData.description || !formData.quantity || !formData.cost || !formData.date} className="font-sans text-sm">Submit Activity</Button>
              <Button variant="outline" onClick={() => setShowForm(false)} className="font-sans text-sm">Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Cost summary */}
      <Card className="border-border/30 shadow-sm">
        <CardContent className="pt-4 pb-3 flex items-center justify-between">
          <p className="font-sans font-semibold text-sm">Total Expenses for {crop.name}</p>
          <p className="font-serif font-bold text-xl">&#8377;{totalCost.toLocaleString()}</p>
        </CardContent>
      </Card>
    </div>
  )
}

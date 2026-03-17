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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { FiTruck, FiMapPin, FiCheckCircle, FiPackage, FiChevronDown, FiChevronUp } from 'react-icons/fi'
import { GiWheat, GiFarmTractor } from 'react-icons/gi'

interface Activity {
  id: string; type: string; description: string; quantity: number; unit: string; cost: number; date: string; notes: string
}
interface SupplyChainEntry {
  id: string; status: string; location: string; notes: string; date: string
}
interface Crop {
  id: string; name: string; seedType: string; location: string; landArea: number; landAreaUnit: string
  status: string; registeredDate: string; batchId: string; blockchainHash: string
  activities: Activity[]; supplyChain: SupplyChainEntry[]; aiAnalysis: any
}

interface SupplyChainProps {
  crops: Crop[]
  onUpdateSupplyChain: (cropId: string, entry: Omit<SupplyChainEntry, 'id'>) => void
}

const stageOrder = ['harvested', 'picked-up', 'in-transit', 'delivered']
const stageLabels: Record<string, string> = {
  'harvested': 'Harvested',
  'picked-up': 'Picked Up',
  'in-transit': 'In Transit',
  'delivered': 'Delivered',
}
const stageIcons: Record<string, React.ElementType> = {
  'harvested': GiFarmTractor,
  'picked-up': FiPackage,
  'in-transit': FiTruck,
  'delivered': FiCheckCircle,
}
const statusBadgeColors: Record<string, string> = {
  harvested: 'bg-amber-100 text-amber-800 border-amber-200',
  'picked-up': 'bg-blue-100 text-blue-800 border-blue-200',
  'in-transit': 'bg-purple-100 text-purple-800 border-purple-200',
  delivered: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  planted: 'bg-lime-100 text-lime-800 border-lime-200',
  growing: 'bg-green-100 text-green-800 border-green-200',
}

export default function SupplyChain({ crops, onUpdateSupplyChain }: SupplyChainProps) {
  const [expandedCrop, setExpandedCrop] = useState<string | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedCropId, setSelectedCropId] = useState<string>('')
  const [formData, setFormData] = useState({ status: 'harvested', location: '', notes: '', date: '' })
  const [successMsg, setSuccessMsg] = useState('')

  const handleSubmit = () => {
    if (!selectedCropId || !formData.location || !formData.date) return
    onUpdateSupplyChain(selectedCropId, {
      status: formData.status,
      location: formData.location,
      notes: formData.notes,
      date: formData.date,
    })
    setFormData({ status: 'harvested', location: '', notes: '', date: '' })
    setDialogOpen(false)
    setSuccessMsg('Supply chain entry added!')
    setTimeout(() => setSuccessMsg(''), 3000)
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-serif font-bold tracking-wide">Supply Chain</h2>
          <p className="text-sm text-muted-foreground font-sans mt-1">Track crop journey from farm to market</p>
        </div>
      </div>

      {successMsg && (
        <p className="text-sm text-green-700 font-sans bg-green-50 px-4 py-2 rounded-lg border border-green-200">{successMsg}</p>
      )}

      {crops.length === 0 ? (
        <Card className="border-border/30 shadow-sm">
          <CardContent className="py-12 text-center">
            <FiTruck className="w-10 h-10 text-muted-foreground/40 mx-auto mb-2" />
            <p className="text-sm text-muted-foreground font-sans">No crops to track. Enable Demo Mode to explore.</p>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-border/30 shadow-sm">
          <CardContent className="pt-4 pb-2">
            <ScrollArea className="max-h-[600px]">
              <Table>
                <TableHeader>
                  <TableRow className="font-sans text-xs">
                    <TableHead className="text-xs font-sans">Batch ID</TableHead>
                    <TableHead className="text-xs font-sans">Crop</TableHead>
                    <TableHead className="text-xs font-sans">Status</TableHead>
                    <TableHead className="text-xs font-sans">Last Updated</TableHead>
                    <TableHead className="text-xs font-sans text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {crops.map(crop => {
                    const chain = Array.isArray(crop.supplyChain) ? crop.supplyChain : []
                    const lastEntry = chain.length > 0 ? chain[chain.length - 1] : null
                    const isExpanded = expandedCrop === crop.id
                    const currentStageIdx = lastEntry ? stageOrder.indexOf(lastEntry.status) : -1

                    return (
                      <React.Fragment key={crop.id}>
                        <TableRow className="cursor-pointer hover:bg-secondary/50" onClick={() => setExpandedCrop(isExpanded ? null : crop.id)}>
                          <TableCell className="font-mono text-xs">{crop.batchId}</TableCell>
                          <TableCell className="font-sans text-sm font-medium">{crop.name}</TableCell>
                          <TableCell>
                            <Badge className={cn("text-[10px] font-sans border", statusBadgeColors[crop.status] ?? 'bg-muted')}>
                              {crop.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-xs font-sans text-muted-foreground">{lastEntry?.date ?? 'N/A'}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button size="sm" variant="outline" className="h-7 text-xs font-sans" onClick={(e) => { e.stopPropagation(); setSelectedCropId(crop.id); setDialogOpen(true) }}>
                                Update
                              </Button>
                              {isExpanded ? <FiChevronUp className="w-4 h-4 text-muted-foreground" /> : <FiChevronDown className="w-4 h-4 text-muted-foreground" />}
                            </div>
                          </TableCell>
                        </TableRow>

                        {/* Expanded journey timeline */}
                        {isExpanded && (
                          <TableRow>
                            <TableCell colSpan={5} className="bg-muted/30 p-4">
                              {/* Horizontal stepper */}
                              <div className="flex items-center justify-between mb-4">
                                {stageOrder.map((stage, idx) => {
                                  const Icon = stageIcons[stage] ?? FiPackage
                                  const isComplete = idx <= currentStageIdx
                                  const isCurrent = idx === currentStageIdx
                                  return (
                                    <React.Fragment key={stage}>
                                      <div className="flex flex-col items-center gap-1">
                                        <div className={cn("w-9 h-9 rounded-full flex items-center justify-center border-2 transition-colors", isComplete ? "bg-primary text-primary-foreground border-primary" : "bg-background text-muted-foreground border-border/50")}>
                                          <Icon className="w-4 h-4" />
                                        </div>
                                        <span className={cn("text-[10px] font-sans", isCurrent ? "font-semibold" : "text-muted-foreground")}>{stageLabels[stage]}</span>
                                      </div>
                                      {idx < stageOrder.length - 1 && (
                                        <div className={cn("flex-1 h-0.5 mx-1", idx < currentStageIdx ? "bg-primary" : "bg-border/40")} />
                                      )}
                                    </React.Fragment>
                                  )
                                })}
                              </div>

                              {/* Entries */}
                              {chain.length === 0 ? (
                                <p className="text-xs text-muted-foreground font-sans text-center py-2">No supply chain entries yet.</p>
                              ) : (
                                <div className="space-y-2">
                                  {chain.map(entry => (
                                    <div key={entry.id} className="flex items-start gap-3 p-2 rounded-md bg-background border border-border/20">
                                      <FiMapPin className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                                      <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-0.5">
                                          <Badge className={cn("text-[9px] font-sans border", statusBadgeColors[entry.status] ?? 'bg-muted')}>
                                            {stageLabels[entry.status] ?? entry.status}
                                          </Badge>
                                          <span className="text-[10px] text-muted-foreground font-sans">{entry.date}</span>
                                        </div>
                                        <p className="text-xs font-sans font-medium">{entry.location}</p>
                                        {entry.notes && <p className="text-[11px] text-muted-foreground font-sans">{entry.notes}</p>}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </TableCell>
                          </TableRow>
                        )}
                      </React.Fragment>
                    )
                  })}
                </TableBody>
              </Table>
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      {/* Update Status Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif">Update Supply Chain Status</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 mt-2">
            <div>
              <Label className="text-xs font-sans">Crop</Label>
              <Select value={selectedCropId} onValueChange={setSelectedCropId}>
                <SelectTrigger className="h-9 text-sm font-sans"><SelectValue placeholder="Select crop" /></SelectTrigger>
                <SelectContent>
                  {crops.map(c => <SelectItem key={c.id} value={c.id}>{c.name} ({c.batchId})</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs font-sans">Status *</Label>
              <Select value={formData.status} onValueChange={v => setFormData(p => ({ ...p, status: v }))}>
                <SelectTrigger className="h-9 text-sm font-sans"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {stageOrder.map(s => <SelectItem key={s} value={s}>{stageLabels[s]}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs font-sans">Location *</Label>
              <Input className="h-9 text-sm font-sans" placeholder="e.g., Warehouse, Delhi" value={formData.location} onChange={e => setFormData(p => ({ ...p, location: e.target.value }))} />
            </div>
            <div>
              <Label className="text-xs font-sans">Date *</Label>
              <Input type="date" className="h-9 text-sm font-sans" value={formData.date} onChange={e => setFormData(p => ({ ...p, date: e.target.value }))} />
            </div>
            <div>
              <Label className="text-xs font-sans">Notes</Label>
              <Textarea className="text-sm font-sans resize-none" rows={2} placeholder="Optional notes..." value={formData.notes} onChange={e => setFormData(p => ({ ...p, notes: e.target.value }))} />
            </div>
            <Button onClick={handleSubmit} disabled={!selectedCropId || !formData.location || !formData.date} className="w-full font-sans text-sm">
              Update Status
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

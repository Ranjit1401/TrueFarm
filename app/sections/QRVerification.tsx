'use client'

import React, { useState } from 'react'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { FiGrid, FiCopy, FiCheck, FiShield, FiLoader, FiMapPin } from 'react-icons/fi'
import { GiWheat, GiFarmTractor, GiPlantSeed } from 'react-icons/gi'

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
interface NarrativeResult {
  batch_id: string; crop_name: string; narrative_title: string; narrative_summary: string
  trust_score: string; key_highlights: { icon: string; label: string; detail: string }[]
  journey_stages: { stage: string; date: string; description: string }[]
  safety_statement: string
}

interface QRVerificationProps {
  crops: Crop[]
  onVerifyBatch: (cropId: string) => Promise<NarrativeResult | null>
  selectedQRCropId: string | null
}

function QRCodeDisplay({ batchId }: { batchId: string }) {
  // Simple text-based QR representation
  const size = 9
  const pattern: number[][] = []
  let hash = 0
  for (let i = 0; i < batchId.length; i++) {
    hash = ((hash << 5) - hash + batchId.charCodeAt(i)) | 0
  }
  for (let r = 0; r < size; r++) {
    const row: number[] = []
    for (let c = 0; c < size; c++) {
      // Fixed corner patterns
      const isCorner = (r < 3 && c < 3) || (r < 3 && c >= size - 3) || (r >= size - 3 && c < 3)
      if (isCorner) {
        const cr = r < 3 ? r : r - (size - 3)
        const cc = c < 3 ? c : c - (size - 3)
        row.push((cr === 0 || cr === 2 || cc === 0 || cc === 2 || (cr === 1 && cc === 1)) ? 1 : 0)
      } else {
        row.push(Math.abs((hash * (r + 1) * (c + 1) + r * 7 + c * 13) % 3) < 2 ? 1 : 0)
      }
    }
    pattern.push(row)
  }

  return (
    <div className="inline-block p-3 bg-white rounded-lg border border-border/30">
      <div className="flex flex-col gap-0">
        {pattern.map((row, ri) => (
          <div key={ri} className="flex gap-0">
            {row.map((cell, ci) => (
              <div key={ci} className={cn("w-4 h-4", cell ? "bg-foreground" : "bg-white")} />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

const trustColors: Record<string, string> = {
  verified: 'bg-green-100 text-green-800 border-green-200',
  partially_verified: 'bg-amber-100 text-amber-800 border-amber-200',
  unverified: 'bg-red-100 text-red-800 border-red-200',
}

const stageLabels: Record<string, string> = {
  'harvested': 'Harvested', 'picked-up': 'Picked Up', 'in-transit': 'In Transit', 'delivered': 'Delivered',
}

export default function QRVerification({ crops, onVerifyBatch, selectedQRCropId }: QRVerificationProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [verifyingId, setVerifyingId] = useState<string | null>(null)
  const [narrative, setNarrative] = useState<NarrativeResult | null>(null)
  const [narrativeCropId, setNarrativeCropId] = useState<string | null>(null)
  const [verifyError, setVerifyError] = useState<string | null>(null)

  const handleCopy = (batchId: string) => {
    navigator.clipboard.writeText(batchId)
    setCopiedId(batchId)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const handleVerify = async (cropId: string) => {
    setVerifyingId(cropId)
    setVerifyError(null)
    setNarrative(null)
    try {
      const result = await onVerifyBatch(cropId)
      if (result) {
        setNarrative(result)
        setNarrativeCropId(cropId)
      } else {
        setVerifyError('Failed to generate narrative. Please try again.')
      }
    } catch {
      setVerifyError('An error occurred during verification.')
    }
    setVerifyingId(null)
  }

  const selectedCrop = selectedQRCropId ? crops.find(c => c.id === selectedQRCropId) : null

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-serif font-bold tracking-wide">QR Codes & Verification</h2>
        <p className="text-sm text-muted-foreground font-sans mt-1">Generate QR codes and verify batches for consumers</p>
      </div>

      <Tabs defaultValue={selectedCrop ? 'consumer' : 'farmer'} className="w-full">
        <TabsList className="font-sans">
          <TabsTrigger value="farmer" className="font-sans text-sm">Farmer View</TabsTrigger>
          <TabsTrigger value="consumer" className="font-sans text-sm">Consumer Verification</TabsTrigger>
        </TabsList>

        {/* Farmer view - QR generation */}
        <TabsContent value="farmer" className="mt-4">
          {crops.length === 0 ? (
            <Card className="border-border/30 shadow-sm">
              <CardContent className="py-12 text-center">
                <FiGrid className="w-10 h-10 text-muted-foreground/40 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground font-sans">No crops to generate QR codes for.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {crops.map(crop => (
                <Card key={crop.id} className="border-border/30 shadow-sm">
                  <CardContent className="pt-5 pb-4 flex flex-col items-center">
                    <QRCodeDisplay batchId={crop.batchId} />
                    <p className="font-sans font-semibold text-sm mt-3">{crop.name}</p>
                    <p className="text-xs text-muted-foreground font-sans mt-0.5">{crop.batchId}</p>
                    <div className="flex gap-2 mt-3">
                      <Button size="sm" variant="outline" className="text-xs font-sans h-7 gap-1" onClick={() => handleCopy(crop.batchId)}>
                        {copiedId === crop.batchId ? <FiCheck className="w-3 h-3" /> : <FiCopy className="w-3 h-3" />}
                        {copiedId === crop.batchId ? 'Copied' : 'Copy ID'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Consumer verification */}
        <TabsContent value="consumer" className="mt-4">
          {crops.length === 0 ? (
            <Card className="border-border/30 shadow-sm">
              <CardContent className="py-12 text-center">
                <FiShield className="w-10 h-10 text-muted-foreground/40 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground font-sans">No batches available for verification.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {/* Crop selector cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {crops.map(crop => {
                  const chain = Array.isArray(crop.supplyChain) ? crop.supplyChain : []
                  const activities = Array.isArray(crop.activities) ? crop.activities : []
                  const safetyScore = crop.aiAnalysis?.overall_safety_score
                  const isVerifying = verifyingId === crop.id
                  const hasNarrative = narrativeCropId === crop.id && narrative

                  return (
                    <Card key={crop.id} className="border-border/30 shadow-sm">
                      <CardContent className="pt-5 pb-4">
                        {/* Crop hero */}
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <p className="font-serif font-bold text-lg">{crop.name}</p>
                            <p className="text-xs text-muted-foreground font-sans">{crop.seedType} | {crop.location}</p>
                            <p className="text-[10px] text-muted-foreground font-mono mt-1">{crop.batchId}</p>
                          </div>
                          <div className="flex flex-col items-end gap-1">
                            {safetyScore && (
                              <Badge className={cn("text-[10px] font-sans border", safetyScore === 'safe' ? 'bg-green-100 text-green-800 border-green-200' : safetyScore === 'warning' ? 'bg-amber-100 text-amber-800 border-amber-200' : 'bg-red-100 text-red-800 border-red-200')}>
                                {safetyScore === 'safe' ? 'Safe' : safetyScore === 'warning' ? 'Caution' : 'Alert'}
                              </Badge>
                            )}
                            <Badge className="text-[10px] font-sans border bg-primary/10 text-primary border-primary/20">
                              <FiShield className="w-3 h-3 mr-1" /> Blockchain Verified
                            </Badge>
                          </div>
                        </div>

                        {/* Quick stats */}
                        <div className="grid grid-cols-3 gap-2 mb-3">
                          <div className="text-center p-2 rounded bg-muted/50">
                            <p className="text-lg font-serif font-bold">{activities.length}</p>
                            <p className="text-[9px] font-sans text-muted-foreground">Activities</p>
                          </div>
                          <div className="text-center p-2 rounded bg-muted/50">
                            <p className="text-lg font-serif font-bold">{chain.length}</p>
                            <p className="text-[9px] font-sans text-muted-foreground">Checkpoints</p>
                          </div>
                          <div className="text-center p-2 rounded bg-muted/50">
                            <p className="text-lg font-serif font-bold">{crop.landArea}</p>
                            <p className="text-[9px] font-sans text-muted-foreground">{crop.landAreaUnit}</p>
                          </div>
                        </div>

                        {/* Supply chain mini-stepper */}
                        {chain.length > 0 && (
                          <div className="flex items-center gap-1 mb-3 overflow-x-auto">
                            {chain.map((entry, idx) => (
                              <React.Fragment key={entry.id}>
                                <div className="flex items-center gap-1 flex-shrink-0">
                                  <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                                    <FiMapPin className="w-3 h-3 text-primary-foreground" />
                                  </div>
                                  <span className="text-[9px] font-sans whitespace-nowrap">{stageLabels[entry.status] ?? entry.status}</span>
                                </div>
                                {idx < chain.length - 1 && <div className="w-4 h-px bg-primary flex-shrink-0" />}
                              </React.Fragment>
                            ))}
                          </div>
                        )}

                        <Button className="w-full font-sans text-sm gap-2" onClick={() => handleVerify(crop.id)} disabled={isVerifying}>
                          {isVerifying ? <FiLoader className="w-4 h-4 animate-spin" /> : <FiShield className="w-4 h-4" />}
                          {isVerifying ? 'Verifying...' : 'Verify Batch'}
                        </Button>

                        {/* Narrative result */}
                        {hasNarrative && (
                          <div className="mt-4 space-y-3 border-t border-border/20 pt-3">
                            <div className="flex items-center justify-between">
                              <p className="font-serif font-bold text-base">{narrative?.narrative_title ?? 'Story'}</p>
                              {narrative?.trust_score && (
                                <Badge className={cn("text-[10px] font-sans border", trustColors[narrative.trust_score] ?? 'bg-muted')}>
                                  {(narrative.trust_score ?? '').replace('_', ' ')}
                                </Badge>
                              )}
                            </div>

                            <p className="text-sm font-sans leading-relaxed">{narrative?.narrative_summary ?? ''}</p>

                            {/* Key highlights */}
                            {Array.isArray(narrative?.key_highlights) && narrative.key_highlights.length > 0 && (
                              <div className="space-y-2">
                                <p className="text-xs font-sans font-semibold uppercase tracking-wider text-muted-foreground">Key Highlights</p>
                                <div className="grid grid-cols-1 gap-2">
                                  {narrative.key_highlights.map((h, i) => (
                                    <div key={i} className="flex items-start gap-2 p-2 rounded bg-muted/50">
                                      <GiPlantSeed className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                                      <div>
                                        <p className="text-xs font-sans font-semibold">{h?.label ?? ''}</p>
                                        <p className="text-[11px] font-sans text-muted-foreground">{h?.detail ?? ''}</p>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Journey stages */}
                            {Array.isArray(narrative?.journey_stages) && narrative.journey_stages.length > 0 && (
                              <div className="space-y-2">
                                <p className="text-xs font-sans font-semibold uppercase tracking-wider text-muted-foreground">Journey</p>
                                <div className="relative pl-5 space-y-2">
                                  <div className="absolute left-2 top-1 bottom-1 w-px bg-primary/30" />
                                  {narrative.journey_stages.map((s, i) => (
                                    <div key={i} className="relative">
                                      <div className="absolute left-[-14px] top-1.5 w-2.5 h-2.5 rounded-full bg-primary" />
                                      <p className="text-xs font-sans font-semibold">{s?.stage ?? ''}</p>
                                      <p className="text-[10px] font-sans text-muted-foreground">{s?.date ?? ''}</p>
                                      <p className="text-[11px] font-sans">{s?.description ?? ''}</p>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Safety statement */}
                            {narrative?.safety_statement && (
                              <div className="p-3 rounded-lg bg-green-50 border border-green-200">
                                <div className="flex items-center gap-2 mb-1">
                                  <FiShield className="w-4 h-4 text-green-700" />
                                  <p className="text-xs font-sans font-semibold text-green-800">Safety Statement</p>
                                </div>
                                <p className="text-xs font-sans text-green-700">{narrative.safety_statement}</p>
                              </div>
                            )}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  )
                })}
              </div>

              {verifyError && (
                <p className="text-sm text-destructive font-sans bg-destructive/10 px-4 py-2 rounded-lg">{verifyError}</p>
              )}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

'use client'

import React, { useState, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { generateUUID } from '@/lib/utils'
import Sidebar from './sections/Sidebar'
import type { ViewType } from './sections/Sidebar'
import Dashboard from './sections/Dashboard'
import CropDetail from './sections/CropDetail'
import SupplyChainSection from './sections/SupplyChain'
import QRVerification from './sections/QRVerification'
import Expenses from './sections/Expenses'

// ── Agent IDs ──
const FARM_ANALYZER_ID = '69b8ed5c185cde004f30cd9a'
const SUPPLY_NARRATOR_ID = '69b8ed5cae3a530519abe1e3'

// ── Types ──
interface Activity {
  id: string; type: string; description: string; quantity: number; unit: string; cost: number; date: string; notes: string
}
interface SupplyChainEntry {
  id: string; status: string; location: string; notes: string; date: string
}
interface AIAlert {
  severity: string; title: string; description: string; recommendation: string; affected_activity: string
}
interface AIAnalysisResult {
  batch_id: string; crop_name: string; overall_safety_score: string; total_activities_analyzed: number
  alerts: AIAlert[]; summary: string
}
interface NarrativeResult {
  batch_id: string; crop_name: string; narrative_title: string; narrative_summary: string
  trust_score: string; key_highlights: { icon: string; label: string; detail: string }[]
  journey_stages: { stage: string; date: string; description: string }[]
  safety_statement: string
}
interface Crop {
  id: string; name: string; seedType: string; location: string; landArea: number; landAreaUnit: string
  status: 'planted' | 'growing' | 'harvested' | 'in-transit' | 'delivered'
  registeredDate: string; batchId: string; blockchainHash: string
  activities: Activity[]; supplyChain: SupplyChainEntry[]; aiAnalysis: AIAnalysisResult | null
}

// ── Demo Data ──
const demoData: Crop[] = [
  {
    id: 'demo-1', name: 'Organic Basmati Rice', seedType: 'Pusa Basmati 1121', location: 'Punjab, India',
    landArea: 5, landAreaUnit: 'acres', status: 'harvested', registeredDate: '2025-01-15',
    batchId: 'BATCH-TF-2025-001', blockchainHash: '0x7f3a...8b2c',
    activities: [
      { id: 'a1', type: 'fertilizer', description: 'NPK 20-20-20 application', quantity: 50, unit: 'kg', cost: 1200, date: '2025-01-20', notes: 'Pre-sowing fertilization' },
      { id: 'a2', type: 'irrigation', description: 'Flood irrigation', quantity: 5000, unit: 'liters', cost: 800, date: '2025-02-01', notes: 'Initial irrigation cycle' },
      { id: 'a3', type: 'pesticide', description: 'Neem oil spray', quantity: 10, unit: 'liters', cost: 600, date: '2025-02-15', notes: 'Organic pest control' },
      { id: 'a4', type: 'pesticide', description: 'Chlorpyrifos application', quantity: 8, unit: 'liters', cost: 900, date: '2025-02-20', notes: 'Targeted pest control for stem borer' },
      { id: 'a5', type: 'pesticide', description: 'Malathion spray', quantity: 12, unit: 'liters', cost: 750, date: '2025-02-28', notes: 'Aphid control - third application this month' },
      { id: 'a6', type: 'labor', description: 'Harvesting crew', quantity: 8, unit: 'workers', cost: 4000, date: '2025-04-10', notes: 'Manual harvest' },
    ],
    supplyChain: [
      { id: 's1', status: 'harvested', location: 'Farm, Punjab', notes: 'Crop harvested', date: '2025-04-10' },
      { id: 's2', status: 'picked-up', location: 'Collection Center, Amritsar', notes: 'Picked up by logistics', date: '2025-04-12' },
    ],
    aiAnalysis: null,
  },
  {
    id: 'demo-2', name: 'Red Cherry Tomatoes', seedType: 'Hybrid Roma VF', location: 'Maharashtra, India',
    landArea: 2, landAreaUnit: 'acres', status: 'growing', registeredDate: '2025-02-01',
    batchId: 'BATCH-TF-2025-002', blockchainHash: '0x3c9d...1e7f',
    activities: [
      { id: 'b1', type: 'fertilizer', description: 'Vermicompost application', quantity: 200, unit: 'kg', cost: 2000, date: '2025-02-05', notes: 'Organic base fertilizer' },
      { id: 'b2', type: 'irrigation', description: 'Drip irrigation setup', quantity: 3000, unit: 'liters', cost: 500, date: '2025-02-10', notes: 'Daily drip cycle' },
      { id: 'b3', type: 'pesticide', description: 'Trichoderma spray', quantity: 5, unit: 'liters', cost: 400, date: '2025-03-01', notes: 'Bio-fungicide' },
      { id: 'b4', type: 'labor', description: 'Pruning and staking', quantity: 4, unit: 'workers', cost: 1600, date: '2025-03-10', notes: 'Vine maintenance' },
      { id: 'b5', type: 'fertilizer', description: 'Calcium nitrate foliar', quantity: 10, unit: 'kg', cost: 800, date: '2025-03-15', notes: 'Prevent blossom end rot' },
    ],
    supplyChain: [], aiAnalysis: null,
  },
  {
    id: 'demo-3', name: 'Golden Wheat', seedType: 'HD-2967', location: 'Haryana, India',
    landArea: 10, landAreaUnit: 'acres', status: 'delivered', registeredDate: '2024-11-01',
    batchId: 'BATCH-TF-2024-003', blockchainHash: '0x1a5b...9d4e',
    activities: [
      { id: 'c1', type: 'fertilizer', description: 'DAP application', quantity: 100, unit: 'kg', cost: 3500, date: '2024-11-05', notes: 'Sowing time fertilization' },
      { id: 'c2', type: 'irrigation', description: 'Sprinkler irrigation', quantity: 15000, unit: 'liters', cost: 2000, date: '2024-12-01', notes: 'First irrigation' },
      { id: 'c3', type: 'pesticide', description: 'Propiconazole spray', quantity: 3, unit: 'liters', cost: 500, date: '2025-01-10', notes: 'Rust prevention' },
      { id: 'c4', type: 'labor', description: 'Combine harvesting', quantity: 1, unit: 'machine', cost: 5000, date: '2025-03-15', notes: 'Mechanical harvest' },
      { id: 'c5', type: 'fertilizer', description: 'Urea top dressing', quantity: 80, unit: 'kg', cost: 1600, date: '2024-12-20', notes: 'Growth stage nutrition' },
    ],
    supplyChain: [
      { id: 't1', status: 'harvested', location: 'Farm, Karnal', notes: 'Wheat harvested at full maturity', date: '2025-03-15' },
      { id: 't2', status: 'picked-up', location: 'Grain Market, Karnal', notes: 'Collected by transport', date: '2025-03-17' },
      { id: 't3', status: 'in-transit', location: 'Highway NH-44', notes: 'En route to Delhi warehouse', date: '2025-03-18' },
      { id: 't4', status: 'delivered', location: 'Delhi Wholesale Market', notes: 'Delivered and verified', date: '2025-03-20' },
    ],
    aiAnalysis: null,
  },
]

// ── ErrorBoundary ──
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ── Main Page ──
export default function Page() {
  const [activeView, setActiveView] = useState<ViewType>('dashboard')
  const [crops, setCrops] = useState<Crop[]>([])
  const [demoMode, setDemoMode] = useState(false)
  const [selectedCropId, setSelectedCropId] = useState<string | null>(null)
  const [selectedQRCropId, setSelectedQRCropId] = useState<string | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [analysisLoading, setAnalysisLoading] = useState(false)
  const [analysisError, setAnalysisError] = useState<string | null>(null)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Toggle demo mode
  const handleToggleDemo = useCallback(() => {
    if (demoMode) {
      setCrops([])
      setDemoMode(false)
      setSelectedCropId(null)
      setSelectedQRCropId(null)
    } else {
      setCrops(demoData.map(c => ({ ...c, activities: [...c.activities], supplyChain: [...c.supplyChain] })))
      setDemoMode(true)
    }
  }, [demoMode])

  // Register new crop
  const handleRegisterCrop = useCallback((data: { name: string; seedType: string; location: string; landArea: number; landAreaUnit: string }) => {
    const id = generateUUID()
    const batchId = `BATCH-TF-${new Date().getFullYear()}-${String(crops.length + 1).padStart(3, '0')}`
    const hash = `0x${id.replace(/-/g, '').substring(0, 8)}...${id.replace(/-/g, '').substring(8, 12)}`
    const newCrop: Crop = {
      id,
      name: data.name,
      seedType: data.seedType,
      location: data.location,
      landArea: data.landArea,
      landAreaUnit: data.landAreaUnit,
      status: 'planted',
      registeredDate: new Date().toISOString().split('T')[0],
      batchId,
      blockchainHash: hash,
      activities: [],
      supplyChain: [],
      aiAnalysis: null,
    }
    setCrops(prev => [...prev, newCrop])
  }, [crops.length])

  // Add activity to crop
  const handleAddActivity = useCallback((cropId: string, activity: Omit<Activity, 'id'>) => {
    setCrops(prev => prev.map(c => {
      if (c.id !== cropId) return c
      const newAct: Activity = { ...activity, id: generateUUID() }
      return { ...c, activities: [...c.activities, newAct] }
    }))
  }, [])

  // Update supply chain
  const handleUpdateSupplyChain = useCallback((cropId: string, entry: Omit<SupplyChainEntry, 'id'>) => {
    setCrops(prev => prev.map(c => {
      if (c.id !== cropId) return c
      const newEntry: SupplyChainEntry = { ...entry, id: generateUUID() }
      const statusMap: Record<string, Crop['status']> = {
        'harvested': 'harvested', 'picked-up': 'in-transit', 'in-transit': 'in-transit', 'delivered': 'delivered'
      }
      return { ...c, supplyChain: [...c.supplyChain, newEntry], status: statusMap[entry.status] ?? c.status }
    }))
  }, [])

  // Run AI analysis on all crops
  const handleRunAnalysis = useCallback(async () => {
    if (crops.length === 0) return
    setAnalysisLoading(true)
    setAnalysisError(null)
    setActiveAgentId(FARM_ANALYZER_ID)

    try {
      const updatedCrops = [...crops]
      for (let i = 0; i < updatedCrops.length; i++) {
        const crop = updatedCrops[i]
        const message = JSON.stringify({
          batch_id: crop.batchId,
          crop_name: crop.name,
          activities: crop.activities,
        })
        const result = await callAIAgent(message, FARM_ANALYZER_ID)
        if (result.success && result?.response?.result) {
          const data = result.response.result
          updatedCrops[i] = {
            ...updatedCrops[i],
            aiAnalysis: {
              batch_id: data?.batch_id ?? crop.batchId,
              crop_name: data?.crop_name ?? crop.name,
              overall_safety_score: data?.overall_safety_score ?? 'safe',
              total_activities_analyzed: data?.total_activities_analyzed ?? 0,
              alerts: Array.isArray(data?.alerts) ? data.alerts : [],
              summary: data?.summary ?? '',
            },
          }
        }
      }
      setCrops(updatedCrops)
    } catch {
      setAnalysisError('Failed to run AI analysis. Please try again.')
    }
    setAnalysisLoading(false)
    setActiveAgentId(null)
  }, [crops])

  // Verify batch (narrator agent)
  const handleVerifyBatch = useCallback(async (cropId: string): Promise<NarrativeResult | null> => {
    const crop = crops.find(c => c.id === cropId)
    if (!crop) return null
    setActiveAgentId(SUPPLY_NARRATOR_ID)
    try {
      const message = JSON.stringify({
        batch_id: crop.batchId,
        crop_name: crop.name,
        activities: crop.activities,
        supply_chain: crop.supplyChain,
      })
      const result = await callAIAgent(message, SUPPLY_NARRATOR_ID)
      setActiveAgentId(null)
      if (result.success && result?.response?.result) {
        const data = result.response.result
        return {
          batch_id: data?.batch_id ?? crop.batchId,
          crop_name: data?.crop_name ?? crop.name,
          narrative_title: data?.narrative_title ?? '',
          narrative_summary: data?.narrative_summary ?? '',
          trust_score: data?.trust_score ?? 'unverified',
          key_highlights: Array.isArray(data?.key_highlights) ? data.key_highlights : [],
          journey_stages: Array.isArray(data?.journey_stages) ? data.journey_stages : [],
          safety_statement: data?.safety_statement ?? '',
        }
      }
    } catch {
      setActiveAgentId(null)
    }
    return null
  }, [crops])

  // Navigation helpers
  const handleViewCrop = (cropId: string) => {
    setSelectedCropId(cropId)
    setActiveView('crops')
  }
  const handleGenerateQR = (cropId: string) => {
    setSelectedQRCropId(cropId)
    setActiveView('qr-codes')
  }
  const handleBackFromCrop = () => {
    setSelectedCropId(null)
    setActiveView('dashboard')
  }

  const selectedCrop = selectedCropId ? crops.find(c => c.id === selectedCropId) : null

  // Alert count
  const alertCount = crops.reduce((sum, c) => {
    const alerts = Array.isArray(c.aiAnalysis?.alerts) ? c.aiAnalysis!.alerts : []
    return sum + alerts.length
  }, 0)

  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return <Dashboard crops={crops} onViewCrop={handleViewCrop} onGenerateQR={handleGenerateQR} onRunAnalysis={handleRunAnalysis} analysisLoading={analysisLoading} analysisError={analysisError} onRegisterCrop={handleRegisterCrop} />
      case 'crops':
      case 'activity':
        if (selectedCrop) {
          return <CropDetail crop={selectedCrop} onBack={handleBackFromCrop} onAddActivity={handleAddActivity} />
        }
        return <Dashboard crops={crops} onViewCrop={handleViewCrop} onGenerateQR={handleGenerateQR} onRunAnalysis={handleRunAnalysis} analysisLoading={analysisLoading} analysisError={analysisError} onRegisterCrop={handleRegisterCrop} />
      case 'expenses':
        return <Expenses crops={crops} />
      case 'supply-chain':
        return <SupplyChainSection crops={crops} onUpdateSupplyChain={handleUpdateSupplyChain} />
      case 'qr-codes':
        return <QRVerification crops={crops} onVerifyBatch={handleVerifyBatch} selectedQRCropId={selectedQRCropId} />
      default:
        return <Dashboard crops={crops} onViewCrop={handleViewCrop} onGenerateQR={handleGenerateQR} onRunAnalysis={handleRunAnalysis} analysisLoading={analysisLoading} analysisError={analysisError} onRegisterCrop={handleRegisterCrop} />
    }
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground">
        <Sidebar
          activeView={activeView}
          onViewChange={setActiveView}
          alertCount={alertCount}
          farmerName="Rajesh Kumar"
          demoMode={demoMode}
          onToggleDemo={handleToggleDemo}
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen(p => !p)}
        />

        {/* Main content */}
        <main className="md:ml-64 pt-14 md:pt-0 pb-20 md:pb-0 min-h-screen">
          <div className="max-w-5xl mx-auto px-4 md:px-6 py-6">
            {renderView()}
          </div>

          {/* Agent status footer */}
          <div className="fixed bottom-16 md:bottom-4 right-4 z-30">
            <div className="bg-card border border-border/30 rounded-lg shadow-lg p-3 max-w-xs">
              <p className="text-[10px] font-sans uppercase tracking-wider text-muted-foreground mb-1.5">Agent Status</p>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${activeAgentId === FARM_ANALYZER_ID ? 'bg-green-500 animate-pulse' : 'bg-muted-foreground/30'}`} />
                  <span className="text-[11px] font-sans">Farm Activity Analyzer</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${activeAgentId === SUPPLY_NARRATOR_ID ? 'bg-green-500 animate-pulse' : 'bg-muted-foreground/30'}`} />
                  <span className="text-[11px] font-sans">Supply Chain Narrator</span>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </ErrorBoundary>
  )
}

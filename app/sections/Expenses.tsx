'use client'

import React, { useState, useMemo } from 'react'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ScrollArea } from '@/components/ui/scroll-area'
import { FiDollarSign } from 'react-icons/fi'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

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

interface ExpensesProps {
  crops: Crop[]
}

const barColors = ['hsl(27, 61%, 26%)', 'hsl(43, 75%, 38%)', 'hsl(30, 55%, 25%)', 'hsl(35, 45%, 42%)']

const typeLabels: Record<string, string> = {
  fertilizer: 'Fertilizer',
  pesticide: 'Pesticide',
  irrigation: 'Irrigation',
  labor: 'Labor',
}

export default function Expenses({ crops }: ExpensesProps) {
  const [filterCrop, setFilterCrop] = useState('all')
  const [filterType, setFilterType] = useState('all')

  // Flatten all activities with crop info
  const allActivities = useMemo(() => {
    const result: (Activity & { cropName: string; cropId: string })[] = []
    crops.forEach(crop => {
      const acts = Array.isArray(crop.activities) ? crop.activities : []
      acts.forEach(a => result.push({ ...a, cropName: crop.name, cropId: crop.id }))
    })
    return result
  }, [crops])

  // Filtered activities
  const filteredActivities = useMemo(() => {
    return allActivities.filter(a => {
      if (filterCrop !== 'all' && a.cropId !== filterCrop) return false
      if (filterType !== 'all' && a.type !== filterType) return false
      return true
    })
  }, [allActivities, filterCrop, filterType])

  const totalExpenses = filteredActivities.reduce((s, a) => s + (a.cost ?? 0), 0)

  // Chart data - by type
  const chartData = useMemo(() => {
    const byType: Record<string, number> = {}
    filteredActivities.forEach(a => {
      const type = a.type ?? 'other'
      byType[type] = (byType[type] ?? 0) + (a.cost ?? 0)
    })
    return Object.entries(byType).map(([type, total]) => ({
      name: typeLabels[type] ?? type,
      total,
    }))
  }, [filteredActivities])

  // Chart data - by crop
  const cropChartData = useMemo(() => {
    const byCrop: Record<string, number> = {}
    filteredActivities.forEach(a => {
      byCrop[a.cropName] = (byCrop[a.cropName] ?? 0) + (a.cost ?? 0)
    })
    return Object.entries(byCrop).map(([name, total]) => ({ name, total }))
  }, [filteredActivities])

  const typeBadgeColors: Record<string, string> = {
    fertilizer: 'bg-green-100 text-green-800',
    pesticide: 'bg-red-100 text-red-800',
    irrigation: 'bg-blue-100 text-blue-800',
    labor: 'bg-purple-100 text-purple-800',
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-serif font-bold tracking-wide">Expenses</h2>
        <p className="text-sm text-muted-foreground font-sans mt-1">Track and analyze farming expenses</p>
      </div>

      {/* Total stat */}
      <Card className="border-border/30 shadow-sm">
        <CardContent className="pt-5 pb-4 px-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground font-sans uppercase tracking-wider">Total Expenses</p>
              <p className="text-3xl font-serif font-bold mt-1">&#8377;{totalExpenses.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground font-sans mt-1">{filteredActivities.length} transactions</p>
            </div>
            <div className="w-11 h-11 rounded-lg bg-accent/10 flex items-center justify-center">
              <FiDollarSign className="w-5 h-5 text-accent" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="w-48">
          <Select value={filterCrop} onValueChange={setFilterCrop}>
            <SelectTrigger className="h-9 text-sm font-sans"><SelectValue placeholder="Filter by crop" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Crops</SelectItem>
              {crops.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="w-48">
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="h-9 text-sm font-sans"><SelectValue placeholder="Filter by type" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="fertilizer">Fertilizer</SelectItem>
              <SelectItem value="pesticide">Pesticide</SelectItem>
              <SelectItem value="irrigation">Irrigation</SelectItem>
              <SelectItem value="labor">Labor</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Charts */}
      {allActivities.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="border-border/30 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-sans">By Activity Type</CardTitle>
            </CardHeader>
            <CardContent>
              {chartData.length === 0 ? (
                <p className="text-xs text-muted-foreground font-sans text-center py-8">No data</p>
              ) : (
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={chartData} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
                    <XAxis dataKey="name" tick={{ fontSize: 11, fontFamily: 'sans-serif' }} />
                    <YAxis tick={{ fontSize: 10, fontFamily: 'sans-serif' }} />
                    <Tooltip formatter={(v: number) => [`INR ${v.toLocaleString()}`, 'Total']} contentStyle={{ fontSize: 12, fontFamily: 'sans-serif' }} />
                    <Bar dataKey="total" radius={[4, 4, 0, 0]}>
                      {chartData.map((_, i) => (
                        <Cell key={i} fill={barColors[i % barColors.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card className="border-border/30 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-sans">By Crop</CardTitle>
            </CardHeader>
            <CardContent>
              {cropChartData.length === 0 ? (
                <p className="text-xs text-muted-foreground font-sans text-center py-8">No data</p>
              ) : (
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={cropChartData} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
                    <XAxis dataKey="name" tick={{ fontSize: 11, fontFamily: 'sans-serif' }} />
                    <YAxis tick={{ fontSize: 10, fontFamily: 'sans-serif' }} />
                    <Tooltip formatter={(v: number) => [`INR ${v.toLocaleString()}`, 'Total']} contentStyle={{ fontSize: 12, fontFamily: 'sans-serif' }} />
                    <Bar dataKey="total" radius={[4, 4, 0, 0]}>
                      {cropChartData.map((_, i) => (
                        <Cell key={i} fill={barColors[i % barColors.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Expense table */}
      <Card className="border-border/30 shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-sans">All Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredActivities.length === 0 ? (
            <div className="text-center py-8">
              <FiDollarSign className="w-10 h-10 text-muted-foreground/40 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground font-sans">No expenses recorded yet.</p>
            </div>
          ) : (
            <ScrollArea className="max-h-[400px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-xs font-sans">Crop</TableHead>
                    <TableHead className="text-xs font-sans">Type</TableHead>
                    <TableHead className="text-xs font-sans">Description</TableHead>
                    <TableHead className="text-xs font-sans text-right">Amount</TableHead>
                    <TableHead className="text-xs font-sans">Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredActivities.map((act) => (
                    <TableRow key={act.id}>
                      <TableCell className="text-sm font-sans">{act.cropName}</TableCell>
                      <TableCell>
                        <Badge className={cn("text-[10px] font-sans", typeBadgeColors[act.type] ?? 'bg-muted')}>
                          {typeLabels[act.type] ?? act.type}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs font-sans max-w-[200px] truncate">{act.description}</TableCell>
                      <TableCell className="text-sm font-sans font-medium text-right">&#8377;{(act.cost ?? 0).toLocaleString()}</TableCell>
                      <TableCell className="text-xs font-sans text-muted-foreground">{act.date}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

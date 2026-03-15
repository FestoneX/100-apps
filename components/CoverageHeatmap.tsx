'use client'

import { useEffect, useRef } from 'react'

interface Props {
  plans: any[]
  userSymptomCategories: string[]
}

const COVERAGE_LABELS: Record<string, string> = {
  dental: '🦷 Dental',
  cardiac: '❤️ Cardiac',
  emergency: '🚨 Emergency',
  prescriptions: '💊 Rx',
  orthopedic: '🦴 Ortho',
  mental_health: '🧠 Mental',
  maternity: '👶 Maternity',
  vision: '👁️ Vision',
  physiotherapy: '🏃 Physio',
  oncology: '🔬 Oncology',
}

function interpolateColor(value: number): string {
  if (value >= 0.8) {
    return 'rgb(34,197,94)'
  } else if (value >= 0.5) {
    const t = (value - 0.5) / 0.3
    const r = Math.round(234 + (34 - 234) * t)
    const g = Math.round(179 + (197 - 179) * t)
    const b = Math.round(8 + (94 - 8) * t)
    return `rgb(${r},${g},${b})`
  } else if (value >= 0.3) {
    const t = (value - 0.3) / 0.2
    const r = Math.round(239 + (234 - 239) * t)
    const g = Math.round(68 + (179 - 68) * t)
    const b = Math.round(68 + (8 - 68) * t)
    return `rgb(${r},${g},${b})`
  } else {
    return 'rgb(239,68,68)'
  }
}

export default function CoverageHeatmap({ plans, userSymptomCategories }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || plans.length === 0) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const categories = Object.keys(plans[0]?.coverage || {})
    const cellWidth = Math.floor((canvas.width - 120) / plans.length)
    const cellHeight = 36
    const headerHeight = 50
    canvas.height = headerHeight + categories.length * cellHeight + 10

    ctx.fillStyle = '#1E293B'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Draw column headers (plan names)
    plans.forEach((plan, col) => {
      ctx.fillStyle = '#94A3B8'
      ctx.font = 'bold 11px sans-serif'
      ctx.textAlign = 'center'
      const x = 120 + col * cellWidth + cellWidth / 2
      const name = plan.name.length > 12 ? plan.name.slice(0, 12) + '…' : plan.name
      ctx.fillText(name, x, 20)
      ctx.fillStyle = '#475569'
      ctx.font = '10px sans-serif'
      ctx.fillText(`${plan.monthly_cost_gel} GEL`, x, 38)
    })

    // Draw rows
    categories.forEach((cat, row) => {
      const y = headerHeight + row * cellHeight
      const isUserSymptom = userSymptomCategories.includes(cat)

      // Row label background
      if (isUserSymptom) {
        ctx.fillStyle = '#1D4ED8'
        ctx.fillRect(0, y, 115, cellHeight - 2)
      }
      ctx.fillStyle = isUserSymptom ? '#93C5FD' : '#94A3B8'
      ctx.font = isUserSymptom ? 'bold 11px sans-serif' : '11px sans-serif'
      ctx.textAlign = 'left'
      const label = COVERAGE_LABELS[cat] || cat
      ctx.fillText(label, 4, y + cellHeight / 2 + 4)

      // Cells
      plans.forEach((plan, col) => {
        const value = plan.coverage[cat] || 0
        const x = 120 + col * cellWidth
        ctx.fillStyle = interpolateColor(value)
        ctx.fillRect(x + 2, y + 2, cellWidth - 4, cellHeight - 6)

        ctx.fillStyle = value < 0.5 ? '#FFFFFF' : '#0F172A'
        ctx.font = 'bold 12px sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText(`${Math.round(value * 100)}%`, x + cellWidth / 2, y + cellHeight / 2 + 4)
      })
    })

  }, [plans, userSymptomCategories])

  if (plans.length === 0) return null

  return (
    <div className="overflow-x-auto">
      <canvas
        ref={canvasRef}
        width={Math.max(600, 120 + plans.length * 150)}
        height={400}
        className="rounded-lg"
      />
    </div>
  )
}

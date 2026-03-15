'use client'

import { useState } from 'react'

interface Props {
  plan: any
  onAddToCompare: () => void
  isCompared: boolean
}

const COVERAGE_LABELS: Record<string, string> = {
  dental: '🦷 Dental',
  cardiac: '❤️ Cardiac',
  emergency: '🚨 Emergency',
  prescriptions: '💊 Prescriptions',
  orthopedic: '🦴 Orthopedic',
  mental_health: '🧠 Mental Health',
  maternity: '👶 Maternity',
  vision: '👁️ Vision',
  physiotherapy: '🏃 Physiotherapy',
  oncology: '🔬 Oncology',
}

export default function PlanCard({ plan, onAddToCompare, isCompared }: Props) {
  const [expanded, setExpanded] = useState(false)

  const scoreColor = plan.score >= 7 ? 'text-green-400' : plan.score >= 4 ? 'text-yellow-400' : 'text-red-400'
  const scoreBg = plan.score >= 7 ? 'bg-green-900/50' : plan.score >= 4 ? 'bg-yellow-900/50' : 'bg-red-900/50'

  return (
    <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden hover:border-blue-600 transition-colors">
      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h3 className="text-lg font-bold text-white">{plan.name}</h3>
            <p className="text-slate-400 text-sm">{plan.provider} • {plan.country}</p>
          </div>
          {plan.score !== undefined && (
            <div className={`${scoreBg} ${scoreColor} px-3 py-1 rounded-full font-bold text-lg`}>
              {plan.score}/10
            </div>
          )}
        </div>

        <div className="flex items-center gap-4 mb-4">
          <div className="bg-slate-900 rounded-lg px-4 py-2 text-center">
            <p className="text-slate-400 text-xs">Monthly</p>
            <p className="text-white font-bold text-xl">{plan.monthly_cost_gel} <span className="text-slate-400 text-sm">GEL</span></p>
          </div>
          <div className="bg-slate-900 rounded-lg px-4 py-2 text-center">
            <p className="text-slate-400 text-xs">Annual Limit</p>
            <p className="text-white font-bold">{plan.annual_limit_gel.toLocaleString()} <span className="text-slate-400 text-sm">GEL</span></p>
          </div>
          <div className="bg-slate-900 rounded-lg px-4 py-2 text-center">
            <p className="text-slate-400 text-xs">Deductible</p>
            <p className="text-white font-bold">{plan.deductible_gel} <span className="text-slate-400 text-sm">GEL</span></p>
          </div>
        </div>

        {/* Coverage Bars */}
        <div className="space-y-2">
          {Object.entries(plan.coverage).slice(0, expanded ? 10 : 5).map(([key, value]) => (
            <div key={key} className="flex items-center gap-3">
              <span className="text-xs text-slate-400 w-28 flex-shrink-0">{COVERAGE_LABELS[key] || key}</span>
              <div className="flex-1 bg-slate-700 rounded-full h-2 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${(value as number) * 100}%`,
                    backgroundColor: (value as number) >= 0.8 ? '#22C55E' : (value as number) >= 0.5 ? '#F59E0B' : '#EF4444',
                  }}
                />
              </div>
              <span className="text-xs text-slate-300 w-10 text-right">{Math.round((value as number) * 100)}%</span>
            </div>
          ))}
        </div>

        {expanded && (
          <div className="mt-4 space-y-3">
            <div>
              <p className="text-slate-300 text-sm">{plan.description}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-green-400 text-xs font-medium mb-1">✓ Pros</p>
                {plan.pros.map((pro: string) => (
                  <p key={pro} className="text-slate-300 text-xs">• {pro}</p>
                ))}
              </div>
              <div>
                <p className="text-red-400 text-xs font-medium mb-1">✗ Cons</p>
                {plan.cons.map((con: string) => (
                  <p key={con} className="text-slate-300 text-xs">• {con}</p>
                ))}
              </div>
            </div>
            {plan.conditions.length > 0 && (
              <div className="bg-amber-900/30 rounded-lg p-3">
                <p className="text-amber-300 text-xs font-medium">⚠️ Conditions &amp; Exclusions</p>
                {plan.conditions.map((c: string) => (
                  <p key={c} className="text-amber-200 text-xs">{c.replace(/_/g, ' ')}</p>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="flex gap-3 mt-4">
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex-1 border border-slate-600 text-slate-300 hover:border-blue-500 hover:text-blue-400 py-2 rounded-lg text-sm transition-colors"
          >
            {expanded ? '▲ Less Details' : '▼ More Details'}
          </button>
          <button
            onClick={onAddToCompare}
            disabled={isCompared}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
              isCompared
                ? 'bg-green-900 text-green-400 cursor-default'
                : 'bg-blue-600 hover:bg-blue-700 text-white'
            }`}
          >
            {isCompared ? '✓ In Comparison' : '+ Compare'}
          </button>
        </div>
      </div>
    </div>
  )
}

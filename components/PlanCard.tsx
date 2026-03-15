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

  const scoreColor = plan.score >= 7 ? 'text-green-600' : plan.score >= 4 ? 'text-amber-600' : 'text-rose-500'
  const scoreBg = plan.score >= 7 ? 'bg-green-50 border border-green-200' : plan.score >= 4 ? 'bg-amber-50 border border-amber-200' : 'bg-rose-50 border border-rose-200'

  return (
    <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden hover:border-blue-300 hover:shadow-md transition-all shadow-sm">
      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h3 className="text-lg font-semibold text-stone-800">{plan.name}</h3>
            <p className="text-stone-500 text-sm">{plan.provider} · {plan.country}</p>
          </div>
          {plan.score !== undefined && (
            <div className={`${scoreBg} ${scoreColor} px-3 py-1 rounded-full font-bold text-base`}>
              {plan.score}/10
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 mb-4">
          <div className="bg-blue-50 rounded-xl px-4 py-2 text-center">
            <p className="text-stone-400 text-xs">Monthly</p>
            <p className="text-stone-800 font-bold text-xl">{plan.monthly_cost_gel} <span className="text-stone-400 text-sm">GEL</span></p>
          </div>
          <div className="bg-stone-50 rounded-xl px-4 py-2 text-center">
            <p className="text-stone-400 text-xs">Annual Limit</p>
            <p className="text-stone-800 font-bold">{plan.annual_limit_gel.toLocaleString()} <span className="text-stone-400 text-sm">GEL</span></p>
          </div>
          <div className="bg-stone-50 rounded-xl px-4 py-2 text-center">
            <p className="text-stone-400 text-xs">Deductible</p>
            <p className="text-stone-800 font-bold">{plan.deductible_gel} <span className="text-stone-400 text-sm">GEL</span></p>
          </div>
        </div>

        {/* Coverage Bars */}
        <div className="space-y-2">
          {Object.entries(plan.coverage).slice(0, expanded ? 10 : 5).map(([key, value]) => (
            <div key={key} className="flex items-center gap-3">
              <span className="text-xs text-stone-500 w-28 flex-shrink-0">{COVERAGE_LABELS[key] || key}</span>
              <div className="flex-1 bg-stone-100 rounded-full h-2 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${(value as number) * 100}%`,
                    backgroundColor: (value as number) >= 0.8 ? '#16a34a' : (value as number) >= 0.5 ? '#d97706' : '#ef4444',
                  }}
                />
              </div>
              <span className="text-xs text-stone-600 w-10 text-right">{Math.round((value as number) * 100)}%</span>
            </div>
          ))}
        </div>

        {expanded && (
          <div className="mt-4 space-y-3">
            <div>
              <p className="text-stone-600 text-sm">{plan.description}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-green-600 text-xs font-medium mb-1">✓ What's good</p>
                {plan.pros.map((pro: string) => (
                  <p key={pro} className="text-stone-600 text-xs">• {pro}</p>
                ))}
              </div>
              <div>
                <p className="text-rose-500 text-xs font-medium mb-1">✗ Watch out for</p>
                {plan.cons.map((con: string) => (
                  <p key={con} className="text-stone-600 text-xs">• {con}</p>
                ))}
              </div>
            </div>
            {plan.conditions.length > 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
                <p className="text-amber-700 text-xs font-medium">⚠️ Conditions &amp; Exclusions</p>
                {plan.conditions.map((c: string) => (
                  <p key={c} className="text-amber-600 text-xs">{c.replace(/_/g, ' ')}</p>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="flex gap-3 mt-4">
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex-1 border border-stone-200 text-stone-500 hover:border-blue-300 hover:text-blue-600 py-2 rounded-xl text-sm transition-colors"
          >
            {expanded ? '▲ Less' : '▼ Details'}
          </button>
          <button
            onClick={onAddToCompare}
            disabled={isCompared}
            className={`flex-1 py-2 rounded-xl text-sm font-medium transition-colors ${
              isCompared
                ? 'bg-green-50 text-green-600 border border-green-200 cursor-default'
                : 'bg-blue-500 hover:bg-blue-600 text-white shadow-sm'
            }`}
          >
            {isCompared ? '✓ Added to compare' : '+ Compare'}
          </button>
        </div>
      </div>
    </div>
  )
}

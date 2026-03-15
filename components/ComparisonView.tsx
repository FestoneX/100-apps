'use client'

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import CoverageHeatmap from './CoverageHeatmap'

interface Props {
  plans: any[]
  userSymptomCategories: string[]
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

export default function ComparisonView({ plans, userSymptomCategories }: Props) {
  if (plans.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="text-slate-400 text-lg">No plans to compare yet.</p>
        <p className="text-slate-500 text-sm mt-2">Use the Symptom Matcher to find and add plans to compare.</p>
      </div>
    )
  }

  const costData = plans.map(p => ({
    name: p.name,
    monthly: p.monthly_cost_gel,
    annual_limit: Math.round(p.annual_limit_gel / 1000),
    deductible: p.deductible_gel,
  }))

  const coverageCategories = Object.keys(plans[0]?.coverage || {})

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-white">Plan Comparison</h2>

      {/* Plan Headers */}
      <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${plans.length}, 1fr)` }}>
        {plans.map(plan => (
          <div key={plan.id} className="bg-slate-800 rounded-xl p-4 border border-slate-700 text-center">
            <h3 className="font-bold text-white">{plan.name}</h3>
            <p className="text-slate-400 text-sm">{plan.provider}</p>
            <p className="text-2xl font-bold text-blue-400 mt-2">{plan.monthly_cost_gel} GEL<span className="text-sm text-slate-400">/mo</span></p>
            {plan.score !== undefined && (
              <p className="text-sm text-slate-300 mt-1">Match Score: <span className="text-green-400 font-bold">{plan.score}/10</span></p>
            )}
          </div>
        ))}
      </div>

      {/* Coverage Heatmap */}
      <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
        <h3 className="text-lg font-bold text-white mb-4">Coverage Gap Heatmap</h3>
        <p className="text-slate-400 text-sm mb-4">
          <span className="text-green-400">■</span> Covered (80%+)
          <span className="text-yellow-400 ml-3">■</span> Partial (50-80%)
          <span className="text-orange-400 ml-3">■</span> Limited (30-50%)
          <span className="text-red-400 ml-3">■</span> Uncovered (&lt;30%)
        </p>
        <CoverageHeatmap plans={plans} userSymptomCategories={userSymptomCategories} />
      </div>

      {/* Cost Comparison Chart */}
      <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
        <h3 className="text-lg font-bold text-white mb-4">Monthly Cost Comparison (GEL)</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={costData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="name" stroke="#9CA3AF" tick={{ fill: '#9CA3AF', fontSize: 12 }} />
            <YAxis stroke="#9CA3AF" tick={{ fill: '#9CA3AF', fontSize: 12 }} />
            <Tooltip
              contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #475569', borderRadius: '8px' }}
              labelStyle={{ color: '#F1F5F9' }}
            />
            <Bar dataKey="monthly" fill="#3B82F6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Detailed Coverage Table */}
      <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-700">
            <tr>
              <th className="text-left text-slate-300 px-4 py-3 text-sm">Coverage Category</th>
              {plans.map(p => (
                <th key={p.id} className="text-center text-slate-300 px-4 py-3 text-sm">{p.name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {coverageCategories.map((cat, idx) => {
              const isSymptomCategory = userSymptomCategories.includes(cat)
              return (
                <tr
                  key={cat}
                  className={`${idx % 2 === 0 ? 'bg-slate-800' : 'bg-slate-800/50'} ${isSymptomCategory ? 'ring-1 ring-inset ring-blue-500/30' : ''}`}
                >
                  <td className="px-4 py-3 text-sm">
                    <span className="text-slate-300">{COVERAGE_LABELS[cat] || cat}</span>
                    {isSymptomCategory && <span className="ml-2 text-xs text-blue-400">● your need</span>}
                  </td>
                  {plans.map(plan => {
                    const val = plan.coverage[cat] || 0
                    const bg = val >= 0.8
                      ? 'bg-green-900/40 text-green-300'
                      : val >= 0.5
                      ? 'bg-yellow-900/40 text-yellow-300'
                      : val >= 0.3
                      ? 'bg-orange-900/40 text-orange-300'
                      : 'bg-red-900/40 text-red-300'
                    return (
                      <td key={plan.id} className="px-4 py-3 text-center">
                        <span className={`${bg} px-2 py-1 rounded-lg text-xs font-medium`}>
                          {Math.round(val * 100)}%
                        </span>
                      </td>
                    )
                  })}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

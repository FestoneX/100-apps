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
        <p className="text-stone-400 text-lg">No plans to compare yet.</p>
        <p className="text-stone-400 text-sm mt-2">Run the Symptom Matcher first, then add plans to compare.</p>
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
      <h2 className="text-xl font-semibold text-stone-800">Side-by-Side Comparison</h2>

      {/* Plan Headers */}
      <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${plans.length}, 1fr)` }}>
        {plans.map(plan => (
          <div key={plan.id} className="bg-white rounded-2xl p-4 border border-stone-200 text-center shadow-sm">
            <h3 className="font-semibold text-stone-800">{plan.name}</h3>
            <p className="text-stone-400 text-sm">{plan.provider}</p>
            <p className="text-2xl font-bold text-blue-500 mt-2">{plan.monthly_cost_gel} GEL<span className="text-sm text-stone-400">/mo</span></p>
            {plan.score !== undefined && (
              <p className="text-sm text-stone-500 mt-1">Match Score: <span className="text-green-600 font-bold">{plan.score}/10</span></p>
            )}
          </div>
        ))}
      </div>

      {/* Coverage Heatmap */}
      <div className="bg-white rounded-2xl p-6 border border-stone-200 shadow-sm">
        <h3 className="text-lg font-semibold text-stone-800 mb-3">Coverage at a Glance</h3>
        <p className="text-stone-500 text-sm mb-4">
          <span className="text-green-600 font-medium">■</span> Well covered (80%+)
          <span className="text-amber-500 font-medium ml-3">■</span> Partial (50–80%)
          <span className="text-orange-500 font-medium ml-3">■</span> Limited (30–50%)
          <span className="text-red-500 font-medium ml-3">■</span> Not covered (&lt;30%)
        </p>
        <CoverageHeatmap plans={plans} userSymptomCategories={userSymptomCategories} />
      </div>

      {/* Cost Comparison Chart */}
      <div className="bg-white rounded-2xl p-6 border border-stone-200 shadow-sm">
        <h3 className="text-lg font-semibold text-stone-800 mb-4">Monthly Cost (GEL)</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={costData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
            <XAxis dataKey="name" stroke="#a8a29e" tick={{ fill: '#78716c', fontSize: 12 }} />
            <YAxis stroke="#a8a29e" tick={{ fill: '#78716c', fontSize: 12 }} />
            <Tooltip
              contentStyle={{ backgroundColor: '#fff', border: '1px solid #e7e5e4', borderRadius: '12px' }}
              labelStyle={{ color: '#292524' }}
            />
            <Bar dataKey="monthly" fill="#3b82f6" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Detailed Coverage Table */}
      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm">
        <table className="w-full">
          <thead className="bg-stone-50">
            <tr>
              <th className="text-left text-stone-600 px-4 py-3 text-sm font-medium">Coverage Area</th>
              {plans.map(p => (
                <th key={p.id} className="text-center text-stone-600 px-4 py-3 text-sm font-medium">{p.name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {coverageCategories.map((cat, idx) => {
              const isSymptomCategory = userSymptomCategories.includes(cat)
              return (
                <tr
                  key={cat}
                  className={`${idx % 2 === 0 ? 'bg-white' : 'bg-stone-50/50'} ${isSymptomCategory ? 'ring-1 ring-inset ring-blue-200' : ''}`}
                >
                  <td className="px-4 py-3 text-sm">
                    <span className="text-stone-700">{COVERAGE_LABELS[cat] || cat}</span>
                    {isSymptomCategory && <span className="ml-2 text-xs text-blue-500">● your need</span>}
                  </td>
                  {plans.map(plan => {
                    const val = plan.coverage[cat] || 0
                    const bg = val >= 0.8
                      ? 'bg-green-50 text-green-700'
                      : val >= 0.5
                      ? 'bg-amber-50 text-amber-700'
                      : val >= 0.3
                      ? 'bg-orange-50 text-orange-600'
                      : 'bg-red-50 text-red-600'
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

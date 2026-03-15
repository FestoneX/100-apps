'use client'

import { useState } from 'react'
import SymptomMatcher from '@/components/SymptomMatcher'
import ComparisonView from '@/components/ComparisonView'
import ConsultChat from '@/components/ConsultChat'
import ExportPanel from '@/components/ExportPanel'

export default function Home() {
  const [activeTab, setActiveTab] = useState('matcher')
  const [matchedPlans, setMatchedPlans] = useState<any[]>([])
  const [comparedPlans, setComparedPlans] = useState<any[]>([])
  const [userProfile, setUserProfile] = useState<any>(null)

  const tabs = [
    { id: 'matcher', label: '🔍 Symptom Matcher' },
    { id: 'compare', label: '📊 Compare Plans' },
    { id: 'chat', label: '💬 Consult Chat' },
    { id: 'export', label: '📄 Export' },
  ]

  return (
    <main className="min-h-screen bg-stone-50">
      {/* Header */}
      <header className="bg-white border-b border-stone-100 sticky top-0 z-50 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-stone-800">
              <span className="text-blue-500">Insure</span>Match Health
            </h1>
            <p className="text-stone-400 text-sm">Georgia 🇬🇪 &amp; Turkey 🇹🇷 · Find the plan that fits you</p>
          </div>
          <div className="text-right">
            <span className="text-xs bg-blue-50 text-blue-600 border border-blue-100 px-3 py-1 rounded-full">
              🔒 Stays on your device
            </span>
          </div>
        </div>
      </header>

      {/* Disclaimer Banner */}
      <div className="bg-amber-50 border-b border-amber-200">
        <div className="max-w-4xl mx-auto px-4 py-2 text-center">
          <p className="text-amber-700 text-sm">
            ⚠️ <strong>For information only</strong> — Not medical or financial advice.
            Please consult a licensed doctor and insurance agent before deciding.
          </p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white border-b border-stone-100">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex space-x-1 py-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'bg-blue-500 text-white shadow-sm'
                    : 'text-stone-500 hover:text-stone-800 hover:bg-stone-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        {activeTab === 'matcher' && (
          <SymptomMatcher
            onMatchComplete={(plans, profile) => {
              setMatchedPlans(plans)
              setUserProfile(profile)
            }}
            onAddToCompare={(plan) => {
              setComparedPlans(prev => {
                if (prev.find((p: any) => p.id === plan.id)) return prev
                if (prev.length >= 3) return [...prev.slice(1), plan]
                return [...prev, plan]
              })
            }}
            comparedPlanIds={comparedPlans.map((p: any) => p.id)}
          />
        )}
        {activeTab === 'compare' && (
          <ComparisonView
            plans={comparedPlans.length > 0 ? comparedPlans : matchedPlans.slice(0, 3)}
            userSymptomCategories={userProfile?.categories || []}
          />
        )}
        {activeTab === 'chat' && <ConsultChat />}
        {activeTab === 'export' && (
          <ExportPanel
            matchedPlans={matchedPlans}
            userProfile={userProfile}
            comparedPlans={comparedPlans}
          />
        )}
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-stone-100 mt-8">
        <div className="max-w-4xl mx-auto px-4 py-6 text-center">
          <p className="text-stone-400 text-xs">
            InsureMatch Health is an information matching tool only. It does not constitute medical advice,
            financial advice, or insurance advice. Coverage details are approximate and may change.
            Always verify directly with insurance providers.
          </p>
          <p className="text-stone-300 text-xs mt-2">
            Day 72 of the 100 App Challenge · Built with privacy-first principles
          </p>
        </div>
      </footer>
    </main>
  )
}

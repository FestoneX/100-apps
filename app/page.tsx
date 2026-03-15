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
    <main className="min-h-screen bg-slate-900">
      {/* Header */}
      <header className="bg-slate-800 border-b border-slate-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">
              <span className="text-blue-400">Insure</span>Match Health
            </h1>
            <p className="text-slate-400 text-sm">Georgia 🇬🇪 &amp; Turkey 🇹🇷 Insurance Decoder</p>
          </div>
          <div className="text-right">
            <span className="text-xs bg-blue-900 text-blue-300 px-2 py-1 rounded-full">
              Local-First • No Data Leaves Your Device
            </span>
          </div>
        </div>
      </header>

      {/* Disclaimer Banner */}
      <div className="bg-amber-900/50 border-b border-amber-700">
        <div className="max-w-7xl mx-auto px-4 py-2 text-center">
          <p className="text-amber-300 text-sm">
            ⚠️ <strong>Information Tool Only</strong> — This is NOT medical or financial advice.
            Always consult a licensed doctor and insurance agent before making healthcare decisions.
          </p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-slate-800 border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex space-x-1 py-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-white hover:bg-slate-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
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
      <footer className="bg-slate-800 border-t border-slate-700 mt-8">
        <div className="max-w-7xl mx-auto px-4 py-6 text-center">
          <p className="text-slate-500 text-xs">
            InsureMatch Health is an information matching tool only. It does not constitute medical advice,
            financial advice, or insurance advice. Insurance plans and coverage details are approximate and
            may change. Always verify directly with insurance providers. Consult licensed healthcare
            professionals and insurance agents for personalized guidance.
          </p>
          <p className="text-slate-600 text-xs mt-2">
            Day 72 of the 100 App Challenge • Built with privacy-first principles
          </p>
        </div>
      </footer>
    </main>
  )
}

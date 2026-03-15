'use client'

import { useState, useRef } from 'react'
import PlanCard from './PlanCard'
import ProvidersMap from './ProvidersMap'

interface Props {
  onMatchComplete: (plans: any[], profile: any) => void
  onAddToCompare: (plan: any) => void
  comparedPlanIds: string[]
}

export default function SymptomMatcher({ onMatchComplete, onAddToCompare, comparedPlanIds }: Props) {
  const [symptoms, setSymptoms] = useState<string[]>([])
  const [inputText, setInputText] = useState('')
  const [budget, setBudget] = useState(300)
  const [country, setCountry] = useState('Georgia')
  const [city, setCity] = useState('Tbilisi')
  const [isListening, setIsListening] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [matchedPlans, setMatchedPlans] = useState<any[]>([])
  const [hasSearched, setHasSearched] = useState(false)
  const recognitionRef = useRef<any>(null)

  const cities: Record<string, string[]> = {
    Georgia: ['Tbilisi', 'Kutaisi', 'Batumi', 'Rustavi'],
    Turkey: ['Istanbul', 'Ankara', 'Izmir', 'Antalya'],
  }

  const addSymptom = (symptom: string) => {
    const trimmed = symptom.trim().toLowerCase().replace(/\s+/g, '_')
    if (trimmed && !symptoms.includes(trimmed)) {
      setSymptoms(prev => [...prev, trimmed])
    }
    setInputText('')
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      addSymptom(inputText)
    }
  }

  const removeSymptom = (symptom: string) => {
    setSymptoms(prev => prev.filter(s => s !== symptom))
  }

  const startVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Voice input not supported in this browser. Please use Chrome.')
      return
    }
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    const recognition = new SpeechRecognition()
    recognition.lang = country === 'Georgia' ? 'ka-GE' : 'tr-TR'
    recognition.interimResults = false
    recognition.maxAlternatives = 1
    recognition.onstart = () => setIsListening(true)
    recognition.onend = () => setIsListening(false)
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript
      const words = transcript.toLowerCase().split(/[\s,]+/)
      words.forEach((word: string) => {
        if (word.length > 2) addSymptom(word)
      })
    }
    recognition.onerror = () => setIsListening(false)
    recognitionRef.current = recognition
    recognition.start()
  }

  // Provider reputation scores (0–1), based on market standing
  const PROVIDER_REPUTATION: Record<string, number> = {
    'GPI Holding': 0.88,
    'Andorra Georgia': 0.76,
    'Imedi L': 0.80,
    'TBC Insurance': 0.87,
    'Bank of Georgia Insurance': 0.82,
    'DigitalCover Georgia': 0.72,
    'NomadHealth': 0.75,
    'AXA Turkey': 0.92,
    'Allianz Turkey': 0.93,
    'Cigna Turkey': 0.90,
    'Mapfre Turkey': 0.83,
  }

  const runMatching = async () => {
    if (symptoms.length === 0) {
      alert('Please add at least one symptom.')
      return
    }
    setIsLoading(true)
    try {
      const response = await fetch('/plans.json')
      const data = await response.json()
      const { plans, symptom_matrix } = data

      // Build matched categories from symptoms
      const categoryScores: Record<string, number> = {}
      symptoms.forEach(symptom => {
        const matchedCategories: string[] = symptom_matrix[symptom] || []
        matchedCategories.forEach((cat: string) => {
          categoryScores[cat] = (categoryScores[cat] || 0) + 1
        })
      })

      const totalSignals = Object.values(categoryScores).reduce((a: number, b: number) => a + b, 0)
      const hasSymptomMatches = totalSignals > 0

      // Score each plan
      const scoredPlans = plans
        .filter((plan: any) => {
          const matchesCountry = plan.country === country
          const matchesBudget = plan.monthly_cost_gel <= budget
          return matchesCountry && matchesBudget
        })
        .map((plan: any) => {
          // Base quality: average coverage across all categories (0–1)
          const coverageVals = Object.values(plan.coverage) as number[]
          const avgCoverage = coverageVals.reduce((a, b) => a + b, 0) / coverageVals.length

          // Price value: how affordable relative to the budget ceiling (0–1)
          const priceValue = Math.max(0, 1 - plan.monthly_cost_gel / budget)

          // Provider reputation (0–1)
          const reputation = PROVIDER_REPUTATION[plan.provider] ?? 0.75

          // Base score out of 10 (coverage quality carries the most weight)
          const baseScore = (avgCoverage * 0.55 + priceValue * 0.25 + reputation * 0.20) * 10

          // Symptom-match score: weighted sum of relevant coverage areas
          let symptomScore = 0
          if (hasSymptomMatches) {
            let rawScore = 0
            Object.entries(categoryScores).forEach(([cat, weight]) => {
              const coverage = plan.coverage[cat] || 0
              rawScore += coverage * (weight as number)
            })
            symptomScore = Math.min(10, (rawScore / totalSignals) * 10)
          }

          // Final score: blend symptom matching with base quality
          const finalScore = hasSymptomMatches
            ? symptomScore * 0.65 + baseScore * 0.35
            : baseScore

          return { ...plan, score: Math.round(finalScore * 10) / 10 }
        })
        .sort((a: any, b: any) => b.score - a.score)

      setMatchedPlans(scoredPlans)
      setHasSearched(true)
      const userProfile = {
        symptoms,
        budget,
        country,
        city,
        categories: Object.keys(categoryScores),
        categoryScores,
      }
      onMatchComplete(scoredPlans, userProfile)
    } catch (err) {
      console.error(err)
      alert('Failed to load plans database.')
    } finally {
      setIsLoading(false)
    }
  }

  const quickSymptoms = ['chest_pain', 'back_pain', 'tooth_ache', 'anxiety', 'pregnancy', 'diabetes', 'cancer', 'fracture']

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-6 border border-stone-200 shadow-sm">
        <h2 className="text-xl font-semibold text-stone-800 mb-1">Find Your Insurance Match</h2>
        <p className="text-stone-500 text-sm mb-5">Tell us how you're feeling and we'll show you the plans that fit best.</p>

        {/* Symptom Input */}
        <div className="mb-4">
          <label className="block text-stone-700 text-sm font-medium mb-2">
            Your Symptoms or Health Conditions
          </label>
          <div className="bg-stone-50 rounded-xl border border-stone-200 p-3 min-h-[80px] flex flex-wrap gap-2 focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
            {symptoms.map(s => (
              <span key={s} className="bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1 rounded-full text-sm flex items-center gap-1">
                {s.replace(/_/g, ' ')}
                <button onClick={() => removeSymptom(s)} className="text-blue-400 hover:text-blue-700 ml-1 leading-none">×</button>
              </span>
            ))}
            <input
              type="text"
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={symptoms.length === 0 ? 'e.g. chest pain, anxiety, back pain…' : 'Add more…'}
              className="bg-transparent text-stone-800 placeholder-stone-400 outline-none flex-1 min-w-[200px] text-sm"
            />
          </div>
          <p className="text-stone-400 text-xs mt-1.5">Press Enter or comma after each symptom. Georgian text is supported.</p>
        </div>

        {/* Quick Symptom Buttons */}
        <div className="mb-5">
          <p className="text-stone-500 text-xs mb-2">Common conditions — tap to add:</p>
          <div className="flex flex-wrap gap-2">
            {quickSymptoms.map(s => (
              <button
                key={s}
                onClick={() => addSymptom(s)}
                disabled={symptoms.includes(s)}
                className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                  symptoms.includes(s)
                    ? 'border-blue-300 bg-blue-50 text-blue-600 cursor-default'
                    : 'border-stone-300 text-stone-600 hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50'
                }`}
              >
                {s.replace(/_/g, ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Voice Input */}
        <button
          onClick={startVoiceInput}
          disabled={isListening}
          className={`mb-5 flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-colors ${
            isListening
              ? 'bg-red-500 text-white animate-pulse'
              : 'bg-stone-100 text-stone-600 hover:bg-stone-200 border border-stone-200'
          }`}
        >
          🎤 {isListening ? 'Listening…' : 'Speak your symptoms'}
          {isListening && <span className="text-xs opacity-80">(say them out loud)</span>}
        </button>

        {/* Budget Slider */}
        <div className="mb-5">
          <label className="block text-stone-700 text-sm font-medium mb-2">
            Monthly Budget: <span className="text-blue-600 font-bold">{budget} GEL</span>
          </label>
          <input
            type="range"
            min={50}
            max={1000}
            step={10}
            value={budget}
            onChange={e => setBudget(Number(e.target.value))}
            className="w-full h-2 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
          <div className="flex justify-between text-stone-400 text-xs mt-1">
            <span>50 GEL</span>
            <span>1000 GEL</span>
          </div>
        </div>

        {/* Location */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-stone-700 text-sm font-medium mb-2">Country</label>
            <select
              value={country}
              onChange={e => { setCountry(e.target.value); setCity(cities[e.target.value][0]) }}
              className="w-full bg-stone-50 border border-stone-200 text-stone-800 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
            >
              <option value="Georgia">🇬🇪 Georgia</option>
              <option value="Turkey">🇹🇷 Turkey</option>
            </select>
          </div>
          <div>
            <label className="block text-stone-700 text-sm font-medium mb-2">City</label>
            <select
              value={city}
              onChange={e => setCity(e.target.value)}
              className="w-full bg-stone-50 border border-stone-200 text-stone-800 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
            >
              {(cities[country] || []).map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Submit Button */}
        <button
          onClick={runMatching}
          disabled={isLoading || symptoms.length === 0}
          className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-stone-200 disabled:text-stone-400 text-white font-semibold py-3 rounded-xl transition-colors text-base shadow-sm"
        >
          {isLoading ? '⏳ Finding your matches…' : '✨ Find My Insurance Match'}
        </button>
      </div>

      {/* Results */}
      {hasSearched && (
        <div className="space-y-5">
          <h3 className="text-lg font-semibold text-stone-700">
            {matchedPlans.length > 0
              ? `${matchedPlans.length} plans matched — sorted by best fit`
              : 'No plans found for your criteria — try raising your budget or changing location.'}
          </h3>

          {matchedPlans.length > 0 && (
            <ProvidersMap
              plans={matchedPlans}
              userCity={city}
              userCountry={country}
            />
          )}

          <div className="grid gap-4">
            {matchedPlans.map(plan => (
              <PlanCard
                key={plan.id}
                plan={plan}
                onAddToCompare={() => onAddToCompare(plan)}
                isCompared={comparedPlanIds.includes(plan.id)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

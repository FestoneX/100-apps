'use client'

import { useState, useRef } from 'react'
import PlanCard from './PlanCard'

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

      const totalSignals = Object.values(categoryScores).reduce((a: number, b: number) => a + b, 0) || 1

      // Score each plan
      const scoredPlans = plans
        .filter((plan: any) => {
          const matchesCountry = plan.country === country
          const matchesBudget = plan.monthly_cost_gel <= budget
          return matchesCountry && matchesBudget
        })
        .map((plan: any) => {
          let rawScore = 0
          Object.entries(categoryScores).forEach(([cat, weight]) => {
            const coverage = plan.coverage[cat] || 0
            rawScore += coverage * (weight as number)
          })
          const normalizedScore = totalSignals > 0 ? Math.min(10, (rawScore / totalSignals) * 10) : 0
          return { ...plan, score: Math.round(normalizedScore * 10) / 10 }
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
      <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
        <h2 className="text-xl font-bold text-white mb-4">Find Your Insurance Match</h2>

        {/* Symptom Input */}
        <div className="mb-4">
          <label className="block text-slate-300 text-sm font-medium mb-2">
            Symptoms or Health Conditions
          </label>
          <div className="bg-slate-900 rounded-lg border border-slate-600 p-3 min-h-[80px] flex flex-wrap gap-2">
            {symptoms.map(s => (
              <span key={s} className="bg-blue-900 text-blue-200 px-3 py-1 rounded-full text-sm flex items-center gap-1">
                {s.replace(/_/g, ' ')}
                <button onClick={() => removeSymptom(s)} className="text-blue-400 hover:text-white ml-1">×</button>
              </span>
            ))}
            <input
              type="text"
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={symptoms.length === 0 ? 'Type symptom and press Enter... (e.g. chest pain, anxiety)' : 'Add more...'}
              className="bg-transparent text-white placeholder-slate-500 outline-none flex-1 min-w-[200px]"
            />
          </div>
          <p className="text-slate-500 text-xs mt-1">Press Enter or comma to add each symptom. Georgian text supported.</p>
        </div>

        {/* Quick Symptom Buttons */}
        <div className="mb-4">
          <p className="text-slate-400 text-xs mb-2">Quick add:</p>
          <div className="flex flex-wrap gap-2">
            {quickSymptoms.map(s => (
              <button
                key={s}
                onClick={() => addSymptom(s)}
                disabled={symptoms.includes(s)}
                className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                  symptoms.includes(s)
                    ? 'border-blue-500 bg-blue-900/30 text-blue-400'
                    : 'border-slate-600 text-slate-400 hover:border-blue-500 hover:text-blue-400'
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
          className={`mb-6 flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-colors ${
            isListening
              ? 'bg-red-600 text-white animate-pulse'
              : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
          }`}
        >
          🎤 {isListening ? 'Listening...' : 'Voice Input'}
          {isListening && <span className="text-xs">(speak your symptoms)</span>}
        </button>

        {/* Budget Slider */}
        <div className="mb-4">
          <label className="block text-slate-300 text-sm font-medium mb-2">
            Monthly Budget: <span className="text-blue-400 font-bold">{budget} GEL</span>
          </label>
          <input
            type="range"
            min={50}
            max={1000}
            step={10}
            value={budget}
            onChange={e => setBudget(Number(e.target.value))}
            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
          <div className="flex justify-between text-slate-500 text-xs mt-1">
            <span>50 GEL</span>
            <span>1000 GEL</span>
          </div>
        </div>

        {/* Location */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-slate-300 text-sm font-medium mb-2">Country</label>
            <select
              value={country}
              onChange={e => { setCountry(e.target.value); setCity(cities[e.target.value][0]) }}
              className="w-full bg-slate-900 border border-slate-600 text-white rounded-lg px-3 py-2"
            >
              <option value="Georgia">🇬🇪 Georgia</option>
              <option value="Turkey">🇹🇷 Turkey</option>
            </select>
          </div>
          <div>
            <label className="block text-slate-300 text-sm font-medium mb-2">City</label>
            <select
              value={city}
              onChange={e => setCity(e.target.value)}
              className="w-full bg-slate-900 border border-slate-600 text-white rounded-lg px-3 py-2"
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
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:text-slate-500 text-white font-bold py-3 rounded-xl transition-colors text-lg"
        >
          {isLoading ? '🔄 Matching...' : '🔍 Find My Insurance Match'}
        </button>
      </div>

      {/* Results */}
      {hasSearched && (
        <div>
          <h3 className="text-lg font-bold text-white mb-4">
            {matchedPlans.length > 0
              ? `Found ${matchedPlans.length} matching plans`
              : 'No plans match your criteria. Try adjusting your budget or location.'}
          </h3>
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

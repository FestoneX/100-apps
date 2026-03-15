'use client'

import { useState } from 'react'

interface Message {
  id: string
  role: 'user' | 'bot'
  text: string
  timestamp: Date
}

const RULES: Array<{
  keywords: string[]
  response: string
}> = [
  {
    keywords: ['dental', 'tooth', 'teeth', 'dentist', 'კბილი'],
    response: `🦷 Dental Coverage typically covers: routine check-ups, fillings, extractions, and sometimes orthodontics. In Georgia, dental coverage ranges from 60-100% depending on the plan tier. Premium plans (GPI Premium, BOG Family) often cover cosmetic dental work. Note: Most plans exclude purely cosmetic procedures. Always verify with your provider what qualifies as "medically necessary."`
  },
  {
    keywords: ['cardiac', 'heart', 'chest', 'palpitation', 'გული'],
    response: `❤️ Cardiac Coverage is critical. Basic plans typically cover 50-65% of cardiac costs, while premium plans cover up to 95%. Emergency cardiac care (heart attack, arrhythmia) is covered at 100% by most plans regardless of tier. For chronic cardiac conditions, look for plans WITHOUT "chronic exclusions" — GPI Standard and above, or BOG Family Plan. If you have a pre-existing cardiac condition, plan selection is crucial — please consult a licensed insurance agent.`
  },
  {
    keywords: ['pre-existing', 'pre existing', 'existing condition', 'chronic', 'waiting'],
    response: `⏳ Pre-existing Conditions & Waiting Periods: Most Georgian insurance plans have waiting periods:\n• 12-month waiting period: Basic plans (GPI Basic, Andorra Basic)\n• 6-month waiting period: Standard plans (GPI Standard, TBC Basic)\n• 3-month waiting period: Some expat plans\n• No waiting period: Premium plans (GPI Premium, BOG Family, Cigna)\n\nDuring the waiting period, your pre-existing condition is NOT covered. Consult an insurance broker about how to declare pre-existing conditions properly to avoid claim denials.`
  },
  {
    keywords: ['claim', 'filing', 'reimburse', 'how to claim', 'process'],
    response: `📋 Filing a Claim in Georgia/Turkey:\n1. Emergency: Show your insurance card at any network hospital — direct billing\n2. Outpatient: Pay first, then submit receipts within 30-90 days\n3. Required documents: Original receipts, medical report, diagnosis code, prescriptions\n4. Digital-first insurers (TBC, DigitalCover): Submit via app\n5. Timeline: Reimbursements typically take 7-30 days\n\nTip: Always keep original receipts. Photocopies are often rejected. Contact your specific insurer for exact procedures.`
  },
  {
    keywords: ['family', 'children', 'kids', 'spouse', 'couple'],
    response: `👨‍👩‍👧 Family Plans: For families in Georgia, we recommend:\n• BOG Family Plan (380 GEL/mo): Best maternity and pediatric coverage, strong mental health support\n• GPI Standard (280 GEL/mo): Good balance of cost and coverage for families\n• NomadHealth Geo+Tur (320 GEL/mo): If you travel between Georgia and Turkey\n\nKey considerations: Maternity coverage, pediatric care, mental health (postpartum), and annual limits. Consult a licensed insurance broker to get family-specific quotes.`
  },
  {
    keywords: ['maternity', 'pregnancy', 'birth', 'prenatal', 'postnatal', 'ორსულობა'],
    response: `👶 Maternity Coverage varies widely:\n• No maternity coverage: GPI Basic, Andorra Basic\n• 30-40% coverage: TBC Basic, Andorra Standard\n• 50-60% coverage: GPI Standard, NomadHealth\n• 85-90% coverage: BOG Family, GPI Premium, Cigna Global\n\nMaternity coverage typically includes: prenatal visits, delivery, postnatal care. C-sections may have different coverage. Most plans require you to be enrolled BEFORE pregnancy. Always check the declaration requirements with your insurer.`
  },
  {
    keywords: ['mental health', 'psychology', 'therapy', 'anxiety', 'depression', 'psychologist'],
    response: `🧠 Mental Health Coverage is often the most overlooked part of insurance:\n• Not covered: GPI Basic, Andorra Basic, Imedi L Basic\n• 10-20% coverage: TBC Basic, Andorra Standard\n• 50-65% coverage: NomadHealth, GPI Standard\n• 80-85% coverage: GPI Premium, BOG Family, Cigna Global\n\nIn Georgia, mental health services are growing but limited. Premium plans often include telehealth/online therapy options. Mental health is a real health need — don't skip this when choosing a plan.`
  },
  {
    keywords: ['expat', 'foreigner', 'international', 'nomad', 'tourist'],
    response: `🌍 Expat/Foreigner Insurance Options:\n• Georgia Expat Digital (200 GEL/mo): Designed for digital nomads, English interface, telehealth\n• NomadHealth Geo+Tur (320 GEL/mo): Covers both Georgia AND Turkey\n• AXA Expat Turkey (520 GEL/mo): International-grade for Turkey expats\n• Cigna Global (650 GEL/mo): True global coverage, no exclusions\n\nKey tip: Verify whether your plan covers you in your home country too. Some expat plans become invalid if you return home. Work with a local insurance broker who speaks your language.`
  },
  {
    keywords: ['oncology', 'cancer', 'tumor', 'chemo', 'radiation', 'ონკოლოგია'],
    response: `🔬 Oncology/Cancer Coverage is expensive and complex:\n• Basic plans: 40-50% coverage — likely insufficient for full treatment\n• Standard plans: 55-75% coverage — covers major treatments but you pay significant out-of-pocket\n• Premium plans (GPI Premium, BOG Family, Cigna): 85-95% coverage — recommended for cancer risk\n\nOncology treatment can cost 50,000+ GEL/year. Ensure your annual limit is adequate. Chemotherapy and radiation are often billed separately. This is one area where skimping on coverage can be financially devastating. Please consult a specialist insurance broker.`
  },
  {
    keywords: ['price', 'cost', 'affordable', 'cheap', 'budget', 'expensive'],
    response: `💰 Cost Guide for Georgia Insurance (2024):\n\nBudget (50-200 GEL/mo):\n• Andorra Basic: 120 GEL — bare minimum coverage\n• Imedi L Basic: 130 GEL — good for Kutaisi region\n• GPI Basic: 150 GEL — good emergency coverage\n\nMid-range (200-350 GEL/mo):\n• Georgia Expat Digital: 200 GEL — expat-friendly\n• Andorra Standard: 220 GEL — solid value\n• GPI Standard: 280 GEL — best mid-range\n\nPremium (350+ GEL/mo):\n• BOG Family: 380 GEL — best for families\n• GPI Premium: 450 GEL — near-complete coverage\n\nNote: These are approximate figures. Contact providers for exact current pricing.`
  },
  {
    keywords: ['network', 'hospital', 'clinic', 'doctor', 'which hospital'],
    response: `🏥 Hospital Networks:\n• GPI Holding: Largest network in Georgia, 500+ affiliated clinics and hospitals\n• Andorra Georgia: Strong in Tbilisi, growing network\n• TBC Insurance: Digital-first, network focused on Tbilisi major hospitals\n• BOG Family: Affiliated with premium hospitals, BOG clinics\n• Imedi L: Strong in Western Georgia (Kutaisi, Batumi area)\n\nAlways verify your specific doctor/hospital is in-network BEFORE your visit. Out-of-network costs can be 2-3x higher. Ask the insurance provider for their current network directory.`
  },
]

function getResponse(input: string): string {
  const lower = input.toLowerCase()

  for (const rule of RULES) {
    if (rule.keywords.some(kw => lower.includes(kw))) {
      return rule.response
    }
  }

  // Check for greeting
  if (/hello|hi |hey|გამარჯობა|merhaba/.test(lower)) {
    return `👋 Hello! I'm the InsureMatch consultation assistant. I can help you understand:\n\n• Dental, cardiac, mental health coverage\n• Pre-existing conditions and waiting periods\n• How to file a claim\n• Family and maternity plans\n• Expat/foreigner insurance options\n• Cancer/oncology coverage\n• Hospital networks\n• Cost comparisons\n\nWhat would you like to know? Type your question or tap a quick question below.\n\n⚠️ Reminder: I provide information only, not advice. Always consult licensed professionals.`
  }

  if (/thank|thanks|great|perfect/.test(lower)) {
    return `You're welcome! Remember to always verify details directly with insurance providers before making any decisions. 🙏\n\n⚠️ This tool provides information only — not medical or financial advice.`
  }

  return `I don't have specific information about "${input}". I can help with questions about:\n\n• Dental, cardiac, mental health coverage\n• Pre-existing conditions and waiting periods\n• Filing claims\n• Family and maternity plans\n• Expat insurance\n• Cancer/oncology coverage\n• Hospital networks\n• Cost comparisons\n\nTry asking one of the quick questions below, or rephrase your question.`
}

const QUICK_QUESTIONS = [
  'What does dental coverage mean?',
  'I have a pre-existing condition',
  'How do I file a claim?',
  'Which plan is best for families?',
  'What about mental health coverage?',
  'I am an expat in Georgia',
  'What is cardiac coverage?',
  'Tell me about maternity plans',
]

export default function ConsultChat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '0',
      role: 'bot',
      text: `👋 Welcome to InsureMatch Consultation!\n\nI can help you understand insurance plans, coverage types, and how to navigate healthcare in Georgia and Turkey.\n\n⚠️ IMPORTANT DISCLAIMER: This is an information tool only. Nothing here constitutes medical advice, financial advice, or insurance advice. Always consult licensed healthcare professionals and insurance agents for personalized guidance.\n\nWhat would you like to know?`,
      timestamp: new Date(),
    }
  ])
  const [input, setInput] = useState('')

  const sendMessage = (text: string) => {
    if (!text.trim()) return

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: text.trim(),
      timestamp: new Date(),
    }

    const botResponse = getResponse(text)
    const botMsg: Message = {
      id: (Date.now() + 1).toString(),
      role: 'bot',
      text: botResponse,
      timestamp: new Date(),
    }

    setMessages(prev => [...prev, userMsg, botMsg])
    setInput('')
  }

  return (
    <div className="space-y-4">
      {/* Disclaimer */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
        <p className="text-amber-700 text-sm font-medium">
          ⚠️ General information only — Not medical or insurance advice.
          Always consult licensed professionals before making healthcare decisions.
        </p>
      </div>

      {/* Chat Window */}
      <div className="bg-white rounded-2xl border border-stone-200 h-96 overflow-y-auto p-4 space-y-3 flex flex-col shadow-sm" id="chat-window">
        {messages.map(msg => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${
              msg.role === 'user'
                ? 'bg-blue-500 text-white'
                : 'bg-stone-100 text-stone-700'
            }`}>
              <pre className="whitespace-pre-wrap font-sans">{msg.text}</pre>
              <p className={`text-xs mt-1 ${msg.role === 'user' ? 'text-blue-100' : 'text-stone-400'}`}>
                {msg.timestamp.toLocaleTimeString()}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Questions */}
      <div>
        <p className="text-stone-500 text-xs mb-2">Quick questions:</p>
        <div className="flex flex-wrap gap-2">
          {QUICK_QUESTIONS.map(q => (
            <button
              key={q}
              onClick={() => sendMessage(q)}
              className="text-xs bg-white hover:bg-blue-50 text-stone-600 hover:text-blue-600 px-3 py-2 rounded-xl transition-colors border border-stone-200 hover:border-blue-300"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Input */}
      <div className="flex gap-3">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && sendMessage(input)}
          placeholder="Ask about coverage, claims, waiting periods…"
          className="flex-1 bg-white border border-stone-200 text-stone-800 placeholder-stone-400 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
        />
        <button
          onClick={() => sendMessage(input)}
          className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-xl font-medium transition-colors shadow-sm"
        >
          Send
        </button>
      </div>
    </div>
  )
}

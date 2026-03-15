'use client'

import { useState } from 'react'

interface Props {
  matchedPlans: any[]
  userProfile: any
  comparedPlans: any[]
}

export default function ExportPanel({ matchedPlans, userProfile, comparedPlans }: Props) {
  const [isGenerating, setIsGenerating] = useState(false)
  const [generated, setGenerated] = useState(false)

  const generatePDF = async () => {
    setIsGenerating(true)
    try {
      const { jsPDF } = await import('jspdf')
      const doc = new jsPDF()

      const pageWidth = doc.internal.pageSize.getWidth()
      let y = 20

      // Title
      doc.setFontSize(22)
      doc.setTextColor(30, 30, 30)
      doc.text('InsureMatch Health Report', pageWidth / 2, y, { align: 'center' })
      y += 10

      doc.setFontSize(12)
      doc.setTextColor(100, 100, 100)
      doc.text(`Generated: ${new Date().toLocaleDateString()}`, pageWidth / 2, y, { align: 'center' })
      y += 15

      // DISCLAIMER - prominent
      doc.setFillColor(254, 243, 199)
      doc.rect(10, y, pageWidth - 20, 20, 'F')
      doc.setFontSize(9)
      doc.setTextColor(146, 64, 14)
      doc.text('DISCLAIMER: This report is for informational purposes only and does NOT constitute medical,', 15, y + 7)
      doc.text('financial, or insurance advice. Consult licensed professionals before making any decisions.', 15, y + 14)
      y += 28

      // User Profile
      if (userProfile) {
        doc.setFontSize(14)
        doc.setTextColor(30, 30, 30)
        doc.text('Your Health Profile', 15, y)
        y += 8

        doc.setFontSize(10)
        doc.setTextColor(60, 60, 60)
        doc.text(`Symptoms: ${userProfile.symptoms?.join(', ') || 'N/A'}`, 15, y)
        y += 6
        doc.text(`Location: ${userProfile.city}, ${userProfile.country}`, 15, y)
        y += 6
        doc.text(`Monthly Budget: ${userProfile.budget} GEL`, 15, y)
        y += 6
        doc.text(`Matched Coverage Categories: ${userProfile.categories?.join(', ') || 'N/A'}`, 15, y)
        y += 12
      }

      // Top Matched Plans
      const plansToShow = matchedPlans.slice(0, 5)
      if (plansToShow.length > 0) {
        doc.setFontSize(14)
        doc.setTextColor(30, 30, 30)
        doc.text('Top Matched Insurance Plans', 15, y)
        y += 10

        plansToShow.forEach((plan, idx) => {
          if (y > 240) { doc.addPage(); y = 20 }

          doc.setFillColor(248, 250, 252)
          doc.rect(10, y - 4, pageWidth - 20, 28, 'F')

          doc.setFontSize(11)
          doc.setTextColor(30, 30, 30)
          doc.text(`${idx + 1}. ${plan.name} — ${plan.provider}`, 15, y + 2)

          doc.setFontSize(9)
          doc.setTextColor(80, 80, 80)
          doc.text(`Monthly: ${plan.monthly_cost_gel} GEL | Annual Limit: ${plan.annual_limit_gel?.toLocaleString()} GEL | Deductible: ${plan.deductible_gel} GEL`, 15, y + 10)

          if (plan.score !== undefined) {
            doc.text(`Match Score: ${plan.score}/10`, 15, y + 18)
          }

          y += 34
        })
      }

      // Coverage comparison
      if (comparedPlans.length > 0) {
        if (y > 200) { doc.addPage(); y = 20 }

        doc.setFontSize(14)
        doc.setTextColor(30, 30, 30)
        doc.text('Coverage Comparison', 15, y)
        y += 10

        const categories = Object.keys(comparedPlans[0]?.coverage || {})
        const colWidth = (pageWidth - 60) / comparedPlans.length

        // Headers
        doc.setFontSize(8)
        doc.setTextColor(100, 100, 100)
        comparedPlans.forEach((plan, idx) => {
          doc.text(plan.name.slice(0, 15), 60 + idx * colWidth, y, { maxWidth: colWidth - 2 })
        })
        y += 6

        categories.forEach(cat => {
          if (y > 260) { doc.addPage(); y = 20 }

          doc.setFontSize(8)
          doc.setTextColor(60, 60, 60)
          doc.text(cat.replace(/_/g, ' '), 15, y)

          comparedPlans.forEach((plan, idx) => {
            const val = plan.coverage[cat] || 0
            const pct = Math.round(val * 100)
            if (val >= 0.8) doc.setTextColor(21, 128, 61)
            else if (val >= 0.5) doc.setTextColor(161, 98, 7)
            else doc.setTextColor(185, 28, 28)
            doc.text(`${pct}%`, 60 + idx * colWidth, y)
          })

          y += 5
        })
      }

      // Footer disclaimer on last page
      const pageCount = doc.getNumberOfPages()
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i)
        doc.setFontSize(7)
        doc.setTextColor(150, 150, 150)
        doc.text(
          'InsureMatch Health — Information tool only. Not medical, financial, or insurance advice. Verify all data with providers.',
          pageWidth / 2,
          doc.internal.pageSize.getHeight() - 8,
          { align: 'center' }
        )
      }

      doc.save(`insurematch-report-${new Date().toISOString().split('T')[0]}.pdf`)
      setGenerated(true)
    } catch (err) {
      console.error(err)
      alert('PDF generation failed. Please try again.')
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
        <h2 className="text-xl font-bold text-white mb-4">Export Your Insurance Report</h2>

        <div className="bg-amber-900/30 border border-amber-700 rounded-lg p-4 mb-6">
          <p className="text-amber-300 text-sm">
            <strong>⚠️ Disclaimer:</strong> This PDF report is for informational purposes only.
            It does not constitute medical advice, financial advice, or insurance advice.
            Share with your doctor or insurance agent for professional guidance.
          </p>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-slate-900 rounded-lg p-4 text-center">
            <p className="text-3xl font-bold text-blue-400">{matchedPlans.length}</p>
            <p className="text-slate-400 text-sm">Plans Matched</p>
          </div>
          <div className="bg-slate-900 rounded-lg p-4 text-center">
            <p className="text-3xl font-bold text-green-400">{comparedPlans.length}</p>
            <p className="text-slate-400 text-sm">Plans Compared</p>
          </div>
          <div className="bg-slate-900 rounded-lg p-4 text-center">
            <p className="text-3xl font-bold text-purple-400">{userProfile?.symptoms?.length || 0}</p>
            <p className="text-slate-400 text-sm">Symptoms Entered</p>
          </div>
        </div>

        {userProfile && (
          <div className="bg-slate-900 rounded-lg p-4 mb-6">
            <h3 className="text-white font-medium mb-2">Your Profile Summary</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-slate-400">Symptoms: </span>
                <span className="text-slate-200">{userProfile.symptoms?.join(', ') || 'None'}</span>
              </div>
              <div>
                <span className="text-slate-400">Location: </span>
                <span className="text-slate-200">{userProfile.city}, {userProfile.country}</span>
              </div>
              <div>
                <span className="text-slate-400">Budget: </span>
                <span className="text-slate-200">{userProfile.budget} GEL/month</span>
              </div>
              <div>
                <span className="text-slate-400">Categories: </span>
                <span className="text-slate-200">{userProfile.categories?.join(', ') || 'None'}</span>
              </div>
            </div>
          </div>
        )}

        {matchedPlans.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-slate-400">Run the Symptom Matcher first to generate a report.</p>
          </div>
        ) : (
          <button
            onClick={generatePDF}
            disabled={isGenerating}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:text-slate-500 text-white font-bold py-4 rounded-xl transition-colors text-lg flex items-center justify-center gap-3"
          >
            {isGenerating ? (
              <>🔄 Generating PDF...</>
            ) : generated ? (
              <>✅ PDF Downloaded! Generate Again</>
            ) : (
              <>📄 Generate &amp; Download PDF Report</>
            )}
          </button>
        )}
      </div>

      {/* Instructions */}
      <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
        <h3 className="text-white font-medium mb-3">How to use this report</h3>
        <ol className="space-y-2 text-slate-300 text-sm">
          <li>1. Run the Symptom Matcher with your symptoms and budget</li>
          <li>2. Add plans to comparison using the &quot;Compare&quot; button</li>
          <li>3. Review the coverage heatmap in the Compare tab</li>
          <li>4. Download this PDF report</li>
          <li>5. Share with your doctor to discuss healthcare needs</li>
          <li>6. Share with an insurance agent to get exact quotes</li>
          <li>7. <strong className="text-amber-300">Always verify plan details directly with insurers</strong></li>
        </ol>
      </div>
    </div>
  )
}

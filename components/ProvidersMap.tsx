'use client'

interface Props {
  plans: any[]
  userCity: string
  userCountry: string
}

// Approximate distances (km) between cities in Georgia and Turkey
const CITY_DISTANCES: Record<string, Record<string, number>> = {
  // Georgia
  Tbilisi:  { Tbilisi: 0,   Kutaisi: 220, Batumi: 312, Rustavi: 25  },
  Kutaisi:  { Tbilisi: 220, Kutaisi: 0,   Batumi: 110, Rustavi: 240 },
  Batumi:   { Tbilisi: 312, Kutaisi: 110, Batumi: 0,   Rustavi: 330 },
  Rustavi:  { Tbilisi: 25,  Kutaisi: 240, Batumi: 330, Rustavi: 0   },
  // Turkey
  Istanbul: { Istanbul: 0,   Ankara: 450, Izmir: 480, Antalya: 700 },
  Ankara:   { Istanbul: 450, Ankara: 0,   Izmir: 590, Antalya: 480 },
  Izmir:    { Istanbul: 480, Ankara: 590, Izmir: 0,   Antalya: 320 },
  Antalya:  { Istanbul: 700, Ankara: 480, Izmir: 320, Antalya: 0   },
}

// Digital/remote providers serve everywhere
const DIGITAL_PROVIDERS = ['DigitalCover Georgia', 'NomadHealth']

function getDistance(userCity: string, providerCity: string, providerName: string): number {
  if (DIGITAL_PROVIDERS.includes(providerName)) return 0
  const row = CITY_DISTANCES[userCity]
  if (!row) return 999
  return row[providerCity] ?? 999
}

function getDistanceLabel(km: number, isDigital: boolean): string {
  if (isDigital) return 'Online / Anywhere'
  if (km === 0) return 'In your city'
  if (km < 50) return `~${km} km away`
  if (km < 200) return `~${km} km — nearby region`
  return `~${km} km — another city`
}

function getDistanceColor(km: number, isDigital: boolean): string {
  if (isDigital) return 'bg-purple-100 text-purple-700'
  if (km === 0) return 'bg-green-100 text-green-700'
  if (km < 100) return 'bg-blue-100 text-blue-700'
  if (km < 300) return 'bg-amber-100 text-amber-700'
  return 'bg-stone-100 text-stone-600'
}

function getDistanceDot(km: number, isDigital: boolean): string {
  if (isDigital) return 'bg-purple-400'
  if (km === 0) return 'bg-green-400'
  if (km < 100) return 'bg-blue-400'
  if (km < 300) return 'bg-amber-400'
  return 'bg-stone-400'
}

export default function ProvidersMap({ plans, userCity, userCountry }: Props) {
  // Deduplicate by provider name and enrich with distance
  const seen = new Set<string>()
  const providers = plans
    .filter(p => {
      if (seen.has(p.provider)) return false
      seen.add(p.provider)
      return true
    })
    .map(p => {
      const isDigital = DIGITAL_PROVIDERS.includes(p.provider)
      const distance = getDistance(userCity, p.city, p.provider)
      return {
        name: p.provider,
        city: p.city,
        country: p.country,
        isDigital,
        distance,
        planCount: plans.filter(pl => pl.provider === p.provider).length,
      }
    })
    .sort((a, b) => a.distance - b.distance)

  const maxDist = Math.max(...providers.map(p => p.isDigital ? 0 : p.distance), 1)

  if (providers.length === 0) return null

  return (
    <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm">
      <div className="flex items-center gap-2 mb-1">
        <span className="text-xl">📍</span>
        <h3 className="text-lg font-semibold text-stone-800">Providers Near You</h3>
      </div>
      <p className="text-stone-500 text-sm mb-5">
        Sorted by distance from <strong className="text-stone-700">{userCity}</strong>. Digital providers serve you from anywhere.
      </p>

      <div className="space-y-3">
        {providers.map((p, idx) => {
          const barWidth = p.isDigital
            ? 100
            : maxDist > 0 ? Math.max(8, Math.round((1 - p.distance / maxDist) * 100)) : 100

          return (
            <div key={p.name} className="flex items-center gap-4">
              {/* Rank */}
              <div className="w-6 h-6 rounded-full bg-stone-100 flex items-center justify-center text-xs font-bold text-stone-500 flex-shrink-0">
                {idx + 1}
              </div>

              {/* Provider info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`w-2 h-2 rounded-full flex-shrink-0 ${getDistanceDot(p.distance, p.isDigital)}`} />
                  <span className="font-medium text-stone-800 text-sm truncate">{p.name}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${getDistanceColor(p.distance, p.isDigital)}`}>
                    {getDistanceLabel(p.distance, p.isDigital)}
                  </span>
                </div>
                {/* Distance bar */}
                <div className="h-1.5 bg-stone-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${p.isDigital ? 'bg-purple-300' : 'bg-blue-400'}`}
                    style={{ width: `${barWidth}%` }}
                  />
                </div>
              </div>

              {/* Plan count */}
              <div className="text-right flex-shrink-0">
                <span className="text-xs text-stone-500">{p.planCount} plan{p.planCount > 1 ? 's' : ''}</span>
              </div>
            </div>
          )
        })}
      </div>

      <p className="text-stone-400 text-xs mt-4">
        * Distances are approximate. Online consultations available for most providers regardless of location.
      </p>
    </div>
  )
}

export type WeatherMode = 'nearest' | 'past'

export type WeatherObservation = {
  ref: number
  station: string
  at: string
  windKmh: number
}

type TimedObservation = WeatherObservation & { offsetMinutes: number }

type FlightSchedule = {
  origin: string
  destination: string
  departure: string
  arrival: string
}

export type WeatherAnchor = {
  kind: 'departure' | 'arrival'
  station: string
  scheduledAt: string
  status: 'covered' | 'gap' | 'ambiguous'
  observation: TimedObservation | null
  context: TimedObservation | null
}

const observations: readonly WeatherObservation[] = [
  { ref: 33, station: 'SBRB', at: '2025-07-01T03:50Z', windKmh: 12 },
  { ref: 34, station: 'SBBR', at: '2025-07-01T07:15Z', windKmh: 18 },
  { ref: 35, station: 'SBRB', at: '2025-07-02T02:30Z', windKmh: 8 },
]

function reviewAnchor(
  anchor: Pick<WeatherAnchor, 'kind' | 'station' | 'scheduledAt'>,
  mode: WeatherMode,
  source: readonly WeatherObservation[],
): WeatherAnchor {
  const scheduled = Date.parse(anchor.scheduledAt)
  const candidates = source
    .filter(item => item.station === anchor.station)
    .map(item => ({ ...item, offsetMinutes: (Date.parse(item.at) - scheduled) / 60_000 }))
  const withinWindow = candidates
    .filter(item => Math.abs(item.offsetMinutes) <= 60 && (mode === 'nearest' || item.offsetMinutes <= 0))
    .sort((a, b) => Math.abs(a.offsetMinutes) - Math.abs(b.offsetMinutes) || a.offsetMinutes - b.offsetMinutes)
  const [observation, next] = withinWindow

  if (observation) {
    const ambiguous = observation.offsetMinutes === next?.offsetMinutes
    return { ...anchor, status: ambiguous ? 'ambiguous' : 'covered', observation: ambiguous ? null : observation, context: null }
  }

  const priorContext = candidates
    .filter(item => item.offsetMinutes < -60 && item.offsetMinutes >= -120)
    .sort((a, b) => b.offsetMinutes - a.offsetMinutes)
  const [context, otherContext] = priorContext
  return {
    ...anchor,
    status: 'gap',
    observation: null,
    context: context && context.offsetMinutes !== otherContext?.offsetMinutes ? context : null,
  }
}

export function reviewWeather(
  id: string,
  flight: FlightSchedule | null,
  mode: WeatherMode,
  source: readonly WeatherObservation[] = observations,
) {
  const anchors = flight ? [
    reviewAnchor({ kind: 'departure', station: flight.origin, scheduledAt: flight.departure }, mode, source),
    reviewAnchor({ kind: 'arrival', station: flight.destination, scheduledAt: flight.arrival }, mode, source),
  ] : []

  return { id, covered: anchors.filter(anchor => anchor.status === 'covered').length, anchors }
}

import { createClient } from '@/lib/supabase'
import { SiteNav } from '@/components/site-nav'

type ConceptRow = {
  subject: string
  concept: string
  mastery_level: string | null
  overview_gist: string | null
  deep_dive_gist: string[] | null
  strong_areas: string[] | null
  weak_areas: string[] | null
  next_steps: string[] | null
  notes: string | null
  last_updated: string | null
}

const masteryScores: Record<string, number> = {
  Strong: 4,
  Proficient: 3,
  Developing: 2,
  Introduced: 1,
  'In Progress': 0,
}

const subjectStyles: Record<string, string> = {
  Physics: 'bg-blue-600/15 text-blue-300 ring-1 ring-blue-500/30',
  Biology: 'bg-green-600/15 text-green-300 ring-1 ring-green-500/30',
  Mathematics: 'bg-purple-600/15 text-purple-300 ring-1 ring-purple-500/30',
  'Computer Science': 'bg-orange-600/15 text-orange-300 ring-1 ring-orange-500/30',
  Chemistry: 'bg-red-600/15 text-red-300 ring-1 ring-red-500/30',
}

const badgeStyles: Record<string, string> = {
  Strong: 'bg-emerald-600/20 text-emerald-300 ring-1 ring-emerald-500/30',
  Proficient: 'bg-sky-600/20 text-sky-300 ring-1 ring-sky-500/30',
  Developing: 'bg-amber-600/20 text-amber-300 ring-1 ring-amber-500/30',
  Introduced: 'bg-zinc-600/20 text-zinc-300 ring-1 ring-zinc-500/30',
  'In Progress': 'bg-fuchsia-600/20 text-fuchsia-300 ring-1 ring-fuchsia-500/30',
}

function getSubjectStyle(subject: string) {
  return subjectStyles[subject] ?? 'bg-zinc-700/60 text-zinc-200 ring-1 ring-zinc-600'
}

function getMasteryStyle(masteryLevel: string | null) {
  return badgeStyles[masteryLevel ?? 'Introduced'] ?? badgeStyles.Introduced
}

function getProgressValue(masteryLevel: string | null) {
  const score = masteryScores[masteryLevel ?? 'Introduced'] ?? 1
  return Math.min(100, Math.max(10, score * 25))
}

export default async function DashboardPage() {
  const supabase = createClient()

  if (!supabase) {
    return (
      <main className="min-h-screen bg-zinc-950 px-4 py-8 text-zinc-100 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <SiteNav />
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-8 text-center text-sm text-zinc-400">
            Supabase is not configured yet. Save a concept from the chat page to populate this dashboard.
          </div>
        </div>
      </main>
    )
  }

  let concepts: ConceptRow[] = []

  try {
    const { data, error } = await supabase.from('concepts').select('*').order('last_updated', { ascending: false })

    if (error) {
      throw error
    }

    concepts = (data ?? []) as ConceptRow[]
  } catch {
    return (
      <main className="min-h-screen bg-zinc-950 px-4 py-8 text-zinc-100 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <SiteNav />
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-8 text-center text-sm text-zinc-400">
            Unable to load concepts right now.
          </div>
        </div>
      </main>
    )
  }

  const totalConcepts = concepts.length
  const uniqueSubjects = new Set(concepts.map(item => item.subject)).size
  const masteryValues = concepts
    .map(item => masteryScores[item.mastery_level ?? 'Introduced'] ?? 1)
    .filter(value => value >= 0)
  const averageMasteryPercent = masteryValues.length
    ? Math.round((masteryValues.reduce((sum, value) => sum + value, 0) / (masteryValues.length * 4)) * 100)
    : 0

  return (
    <main className="min-h-screen bg-zinc-950 px-4 py-8 text-zinc-100 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-6xl flex-col">
        <SiteNav />

        <section className="mb-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-5 shadow-sm">
            <p className="text-sm text-zinc-400">Total concepts studied</p>
            <p className="mt-2 text-3xl font-semibold">{totalConcepts}</p>
          </div>
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-5 shadow-sm">
            <p className="text-sm text-zinc-400">Unique subjects</p>
            <p className="mt-2 text-3xl font-semibold">{uniqueSubjects}</p>
          </div>
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-5 shadow-sm">
            <p className="text-sm text-zinc-400">Average mastery</p>
            <p className="mt-2 text-3xl font-semibold">{averageMasteryPercent}%</p>
          </div>
        </section>

        <section className="space-y-4">
          {concepts.map(concept => (
            <ConceptCard key={`${concept.subject}-${concept.concept}`} concept={concept} />
          ))}
        </section>
      </div>
    </main>
  )
}

function ConceptCard({ concept }: { concept: ConceptRow }) {
  return (
    <details className="group rounded-2xl border border-zinc-800 bg-zinc-900/80 p-5 shadow-sm">
      <summary className="cursor-pointer list-none">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getSubjectStyle(concept.subject)}`}>
                {concept.subject}
              </span>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getMasteryStyle(concept.mastery_level)}`}>
                {concept.mastery_level ?? 'Introduced'}
              </span>
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white">{concept.concept}</h2>
              <p className="mt-1 text-sm text-zinc-400">
                {concept.overview_gist ?? 'No overview summary yet.'}
              </p>
            </div>
          </div>

          <div className="min-w-[220px] md:text-right">
            <div className="mb-2 h-2 w-full overflow-hidden rounded-full bg-zinc-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-sky-400 to-violet-400"
                style={{ width: `${getProgressValue(concept.mastery_level)}%` }}
              />
            </div>
            <p className="text-sm text-zinc-400">
              Last updated {concept.last_updated ? new Date(concept.last_updated).toLocaleDateString() : 'Unknown'}
            </p>
          </div>
        </div>
      </summary>

      <div className="mt-6 grid gap-4 border-t border-zinc-800 pt-4 md:grid-cols-3">
        <div>
          <h3 className="text-sm font-semibold text-emerald-300">Strong areas</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {(concept.strong_areas ?? []).map(area => (
              <span key={area} className="rounded-full bg-emerald-600/15 px-2.5 py-1 text-xs text-emerald-300 ring-1 ring-emerald-500/30">
                {area}
              </span>
            ))}
          </div>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-red-300">Weak areas</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {(concept.weak_areas ?? []).map(area => (
              <span key={area} className="rounded-full bg-red-600/15 px-2.5 py-1 text-xs text-red-300 ring-1 ring-red-500/30">
                {area}
              </span>
            ))}
          </div>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-sky-300">Next steps</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {(concept.next_steps ?? []).map(step => (
              <span key={step} className="rounded-full bg-sky-600/15 px-2.5 py-1 text-xs text-sky-300 ring-1 ring-sky-500/30">
                {step}
              </span>
            ))}
          </div>
        </div>
      </div>
    </details>
  )
}

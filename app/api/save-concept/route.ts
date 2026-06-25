import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase'

type SaveConceptRequestBody = {
  subject?: unknown
  concept?: unknown
  masteryLevel?: unknown
  overviewGist?: unknown
  deepDiveGist?: unknown
  strongAreas?: unknown
  weakAreas?: unknown
  nextSteps?: unknown
  notes?: unknown
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as SaveConceptRequestBody

    const subject = typeof body.subject === 'string' ? body.subject.trim() : ''
    const concept = typeof body.concept === 'string' ? body.concept.trim() : ''

    if (!subject || !concept) {
      return NextResponse.json(
        { error: 'subject and concept are required' },
        { status: 400 },
      )
    }

    const supabase = createClient()

    if (!supabase) {
      return NextResponse.json(
        { error: 'Supabase is not configured' },
        { status: 503 },
      )
    }

    const { error } = await supabase.from('concepts').upsert(
      {
        subject,
        concept,
        mastery_level: body.masteryLevel,
        overview_gist: body.overviewGist,
        deep_dive_gist: Array.isArray(body.deepDiveGist) ? body.deepDiveGist : [],
        strong_areas: Array.isArray(body.strongAreas) ? body.strongAreas : [],
        weak_areas: Array.isArray(body.weakAreas) ? body.weakAreas : [],
        next_steps: Array.isArray(body.nextSteps) ? body.nextSteps : [],
        notes: body.notes,
        last_updated: new Date().toISOString(),
      },
      { onConflict: 'subject,concept' },
    )

    if (error) {
      throw error
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Save concept route error:', error)

    return NextResponse.json(
      { error: 'Failed to save concept' },
      { status: 500 },
    )
  }
}

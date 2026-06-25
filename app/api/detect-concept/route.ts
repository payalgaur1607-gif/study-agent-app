import { anthropic } from '@ai-sdk/anthropic'
import { generateText } from 'ai'
import { NextResponse } from 'next/server'

type DetectConceptRequestBody = {
  userMessage?: unknown
}

function fallbackDetection(userMessage: string) {
  const lower = userMessage.toLowerCase()
  if (lower.includes('physics') || lower.includes('chemistry') || lower.includes('biology') || lower.includes('math') || lower.includes('computer')) {
    const subject = lower.includes('physics')
      ? 'Physics'
      : lower.includes('chemistry')
        ? 'Chemistry'
        : lower.includes('biology')
          ? 'Biology'
          : lower.includes('math')
            ? 'Mathematics'
            : 'Computer Science'

    const concept = userMessage.trim()
    return { subject, concept }
  }

  return { subject: '', concept: '' }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as DetectConceptRequestBody
    const userMessage = typeof body.userMessage === 'string' ? body.userMessage.trim() : ''

    if (!userMessage) {
      return NextResponse.json(
        { subject: '', concept: '' },
        { status: 400 },
      )
    }

    if (!process.env.ANTHROPIC_API_KEY?.trim()) {
      return NextResponse.json(fallbackDetection(userMessage))
    }

    const prompt = `Extract the study subject and concept from the following message.
If the message is not about studying a concept, return:
{"subject":"","concept":""}

Message:
${userMessage}

Return only a JSON object with fields subject and concept.`

    try {
      const { text } = await generateText({
        model: anthropic('claude-sonnet-4-5'),
        prompt,
      })

      let parsed: { subject?: unknown; concept?: unknown } = {}

      try {
        parsed = JSON.parse(text)
      } catch {
        parsed = {}
      }

      return NextResponse.json({
        subject: typeof parsed.subject === 'string' ? parsed.subject : '',
        concept: typeof parsed.concept === 'string' ? parsed.concept : '',
      })
    } catch (error) {
      console.error('Detect concept route error:', error)
      return NextResponse.json(fallbackDetection(userMessage))
    }
  } catch (error) {
    console.error('Detect concept route error:', error)

    return NextResponse.json(
      { subject: '', concept: '' },
      { status: 500 },
    )
  }
}

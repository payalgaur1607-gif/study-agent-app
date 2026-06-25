import { anthropic } from '@ai-sdk/anthropic'
import { generateText } from 'ai'
import { NextResponse } from 'next/server'

type ChatRequestBody = {
  userMessage?: unknown
  subject?: unknown
  concept?: unknown
}

function getFallbackReply(userMessage: string, subject: string, concept: string) {
  const topic = concept || subject || 'your topic'
  return `I can help you study ${topic}. For now, here is a simple explanation: ${userMessage}. Break the idea into smaller parts, explain it in your own words, and test yourself by recalling the main points without looking.`
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ChatRequestBody

    const userMessage = typeof body.userMessage === 'string' ? body.userMessage.trim() : ''
    const subject = typeof body.subject === 'string' ? body.subject.trim() : ''
    const concept = typeof body.concept === 'string' ? body.concept.trim() : ''

    if (!userMessage) {
      return NextResponse.json(
        { error: 'userMessage is required' },
        { status: 400 },
      )
    }

    if (!process.env.ANTHROPIC_API_KEY?.trim()) {
      return NextResponse.json({ reply: getFallbackReply(userMessage, subject, concept) })
    }

    const prompt = [
      'You are a helpful study tutor.',
      subject ? `The student is studying ${subject}.` : null,
      concept ? `Focus the explanation on ${concept}.` : null,
      `Student question: ${userMessage}`,
    ]
      .filter(Boolean)
      .join('\n\n')

    try {
      const { text } = await generateText({
        model: anthropic('claude-sonnet-4-5'),
        prompt,
      })

      return NextResponse.json({ reply: text })
    } catch (error) {
      console.error('Chat route error:', error)
      return NextResponse.json({ reply: getFallbackReply(userMessage, subject, concept) })
    }
  } catch (error) {
    console.error('Chat route error:', error)

    return NextResponse.json(
      { error: 'Failed to generate a response' },
      { status: 500 },
    )
  }
}

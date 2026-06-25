"use client"

import { useState, type FormEvent } from 'react'
import { SiteNav } from '@/components/site-nav'

type DetectConceptResponse = {
  subject: string
  concept: string
}

type ChatResponse = {
  reply: string
}

export default function Home() {
  const [userMessage, setUserMessage] = useState('')
  const [subject, setSubject] = useState('')
  const [concept, setConcept] = useState('')
  const [reply, setReply] = useState('')
  const [status, setStatus] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const trimmedMessage = userMessage.trim()
    if (!trimmedMessage) {
      setStatus('Enter a question to get started.')
      return
    }

    setIsLoading(true)
    setStatus('Analyzing your question...')
    setReply('')

    try {
      const detectResponse = await fetch('/api/detect-concept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userMessage: trimmedMessage }),
      })

      const detected = (await detectResponse.json()) as DetectConceptResponse
      setSubject(detected.subject || '')
      setConcept(detected.concept || '')

      const chatResponse = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userMessage: trimmedMessage,
          subject: detected.subject || '',
          concept: detected.concept || '',
        }),
      })

      const result = (await chatResponse.json()) as ChatResponse
      setReply(result.reply || 'No response was returned.')
      setStatus(
        detected.subject || detected.concept
          ? 'Concept detected and response ready.'
          : 'No study concept detected, but the tutor still answered.',
      )
    } catch {
      setReply('Sorry, I could not generate a response right now.')
      setStatus('Something went wrong while contacting the AI service.')
    } finally {
      setIsLoading(false)
    }
  }

  async function handleSaveConcept() {
    if (!subject && !concept) {
      setStatus('Detect a concept before saving it.')
      return
    }

    setIsSaving(true)
    setStatus('Saving concept...')

    try {
      await fetch('/api/save-concept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject,
          concept,
          masteryLevel: 'developing',
          overviewGist: reply.slice(0, 280),
          deepDiveGist: [],
          strongAreas: [],
          weakAreas: [],
          nextSteps: [],
          notes: userMessage,
        }),
      })

      setStatus('Concept saved successfully.')
    } catch {
      setStatus('Failed to save the concept.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <main className="min-h-screen bg-zinc-950 px-4 py-8 text-zinc-100 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-4xl flex-col gap-6">
        <SiteNav />
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-6 shadow-sm sm:p-8">
          <header className="space-y-2">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-zinc-500">
              Study Assistant
            </p>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Ask anything you are trying to learn.
            </h1>
            <p className="max-w-2xl text-base text-zinc-400">
              Type a study question, and the app will detect the topic, explain it clearly,
              and let you save the concept for later.
            </p>
          </header>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <label className="block text-sm font-medium text-zinc-300" htmlFor="question">
              Your question
            </label>
            <textarea
              id="question"
              value={userMessage}
              onChange={event => setUserMessage(event.target.value)}
              placeholder="Explain photosynthesis like I am 12..."
              className="min-h-32 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-zinc-100 outline-none transition focus:border-zinc-500"
            />

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={isLoading}
                className="rounded-full bg-zinc-100 px-5 py-2.5 text-sm font-medium text-zinc-900 transition hover:bg-zinc-300 disabled:cursor-not-allowed disabled:bg-zinc-600 disabled:text-zinc-300"
              >
                {isLoading ? 'Thinking...' : 'Ask tutor'}
              </button>
              <button
                type="button"
                onClick={handleSaveConcept}
                disabled={isSaving || (!subject && !concept)}
                className="rounded-full border border-zinc-700 px-5 py-2.5 text-sm font-medium text-zinc-300 transition hover:border-zinc-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSaving ? 'Saving...' : 'Save concept'}
              </button>
            </div>
          </form>

          <section className="mt-6 rounded-xl border border-zinc-800 bg-zinc-950/70 p-4">
            <p className="text-sm font-medium text-zinc-300">Status</p>
            <p className="mt-1 text-sm text-zinc-400">{status || 'Ready when you are.'}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {subject ? (
                <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-900">
                  Subject: {subject}
                </span>
              ) : null}
              {concept ? (
                <span className="rounded-full bg-zinc-800 px-3 py-1 text-xs font-medium text-zinc-200">
                  Concept: {concept}
                </span>
              ) : null}
            </div>
          </section>

          <section className="mt-6 rounded-xl border border-zinc-800 p-4">
            <h2 className="text-lg font-semibold text-white">Tutor response</h2>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-zinc-400">
              {reply || 'Your explanation will appear here.'}
            </p>
          </section>
        </div>
      </div>
    </main>
  )
}

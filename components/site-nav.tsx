import Link from 'next/link'

export function SiteNav() {
  return (
    <nav className="mb-6 flex items-center justify-between rounded-2xl border border-zinc-800 bg-zinc-900/80 px-4 py-4 text-sm shadow-sm backdrop-blur sm:px-6">
      <Link href="/" className="text-lg font-semibold text-white transition hover:text-zinc-100">
        Study Agent
      </Link>
      <div className="flex items-center gap-4">
        <Link href="/" className="font-medium text-zinc-300 transition hover:text-white">
          Chat
        </Link>
        <Link href="/dashboard" className="font-medium text-zinc-300 transition hover:text-white">
          Dashboard
        </Link>
      </div>
    </nav>
  )
}

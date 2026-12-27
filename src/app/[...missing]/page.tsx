import { notFound } from 'next/navigation'

export const metadata = { title: 'Page not found' }

// Without at least one page Next.js falls back to its own 404 instead of not-found.tsx.
export default function Missing() {
  notFound()
}

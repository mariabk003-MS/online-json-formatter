import { QUICK_ANSWERS } from './quickAnswers.js'

// A short summary box: "Quick answer" at the top of a guide, "In short" on a tool page.
// Search engines and AI assistants often quote exactly this kind of summary.
export default function QuickAnswer({ slug, label = 'Quick answer' }) {
  const answer = QUICK_ANSWERS[slug]
  if (!answer) return null
  return (
    <aside className="quick-answer" aria-label={label}>
      <strong>{label}</strong>
      <p>{answer}</p>
    </aside>
  )
}

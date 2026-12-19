import { useState } from 'react'
import type { Question } from '../types'
import { ListenButton } from './ListenButton'
import { QuickPicks } from './QuickPicks'

interface QuestionsSectionProps {
  questions: Question[]
  canEdit: boolean
  onSubmitAnswer: (questionId: string, value: string) => Promise<void>
}

export function QuestionsSection({
  questions,
  canEdit,
  onSubmitAnswer,
}: QuestionsSectionProps) {
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const [savingId, setSavingId] = useState<string | null>(null)
  const [errorId, setErrorId] = useState<{ id: string; message: string } | null>(
    null,
  )

  if (questions.length === 0) return null

  const handleSubmit = async (e: React.FormEvent, questionId: string) => {
    e.preventDefault()
    const value = (drafts[questionId] ?? '').trim()
    if (!value) return

    setSavingId(questionId)
    setErrorId(null)
    try {
      await onSubmitAnswer(questionId, value)
      setDrafts((prev) => ({ ...prev, [questionId]: '' }))
    } catch (err) {
      setErrorId({
        id: questionId,
        message: err instanceof Error ? err.message : 'Could not save answer.',
      })
    } finally {
      setSavingId(null)
    }
  }

  return (
    <section aria-labelledby="questions-heading" className="space-y-4">
      <div>
        <h2
          id="questions-heading"
          className="font-serif text-2xl font-semibold text-ink"
        >
          Questions for the cook
        </h2>
        <p className="mt-1 text-base text-ink-muted">
          The cook skipped these details. We did not guess. Ask the cook, type
          the answer, and the recipe improves.
        </p>
      </div>

      <div className="space-y-3">
        {questions.map((q) => (
          <div
            key={q.id}
            className="rounded-card border border-rule bg-paper p-4 shadow-card"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <p className="flex-1 text-base font-medium text-ink">{q.text}</p>
              <ListenButton text={q.text} />
            </div>

            {q.answered ? (
              <div className="mt-3 flex flex-wrap items-center gap-2 rounded-control border border-said/30 bg-said-soft px-3.5 py-2">
                <span className="text-sm font-bold text-ink">
                  {q.answered}
                </span>
                <span className="rounded-pill bg-gajar-soft px-2.5 py-0.5 text-xs font-semibold text-ink">
                  Added later by the cook
                </span>
              </div>
            ) : canEdit ? (
              <form
                onSubmit={(e) => handleSubmit(e, q.id)}
                className="mt-3"
              >
                <QuickPicks
                  onPick={(v) => setDrafts((prev) => ({ ...prev, [q.id]: v }))}
                />
                <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                  <label htmlFor={`question-${q.id}`} className="sr-only">
                    Answer for: {q.text}
                  </label>
                  <input
                    id={`question-${q.id}`}
                    type="text"
                    value={drafts[q.id] ?? ''}
                    onChange={(e) =>
                      setDrafts((prev) => ({ ...prev, [q.id]: e.target.value }))
                    }
                    placeholder="Type what the cook said (e.g. 2 spoons)"
                    className="min-h-14 flex-1 rounded-control border border-rule bg-cream px-3.5 text-lg text-ink placeholder:text-ink-muted/70"
                  />
                  <button
                    type="submit"
                    disabled={savingId === q.id || !(drafts[q.id] ?? '').trim()}
                    className="min-h-14 rounded-pill bg-gajar px-6 text-base font-semibold text-ink hover:bg-gajar-hover disabled:opacity-55"
                  >
                    {savingId === q.id ? 'Saving…' : 'Save answer'}
                  </button>
                </div>
              </form>
            ) : (
              <p className="mt-2.5 text-sm text-ink-muted">
                Only the browser that uploaded this recipe can add answers.
              </p>
            )}

            {errorId?.id === q.id && (
              <p className="mt-2 text-sm font-medium text-danger">
                {errorId.message}
              </p>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}

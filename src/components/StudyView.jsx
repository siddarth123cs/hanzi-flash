import { useState } from 'react'
import { RefreshCw, Trophy, BookOpen, ArrowRight } from 'lucide-react'
import Flashcard from './Flashcard'

/**
 * StudyView — wraps the Flashcard component with a deck queue UI.
 * Feeds due cards one at a time; shows a completion screen when done.
 */
export default function StudyView({ words, onGotIt, onNeedsPractice, onGoToAdd }) {
  const dueWords = words.filter((w) => new Date(w.nextReview) <= new Date())
  const [index, setIndex] = useState(0)

  // Always reference the live dueWords list
  const currentWord = dueWords[index]

  function handleGotIt(id) {
    onGotIt(id)
    advance()
  }

  function handleNeedsPractice(id) {
    onNeedsPractice(id)
    advance()
  }

  function advance() {
    // Next card; if we've passed the end, stay at end to show completion
    setIndex((i) => Math.min(i + 1, dueWords.length))
  }

  function restart() {
    setIndex(0)
  }

  /* ── Empty state ─────────────────────────────────────────── */
  if (words.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-5 py-20 text-center px-4">
        <BookOpen size={48} className="text-gray-300 dark:text-gray-600" />
        <h2 className="text-xl font-bold text-gray-500 dark:text-gray-400">No words yet</h2>
        <p className="text-sm text-gray-400 max-w-xs">
          Add your first vocabulary words to start studying.
        </p>
        <button
          onClick={onGoToAdd}
          className="flex items-center gap-2 px-5 py-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-semibold transition-colors shadow text-sm"
        >
          Add your first word <ArrowRight size={16} />
        </button>
      </div>
    )
  }

  /* ── All done state ───────────────────────────────────────── */
  if (dueWords.length === 0 || index >= dueWords.length) {
    return (
      <div className="flex flex-col items-center justify-center gap-5 py-16 text-center px-4">
        <Trophy size={52} className="text-yellow-400" />
        <h2 className="text-2xl font-bold">All caught up!</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xs">
          {dueWords.length === 0
            ? 'No cards are due for review right now. Come back later!'
            : `You reviewed ${dueWords.length} card${dueWords.length !== 1 ? 's' : ''} — great work!`}
        </p>
        <button
          onClick={restart}
          className="flex items-center gap-2 px-5 py-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-semibold transition-colors shadow text-sm"
        >
          <RefreshCw size={16} /> Review Again
        </button>
      </div>
    )
  }

  /* ── Active study ─────────────────────────────────────────── */
  return (
    <div className="flex flex-col gap-6 max-w-md mx-auto">
      {/* Progress bar */}
      <div>
        <div className="flex justify-between text-xs text-gray-400 mb-1">
          <span>Card {index + 1} of {dueWords.length}</span>
          <span>{Math.round((index / dueWords.length) * 100)}% done</span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
          <div
            className="h-full bg-blue-500 rounded-full transition-all duration-300"
            style={{ width: `${(index / dueWords.length) * 100}%` }}
          />
        </div>
      </div>

      <Flashcard
        word={currentWord}
        onGotIt={handleGotIt}
        onNeedsPractice={handleNeedsPractice}
      />
    </div>
  )
}

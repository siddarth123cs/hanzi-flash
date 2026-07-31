import { useState, useMemo } from 'react'
import { RefreshCw, Trophy, BookOpen, ArrowRight, SlidersHorizontal, X } from 'lucide-react'
import Flashcard from './Flashcard'

const MASTERY_OPTIONS = [
  { value: 'due',       label: '⏰ Due Now' },
  { value: 'all',       label: '📚 All Words' },
  { value: 'learning',  label: '🌱 Learning (bucket 1–2)' },
  { value: 'reviewing', label: '🔄 Reviewing (bucket 3–4)' },
  { value: 'graduated', label: '🎓 Graduated' },
]

/**
 * StudyView — deck queue with tag + mastery filters.
 */
export default function StudyView({ words, onGotIt, onNeedsPractice, onGoToAdd }) {
  const [index, setIndex]             = useState(0)
  const [showFilters, setShowFilters] = useState(false)
  const [activeTag, setActiveTag]     = useState('All')
  const [mastery, setMastery]         = useState('due')

  /* ── Collect all unique tags ──────────────────────────────── */
  const allTags = useMemo(() => {
    const set = new Set()
    words.forEach((w) => w.tags?.forEach((t) => set.add(t)))
    return ['All', ...Array.from(set).sort()]
  }, [words])

  /* ── Apply filters to build the deck ─────────────────────── */
  const deck = useMemo(() => {
    const now = new Date()
    return words.filter((w) => {
      const tagMatch = activeTag === 'All' || w.tags?.includes(activeTag)

      let masteryMatch = true
      if (mastery === 'due')       masteryMatch = new Date(w.nextReview) <= now
      if (mastery === 'learning')  masteryMatch = w.bucket >= 1 && w.bucket <= 2
      if (mastery === 'reviewing') masteryMatch = w.bucket >= 3 && w.bucket <= 4
      if (mastery === 'graduated') masteryMatch = w.bucket >= 5

      return tagMatch && masteryMatch
    })
  }, [words, activeTag, mastery])

  // Reset index whenever the deck changes
  const deckKey = `${activeTag}-${mastery}`

  const currentWord = deck[index]

  function handleGotIt(id) {
    onGotIt(id)
    advance()
  }

  function handleNeedsPractice(id) {
    onNeedsPractice(id)
    advance()
  }

  function advance() {
    setIndex((i) => Math.min(i + 1, deck.length))
  }

  function restart() {
    setIndex(0)
  }

  function applyFilter(newTag, newMastery) {
    setActiveTag(newTag)
    setMastery(newMastery)
    setIndex(0)
  }

  const hasActiveFilter = activeTag !== 'All' || mastery !== 'due'

  /* ── Empty state (no words at all) ───────────────────────── */
  if (words.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-5 py-20 text-center px-4">
        <BookOpen size={48} className="text-gray-300 dark:text-gray-600" />
        <h2 className="text-xl font-bold text-gray-500 dark:text-gray-400">No words yet</h2>
        <p className="text-sm text-gray-400 max-w-xs">Add your first vocabulary words to start studying.</p>
        <button
          onClick={onGoToAdd}
          className="flex items-center gap-2 px-5 py-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-semibold transition-colors shadow text-sm"
        >
          Add your first word <ArrowRight size={16} />
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4 max-w-md mx-auto">

      {/* ── Filter bar ──────────────────────────────────────── */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowFilters((s) => !s)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors ${
              showFilters || hasActiveFilter
                ? 'bg-blue-500 border-blue-500 text-white'
                : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-blue-400'
            }`}
          >
            <SlidersHorizontal size={13} />
            Filters
            {hasActiveFilter && (
              <span className="ml-0.5 bg-white/30 text-white rounded-full px-1 text-[10px] font-bold">
                {[activeTag !== 'All' ? 1 : 0, mastery !== 'due' ? 1 : 0].reduce((a, b) => a + b, 0)}
              </span>
            )}
          </button>

          {/* Active filter pills */}
          {activeTag !== 'All' && (
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 text-xs font-medium">
              {activeTag}
              <button onClick={() => applyFilter('All', mastery)}><X size={11} /></button>
            </span>
          )}
          {mastery !== 'due' && (
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 text-xs font-medium">
              {MASTERY_OPTIONS.find((m) => m.value === mastery)?.label}
              <button onClick={() => applyFilter(activeTag, 'due')}><X size={11} /></button>
            </span>
          )}
        </div>

        {showFilters && (
          <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 space-y-4 shadow-sm">

            {/* Tag filter */}
            <div>
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Tag</p>
              <div className="flex flex-wrap gap-1.5">
                {allTags.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => applyFilter(tag, mastery)}
                    className={`px-2.5 py-1 rounded-full text-xs border transition-colors ${
                      activeTag === tag
                        ? 'bg-blue-500 border-blue-500 text-white'
                        : 'bg-transparent border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-blue-400'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Mastery filter */}
            <div>
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Mastery</p>
              <div className="flex flex-col gap-1.5">
                {MASTERY_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => applyFilter(activeTag, opt.value)}
                    className={`flex items-center justify-between px-3 py-2 rounded-xl text-sm border transition-colors ${
                      mastery === opt.value
                        ? 'bg-blue-500 border-blue-500 text-white'
                        : 'bg-transparent border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-blue-400'
                    }`}
                  >
                    <span>{opt.label}</span>
                    <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${
                      mastery === opt.value ? 'bg-white/20 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-500'
                    }`}>
                      {/* Count for this option */}
                      {words.filter((w) => {
                        const now = new Date()
                        const tagOk = activeTag === 'All' || w.tags?.includes(activeTag)
                        if (!tagOk) return false
                        if (opt.value === 'due')       return new Date(w.nextReview) <= now
                        if (opt.value === 'all')       return true
                        if (opt.value === 'learning')  return w.bucket >= 1 && w.bucket <= 2
                        if (opt.value === 'reviewing') return w.bucket >= 3 && w.bucket <= 4
                        if (opt.value === 'graduated') return w.bucket >= 5
                        return false
                      }).length}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Close */}
            <button
              onClick={() => setShowFilters(false)}
              className="w-full py-2 rounded-xl text-xs text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              Close
            </button>
          </div>
        )}
      </div>

      {/* ── All done / empty deck state ───────────────────────── */}
      {(deck.length === 0 || index >= deck.length) ? (
        <div className="flex flex-col items-center justify-center gap-5 py-16 text-center px-4">
          <Trophy size={52} className="text-yellow-400" />
          <h2 className="text-2xl font-bold">
            {deck.length === 0 ? 'No cards match' : 'All caught up!'}
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xs">
            {deck.length === 0
              ? 'Try a different tag or mastery filter.'
              : `You reviewed ${deck.length} card${deck.length !== 1 ? 's' : ''} — great work!`}
          </p>
          <div className="flex gap-3">
            <button
              onClick={restart}
              className="flex items-center gap-2 px-5 py-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-semibold transition-colors shadow text-sm"
            >
              <RefreshCw size={16} /> Review Again
            </button>
            {deck.length === 0 && (
              <button
                onClick={() => applyFilter('All', 'due')}
                className="flex items-center gap-2 px-5 py-2.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-xl font-semibold transition-colors text-sm"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Progress bar */}
          <div>
            <div className="flex justify-between text-xs text-gray-400 mb-1">
              <span>Card {index + 1} of {deck.length}</span>
              <span>{Math.round((index / deck.length) * 100)}% done</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
              <div
                className="h-full bg-blue-500 rounded-full transition-all duration-300"
                style={{ width: `${(index / deck.length) * 100}%` }}
              />
            </div>
          </div>

          <Flashcard
            key={`${deckKey}-${index}`}
            word={currentWord}
            onGotIt={handleGotIt}
            onNeedsPractice={handleNeedsPractice}
          />
        </>
      )}
    </div>
  )
}

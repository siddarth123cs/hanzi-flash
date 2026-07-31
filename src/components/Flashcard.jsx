import { useState } from 'react'
import { CheckCircle2, XCircle, Eye, EyeOff } from 'lucide-react'
import AudioButton from './AudioButton'

/**
 * Flashcard — 3-D flip card implementing Leitner review buttons.
 *
 * Props:
 *  word           – vocabulary object
 *  onGotIt        – callback when user knows the word
 *  onNeedsPractice– callback when user needs more practice
 */
export default function Flashcard({ word, onGotIt, onNeedsPractice }) {
  const [flipped, setFlipped] = useState(false)
  const [showPinyin, setShowPinyin] = useState(true)

  function flip() {
    setFlipped((f) => !f)
  }

  function handleGotIt(e) {
    e.stopPropagation()
    setFlipped(false)
    onGotIt(word.id)
  }

  function handleNeedsPractice(e) {
    e.stopPropagation()
    setFlipped(false)
    onNeedsPractice(word.id)
  }

  const bucketLabel = ['New', 'Learning', 'Reviewing', 'Familiar', 'Known', '🎓 Graduated']

  return (
    <div className="flex flex-col items-center gap-4 w-full select-none">
      {/* Pinyin toggle */}
      <div className="flex items-center gap-2 self-end pr-1">
        <span className="text-xs text-gray-500 dark:text-gray-400">Pinyin</span>
        <button
          onClick={() => setShowPinyin((s) => !s)}
          className="text-gray-500 hover:text-blue-500 transition-colors"
          aria-label="Toggle Pinyin"
        >
          {showPinyin ? <Eye size={16} /> : <EyeOff size={16} />}
        </button>
      </div>

      {/* Card */}
      <div
        className="perspective w-full max-w-md cursor-pointer"
        style={{ height: '280px' }}
        onClick={flip}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && flip()}
        aria-label="Flip flashcard"
      >
        <div className={`card-inner ${flipped ? 'flipped' : ''}`}>
          {/* Front */}
          <div className="card-face rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-lg flex flex-col items-center justify-center p-6 gap-3">
            <span className="text-6xl font-bold tracking-wide">{word.hanzi}</span>
            {showPinyin && (
              <span className="text-lg text-blue-500 font-medium">{word.pinyin}</span>
            )}
            <AudioButton text={word.hanzi} />
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">Tap to reveal meaning</p>
          </div>

          {/* Back */}
          <div className="card-face back rounded-2xl bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 shadow-lg flex flex-col p-6 gap-3 overflow-y-auto">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-2xl font-bold">{word.hanzi}</p>
                {showPinyin && (
                  <p className="text-base text-blue-500 font-medium">{word.pinyin}</p>
                )}
              </div>
              <AudioButton text={word.hanzi} />
            </div>

            <p className="text-xl font-semibold text-gray-800 dark:text-gray-100">
              {word.english}
            </p>

            {word.examples?.length > 0 && (
              <div className="mt-1 space-y-2 border-t border-blue-200 dark:border-blue-800 pt-2">
                {word.examples.map((ex, i) => (
                  <div key={i} className="text-sm space-y-0.5">
                    <p className="font-medium text-gray-800 dark:text-gray-100">{ex.chinese}</p>
                    {showPinyin && (
                      <p className="text-blue-400 text-xs">{ex.pinyin}</p>
                    )}
                    <p className="text-gray-500 dark:text-gray-400 italic text-xs">{ex.english}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Tags */}
            {word.tags?.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-1">
                {word.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 text-xs rounded-full bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bucket badge */}
      <p className="text-xs text-gray-400 dark:text-gray-500">
        Status: <span className="font-semibold">{bucketLabel[word.bucket] ?? 'Learning'}</span>
      </p>

      {/* Review buttons */}
      <div className="flex gap-4 w-full max-w-md">
        <button
          onClick={handleNeedsPractice}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800 hover:bg-red-100 dark:hover:bg-red-900 transition-colors font-medium text-sm"
        >
          <XCircle size={18} />
          Need Practice
        </button>
        <button
          onClick={handleGotIt}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-green-50 dark:bg-green-950 text-green-600 dark:text-green-400 border border-green-200 dark:border-green-800 hover:bg-green-100 dark:hover:bg-green-900 transition-colors font-medium text-sm"
        >
          <CheckCircle2 size={18} />
          Got It!
        </button>
      </div>
    </div>
  )
}

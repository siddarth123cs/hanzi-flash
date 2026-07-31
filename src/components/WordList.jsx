import { useState, useMemo } from 'react'
import { Search, Pencil, Trash2, ChevronDown, ChevronUp, Filter } from 'lucide-react'
import AudioButton from './AudioButton'

const MASTERY_LABELS = ['New', 'Learning', 'Reviewing', 'Familiar', 'Known', '🎓 Graduated']
const MASTERY_COLORS = [
  'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300',
  'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300',
  'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300',
  'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300',
  'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300',
]

/**
 * WordList — searchable, filterable vocabulary table.
 * Props:
 *   words      – all vocabulary objects
 *   onEdit(word) – triggers edit mode in parent
 *   onDelete(id) – deletes the word
 */
export default function WordList({ words, onEdit, onDelete }) {
  const [query, setQuery] = useState('')
  const [activeTag, setActiveTag] = useState('All')
  const [activeBucket, setActiveBucket] = useState('All')
  const [expandedId, setExpandedId] = useState(null)
  const [showFilters, setShowFilters] = useState(false)

  // Collect all unique tags across words
  const allTags = useMemo(() => {
    const set = new Set()
    words.forEach((w) => w.tags?.forEach((t) => set.add(t)))
    return ['All', ...Array.from(set).sort()]
  }, [words])

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim()
    return words.filter((w) => {
      const matchesSearch =
        !q ||
        w.hanzi.includes(q) ||
        w.pinyin.toLowerCase().includes(q) ||
        w.english.toLowerCase().includes(q) ||
        w.tags?.some((t) => t.toLowerCase().includes(q))

      const matchesTag = activeTag === 'All' || w.tags?.includes(activeTag)

      const matchesBucket =
        activeBucket === 'All' ||
        (activeBucket === 'Due' && new Date(w.nextReview) <= new Date()) ||
        (activeBucket === 'Graduated' && w.bucket >= 5) ||
        (activeBucket === 'Learning' && w.bucket < 5)

      return matchesSearch && matchesTag && matchesBucket
    })
  }, [words, query, activeTag, activeBucket])

  function toggleExpand(id) {
    setExpandedId((prev) => (prev === id ? null : id))
  }

  function confirmDelete(id, hanzi) {
    if (window.confirm(`Delete "${hanzi}"? This cannot be undone.`)) {
      onDelete(id)
    }
  }

  return (
    <div className="space-y-3">
      {/* Search bar */}
      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search hanzi, pinyin, meaning…"
          className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm"
        />
      </div>

      {/* Filter toggle */}
      <button
        onClick={() => setShowFilters((s) => !s)}
        className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-blue-500 transition-colors"
      >
        <Filter size={13} />
        Filters
        {showFilters ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
      </button>

      {showFilters && (
        <div className="space-y-2 p-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
          {/* Tag filter */}
          <div>
            <p className="text-xs font-semibold text-gray-500 mb-1.5">Tag</p>
            <div className="flex flex-wrap gap-1.5">
              {allTags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => setActiveTag(tag)}
                  className={`px-2.5 py-1 rounded-full text-xs border transition-colors ${
                    activeTag === tag
                      ? 'bg-blue-500 border-blue-500 text-white'
                      : 'bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-blue-400'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Mastery filter */}
          <div>
            <p className="text-xs font-semibold text-gray-500 mb-1.5">Mastery</p>
            <div className="flex flex-wrap gap-1.5">
              {['All', 'Due', 'Learning', 'Graduated'].map((b) => (
                <button
                  key={b}
                  onClick={() => setActiveBucket(b)}
                  className={`px-2.5 py-1 rounded-full text-xs border transition-colors ${
                    activeBucket === b
                      ? 'bg-blue-500 border-blue-500 text-white'
                      : 'bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-blue-400'
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Count */}
      <p className="text-xs text-gray-400 dark:text-gray-500">
        Showing <span className="font-semibold text-gray-600 dark:text-gray-300">{filtered.length}</span> of {words.length} words
      </p>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-400 dark:text-gray-500 text-sm">
          No words found. Try a different search or filter.
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((word) => {
            const isExpanded = expandedId === word.id
            return (
              <div
                key={word.id}
                className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden"
              >
                {/* Row */}
                <div
                  className="flex items-center gap-3 p-3 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors"
                  onClick={() => toggleExpand(word.id)}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xl font-bold leading-none">{word.hanzi}</span>
                      <span className="text-sm text-blue-500">{word.pinyin}</span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-300 truncate mt-0.5">
                      {word.english}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <span
                      className={`hidden sm:inline-block px-2 py-0.5 rounded-full text-xs font-medium ${MASTERY_COLORS[word.bucket] ?? MASTERY_COLORS[1]}`}
                    >
                      {MASTERY_LABELS[word.bucket] ?? 'Learning'}
                    </span>
                    <AudioButton text={word.hanzi} />
                    <button
                      onClick={(e) => { e.stopPropagation(); onEdit(word) }}
                      className="p-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/30 text-gray-400 hover:text-blue-500 transition-colors"
                      aria-label="Edit"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); confirmDelete(word.id, word.hanzi) }}
                      className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 text-gray-400 hover:text-red-500 transition-colors"
                      aria-label="Delete"
                    >
                      <Trash2 size={15} />
                    </button>
                    {isExpanded ? <ChevronUp size={15} className="text-gray-400" /> : <ChevronDown size={15} className="text-gray-400" />}
                  </div>
                </div>

                {/* Expanded detail */}
                {isExpanded && (
                  <div className="border-t border-gray-100 dark:border-gray-700 px-4 py-3 space-y-2 bg-gray-50 dark:bg-gray-900">
                    {/* Tags */}
                    {word.tags?.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {word.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 rounded-full text-xs bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                    {/* Examples */}
                    {word.examples?.map((ex, i) => (
                      <div key={i} className="text-sm space-y-0.5">
                        <p className="font-medium">{ex.chinese}</p>
                        <p className="text-blue-400 text-xs">{ex.pinyin}</p>
                        <p className="text-gray-500 dark:text-gray-400 italic text-xs">{ex.english}</p>
                      </div>
                    ))}
                    {/* Next review */}
                    <p className="text-xs text-gray-400 dark:text-gray-500">
                      Next review: {new Date(word.nextReview).toLocaleDateString()}
                    </p>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

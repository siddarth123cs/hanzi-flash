import { useState, useEffect, useCallback } from 'react'
import { SEED_WORDS } from '../data/seedWords'

const STORAGE_KEY = 'hanziflash_words'

/**
 * Leitner bucket → interval in days.
 * Bucket 0 = new / needs practice (review daily)
 * Bucket 1 → 1 day
 * Bucket 2 → 3 days
 * Bucket 3 → 7 days
 * Bucket 4 → 14 days
 * Bucket 5 → 30 days (graduated)
 */
const BUCKET_INTERVALS = [0, 1, 3, 7, 14, 30]

function addDays(dateStr, days) {
  const d = new Date(dateStr)
  d.setDate(d.getDate() + days)
  return d.toISOString()
}

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch (_) {
    // corrupt data — fall through to seed
  }
  return null
}

function saveToStorage(words) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(words))
  } catch (_) {
    console.warn('localStorage write failed')
  }
}

/**
 * useVocabulary — the single source of truth for all word data.
 *
 * Swap the loadFromStorage / saveToStorage functions with Supabase calls
 * to migrate to a remote backend without touching any component.
 */
/**
 * Merge seed words into stored words — adds any seed word whose id
 * doesn't already exist in localStorage so new seeds appear for
 * existing users without overwriting their progress or custom words.
 */
function mergeWithSeed(stored) {
  const storedIds = new Set(stored.map((w) => w.id))
  const newSeeds = SEED_WORDS.filter((w) => !storedIds.has(w.id))
  return newSeeds.length ? [...stored, ...newSeeds] : stored
}

export function useVocabulary() {
  const [words, setWords] = useState(() => {
    const stored = loadFromStorage()
    return stored ? mergeWithSeed(stored) : SEED_WORDS
  })

  // Persist on every change
  useEffect(() => {
    saveToStorage(words)
  }, [words])

  /* ── CRUD ─────────────────────────────────────────────────── */

  const addWord = useCallback((wordData) => {
    const newWord = {
      ...wordData,
      id: `word-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      bucket: 1,
      nextReview: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    }
    setWords((prev) => [newWord, ...prev])
    return newWord
  }, [])

  const updateWord = useCallback((id, patch) => {
    setWords((prev) =>
      prev.map((w) => (w.id === id ? { ...w, ...patch } : w))
    )
  }, [])

  const deleteWord = useCallback((id) => {
    setWords((prev) => prev.filter((w) => w.id !== id))
  }, [])

  /* ── Spaced Repetition ────────────────────────────────────── */

  /**
   * markGotIt — advance the card one Leitner bucket.
   */
  const markGotIt = useCallback((id) => {
    setWords((prev) =>
      prev.map((w) => {
        if (w.id !== id) return w
        const nextBucket = Math.min(w.bucket + 1, BUCKET_INTERVALS.length - 1)
        return {
          ...w,
          bucket: nextBucket,
          nextReview: addDays(new Date().toISOString(), BUCKET_INTERVALS[nextBucket]),
        }
      })
    )
  }, [])

  /**
   * markNeedsPractice — reset the card back to bucket 1.
   */
  const markNeedsPractice = useCallback((id) => {
    setWords((prev) =>
      prev.map((w) => {
        if (w.id !== id) return w
        return {
          ...w,
          bucket: 1,
          nextReview: new Date().toISOString(),
        }
      })
    )
  }, [])

  /* ── Due cards ────────────────────────────────────────────── */

  const getDueWords = useCallback(() => {
    const now = new Date()
    return words.filter((w) => new Date(w.nextReview) <= now)
  }, [words])

  /* ── Import / Export ──────────────────────────────────────── */

  const exportJSON = useCallback(() => {
    const blob = new Blob([JSON.stringify(words, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `hanziflash-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }, [words])

  const importJSON = useCallback((file) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const imported = JSON.parse(e.target.result)
        if (Array.isArray(imported)) {
          setWords(imported)
        } else {
          alert('Invalid backup file format.')
        }
      } catch (_) {
        alert('Could not parse the backup file.')
      }
    }
    reader.readAsText(file)
  }, [])

  /* ── Derived stats ────────────────────────────────────────── */

  const stats = {
    total: words.length,
    due: getDueWords().length,
    graduated: words.filter((w) => w.bucket >= 5).length,
    byBucket: BUCKET_INTERVALS.map((_, i) => ({
      bucket: i,
      count: words.filter((w) => w.bucket === i).length,
    })),
  }

  return {
    words,
    stats,
    addWord,
    updateWord,
    deleteWord,
    markGotIt,
    markNeedsPractice,
    getDueWords,
    exportJSON,
    importJSON,
  }
}

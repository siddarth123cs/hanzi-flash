import { useState, useEffect, useCallback, useRef } from 'react'
import { supabase } from '../lib/supabase'
import { SEED_WORDS } from '../data/seedWords'

const BUCKET_INTERVALS = [0, 1, 3, 7, 14, 30]

function addDays(dateStr, days) {
  const d = new Date(dateStr)
  d.setDate(d.getDate() + days)
  return d.toISOString()
}

/** Convert a Supabase snake_case row → camelCase word object */
function rowToWord(row) {
  return {
    id: row.id,
    hanzi: row.hanzi,
    pinyin: row.pinyin,
    english: row.english,
    tags: row.tags ?? [],
    examples: row.examples ?? [],
    bucket: row.bucket ?? 1,
    nextReview: row.next_review,
    createdAt: row.created_at,
  }
}

/** Convert a camelCase word object → Supabase snake_case row */
function wordToRow(word, userId) {
  return {
    id: word.id,
    user_id: userId,
    hanzi: word.hanzi,
    pinyin: word.pinyin,
    english: word.english,
    tags: word.tags ?? [],
    examples: word.examples ?? [],
    bucket: word.bucket ?? 1,
    next_review: word.nextReview,
    created_at: word.createdAt,
  }
}

/**
 * useVocabulary — syncs vocabulary to Supabase.
 * Pass `user` from useAuth(); if null the hook is a no-op.
 *
 * To revert to localStorage: swap fetchWords / addWord / updateWord / deleteWord
 * back to the localStorage versions — no component changes required.
 */
export function useVocabulary(user) {
  const [words, setWords] = useState([])
  const [syncing, setSyncing] = useState(false)
  const seeded = useRef(false)

  /* ── Fetch all words for this user ───────────────────────── */
  const fetchWords = useCallback(async () => {
    if (!user) return
    setSyncing(true)
    const { data, error } = await supabase
      .from('words')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('fetchWords error:', error)
    } else {
      const fetched = data.map(rowToWord)

      // On first ever login, seed the 100 starter words
      if (fetched.length === 0 && !seeded.current) {
        seeded.current = true
        const rows = SEED_WORDS.map((w) => wordToRow(w, user.id))
        const { data: inserted } = await supabase.from('words').insert(rows).select()
        setWords(inserted ? inserted.map(rowToWord) : SEED_WORDS)
      } else {
        setWords(fetched)
      }
    }
    setSyncing(false)
  }, [user])

  useEffect(() => {
    fetchWords()
  }, [fetchWords])

  /* ── CRUD ─────────────────────────────────────────────────── */

  const addWord = useCallback(async (wordData) => {
    if (!user) return
    const newWord = {
      ...wordData,
      id: `word-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      bucket: 1,
      nextReview: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    }
    const { data, error } = await supabase
      .from('words')
      .insert(wordToRow(newWord, user.id))
      .select()
      .single()

    if (!error && data) {
      setWords((prev) => [rowToWord(data), ...prev])
    }
    return newWord
  }, [user])

  const updateWord = useCallback(async (id, patch) => {
    if (!user) return
    // Build the patched word locally first for optimistic UI
    setWords((prev) =>
      prev.map((w) => (w.id === id ? { ...w, ...patch } : w))
    )
    const patchedWord = words.find((w) => w.id === id)
    if (!patchedWord) return
    const merged = { ...patchedWord, ...patch }
    await supabase
      .from('words')
      .update(wordToRow(merged, user.id))
      .eq('id', id)
      .eq('user_id', user.id)
  }, [user, words])

  const deleteWord = useCallback(async (id) => {
    if (!user) return
    setWords((prev) => prev.filter((w) => w.id !== id))
    await supabase
      .from('words')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)
  }, [user])

  /* ── Spaced Repetition ────────────────────────────────────── */

  const markGotIt = useCallback(async (id) => {
    const word = words.find((w) => w.id === id)
    if (!word) return
    const nextBucket = Math.min(word.bucket + 1, BUCKET_INTERVALS.length - 1)
    await updateWord(id, {
      bucket: nextBucket,
      nextReview: addDays(new Date().toISOString(), BUCKET_INTERVALS[nextBucket]),
    })
  }, [words, updateWord])

  const markNeedsPractice = useCallback(async (id) => {
    await updateWord(id, {
      bucket: 1,
      nextReview: new Date().toISOString(),
    })
  }, [updateWord])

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
    reader.onload = async (e) => {
      try {
        const imported = JSON.parse(e.target.result)
        if (!Array.isArray(imported)) { alert('Invalid backup file.'); return }
        // Upsert all imported words
        const rows = imported.map((w) => wordToRow(w, user.id))
        const { error } = await supabase.from('words').upsert(rows)
        if (error) { alert('Import failed: ' + error.message); return }
        fetchWords()
      } catch (_) {
        alert('Could not parse the backup file.')
      }
    }
    reader.readAsText(file)
  }, [user, fetchWords])

  /* ── Stats ────────────────────────────────────────────────── */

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
    syncing,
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

import { useState } from 'react'
import { pinyin } from 'pinyin-pro'
import { PlusCircle, Trash2 } from 'lucide-react'

const PRESET_TAGS = ['HSK1', 'HSK2', 'HSK3', 'HSK4', 'HSK5', 'HSK6', 'Food', 'Greetings', 'Travel', 'Business', 'Family', 'Numbers', 'Mengwei', 'Preply Class']

const BLANK_EXAMPLE = { chinese: '', pinyin: '', english: '' }

function emptyForm() {
  return {
    hanzi: '',
    pinyin: '',
    english: '',
    tags: [],
    customTag: '',
    examples: [],
  }
}

/**
 * AddWordForm — add a new vocabulary word.
 * Props:
 *   onAdd(wordData) — called with the validated word object.
 *   editWord        — if provided, pre-populates form for editing.
 *   onCancelEdit    — called when editing is cancelled.
 */
export default function AddWordForm({ onAdd, editWord = null, onCancelEdit }) {
  const [form, setForm] = useState(() =>
    editWord
      ? {
          hanzi: editWord.hanzi,
          pinyin: editWord.pinyin,
          english: editWord.english,
          tags: editWord.tags ?? [],
          customTag: '',
          examples: editWord.examples ?? [],
        }
      : emptyForm()
  )
  const [errors, setErrors] = useState({})

  /* ── Auto-generate pinyin when hanzi changes ──────────────── */
  function handleHanziChange(e) {
    const val = e.target.value
    const generated = val
      ? pinyin(val, { toneType: 'symbol', separator: ' ', nonZh: 'consecutive' })
      : ''
    setForm((f) => ({ ...f, hanzi: val, pinyin: generated }))
  }

  /* ── Tag management ───────────────────────────────────────── */
  function togglePresetTag(tag) {
    setForm((f) => ({
      ...f,
      tags: f.tags.includes(tag) ? f.tags.filter((t) => t !== tag) : [...f.tags, tag],
    }))
  }

  function addCustomTag() {
    const t = form.customTag.trim()
    if (t && !form.tags.includes(t)) {
      setForm((f) => ({ ...f, tags: [...f.tags, t], customTag: '' }))
    }
  }

  /* ── Example sentences ────────────────────────────────────── */
  function addExample() {
    setForm((f) => ({ ...f, examples: [...f.examples, { ...BLANK_EXAMPLE }] }))
  }

  function updateExample(index, field, value) {
    setForm((f) => {
      const examples = f.examples.map((ex, i) => {
        if (i !== index) return ex
        const updated = { ...ex, [field]: value }
        // auto-pinyin for Chinese example field
        if (field === 'chinese' && value) {
          updated.pinyin = pinyin(value, { toneType: 'symbol', separator: ' ', nonZh: 'consecutive' })
        }
        return updated
      })
      return { ...f, examples }
    })
  }

  function removeExample(index) {
    setForm((f) => ({ ...f, examples: f.examples.filter((_, i) => i !== index) }))
  }

  /* ── Validation & submit ──────────────────────────────────── */
  function validate() {
    const errs = {}
    if (!form.hanzi.trim()) errs.hanzi = 'Chinese characters are required.'
    if (!form.pinyin.trim()) errs.pinyin = 'Pinyin is required.'
    if (!form.english.trim()) errs.english = 'English meaning is required.'
    return errs
  }

  function handleSubmit(e) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) {
      setErrors(errs)
      return
    }
    onAdd({
      hanzi: form.hanzi.trim(),
      pinyin: form.pinyin.trim(),
      english: form.english.trim(),
      tags: form.tags,
      examples: form.examples.filter((ex) => ex.chinese.trim()),
    })
    setForm(emptyForm())
    setErrors({})
  }

  const isEditing = Boolean(editWord)

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 space-y-5 shadow-sm"
    >
      <h2 className="text-lg font-bold">{isEditing ? 'Edit Word' : 'Add New Word'}</h2>

      {/* Hanzi */}
      <div>
        <label className="block text-sm font-medium mb-1">
          Chinese Characters (Hanzi) <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={form.hanzi}
          onChange={handleHanziChange}
          placeholder="e.g. 学习"
          className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 px-3 py-2 text-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
        {errors.hanzi && <p className="text-red-500 text-xs mt-1">{errors.hanzi}</p>}
      </div>

      {/* Pinyin */}
      <div>
        <label className="block text-sm font-medium mb-1">
          Pinyin <span className="text-xs text-gray-400">(auto-generated, editable)</span>
        </label>
        <input
          type="text"
          value={form.pinyin}
          onChange={(e) => setForm((f) => ({ ...f, pinyin: e.target.value }))}
          placeholder="e.g. xué xí"
          className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
        {errors.pinyin && <p className="text-red-500 text-xs mt-1">{errors.pinyin}</p>}
      </div>

      {/* English */}
      <div>
        <label className="block text-sm font-medium mb-1">
          English Meaning <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={form.english}
          onChange={(e) => setForm((f) => ({ ...f, english: e.target.value }))}
          placeholder="e.g. To study / learn"
          className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
        {errors.english && <p className="text-red-500 text-xs mt-1">{errors.english}</p>}
      </div>

      {/* Tags */}
      <div>
        <label className="block text-sm font-medium mb-2">Tags / Category</label>
        <div className="flex flex-wrap gap-2 mb-2">
          {PRESET_TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => togglePresetTag(tag)}
              className={`px-3 py-1 rounded-full text-xs border transition-colors ${
                form.tags.includes(tag)
                  ? 'bg-blue-500 border-blue-500 text-white'
                  : 'bg-transparent border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-blue-400'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={form.customTag}
            onChange={(e) => setForm((f) => ({ ...f, customTag: e.target.value }))}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCustomTag())}
            placeholder="Custom tag…"
            className="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <button
            type="button"
            onClick={addCustomTag}
            className="px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-700 text-sm hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
          >
            Add
          </button>
        </div>
      </div>

      {/* Example Sentences */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-medium">Example Sentences</label>
          <button
            type="button"
            onClick={addExample}
            className="flex items-center gap-1 text-xs text-blue-500 hover:text-blue-600 transition-colors"
          >
            <PlusCircle size={14} /> Add Example
          </button>
        </div>
        <div className="space-y-3">
          {form.examples.map((ex, i) => (
            <div
              key={i}
              className="rounded-xl border border-gray-200 dark:border-gray-700 p-3 space-y-2 bg-gray-50 dark:bg-gray-900"
            >
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-gray-500">Example {i + 1}</span>
                <button
                  type="button"
                  onClick={() => removeExample(i)}
                  className="text-red-400 hover:text-red-600 transition-colors"
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <input
                type="text"
                value={ex.chinese}
                onChange={(e) => updateExample(i, 'chinese', e.target.value)}
                placeholder="Chinese sentence"
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
              <input
                type="text"
                value={ex.pinyin}
                onChange={(e) => updateExample(i, 'pinyin', e.target.value)}
                placeholder="Pinyin (auto-generated)"
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-1.5 text-sm text-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
              <input
                type="text"
                value={ex.english}
                onChange={(e) => updateExample(i, 'english', e.target.value)}
                placeholder="English translation"
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-1">
        {isEditing && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="flex-1 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-sm font-medium"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-500 hover:bg-blue-600 text-white transition-colors text-sm font-semibold shadow"
        >
          <PlusCircle size={16} />
          {isEditing ? 'Save Changes' : 'Add Word'}
        </button>
      </div>
    </form>
  )
}

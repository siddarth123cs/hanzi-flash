import { useState } from 'react'
import { useVocabulary } from './hooks/useVocabulary'
import { useTheme } from './hooks/useTheme'
import Navbar from './components/Navbar'
import StudyView from './components/StudyView'
import AddWordForm from './components/AddWordForm'
import WordList from './components/WordList'

export default function App() {
  const [page, setPage] = useState('study')
  const [editWord, setEditWord] = useState(null)
  const [isDark, toggleTheme] = useTheme()

  const {
    words,
    stats,
    addWord,
    updateWord,
    deleteWord,
    markGotIt,
    markNeedsPractice,
    exportJSON,
    importJSON,
  } = useVocabulary()

  /* ── Edit word flow ───────────────────────────────────────── */
  function handleEditStart(word) {
    setEditWord(word)
    setPage('add')
  }

  function handleEditSave(data) {
    updateWord(editWord.id, data)
    setEditWord(null)
    setPage('list')
  }

  function handleEditCancel() {
    setEditWord(null)
    setPage('list')
  }

  function handleAddNew(data) {
    addWord(data)
    setPage('list')
  }

  /* ── Page title map ───────────────────────────────────────── */
  const PAGE_TITLES = { study: 'Study', add: editWord ? 'Edit Word' : 'Add Word', list: 'Vocabulary' }

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <Navbar
        page={page}
        setPage={setPage}
        isDark={isDark}
        toggleTheme={toggleTheme}
        stats={stats}
        onExport={exportJSON}
        onImport={importJSON}
      />

      {/* Main content */}
      <main className="flex-1 overflow-y-auto pb-24 md:pb-8 px-4 py-6 md:px-8 md:max-w-2xl">
        {/* Page heading */}
        <h1 className="text-2xl font-bold mb-6 md:hidden">{PAGE_TITLES[page]}</h1>
        <h1 className="text-2xl font-bold mb-6 hidden md:block">{PAGE_TITLES[page]}</h1>

        {page === 'study' && (
          <StudyView
            words={words}
            onGotIt={markGotIt}
            onNeedsPractice={markNeedsPractice}
            onGoToAdd={() => setPage('add')}
          />
        )}

        {page === 'add' && (
          <AddWordForm
            onAdd={editWord ? handleEditSave : handleAddNew}
            editWord={editWord}
            onCancelEdit={handleEditCancel}
          />
        )}

        {page === 'list' && (
          <WordList
            words={words}
            onEdit={handleEditStart}
            onDelete={deleteWord}
          />
        )}
      </main>
    </div>
  )
}

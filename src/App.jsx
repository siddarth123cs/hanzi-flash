import { useState } from 'react'
import { useVocabulary } from './hooks/useVocabulary'
import { useTheme } from './hooks/useTheme'
import { useAuth } from './hooks/useAuth'
import Navbar from './components/Navbar'
import StudyView from './components/StudyView'
import AddWordForm from './components/AddWordForm'
import WordList from './components/WordList'
import AuthGate from './components/AuthGate'
import { Loader2 } from 'lucide-react'

export default function App() {
  const [page, setPage] = useState('study')
  const [editWord, setEditWord] = useState(null)
  const [isDark, toggleTheme] = useTheme()

  const { user, loading: authLoading, signIn, signUp, signOut, error: authError, setError: setAuthError } = useAuth()

  const {
    words,
    stats,
    syncing,
    addWord,
    updateWord,
    deleteWord,
    markGotIt,
    markNeedsPractice,
    exportJSON,
    importJSON,
  } = useVocabulary(user)

  /* ── Loading spinner while session restores ──────────────── */
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
        <Loader2 size={32} className="animate-spin text-blue-400" />
      </div>
    )
  }

  /* ── Show auth screen if not logged in ───────────────────── */
  if (!user) {
    return (
      <AuthGate
        signIn={signIn}
        signUp={signUp}
        error={authError}
        setError={setAuthError}
      />
    )
  }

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

  const PAGE_TITLES = { study: 'Study', add: editWord ? 'Edit Word' : 'Add Word', list: 'Vocabulary' }

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <Navbar
        page={page}
        setPage={setPage}
        isDark={isDark}
        toggleTheme={toggleTheme}
        stats={stats}
        syncing={syncing}
        user={user}
        onSignOut={signOut}
        onExport={exportJSON}
        onImport={importJSON}
      />

      <main className="flex-1 overflow-y-auto pb-24 md:pb-8 px-4 py-6 md:px-8 md:max-w-2xl">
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

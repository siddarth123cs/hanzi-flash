import { Sun, Moon, Download, Upload, LogOut, Loader2 } from 'lucide-react'

/**
 * Navbar — adaptive navigation.
 * On mobile: bottom tab bar.
 * On md+ screens: side navigation rail.
 *
 * Props:
 *   page        – current active page key
 *   setPage     – setter
 *   isDark      – boolean
 *   toggleTheme – fn
 *   stats       – { total, due, graduated }
 *   syncing     – boolean
 *   user        – Supabase user object
 *   onSignOut   – fn
 *   onExport    – fn
 *   onImport    – fn
 */
const NAV_ITEMS = [
  { key: 'study', label: 'Study', icon: '🃏' },
  { key: 'add', label: 'Add', icon: '➕' },
  { key: 'list', label: 'Words', icon: '📖' },
]

export default function Navbar({ page, setPage, isDark, toggleTheme, stats, syncing, user, onSignOut, onExport, onImport }) {
  function handleImportClick() {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    input.onchange = (e) => {
      const file = e.target.files[0]
      if (file) onImport(file)
    }
    input.click()
  }

  return (
    <>
      {/* ── Desktop: side rail ────────────────────────────────── */}
      <aside className="hidden md:flex flex-col w-56 shrink-0 border-r border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 h-screen sticky top-0 p-4 gap-2">
        {/* Logo */}
        <div className="px-2 py-3 mb-4">
          <h1 className="text-xl font-bold tracking-tight">
            汉字<span className="text-blue-500">Flash</span>
          </h1>
          <p className="text-xs text-gray-400 mt-0.5">Chinese Vocabulary</p>
        </div>

        {/* Nav links */}
        {NAV_ITEMS.map((item) => (
          <button
            key={item.key}
            onClick={() => setPage(item.key)}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
              page === item.key
                ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
          >
            <span className="text-lg leading-none">{item.icon}</span>
            {item.label}
            {item.key === 'study' && stats.due > 0 && (
              <span className="ml-auto text-xs bg-red-500 text-white rounded-full px-1.5 py-0.5 font-bold leading-none">
                {stats.due}
              </span>
            )}
          </button>
        ))}

        {/* Stats strip */}
        <div className="mt-4 px-3 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 text-xs space-y-1">
          <p className="font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide text-[10px]">Stats</p>
          <p>Total: <span className="font-bold text-gray-700 dark:text-gray-200">{stats.total}</span></p>
          <p>Due today: <span className="font-bold text-red-500">{stats.due}</span></p>
          <p>Graduated: <span className="font-bold text-green-500">{stats.graduated}</span></p>
        </div>

        <div className="mt-auto space-y-1">
          {/* Sync indicator */}
          {syncing && (
            <div className="flex items-center gap-2 px-3 py-1.5 text-xs text-blue-400">
              <Loader2 size={13} className="animate-spin" /> Syncing…
            </div>
          )}

          {/* User email */}
          {user && (
            <p className="px-3 py-1 text-xs text-gray-400 truncate">{user.email}</p>
          )}

          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            className="flex items-center gap-3 w-full px-3 py-2 rounded-xl text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
            {isDark ? 'Light Mode' : 'Dark Mode'}
          </button>

          {/* Export */}
          <button
            onClick={onExport}
            className="flex items-center gap-3 w-full px-3 py-2 rounded-xl text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <Download size={16} /> Export JSON
          </button>

          {/* Import */}
          <button
            onClick={handleImportClick}
            className="flex items-center gap-3 w-full px-3 py-2 rounded-xl text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <Upload size={16} /> Import JSON
          </button>

          {/* Sign out */}
          <button
            onClick={onSignOut}
            className="flex items-center gap-3 w-full px-3 py-2 rounded-xl text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
          >
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </aside>

      {/* ── Mobile: top header ────────────────────────────────── */}
      <header className="md:hidden flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 sticky top-0 z-40">
        <h1 className="text-lg font-bold">
          汉字<span className="text-blue-500">Flash</span>
        </h1>
        <div className="flex items-center gap-1">
          <button
            onClick={handleImportClick}
            className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            aria-label="Import"
          >
            <Upload size={18} />
          </button>
          <button
            onClick={onExport}
            className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            aria-label="Export"
          >
            <Download size={18} />
          </button>
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            aria-label="Toggle theme"
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </header>

      {/* ── Mobile: bottom tab bar ────────────────────────────── */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 flex">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.key}
            onClick={() => setPage(item.key)}
            className={`flex-1 flex flex-col items-center justify-center py-2 gap-0.5 text-xs font-medium transition-colors relative ${
              page === item.key
                ? 'text-blue-500'
                : 'text-gray-500 dark:text-gray-400'
            }`}
          >
            <span className="text-xl leading-none">{item.icon}</span>
            {item.label}
            {item.key === 'study' && stats.due > 0 && (
              <span className="absolute top-1 right-[calc(50%-18px)] text-[10px] bg-red-500 text-white rounded-full px-1 leading-none py-0.5 font-bold">
                {stats.due}
              </span>
            )}
          </button>
        ))}
      </nav>
    </>
  )
}

import { useState } from 'react'
import clsx from 'clsx'
import { EntryPage } from './pages/EntryPage'
import { TrendsPage } from './pages/TrendsPage'
import { RecommendationsPage } from './pages/RecommendationsPage'
import { SettingsPage } from './pages/SettingsPage'

const TABS = [
  { key: 'entry', label: 'Entry', page: EntryPage },
  { key: 'trends', label: 'Trends', page: TrendsPage },
  { key: 'recommendations', label: 'Recommendations', page: RecommendationsPage },
  { key: 'settings', label: 'Settings', page: SettingsPage },
] as const

type TabKey = (typeof TABS)[number]['key']

function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('entry')
  const ActivePage = TABS.find((tab) => tab.key === activeTab)!.page

  return (
    <div className="mx-auto flex min-h-svh max-w-3xl flex-col px-4 pb-[calc(7rem+env(safe-area-inset-bottom))]">
      <header className="py-6">
        <h1 className="text-xl font-semibold text-ink-primary">Pool Companion</h1>
        <p className="text-sm text-ink-muted">Taylor K-2006 test log &amp; water chemistry assistant</p>
      </header>

      <main className="flex-1">
        <ActivePage />
      </main>

      <nav className="fixed inset-x-0 bottom-0 border-t border-border-hairline bg-surface pb-[calc(env(safe-area-inset-bottom)+18px)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-3xl">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={clsx(
                'flex-1 px-2 pt-3.5 pb-1 text-sm font-medium transition-colors',
                activeTab === tab.key
                  ? 'text-series-1'
                  : 'text-ink-muted hover:text-ink-secondary',
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}

export default App

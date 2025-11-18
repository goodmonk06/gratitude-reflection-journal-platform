'use client'

import { useState, useEffect } from 'react'
import EntryForm, { EntryFormData } from '@/components/EntryForm'
import EntryCard from '@/components/EntryCard'

const DEMO_MEMBER_ID = 'member-demo-001'
const DEMO_COMMUNITY_ID = 'community-demo-001'

export default function Home() {
  const [entries, setEntries] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [generatingSummaryForId, setGeneratingSummaryForId] = useState<string | null>(null)

  useEffect(() => {
    fetchEntries()
  }, [])

  async function fetchEntries() {
    try {
      const res = await fetch(`/api/entries?memberId=${DEMO_MEMBER_ID}&communityId=${DEMO_COMMUNITY_ID}`)
      if (res.ok) {
        const data = await res.json()
        setEntries(data.entries)
      }
    } catch (error) {
      console.error('Error fetching entries:', error)
    } finally {
      setIsLoading(false)
    }
  }

  async function handleCreateEntry(data: EntryFormData) {
    const res = await fetch('/api/entries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        memberId: DEMO_MEMBER_ID,
        communityId: DEMO_COMMUNITY_ID,
        ...data,
      }),
    })

    if (!res.ok) {
      throw new Error('Failed to create entry')
    }

    // Refresh entries
    await fetchEntries()
  }

  async function handleGenerateSummary(entryId: string) {
    setGeneratingSummaryForId(entryId)
    try {
      const res = await fetch('/api/summaries/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entryId }),
      })

      if (!res.ok) {
        throw new Error('Failed to generate summary')
      }

      // Refresh entries to show new summary
      await fetchEntries()
    } catch (error) {
      console.error('Error generating summary:', error)
      alert('Failed to generate summary. Please try again.')
    } finally {
      setGeneratingSummaryForId(null)
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">New Entry</h2>
        <div className="card">
          <EntryForm onSubmit={handleCreateEntry} />
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Recent Entries</h2>
        {isLoading ? (
          <div className="card">
            <p className="text-gray-500 text-center py-8">Loading entries...</p>
          </div>
        ) : entries.length === 0 ? (
          <div className="card">
            <p className="text-gray-500 text-center py-8">
              No entries yet. Create your first journal entry!
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {entries.map((entry) => (
              <EntryCard
                key={entry.id}
                entry={entry}
                onGenerateSummary={handleGenerateSummary}
                isGeneratingSummary={generatingSummaryForId === entry.id}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

'use client'

import { useState, useEffect } from 'react'
import CalendarView from '@/components/CalendarView'
import EntryCard from '@/components/EntryCard'
import { format, isSameDay } from 'date-fns'

const DEMO_MEMBER_ID = 'member-demo-001'
const DEMO_COMMUNITY_ID = 'community-demo-001'

export default function CalendarPage() {
  const [entries, setEntries] = useState<any[]>([])
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [isLoading, setIsLoading] = useState(true)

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

  const selectedDateEntries = entries.filter((entry) =>
    isSameDay(new Date(entry.date), selectedDate)
  )

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Journal Calendar</h2>
        <div className="card">
          {isLoading ? (
            <p className="text-gray-500 text-center py-8">Loading calendar...</p>
          ) : (
            <CalendarView entries={entries} onDateSelect={setSelectedDate} />
          )}
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          Entries for {format(selectedDate, 'MMMM dd, yyyy')}
        </h2>
        {selectedDateEntries.length === 0 ? (
          <div className="card">
            <p className="text-gray-500 text-center py-8">
              No entries for this date.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {selectedDateEntries.map((entry) => (
              <EntryCard key={entry.id} entry={entry} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

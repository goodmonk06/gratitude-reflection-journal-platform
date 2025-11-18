'use client'

import { useState } from 'react'
import Calendar from 'react-calendar'
import { format, isSameDay } from 'date-fns'
import 'react-calendar/dist/Calendar.css'

interface CalendarViewProps {
  entries: Array<{
    id: string
    date: string
    entryType: string
    contentMarkdown: string
  }>
  onDateSelect: (date: Date) => void
}

export default function CalendarView({ entries, onDateSelect }: CalendarViewProps) {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())

  const entriesByDate = entries.reduce((acc, entry) => {
    const dateKey = format(new Date(entry.date), 'yyyy-MM-dd')
    if (!acc[dateKey]) {
      acc[dateKey] = []
    }
    acc[dateKey].push(entry)
    return acc
  }, {} as Record<string, typeof entries>)

  const tileContent = ({ date, view }: { date: Date; view: string }) => {
    if (view === 'month') {
      const dateKey = format(date, 'yyyy-MM-dd')
      const dayEntries = entriesByDate[dateKey] || []

      if (dayEntries.length > 0) {
        return (
          <div className="flex gap-1 justify-center mt-1">
            {dayEntries.map((entry, idx) => {
              const colorClass =
                entry.entryType === 'GRATITUDE'
                  ? 'bg-green-500'
                  : entry.entryType === 'REFLECTION'
                  ? 'bg-blue-500'
                  : 'bg-gray-500'
              return (
                <div
                  key={idx}
                  className={`w-2 h-2 rounded-full ${colorClass}`}
                  title={entry.entryType}
                />
              )
            })}
          </div>
        )
      }
    }
    return null
  }

  const handleDateChange = (value: any) => {
    setSelectedDate(value as Date)
    onDateSelect(value as Date)
  }

  return (
    <div className="calendar-container">
      <style jsx global>{`
        .react-calendar {
          width: 100%;
          border: none;
          border-radius: 0.5rem;
          background: white;
          box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1);
          padding: 1rem;
        }
        .react-calendar__tile {
          padding: 1rem 0.5rem;
          min-height: 60px;
        }
        .react-calendar__tile--active {
          background: #22c55e !important;
          color: white;
        }
        .react-calendar__tile--now {
          background: #dcfce7;
        }
        .react-calendar__tile:hover {
          background: #f0fdf4;
        }
        .react-calendar__month-view__days__day--weekend {
          color: #dc2626;
        }
      `}</style>
      <Calendar
        onChange={handleDateChange}
        value={selectedDate}
        tileContent={tileContent}
        className="rounded-lg"
      />
      <div className="mt-4 flex gap-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-green-500" />
          <span>Gratitude</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-blue-500" />
          <span>Reflection</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-gray-500" />
          <span>Other</span>
        </div>
      </div>
    </div>
  )
}

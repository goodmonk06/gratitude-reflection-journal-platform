'use client'

import ReactMarkdown from 'react-markdown'
import { format } from 'date-fns'

interface EntryCardProps {
  entry: {
    id: string
    date: string
    entryType: string
    contentMarkdown: string
    reflectionSummary?: {
      aiSummaryMarkdown: string
      themesJson: string
    } | null
  }
  onGenerateSummary?: (entryId: string) => void
  isGeneratingSummary?: boolean
}

export default function EntryCard({ entry, onGenerateSummary, isGeneratingSummary }: EntryCardProps) {
  const themes = entry.reflectionSummary
    ? JSON.parse(entry.reflectionSummary.themesJson)
    : []

  const entryTypeColors = {
    GRATITUDE: 'bg-green-100 text-green-800',
    REFLECTION: 'bg-blue-100 text-blue-800',
    OTHER: 'bg-gray-100 text-gray-800',
  }

  return (
    <div className="card hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div>
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${entryTypeColors[entry.entryType as keyof typeof entryTypeColors]}`}>
            {entry.entryType}
          </span>
          <p className="text-sm text-gray-500 mt-2">
            {format(new Date(entry.date), 'MMMM dd, yyyy')}
          </p>
        </div>
      </div>

      <div className="prose prose-sm max-w-none mb-4">
        <ReactMarkdown>{entry.contentMarkdown}</ReactMarkdown>
      </div>

      {entry.reflectionSummary ? (
        <div className="mt-6 pt-6 border-t border-gray-200">
          <div className="flex items-center gap-2 mb-3">
            <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            <h3 className="text-sm font-semibold text-gray-700">AI Insights</h3>
          </div>
          <div className="bg-primary-50 rounded-lg p-4 mb-3">
            <ReactMarkdown className="text-sm text-gray-700">
              {entry.reflectionSummary.aiSummaryMarkdown}
            </ReactMarkdown>
          </div>
          {themes.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {themes.map((theme: string, idx: number) => (
                <span
                  key={idx}
                  className="px-2 py-1 bg-primary-100 text-primary-700 rounded text-xs"
                >
                  {theme}
                </span>
              ))}
            </div>
          )}
        </div>
      ) : (
        onGenerateSummary && (
          <div className="mt-6 pt-6 border-t border-gray-200">
            <button
              onClick={() => onGenerateSummary(entry.id)}
              disabled={isGeneratingSummary}
              className="text-sm text-primary-600 hover:text-primary-700 font-medium disabled:opacity-50"
            >
              {isGeneratingSummary ? 'Generating insights...' : '✨ Generate AI Insights'}
            </button>
          </div>
        )
      )}
    </div>
  )
}

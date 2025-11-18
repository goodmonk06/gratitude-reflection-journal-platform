'use client'

import { useState, useEffect } from 'react'

interface EntryFormProps {
  onSubmit: (data: EntryFormData) => Promise<void>
  initialData?: EntryFormData
  isEditing?: boolean
}

export interface EntryFormData {
  entryType: 'GRATITUDE' | 'REFLECTION' | 'OTHER'
  contentMarkdown: string
  date?: string
}

export default function EntryForm({ onSubmit, initialData, isEditing = false }: EntryFormProps) {
  const [entryType, setEntryType] = useState<EntryFormData['entryType']>(
    initialData?.entryType || 'GRATITUDE'
  )
  const [content, setContent] = useState(initialData?.contentMarkdown || '')
  const [date, setDate] = useState(
    initialData?.date || new Date().toISOString().split('T')[0]
  )
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [prompt, setPrompt] = useState<string>('')

  // Fetch a prompt when entry type changes
  useEffect(() => {
    async function fetchPrompt() {
      try {
        const communityId = process.env.NEXT_PUBLIC_DEMO_COMMUNITY_ID || 'community-demo-001'
        const res = await fetch(`/api/prompts?communityId=${communityId}&entryType=${entryType}`)
        if (res.ok) {
          const data = await res.json()
          setPrompt(data.prompt)
        }
      } catch (error) {
        console.error('Error fetching prompt:', error)
      }
    }
    fetchPrompt()
  }, [entryType])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      await onSubmit({
        entryType,
        contentMarkdown: content,
        date,
      })

      // Reset form if not editing
      if (!isEditing) {
        setContent('')
        setDate(new Date().toISOString().split('T')[0])
      }
    } catch (error) {
      console.error('Error submitting entry:', error)
      alert('Failed to save entry. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="label">Entry Type</label>
        <select
          value={entryType}
          onChange={(e) => setEntryType(e.target.value as EntryFormData['entryType'])}
          className="input"
        >
          <option value="GRATITUDE">Gratitude</option>
          <option value="REFLECTION">Reflection</option>
          <option value="OTHER">Other</option>
        </select>
      </div>

      <div>
        <label className="label">Date</label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="input"
          required
        />
      </div>

      {prompt && (
        <div className="bg-primary-50 border border-primary-200 rounded-lg p-4">
          <p className="text-sm text-primary-900 font-medium mb-1">Suggested prompt:</p>
          <p className="text-primary-700 italic">{prompt}</p>
        </div>
      )}

      <div>
        <label className="label">
          Your Entry <span className="text-gray-500">(Markdown supported)</span>
        </label>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="input min-h-[300px] font-mono text-sm"
          placeholder="Write your thoughts here... You can use markdown formatting."
          required
        />
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary"
        >
          {isSubmitting ? 'Saving...' : isEditing ? 'Update Entry' : 'Save Entry'}
        </button>
        {!isEditing && (
          <button
            type="button"
            onClick={() => setContent('')}
            className="btn-secondary"
          >
            Clear
          </button>
        )}
      </div>
    </form>
  )
}

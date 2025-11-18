import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || '',
})

export interface SummaryResult {
  summaryMarkdown: string
  themes: string[]
}

export async function generateReflectionSummary(
  contentMarkdown: string,
  entryType: string
): Promise<SummaryResult> {
  try {
    const systemPrompt = `You are a compassionate and insightful reflection assistant. Your role is to help people gain deeper insights from their journal entries.

For each entry:
1. Identify the main themes and emotions
2. Provide a brief, encouraging summary (2-3 sentences)
3. Extract 3-5 key themes or topics

Be warm, supportive, and respectful of privacy. Focus on growth and positive insights.`

    const userPrompt = `Please analyze this ${entryType.toLowerCase()} journal entry and provide a thoughtful summary:

${contentMarkdown}

Respond in JSON format:
{
  "summary": "A brief, encouraging summary (2-3 sentences)",
  "themes": ["theme1", "theme2", "theme3"]
}`

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.7,
      response_format: { type: 'json_object' },
    })

    const content = completion.choices[0]?.message?.content
    if (!content) {
      throw new Error('No response from OpenAI')
    }

    const result = JSON.parse(content)

    return {
      summaryMarkdown: result.summary || 'No summary generated.',
      themes: result.themes || [],
    }
  } catch (error) {
    console.error('Error generating summary:', error)
    throw new Error('Failed to generate AI summary')
  }
}

export async function generateJournalPrompts(entryType: string): Promise<string[]> {
  try {
    const systemPrompt = `You are a thoughtful journaling guide. Generate 5 gentle, thought-provoking prompts for ${entryType.toLowerCase()} journaling.

The prompts should:
- Be open-ended and encouraging
- Respect privacy and emotional safety
- Inspire self-reflection
- Be appropriate for daily use`

    const userPrompt = `Generate 5 ${entryType.toLowerCase()} journal prompts. Respond in JSON format:
{
  "prompts": ["prompt1", "prompt2", "prompt3", "prompt4", "prompt5"]
}`

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.8,
      response_format: { type: 'json_object' },
    })

    const content = completion.choices[0]?.message?.content
    if (!content) {
      throw new Error('No response from OpenAI')
    }

    const result = JSON.parse(content)
    return result.prompts || []
  } catch (error) {
    console.error('Error generating prompts:', error)
    throw new Error('Failed to generate prompts')
  }
}

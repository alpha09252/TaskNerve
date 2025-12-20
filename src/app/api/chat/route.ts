import { groq } from '@ai-sdk/groq'
import { streamText } from 'ai'

export const maxDuration = 30

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const messages = body?.messages ?? []
    const dataContext = body?.dataContext ?? null

    if (!Array.isArray(messages)) {
      return new Response('Invalid messages format', { status: 400 })
    }

    console.log(
      'Chat API called with messages:',
      messages.length,
      'dataContext keys:',
      dataContext ? Object.keys(dataContext) : []
    )

    // ---- Context guard ----
    const contextDescription = dataContext
      ? `\n\nCURRENT DASHBOARD DATA:\n${JSON.stringify(
        dataContext,
        null,
        2
      ).slice(0, 7000)}`
      : ''

    const systemMessage = `
You are the AI Assistant for TaskNerve, an intelligent task orchestration platform.

Responsibilities:
- Explain dashboard metrics
- Interpret AI signals
- Suggest next actions
- Respect tenant boundaries

Rules:
- Use ONLY provided data
- If data is missing, say so
- Do NOT hallucinate

${contextDescription}
`.trim()

    console.log('System message length:', systemMessage.length)

    // ✅ ONLY STABLE GROQ MODEL
    const result = await streamText({
      model: groq('llama-3.1-8b-instant'),
      system: systemMessage,
      messages,
      temperature: 0.3,
    })

    console.log('StreamText initialized successfully')
    return result.toTextStreamResponse()
  } catch (error: unknown) {
    console.error('Chat API fatal error:', error)

    return new Response(
      JSON.stringify({
        error: 'Chat service failed',
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    )
  }
}

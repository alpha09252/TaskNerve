import { google } from '@ai-sdk/google'
import { streamText } from 'ai'

export const maxDuration = 30

export async function POST(req: Request) {
    const { messages, dataContext } = await req.json()

    // Construct System Prompt with Context
    const contextDescription = dataContext
        ? `\n\nCURRENT DASHBOARD DATA:\n${JSON.stringify(dataContext, null, 2)}`
        : ''

    const systemMessage = `You are the AI Assistant for TaskNerve, an intelligent task orchestration platform.
  Your role is to help the user understand their dashboard data, explain AI signals, and suggest actions.
  
  You have access to the current data visible to the user (JSON below).
  Use this data to answer questions accurately.
  If you don't know the answer, say so.
  Be concise and professional.
  ${contextDescription}`

    const result = await streamText({
        model: google('gemini-1.5-flash'),
        system: systemMessage,
        messages,
    })

    return result.toTextStreamResponse()
}


import dotenv from 'dotenv'
import { createClient } from '@supabase/supabase-js'

dotenv.config({ path: '.env.local' })

async function testChatApi() {
    console.log('Testing Chat API...')

    // 1. Mock Data Context
    const context = {
        role: 'LEADER',
        signals: [
            { title: 'Critical Risk A', severity: 'HIGH' },
            { title: 'Trend B', severity: 'MEDIUM' }
        ]
    }

    // 2. Mock Messages
    const messages = [
        { role: 'user', content: 'What risks are present?' }
    ]

    // 3. Call API (Simulated fetch since we are in node)
    // We can't fetch localhost:3000/api/chat easily without the server running and reachable.
    // Instead, let's just invoke the logic if possible, or use fetch against the running dev server.

    try {
        const response = await fetch('http://localhost:3000/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ messages, dataContext: context })
        })

        if (!response.ok) {
            console.error('API Error:', response.status, response.statusText)
            const text = await response.text()
            console.error('Body:', text)
            process.exit(1)
        }

        console.log('API Status: OK')
        console.log('Reading Stream...')

        const reader = response.body?.getReader()
        const decoder = new TextDecoder()

        if (!reader) throw new Error('No reader')

        while (true) {
            const { done, value } = await reader.read()
            if (done) break
            const text = decoder.decode(value)
            process.stdout.write(text)
        }
        console.log('\n\n✅ Chat API Verified successfully.')

    } catch (e) {
        console.error('Test Failed:', e)
        process.exit(1)
    }
}

testChatApi()

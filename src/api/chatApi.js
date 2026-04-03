/**
 * chatApi.js
 * ──────────────────────────────────────────────────────────────────────────
 * All communication with the FastAPI backend lives here.
 * Components never call fetch() directly — they use these functions.
 *
 * BACKEND ENDPOINTS USED:
 *   POST /session/new          → create a session, get session_id back
 *   POST /chat                 → send message, receive SSE stream
 *   GET  /session/:id/history  → get full conversation history
 *   DELETE /session/:id        → clear session memory
 *   GET  /health               → check if model is loaded
 */

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

// ── Health check ────────────────────────────────────────────────────────────
export async function checkHealth() {
  try {
    const res = await fetch(`${BASE_URL}/health`, { signal: AbortSignal.timeout(5000) })
    if (!res.ok) return { status: 'error', model_loaded: false }
    return await res.json()
  } catch {
    return { status: 'offline', model_loaded: false }
  }
}

// ── Create a new session ────────────────────────────────────────────────────
export async function createSession() {
  const res = await fetch(`${BASE_URL}/session/new`, { method: 'POST' })
  if (!res.ok) throw new Error('Failed to create session')
  const data = await res.json()
  return data.session_id
}

// ── Delete a session ────────────────────────────────────────────────────────
export async function deleteSession(sessionId) {
  try {
    await fetch(`${BASE_URL}/session/${sessionId}`, { method: 'DELETE' })
  } catch {
    // Ignore errors when clearing session
  }
}

// ── Stream a chat response ──────────────────────────────────────────────────
/**
 * Sends a message and streams the response token by token.
 *
 * @param {object} params
 * @param {string} params.message        - User's message text
 * @param {string} params.sessionId      - Session ID from createSession()
 * @param {number} params.maxNewTokens   - Max tokens to generate (default 512)
 * @param {number} params.temperature    - Creativity 0.1–1.5 (default 0.7)
 * @param {function} params.onToken      - Called with each new token string
 * @param {function} params.onSessionId  - Called with session_id from server
 * @param {function} params.onDone       - Called when stream finishes
 * @param {function} params.onError      - Called on error
 * @param {AbortSignal} params.signal    - AbortSignal to cancel mid-stream
 */
export async function streamChat({
  message,
  sessionId = '',
  maxNewTokens = 512,
  temperature = 0.7,
  onToken,
  onSessionId,
  onDone,
  onError,
  signal,
}) {
  try {
    const res = await fetch(`${BASE_URL}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        session_id: sessionId,
        max_new_tokens: maxNewTokens,
        temperature,
      }),
      signal,
    })

    if (!res.ok) {
      const err = await res.text()
      throw new Error(`HTTP ${res.status}: ${err}`)
    }

    // Read the SSE stream line by line
    const reader = res.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''

    while (true) {
      const { value, done } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')

      // Keep the last incomplete line in the buffer
      buffer = lines.pop() || ''

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue
        const data = line.slice(6)  // remove "data: " prefix

        if (data === '[DONE]') {
          onDone?.()
          return
        }

        if (data.startsWith('__SESSION__')) {
          onSessionId?.(data.slice(11))
          continue
        }

        if (data.startsWith('__ERROR__')) {
          throw new Error(data.slice(9))
        }

        // Unescape newlines (backend escapes them for SSE)
        const token = data.replace(/\\n/g, '\n')
        onToken?.(token)
      }
    }

    onDone?.()
  } catch (err) {
    if (err.name === 'AbortError') return  // user cancelled — not an error
    onError?.(err.message || 'Unknown error')
  }
}

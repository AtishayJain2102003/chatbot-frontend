/**
 * useChat.js
 * ──────────────────────────────────────────────────────────────────────────
 * Custom React hook that manages ALL chat state and logic.
 * Components just call this hook — they don't deal with fetch/streams.
 *
 * STATE MANAGED:
 *   messages     - array of {id, role, content, isStreaming, error}
 *   sessionId    - current session ID from backend
 *   isLoading    - true while waiting for first token
 *   isStreaming  - true while tokens are arriving
 *   error        - global error message
 *   backendStatus - 'online' | 'offline' | 'loading'
 *
 * ACTIONS:
 *   sendMessage(text)  - send a message and stream the response
 *   clearChat()        - wipe history and start new session
 *   stopGeneration()   - abort mid-stream
 */

import { useState, useEffect, useRef, useCallback } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { streamChat, createSession, deleteSession, checkHealth } from '../api/chatApi'

export function useChat() {
  const [messages, setMessages]           = useState([])
  const [sessionId, setSessionId]         = useState('')
  const [isLoading, setIsLoading]         = useState(false)
  const [isStreaming, setIsStreaming]      = useState(false)
  const [error, setError]                 = useState(null)
  const [backendStatus, setBackendStatus] = useState('loading')

  // Ref to abort controller — lets us cancel mid-stream
  const abortRef = useRef(null)

  // ── Check backend health on mount ────────────────────────────────────────
  useEffect(() => {
    async function ping() {
      setBackendStatus('loading')
      const health = await checkHealth()
      if (health.status === 'ok' && health.model_loaded) {
        setBackendStatus('online')
      } else if (health.status === 'offline') {
        setBackendStatus('offline')
        setError('Cannot connect to backend. Make sure the server is running on port 8000.')
      } else {
        setBackendStatus('loading')
        // Model still loading — retry after 5 seconds
        setTimeout(ping, 5000)
      }
    }
    ping()
  }, [])

  // ── Send a message ────────────────────────────────────────────────────────
  const sendMessage = useCallback(async (text) => {
    if (!text.trim() || isLoading || isStreaming) return

    setError(null)

    // Add user message immediately
    const userMsgId = uuidv4()
    setMessages(prev => [...prev, {
      id: userMsgId,
      role: 'user',
      content: text.trim(),
      isStreaming: false,
      error: false,
    }])

    // Add empty assistant message (will fill as tokens arrive)
    const asstMsgId = uuidv4()
    setMessages(prev => [...prev, {
      id: asstMsgId,
      role: 'assistant',
      content: '',
      isStreaming: true,
      error: false,
    }])

    setIsLoading(true)
    setIsStreaming(false)

    // Create an abort controller so user can stop generation
    const abortController = new AbortController()
    abortRef.current = abortController

    await streamChat({
      message: text.trim(),
      sessionId,
      maxNewTokens: 512,
      temperature: 0.7,
      signal: abortController.signal,

      onSessionId: (id) => {
        setSessionId(id)
      },

      onToken: (token) => {
        // First token arriving — loading phase done, streaming begins
        setIsLoading(false)
        setIsStreaming(true)
        // Append token to the assistant message
        setMessages(prev => prev.map(msg =>
          msg.id === asstMsgId
            ? { ...msg, content: msg.content + token, isStreaming: true }
            : msg
        ))
      },

      onDone: () => {
        setIsLoading(false)
        setIsStreaming(false)
        // Mark assistant message as done (removes typing cursor)
        setMessages(prev => prev.map(msg =>
          msg.id === asstMsgId
            ? { ...msg, isStreaming: false }
            : msg
        ))
      },

      onError: (errMsg) => {
        setIsLoading(false)
        setIsStreaming(false)
        setMessages(prev => prev.map(msg =>
          msg.id === asstMsgId
            ? { ...msg, content: 'Sorry, something went wrong. Please try again.', isStreaming: false, error: true }
            : msg
        ))
        setError(errMsg)
      },
    })
  }, [isLoading, isStreaming, sessionId])

  // ── Stop generation mid-stream ────────────────────────────────────────────
  const stopGeneration = useCallback(() => {
    abortRef.current?.abort()
    setIsLoading(false)
    setIsStreaming(false)
    // Mark last streaming message as done
    setMessages(prev => prev.map(msg =>
      msg.isStreaming ? { ...msg, isStreaming: false } : msg
    ))
  }, [])

  // ── Clear chat and start fresh session ───────────────────────────────────
  const clearChat = useCallback(async () => {
    stopGeneration()
    if (sessionId) await deleteSession(sessionId)
    setMessages([])
    setSessionId('')
    setError(null)
  }, [sessionId, stopGeneration])

  return {
    messages,
    sessionId,
    isLoading,
    isStreaming,
    error,
    backendStatus,
    sendMessage,
    stopGeneration,
    clearChat,
  }
}

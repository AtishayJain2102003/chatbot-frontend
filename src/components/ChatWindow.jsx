/**
 * ChatWindow.jsx
 * ──────────────────────────────────────────────────────────────────────────
 * The scrollable area that shows all messages.
 * Auto-scrolls to bottom as new tokens arrive.
 * Shows welcome screen when no messages exist.
 *
 * Props:
 *   messages      - array of message objects from useChat
 *   isLoading     - bool: show typing indicator
 *   backendStatus - 'online' | 'offline' | 'loading'
 *   onSuggestion  - called when user clicks a suggested prompt
 */

import { useEffect, useRef } from 'react'
import MessageBubble from './MessageBubble'
import TypingIndicator from './TypingIndicator'

const SUGGESTIONS = [
  'What is machine learning and how does it work?',
  'Write a Python function to find prime numbers.',
  'Explain the difference between RAM and storage.',
  'Give me 5 tips for learning programming faster.',
]

export default function ChatWindow({ messages, isLoading, backendStatus, onSuggestion }) {
  const bottomRef = useRef(null)
  const containerRef = useRef(null)

  // Auto-scroll to bottom when new content arrives
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, isLoading])

  const showWelcome = messages.length === 0

  return (
    <div
      ref={containerRef}
      className="flex-1 overflow-y-auto px-4 py-6 scroll-smooth"
    >
      <div className="max-w-3xl mx-auto space-y-6">

        {showWelcome ? (
          <WelcomeScreen
            backendStatus={backendStatus}
            onSuggestion={onSuggestion}
          />
        ) : (
          <>
            {messages.map(msg => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            {isLoading && <TypingIndicator />}
          </>
        )}

        {/* Invisible element at the bottom for scroll target */}
        <div ref={bottomRef} className="h-1" />
      </div>
    </div>
  )
}

// ── Welcome screen ───────────────────────────────────────────────────────────
function WelcomeScreen({ backendStatus, onSuggestion }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh]
                    text-center animate-fade-in">

      {/* Logo / icon */}
      <div className="w-16 h-16 rounded-2xl bg-accent-500/20 border border-accent-500/30
                      flex items-center justify-center mb-6">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none"
             stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"
             strokeLinejoin="round" className="text-accent-400">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      </div>

      <h1 className="text-2xl font-semibold text-gray-100 mb-2">
        AI Chatbot
      </h1>
      <p className="text-gray-500 text-sm mb-2">
        Fine-tuned Mistral-7B · QLoRA · Running on your RTX 3060
      </p>

      {/* Backend status badge */}
      <div className={`inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full
                       border mb-10
                       ${backendStatus === 'online'
                         ? 'bg-green-500/10 border-green-500/30 text-green-400'
                         : backendStatus === 'offline'
                         ? 'bg-red-500/10 border-red-500/30 text-red-400'
                         : 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400'
                       }`}>
        <span className={`w-1.5 h-1.5 rounded-full
                          ${backendStatus === 'online'
                            ? 'bg-green-400 animate-pulse'
                            : backendStatus === 'offline'
                            ? 'bg-red-400'
                            : 'bg-yellow-400 animate-pulse'
                          }`} />
        {backendStatus === 'online' && 'Model loaded · Ready'}
        {backendStatus === 'offline' && 'Backend offline · Start the server'}
        {backendStatus === 'loading' && 'Loading model…'}
      </div>

      {/* Suggestion chips */}
      {backendStatus === 'online' && (
        <>
          <p className="text-xs text-gray-600 mb-4 uppercase tracking-wider font-medium">
            Try asking
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-xl">
            {SUGGESTIONS.map((s, i) => (
              <button
                key={i}
                onClick={() => onSuggestion(s)}
                className="text-left text-sm text-gray-400 bg-surface-700
                           border border-surface-500 rounded-xl px-4 py-3
                           hover:border-accent-500/50 hover:text-gray-200
                           hover:bg-surface-600 transition-all duration-150
                           leading-relaxed"
              >
                {s}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

/**
 * InputBar.jsx
 * ──────────────────────────────────────────────────────────────────────────
 * The message input bar at the bottom of the chat.
 *
 * Features:
 *  - Auto-expanding textarea (grows with content, max 6 lines)
 *  - Send on Enter, newline on Shift+Enter
 *  - Stop button replaces Send while streaming
 *  - Disabled state when backend is offline
 *
 * Props:
 *   onSend(text)   - called when user submits a message
 *   onStop()       - called when user clicks Stop
 *   isLoading      - bool: waiting for first token
 *   isStreaming    - bool: tokens arriving
 *   disabled       - bool: backend offline
 */

import { useState, useRef, useEffect } from 'react'

export default function InputBar({ onSend, onStop, isLoading, isStreaming, disabled }) {
  const [text, setText] = useState('')
  const textareaRef = useRef(null)
  const isBusy = isLoading || isStreaming

  // Auto-focus on mount
  useEffect(() => {
    textareaRef.current?.focus()
  }, [])

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  function handleSend() {
    const trimmed = text.trim()
    if (!trimmed || isBusy || disabled) return
    onSend(trimmed)
    setText('')
    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }

  function handleTextChange(e) {
    setText(e.target.value)
    // Auto-resize textarea
    const el = e.target
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 160) + 'px'
  }

  const canSend = text.trim().length > 0 && !isBusy && !disabled

  return (
    <div className="border-t border-surface-600 bg-surface-800 px-4 py-3">

      {/* Input container */}
      <div className={`flex items-end gap-3 bg-surface-700 rounded-2xl
                       border transition-colors duration-150
                       ${disabled
                         ? 'border-surface-500 opacity-50'
                         : 'border-surface-500 focus-within:border-accent-500/60'
                       }`}>

        {/* Textarea */}
        <textarea
          ref={textareaRef}
          value={text}
          onChange={handleTextChange}
          onKeyDown={handleKeyDown}
          disabled={disabled || isBusy}
          placeholder={
            disabled
              ? 'Backend offline — start the server first'
              : isLoading
              ? 'Waiting for response…'
              : 'Message the AI… (Enter to send, Shift+Enter for newline)'
          }
          rows={1}
          className="flex-1 bg-transparent resize-none outline-none
                     text-sm text-gray-200 placeholder-gray-600
                     px-4 py-3 max-h-40 leading-relaxed
                     disabled:cursor-not-allowed"
          style={{ minHeight: '48px' }}
        />

        {/* Send / Stop button */}
        <div className="flex-shrink-0 p-2">
          {isBusy ? (
            <button
              onClick={onStop}
              title="Stop generation"
              className="w-9 h-9 rounded-xl bg-red-500/20 border border-red-500/40
                         text-red-400 hover:bg-red-500/30 transition-colors
                         flex items-center justify-center"
            >
              <StopIcon />
            </button>
          ) : (
            <button
              onClick={handleSend}
              disabled={!canSend}
              title="Send message (Enter)"
              className={`w-9 h-9 rounded-xl flex items-center justify-center
                          transition-all duration-150
                          ${canSend
                            ? 'bg-accent-500 hover:bg-accent-400 text-white shadow-lg shadow-accent-500/20'
                            : 'bg-surface-500 text-gray-600 cursor-not-allowed'
                          }`}
            >
              <SendIcon />
            </button>
          )}
        </div>
      </div>

      {/* Hint text */}
      <p className="text-center text-xs text-gray-700 mt-2">
        Fine-tuned Mistral-7B · Running locally on RTX 3060
      </p>
    </div>
  )
}

function SendIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
         stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"
         strokeLinejoin="round">
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  )
}

function StopIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
      <rect x="3" y="3" width="18" height="18" rx="3" />
    </svg>
  )
}

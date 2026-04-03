/**
 * MessageBubble.jsx
 * ──────────────────────────────────────────────────────────────────────────
 * Renders a single message bubble.
 *
 * User messages: right-aligned, accent colored
 * Assistant messages: left-aligned, dark surface, with markdown rendering
 *
 * Props:
 *   message: { id, role, content, isStreaming, error }
 */

import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { useState } from 'react'

export default function MessageBubble({ message }) {
  const isUser = message.role === 'user'
  const isStreaming = message.isStreaming
  const hasError = message.error

  return (
    <div className={`flex items-start gap-3 animate-slide-up
                     ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>

      {/* Avatar */}
      <div className={`w-8 h-8 rounded-full flex items-center justify-center
                       flex-shrink-0 mt-0.5 text-sm font-semibold
                       ${isUser
                         ? 'bg-accent-500/30 border border-accent-500/50 text-accent-300'
                         : 'bg-surface-600 border border-surface-400 text-gray-400'
                       }`}>
        {isUser ? 'U' : <BotIcon />}
      </div>

      {/* Bubble */}
      <div className={`max-w-[80%] rounded-2xl px-4 py-3
                       ${isUser
                         ? 'bg-accent-500/20 border border-accent-500/30 rounded-tr-sm text-gray-100'
                         : `bg-surface-700 border rounded-tl-sm text-gray-200
                            ${hasError
                              ? 'border-red-500/40 bg-red-500/5'
                              : 'border-surface-500'
                            }`
                       }`}>

        {isUser ? (
          // User messages: plain text
          <p className="text-sm leading-relaxed whitespace-pre-wrap">
            {message.content}
          </p>
        ) : (
          // Assistant messages: full markdown rendering
          <div className={`markdown-content text-sm leading-relaxed
                           ${isStreaming ? 'typing-cursor' : ''}`}>
            {message.content ? (
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  // Custom code block rendering with syntax highlighting
                  code({ node, inline, className, children, ...props }) {
                    const match = /language-(\w+)/.exec(className || '')
                    const language = match ? match[1] : ''

                    if (!inline && language) {
                      return (
                        <div className="relative group">
                          {/* Language label */}
                          <div className="flex items-center justify-between
                                          bg-surface-600 px-3 py-1.5 rounded-t-lg
                                          border border-surface-400 border-b-0">
                            <span className="text-xs text-gray-400 font-mono">
                              {language}
                            </span>
                            <CopyButton text={String(children)} />
                          </div>
                          <SyntaxHighlighter
                            style={oneDark}
                            language={language}
                            PreTag="div"
                            customStyle={{
                              margin: 0,
                              borderRadius: '0 0 8px 8px',
                              border: '1px solid #35353f',
                              borderTop: 'none',
                              fontSize: '0.82em',
                            }}
                            {...props}
                          >
                            {String(children).replace(/\n$/, '')}
                          </SyntaxHighlighter>
                        </div>
                      )
                    }

                    // Inline code
                    return (
                      <code className={className} {...props}>
                        {children}
                      </code>
                    )
                  },
                }}
              >
                {message.content}
              </ReactMarkdown>
            ) : (
              // Empty content but streaming = show cursor only
              isStreaming && <span className="text-gray-500 text-sm">thinking…</span>
            )}
          </div>
        )}

        {/* Error indicator */}
        {hasError && (
          <p className="text-xs text-red-400 mt-2 flex items-center gap-1">
            <span>⚠</span> Something went wrong — please try again
          </p>
        )}
      </div>
    </div>
  )
}

// ── Copy button for code blocks ──────────────────────────────────────────────
function CopyButton({ text }) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <button
      onClick={handleCopy}
      className="text-xs text-gray-400 hover:text-gray-200 transition-colors
                 flex items-center gap-1 px-2 py-0.5 rounded hover:bg-surface-500"
    >
      {copied ? '✓ Copied' : 'Copy'}
    </button>
  )
}

function BotIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
         stroke="currentColor" strokeWidth="2" strokeLinecap="round"
         strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="10" rx="2" />
      <circle cx="12" cy="5" r="2" />
      <path d="M12 7v4" />
      <line x1="8" y1="16" x2="8" y2="16" />
      <line x1="16" y1="16" x2="16" y2="16" />
    </svg>
  )
}

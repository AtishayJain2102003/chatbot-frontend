/**
 * Header.jsx
 * Top navigation bar — shows app name, backend status, and clear chat button.
 *
 * Props:
 *   onClear       - called when user clicks "New Chat"
 *   backendStatus - 'online' | 'offline' | 'loading'
 *   messageCount  - number of messages (hides clear button when 0)
 */

export default function Header({ onClear, backendStatus, messageCount }) {
  return (
    <div className="flex items-center justify-between px-4 py-3
                    border-b border-surface-600 bg-surface-800
                    flex-shrink-0">

      {/* Left: logo + title */}
      <div className="flex items-center gap-3">
        <div className="w-7 h-7 rounded-lg bg-accent-500/20 border border-accent-500/30
                        flex items-center justify-center">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
               stroke="currentColor" strokeWidth="2" strokeLinecap="round"
               strokeLinejoin="round" className="text-accent-400">
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
          </svg>
        </div>
        <div>
          <h1 className="text-sm font-semibold text-gray-100 leading-none">
            AI Chatbot
          </h1>
          <p className="text-xs text-gray-600 mt-0.5">Mistral-7B QLoRA</p>
        </div>
      </div>

      {/* Right: status + clear */}
      <div className="flex items-center gap-3">

        {/* Status dot */}
        <div className="flex items-center gap-1.5">
          <span className={`w-2 h-2 rounded-full
                            ${backendStatus === 'online'
                              ? 'bg-green-400 animate-pulse'
                              : backendStatus === 'offline'
                              ? 'bg-red-400'
                              : 'bg-yellow-400 animate-pulse'
                            }`} />
          <span className="text-xs text-gray-500 hidden sm:block">
            {backendStatus === 'online' && 'Online'}
            {backendStatus === 'offline' && 'Offline'}
            {backendStatus === 'loading' && 'Loading…'}
          </span>
        </div>

        {/* New chat button — only show when there are messages */}
        {messageCount > 0 && (
          <button
            onClick={onClear}
            title="Start a new conversation"
            className="flex items-center gap-1.5 text-xs text-gray-400
                       px-3 py-1.5 rounded-lg border border-surface-500
                       hover:border-surface-400 hover:text-gray-200
                       hover:bg-surface-600 transition-all duration-150"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
                 stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
            New chat
          </button>
        )}
      </div>
    </div>
  )
}

/**
 * TypingIndicator.jsx
 * Shows the three animated dots while waiting for the first token.
 * Appears between user sending message and first token arriving.
 */

export default function TypingIndicator() {
  return (
    <div className="flex items-start gap-3 animate-fade-in">
      {/* Bot avatar */}
      <div className="w-8 h-8 rounded-full bg-accent-500/20 border border-accent-500/30
                      flex items-center justify-center flex-shrink-0 mt-0.5">
        <BotIcon />
      </div>

      {/* Dots */}
      <div className="bg-surface-700 border border-surface-500 rounded-2xl rounded-tl-sm
                      px-4 py-3 flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full bg-accent-400
                         animate-pulse-dot [animation-delay:0ms]" />
        <span className="w-2 h-2 rounded-full bg-accent-400
                         animate-pulse-dot [animation-delay:200ms]" />
        <span className="w-2 h-2 rounded-full bg-accent-400
                         animate-pulse-dot [animation-delay:400ms]" />
      </div>
    </div>
  )
}

function BotIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
         stroke="currentColor" strokeWidth="2" strokeLinecap="round"
         strokeLinejoin="round" className="text-accent-400">
      <rect x="3" y="11" width="18" height="10" rx="2" />
      <circle cx="12" cy="5" r="2" />
      <path d="M12 7v4" />
      <line x1="8" y1="16" x2="8" y2="16" />
      <line x1="16" y1="16" x2="16" y2="16" />
    </svg>
  )
}

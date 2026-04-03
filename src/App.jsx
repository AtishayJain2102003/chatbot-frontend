/**
 * App.jsx
 * ──────────────────────────────────────────────────────────────────────────
 * Root component. Assembles Header + ChatWindow + InputBar.
 * All logic is in useChat() — this file just connects the pieces.
 */

import { useChat } from './hooks/useChat'
import Header from './components/Header'
import ChatWindow from './components/ChatWindow'
import InputBar from './components/InputBar'

export default function App() {
  const {
    messages,
    isLoading,
    isStreaming,
    error,
    backendStatus,
    sendMessage,
    stopGeneration,
    clearChat,
  } = useChat()

  return (
    <div className="flex flex-col h-screen bg-surface-900 overflow-hidden">

      {/* Top bar */}
      <Header
        onClear={clearChat}
        backendStatus={backendStatus}
        messageCount={messages.length}
      />

      {/* Global error banner */}
      {error && (
        <div className="bg-red-500/10 border-b border-red-500/20
                        px-4 py-2 text-xs text-red-400 text-center">
          {error}
        </div>
      )}

      {/* Message list */}
      <ChatWindow
        messages={messages}
        isLoading={isLoading}
        backendStatus={backendStatus}
        onSuggestion={sendMessage}
      />

      {/* Input bar */}
      <InputBar
        onSend={sendMessage}
        onStop={stopGeneration}
        isLoading={isLoading}
        isStreaming={isStreaming}
        disabled={backendStatus !== 'online'}
      />
    </div>
  )
}

import { useRef, useEffect, useState } from 'react'
import { ArrowDown } from 'lucide-react'
import MessageBubble from './MessageBubble'
import EmptyState from './EmptyState'
import './ChatWindow.css'

export default function ChatWindow({ messages, isLoading, document, onSendMessage }) {
  const chatEndRef = useRef(null)
  const chatWindowRef = useRef(null)
  const [showScrollButton, setShowScrollButton] = useState(false)

  // Auto-scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    setShowScrollButton(false)
  }, [messages, isLoading])

  // Detect scroll position
  const handleScroll = () => {
    if (chatWindowRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = chatWindowRef.current
      const isNearBottom = scrollHeight - scrollTop - clientHeight < 200
      setShowScrollButton(!isNearBottom)
    }
  }

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleSuggestionClick = (suggestion) => {
    onSendMessage?.(suggestion)
  }

  return (
    <div 
      className="chat-window"
      ref={chatWindowRef}
      onScroll={handleScroll}
    >
      {messages.length === 0 ? (
        <EmptyState 
          document={document} 
          onSuggestionClick={handleSuggestionClick}
        />
      ) : (
        <>
          {messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))}
        </>
      )}

      {isLoading && (
        <div className="typing-indicator">
          <div className="typing-dot"></div>
          <div className="typing-dot"></div>
          <div className="typing-dot"></div>
        </div>
      )}

      {showScrollButton && (
        <button 
          className="scroll-to-bottom-button"
          onClick={scrollToBottom}
          aria-label="Scroll to bottom"
        >
          <ArrowDown size={20} />
        </button>
      )}

      <div ref={chatEndRef} />
    </div>
  )
}

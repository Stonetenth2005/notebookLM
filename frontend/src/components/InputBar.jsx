import { useRef, useState } from 'react'
import { ArrowUp } from 'lucide-react'
import './InputBar.css'

export default function InputBar({ onSendMessage, isLoading, isDocumentReady }) {
  const [message, setMessage] = useState('')
  const textareaRef = useRef(null)

  // Auto-grow textarea
  const handleTextareaChange = (e) => {
    setMessage(e.target.value)
    adjustTextareaHeight()
  }

  const adjustTextareaHeight = () => {
    const textarea = textareaRef.current
    if (textarea) {
      textarea.style.height = 'auto'
      textarea.style.height = Math.min(textarea.scrollHeight, 160) + 'px'
    }
  }

  const handleKeyDown = (e) => {
    // Enter to send (without Shift)
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
    // Shift+Enter for new line (default behavior)
  }

  const handleSend = () => {
    if (!message.trim() || isLoading || !isDocumentReady) return
    
    onSendMessage(message.trim())
    setMessage('')
    
    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }

  const isDisabled = !message.trim() || isLoading || !isDocumentReady

  return (
    <div className="input-bar">
      <div className="input-container-wrapper">
        <div className="input-container">
          <textarea
            ref={textareaRef}
            value={message}
            onChange={handleTextareaChange}
            onKeyDown={handleKeyDown}
            placeholder="Ask about your document..."
            disabled={isLoading || !isDocumentReady}
            className="input-textarea"
          />
          <button
            onClick={handleSend}
            disabled={isDisabled}
            className="send-button"
            aria-label="Send message"
          >
            <ArrowUp size={18} />
          </button>
        </div>
      </div>
      <p className="input-footer">Answers are grounded in your document only.</p>
    </div>
  )
}

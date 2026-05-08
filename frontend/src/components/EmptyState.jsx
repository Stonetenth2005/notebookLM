import { FileText, MessageCircle } from 'lucide-react'
import './EmptyState.css'

const SUGGESTIONS = [
  'Summarise this document',
  'What are the key points?',
  'What is this about?',
]

export default function EmptyState({ document, onSuggestionClick }) {
  if (!document) {
    // No document uploaded
    return (
      <div className="empty-state">
        <div className="empty-state-content">
          <div className="empty-icon-circle">
            <FileText size={48} strokeWidth={1.5} />
          </div>
          <h2 className="empty-heading">No document uploaded</h2>
          <p className="empty-subtext">
            Upload a PDF or text file from the sidebar to get started.
          </p>
        </div>
      </div>
    )
  }

  // Document uploaded, no messages yet
  return (
    <div className="empty-state">
      <div className="empty-state-content">
        <div className="empty-icon-circle">
          <MessageCircle size={48} strokeWidth={1.5} />
        </div>
        <h2 className="empty-heading">Ready to chat</h2>
        <p className="empty-subtext">
          Ask anything about <strong>{document.filename}</strong>
        </p>

        <div className="suggestions-container">
          {SUGGESTIONS.map((suggestion, index) => (
            <button
              key={index}
              className="suggestion-chip"
              onClick={() => onSuggestionClick?.(suggestion)}
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

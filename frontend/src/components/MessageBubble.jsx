import './MessageBubble.css'

export default function MessageBubble({ message }) {
  const { role, text, sources } = message

  if (role === 'user') {
    return (
      <div className="message-wrapper user-wrapper">
        <div className="message-bubble user-message">
          {text}
        </div>
      </div>
    )
  }

  // Assistant message
  return (
    <div className="message-wrapper assistant-wrapper">
      <div className="assistant-label">
        <div className="assistant-dot"></div>
        <span>NotebookLM</span>
      </div>
      <div className="message-bubble assistant-message">
        <p className="message-text">{text}</p>
        {sources && sources.length > 0 && (
          <div className="sources-container">
            {sources.map((source, index) => (
              <span key={index} className="source-chip">
                Page {source.page}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

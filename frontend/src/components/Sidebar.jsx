import './Sidebar.css'

export default function Sidebar({ document, onUploadClick, onRemoveDocument, className }) {
  return (
    <aside className={`sidebar ${className || ''}`}>
      {/* Top Section: Logo */}
      <div className="sidebar-header">
        <div className="logo-box">
          <div className="logo-square"></div>
          <span className="logo-text">NotebookLM</span>
        </div>
        <div className="header-divider"></div>
      </div>

      {/* Middle Section: Document Info */}
      <div className="sidebar-content">
        <div className="section-label">DOCUMENT</div>
        
        {!document ? (
          <div className="upload-box" onClick={onUploadClick}>
            <p>No document</p>
          </div>
        ) : (
          <div className="document-card">
            <button 
              className="remove-btn"
              onClick={() => onRemoveDocument?.()}
              aria-label="Remove document"
            >
              ×
            </button>
            <p className="document-filename">{document.filename}</p>
            <div className="document-pills">
              <span className="pill">{document.page_count} pages</span>
              <span className="pill">{document.chunk_count} chunks</span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Section: Powered by & Status */}
      <div className="sidebar-footer">
        <p className="powered-by">Powered by HuggingFace</p>
        <div className="model-status">
          <div className="pulsing-dot"></div>
          <span>{document ? 'Model ready' : 'No document'}</span>
        </div>
      </div>
    </aside>
  )
}

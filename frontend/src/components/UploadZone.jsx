import { useRef, useState, useEffect } from 'react'
import { Upload, CheckCircle } from 'lucide-react'
import './UploadZone.css'

export default function UploadZone({ onUpload, uploadStatus, onClose }) {
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef(null)

  const handleDragOver = (e) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    const files = e.dataTransfer.files
    if (files.length > 0) {
      onUpload(files[0])
    }
  }

  const handleFileInputChange = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      onUpload(file)
    }
  }

  const handleBrowseClick = () => {
    fileInputRef.current?.click()
  }

  // Auto-close on success
  useEffect(() => {
    if (uploadStatus === 'done') {
      const timer = setTimeout(() => {
        onClose()
      }, 1500)
      return () => clearTimeout(timer)
    }
  }, [uploadStatus, onClose])

  return (
    <div className="upload-overlay">
      <div className="upload-modal">
        {uploadStatus !== 'done' && (
          <button className="close-btn" onClick={onClose}>
            ×
          </button>
        )}

        <h1 className="upload-title">Upload your document</h1>
        <p className="upload-subtitle">
          Ask questions about any PDF or text file
        </p>

        {uploadStatus === 'done' ? (
          // Success state
          <div className="upload-success">
            <CheckCircle size={48} strokeWidth={1.5} />
            <p>Ready to chat!</p>
          </div>
        ) : uploadStatus === 'uploading' ? (
          // Loading state
          <div className="upload-loading">
            <div className="spinner"></div>
            <p>Processing document...</p>
          </div>
        ) : (
          // Default state
          <>
            <div
              className={`drop-zone ${isDragging ? 'dragging' : ''}`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <Upload size={32} />
              <p className="drop-text">Drop your file here</p>
              <p className="drop-subtext">PDF or TXT — max 10MB</p>
            </div>

            <div className="divider">
              <span>or</span>
            </div>

            <button className="browse-btn" onClick={handleBrowseClick}>
              Browse files
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.txt"
              onChange={handleFileInputChange}
              style={{ display: 'none' }}
            />
          </>
        )}
      </div>
    </div>
  )
}


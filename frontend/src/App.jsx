import { useState, useRef, useEffect } from 'react'
import { Menu, X } from 'lucide-react'
import axios from 'axios'
import './App.css'
import Sidebar from './components/Sidebar'
import ChatWindow from './components/ChatWindow'
import InputBar from './components/InputBar'
import UploadZone from './components/UploadZone'

const API_BASE = "http://localhost:8000"

function App() {
  const [document, setDocument] = useState(null)
  const [messages, setMessages] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [uploadStatus, setUploadStatus] = useState("idle")
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [showMobileSidebar, setShowMobileSidebar] = useState(false)
  const [mounted, setMounted] = useState(false)
  
  const messageIdRef = useRef(0)
  
  const generateMessageId = () => {
    return `msg-${++messageIdRef.current}`
  }

  // Animation on mount
  useEffect(() => {
    setMounted(true)
  }, [])

  // Escape key handler
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        if (showUploadModal) {
          setShowUploadModal(false)
        }
        if (showMobileSidebar) {
          setShowMobileSidebar(false)
        }
      }
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [showUploadModal, showMobileSidebar])

  const handleFileUpload = async (file) => {
    setUploadStatus("uploading")
    try {
      const formData = new FormData()
      formData.append('file', file)
      
      const response = await axios.post(`${API_BASE}/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
      
      setDocument({
        collection_id: response.data.collection_id,
        filename: response.data.filename,
        page_count: response.data.page_count,
        chunk_count: response.data.chunk_count,
      })
      
      setMessages([])
      setUploadStatus("done")
      setShowMobileSidebar(false)
    } catch (error) {
      console.error('Upload failed:', error)
      setUploadStatus("error")
    }
  }

  const handleSendMessage = async (question) => {
    if (!document || !question.trim()) return

    const userMessage = {
      id: generateMessageId(),
      role: 'user',
      text: question,
      sources: [],
    }
    setMessages(prev => [...prev, userMessage])
    
    setIsLoading(true)
    try {
      const response = await axios.post(`${API_BASE}/chat`, {
        question,
        collection_id: document.collection_id,
      })
      
      const assistantMessage = {
        id: generateMessageId(),
        role: 'assistant',
        text: response.data.answer,
        sources: response.data.sources || [],
      }
      setMessages(prev => [...prev, assistantMessage])
    } catch (error) {
      console.error('Chat failed:', error)
      const errorMessage = {
        id: generateMessageId(),
        role: 'assistant',
        text: `Error: ${error.response?.data?.detail || error.message}`,
        sources: [],
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleUploadClick = () => {
    setShowUploadModal(true)
    setUploadStatus("idle")
  }

  const handleRemoveDocument = () => {
    setDocument(null)
    setMessages([])
    setUploadStatus("idle")
  }

  const handleCloseUploadModal = () => {
    setShowUploadModal(false)
    setUploadStatus("idle")
  }

  return (
    <div className={`app-root ${mounted ? 'mounted' : ''}`}>
      {showUploadModal && (
        <UploadZone 
          onUpload={handleFileUpload}
          uploadStatus={uploadStatus}
          onClose={handleCloseUploadModal}
        />
      )}

      {/* Mobile sidebar overlay */}
      {showMobileSidebar && (
        <div 
          className="sidebar-overlay"
          onClick={() => setShowMobileSidebar(false)}
        />
      )}

      <Sidebar 
        document={document}
        onUploadClick={handleUploadClick}
        onRemoveDocument={handleRemoveDocument}
        className={showMobileSidebar ? 'visible' : ''}
      />

      <div className="app-right">
        {/* Mobile hamburger menu */}
        <button
          className="mobile-menu-button"
          onClick={() => setShowMobileSidebar(true)}
          aria-label="Open menu"
        >
          <Menu size={24} />
        </button>

        <ChatWindow 
          messages={messages}
          isLoading={isLoading}
          document={document}
          onSendMessage={handleSendMessage}
        />
        <InputBar 
          onSendMessage={handleSendMessage}
          isLoading={isLoading}
          isDocumentReady={!!document}
        />
      </div>
    </div>
  )
}

export default App

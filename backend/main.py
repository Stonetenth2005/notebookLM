import os
import shutil
import uuid
from typing import List
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv

# Import our custom logic
from ingest import ingest_document
from retriever import query_document

# Load environment variables
load_dotenv()

# Ensure uploads directory exists
UPLOAD_DIR = "./uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

app = FastAPI(title="NotebookLM Clone API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    question: str
    collection_id: str

@app.get("/health")
async def health_check():
    return {"status": "ok"}

@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    # 1. Validate file type
    if not (file.filename.lower().endswith(".pdf") or file.filename.lower().endswith(".txt")):
        raise HTTPException(status_code=400, detail="Only PDF and TXT files are supported.")

    # 2. Save file to local directory
    collection_id = str(uuid.uuid4())
    file_path = os.path.join(UPLOAD_DIR, f"{collection_id}_{file.filename}")
    
    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save file: {str(e)}")

    # 3. Call ingestion pipeline
    try:
        result = ingest_document(file_path, collection_id)
        return {
            "collection_id": collection_id,
            "filename": file.filename,
            "chunk_count": result["chunk_count"],
            "page_count": result["page_count"]
        }
    except Exception as e:
        # Cleanup file if ingestion fails
        if os.path.exists(file_path):
            os.remove(file_path)
        raise HTTPException(status_code=500, detail=f"Ingestion failed: {str(e)}")

@app.post("/chat")
async def chat(request: ChatRequest):
    # 1. Validate request
    if not request.collection_id.strip():
        raise HTTPException(status_code=400, detail="collection_id cannot be empty.")
    if not request.question.strip():
        raise HTTPException(status_code=400, detail="question cannot be empty.")

    # 2. Call retrieval and generation pipeline
    try:
        result = query_document(request.question, request.collection_id)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Query failed: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

from typing import Dict
from langchain_community.document_loaders import PyPDFLoader, TextLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_chroma import Chroma

def ingest_document(file_path: str, collection_name: str) -> Dict[str, int]:
    """
    Ingests a document from a file path, splits it into chunks, and stores the embeddings in ChromaDB.

    The ingestion pipeline uses RecursiveCharacterTextSplitter because it tries to split on 
    logical boundaries (like paragraphs, sentences, and words) in a prioritized manner, 
    maintaining as much context as possible compared to a simple character split.

    - chunk_size (500): The maximum number of characters in each chunk. Smaller chunks 
      help the retriever find more specific information.
    - chunk_overlap (50): The number of characters that overlap between consecutive chunks.
      This ensures that context is preserved across splits and prevents information loss 
      at the boundaries.

    Args:
        file_path (str): Path to the PDF or text file.
        collection_name (str): Name of the collection in ChromaDB.

    Returns:
        Dict[str, int]: A dictionary containing 'chunk_count' and 'page_count'.
    """
    # 1. Load the document based on file extension
    if file_path.lower().endswith(".pdf"):
        loader = PyPDFLoader(file_path)
    else:
        loader = TextLoader(file_path)
    
    documents = loader.load()
    
    # Calculate page count (unique page numbers in metadata)
    page_count = len(set(doc.metadata.get("page", 0) for doc in documents))
    if not file_path.lower().endswith(".pdf"):
        page_count = 1 # Fallback for text files if metadata doesn't have page

    # 2. Split the documents into chunks
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=500,
        chunk_overlap=50,
        length_function=len,
        add_start_index=True,
    )
    chunks = text_splitter.split_documents(documents)

    # 3. Initialize embeddings
    embeddings = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")

    # 4. Store in ChromaDB
    persist_directory = "./chroma_db"
    vector_store = Chroma.from_documents(
        documents=chunks,
        embedding=embeddings,
        persist_directory=persist_directory,
        collection_name=collection_name
    )
    # Chroma in recent versions handles persistence automatically, but we specify the directory.

    return {
        "chunk_count": len(chunks),
        "page_count": page_count
    }

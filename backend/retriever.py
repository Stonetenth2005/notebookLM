import os
from typing import Dict, List
from dotenv import load_dotenv
from langchain_huggingface import ChatHuggingFace, HuggingFaceEmbeddings, HuggingFaceEndpoint
from langchain_chroma import Chroma
from langchain_classic.chains import RetrievalQA
from langchain_core.prompts import PromptTemplate

# Load environment variables (HF_TOKEN)
load_dotenv()

def query_document(question: str, collection_name: str) -> Dict:
    """
    Retrieves relevant chunks from the vector store and generates an answer using Mistral.

    Args:
        question (str): The user's question.
        collection_name (str): The ChromaDB collection to query.

    Returns:
        Dict: A dictionary containing 'answer' and 'sources'.
    """
    # 1. Initialize embeddings
    embeddings = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")

    # 2. Load existing Chroma collection
    persist_directory = "./chroma_db"
    vector_store = Chroma(
        persist_directory=persist_directory,
        embedding_function=embeddings,
        collection_name=collection_name
    )

    # 3. Initialize LLM (Qwen 7B)
    # llm = HuggingFaceEndpoint(
    #     repo_id="Qwen/Qwen2.5-7B-Instruct",
    #     max_new_tokens=512,
    #     temperature=0.1,
    #     huggingfacehub_api_token=os.getenv("HF_TOKEN")
    # )
    model = ChatHuggingFace(
        llm = HuggingFaceEndpoint(
            repo_id="Qwen/Qwen2.5-7B-Instruct",
            max_new_tokens=512,
            temperature=0.1,
            huggingfacehub_api_token=os.getenv("HF_TOKEN"),
            task = "conversational"
        )
    )

    # 4. Define custom prompt template
    template = """Use the following pieces of context to answer the question at the end. 
If you don't know the answer or the context doesn't provide enough information, just say "I couldn't find that in the document." 
Do NOT try to make up an answer. Answer ONLY from the provided context.

Context:
{context}

Question: {question}

Helpful Answer:"""
    
    QA_CHAIN_PROMPT = PromptTemplate(
        input_variables=["context", "question"],
        template=template,
    )

    # 5. Create RetrievalQA chain
    qa_chain = RetrievalQA.from_chain_type(
        llm=model,
        chain_type="stuff",
        retriever=vector_store.as_retriever(search_kwargs={"k": 3}),
        return_source_documents=True,
        chain_type_kwargs={"prompt": QA_CHAIN_PROMPT}
    )

    # 6. Execute query
    result = qa_chain.invoke({"query": question})

    # 7. Format sources
    sources = []
    for doc in result["source_documents"]:
        sources.append({
            "page": doc.metadata.get("page", 0) + 1, # Adding 1 because PDF pages are 0-indexed in LangChain
            "source": os.path.basename(doc.metadata.get("source", "unknown"))
        })

    return {
        "answer": result["result"],
        "sources": sources
    }

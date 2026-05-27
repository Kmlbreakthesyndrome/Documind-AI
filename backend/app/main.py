from collections import defaultdict
from typing import AsyncGenerator

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from langchain_pinecone import PineconeVectorStore

from app.config import settings
from app.embeddings import get_embeddings
from app.models import ChatHistoryItem, ChatRequest, UploadResponse
from app.pdf_utils import parse_pdf_to_text, split_text_into_documents
from app.pinecone_client import get_pinecone_index
from app.rag import build_streaming_rag_chain

app = FastAPI(title="DocuMind AI Python API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

in_memory_history: dict[str, list[ChatHistoryItem]] = defaultdict(list)


@app.get("/health")
def health_check():
    return {"status": "ok"}


@app.post("/upload", response_model=UploadResponse)
async def upload_pdf(file: UploadFile = File(...), namespace: str = Form(default="default")):
    if file.content_type != "application/pdf":
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")

    file_bytes = await file.read()
    text = parse_pdf_to_text(file_bytes)

    if not text:
        raise HTTPException(status_code=400, detail="Could not extract text from PDF.")

    docs = split_text_into_documents(text, file.filename or "uploaded.pdf")

    vector_store = PineconeVectorStore(index=get_pinecone_index(), embedding=get_embeddings())
    vector_store.add_documents(documents=docs, namespace=namespace)

    return UploadResponse(message="PDF indexed successfully.", chunks=len(docs), namespace=namespace)


@app.post("/chat")
async def chat(request: ChatRequest):
    existing = in_memory_history.get(request.session_id, [])
    merged_history = (existing + request.history)[-12:]

    chain = build_streaming_rag_chain(merged_history)

    async def token_stream() -> AsyncGenerator[bytes, None]:
        full_response = ""
        try:
            async for chunk in chain.astream(request.message):
                full_response += chunk
                yield chunk.encode("utf-8")

            next_history = (
                merged_history
                + [
                    ChatHistoryItem(role="user", content=request.message),
                    ChatHistoryItem(role="assistant", content=full_response),
                ]
            )[-20:]
            in_memory_history[request.session_id] = next_history
        except Exception as exc:  # noqa: BLE001
            raise HTTPException(status_code=500, detail=f"Streaming error: {exc}") from exc

    return StreamingResponse(token_stream(), media_type="text/plain")

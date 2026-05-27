# DocuMind AI - Python RAG Backend + Next.js Frontend

DocuMind AI is a full-stack Retrieval-Augmented Generation (RAG) chatbot where users upload PDFs and ask grounded questions from those documents.

## Architecture

- Frontend: Next.js 15 (React + TypeScript + Tailwind)
- Backend: FastAPI (Python)
- LLM + Embeddings: OpenAI
- Orchestration: LangChain (Python)
- Vector Store: Pinecone
- PDF Parsing: pypdf

## End-to-End Flow

1. User uploads PDF from the frontend.
2. FastAPI `/upload` parses PDF text.
3. Text is split into overlapping chunks.
4. Chunks are embedded via OpenAI embeddings.
5. Embeddings are stored in Pinecone.
6. User sends a question to `/chat`.
7. Retriever fetches top-k relevant chunks from Pinecone.
8. Prompt is grounded with retrieved context + chat history.
9. OpenAI model generates response.
10. Backend streams tokens to the frontend in real-time.

## Repo Structure

```txt
app/                  # Next.js app shell
components/           # Chat UI + upload UI
backend/
  app/
    main.py           # FastAPI routes (/upload, /chat)
    rag.py            # Retriever + prompt + chain
    pdf_utils.py      # PDF parse + chunk split
    embeddings.py     # OpenAI embeddings client
    pinecone_client.py# Pinecone client/index
    models.py         # Pydantic schemas
    config.py         # Env config
  requirements.txt
```

## Environment Variables

Frontend (`.env.local`):

```bash
OPENAI_API_KEY=
PINECONE_API_KEY=
PINECONE_INDEX=
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
FRONTEND_ORIGIN=http://localhost:3000
```

Backend reads the same `.env.local` file.

## Local Setup

### 1) Start Python backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cd ..
uvicorn backend.app.main:app --reload --host 0.0.0.0 --port 8000
```

### 2) Start Next.js frontend

```bash
npm install
npm run dev
```

Open: `http://localhost:3000`

## API Endpoints

- `POST /upload` (multipart)
  - `file`: PDF
  - `namespace`: optional (default `default`)
- `POST /chat` (json)
  - `sessionId`: string
  - `message`: string
  - `history`: array of `{ role, content }`

## Production Notes

- Chat history is currently in-memory (resets on restart).
- Move history to Redis/Postgres for durability.
- Add auth + document namespace isolation for multi-tenant usage.
- Rotate API keys before pushing publicly.

from langchain.prompts import PromptTemplate
from langchain.schema.runnable import RunnableLambda, RunnablePassthrough
from langchain_core.output_parsers import StrOutputParser
from langchain_pinecone import PineconeVectorStore
from langchain_openai import ChatOpenAI

from app.config import settings
from app.embeddings import get_embeddings
from app.models import ChatHistoryItem
from app.pinecone_client import get_pinecone_index

rag_prompt = PromptTemplate.from_template(
    """You are a helpful AI assistant. Answer only from the provided context when possible.
If the context does not contain enough information, clearly say you do not know and suggest uploading more relevant documents.

Context:
{context}

Conversation History:
{chat_history}

User Question:
{question}

Answer:"""
)


def format_history(history: list[ChatHistoryItem]) -> str:
    if not history:
        return "No previous messages."
    return "\n".join(f"{item.role.upper()}: {item.content}" for item in history)


def create_retriever():
    vector_store = PineconeVectorStore(index=get_pinecone_index(), embedding=get_embeddings())
    return vector_store.as_retriever(search_kwargs={"k": 4})


def docs_to_text(docs):
    return "\n\n".join(doc.page_content for doc in docs)


def build_streaming_rag_chain(history: list[ChatHistoryItem]):
    retriever = create_retriever()
    model = ChatOpenAI(
        model="gpt-4o-mini",
        temperature=0.2,
        streaming=True,
        api_key=settings.openai_api_key,
    )

    chain = (
        {
            "context": retriever | RunnableLambda(docs_to_text),
            "question": RunnablePassthrough(),
            "chat_history": RunnableLambda(lambda _: format_history(history)),
        }
        | rag_prompt
        | model
        | StrOutputParser()
    )

    return chain

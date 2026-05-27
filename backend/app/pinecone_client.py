from pinecone import Pinecone

from app.config import settings

_pinecone_client: Pinecone | None = None


def get_pinecone_client() -> Pinecone:
    global _pinecone_client
    if _pinecone_client is None:
        _pinecone_client = Pinecone(api_key=settings.pinecone_api_key)
    return _pinecone_client


def get_pinecone_index():
    return get_pinecone_client().Index(settings.pinecone_index)

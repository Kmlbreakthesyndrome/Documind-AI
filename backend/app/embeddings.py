from langchain_openai import OpenAIEmbeddings

from app.config import settings

_embedding_client: OpenAIEmbeddings | None = None


def get_embeddings() -> OpenAIEmbeddings:
    global _embedding_client
    if _embedding_client is None:
        _embedding_client = OpenAIEmbeddings(
            model="text-embedding-3-small",
            api_key=settings.openai_api_key,
        )
    return _embedding_client

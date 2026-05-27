from typing import Literal

from pydantic import BaseModel, Field


class ChatHistoryItem(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1)


class ChatRequest(BaseModel):
    session_id: str = Field(min_length=1, alias="sessionId")
    message: str = Field(min_length=1)
    history: list[ChatHistoryItem] = Field(default_factory=list)


class UploadResponse(BaseModel):
    message: str
    chunks: int
    namespace: str

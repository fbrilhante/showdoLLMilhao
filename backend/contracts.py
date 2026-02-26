"""
Modelos de contrato entre frontend e backend.

Por que separar:
- evita divergencia de payload;
- deixa os endpoints mais legiveis;
- facilita validacao automatica de entrada/saida.
"""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field


class ContextChunk(BaseModel):
    id: str
    text: str
    score: float | None = None


class RetrieveRequest(BaseModel):
    question: str
    roundId: str | None = None


class RetrieveResponse(BaseModel):
    chunks: list[ContextChunk]


class CandidateStreamRequest(BaseModel):
    question: str
    chunks: list[ContextChunk]
    roundId: str | None = None
    candidateModel: str | None = None


class CandidateResponseJson(BaseModel):
    answer: str
    confidence: float = Field(ge=0, le=1)
    evidence_chunk_ids: list[str]
    is_answerable: bool


class CandidateStreamResponseEventToken(BaseModel):
    type: Literal["token"]
    token: str


class CandidateStreamResponseEventFinal(BaseModel):
    type: Literal["final"]
    metadata: CandidateResponseJson


class CandidateStreamResponseEventError(BaseModel):
    type: Literal["error"]
    message: str


class HealthResponse(BaseModel):
    status: Literal["ok"]
    dataset_loaded: bool
    corpus_size: int

"""
Engine da candidata (fase inicial).

Por que existe:
- manter /api/candidate/stream funcional antes da integracao com agente real;
- permitir validar contrato e UX de streaming no frontend.
"""

from __future__ import annotations

import re

from ..contracts import CandidateResponseJson, ContextChunk
from ..settings import Settings


def _normalize_tokens(text: str) -> set[str]:
    return {token for token in re.findall(r"[A-Za-z0-9_]+", text.lower()) if len(token) > 1}


class CandidateEngine:
    """
    Implementacao baseline de resposta:
    - busca chunk com maior sobreposicao lexical;
    - responde de forma extrativa;
    - sinaliza "sem resposta" quando evidencia e fraca.

    TODO Kaggle (Day 1a secoes 1.5, 2.2 e 2.3):
    - substituir esta heuristica por chamada real da LLM candidata com Agent/Runner.
    - manter o mesmo output JSON (answer/confidence/evidence_chunk_ids/is_answerable).
    """

    def __init__(self, settings: Settings) -> None:
        self._settings = settings

    async def answer(
        self,
        question: str,
        chunks: list[ContextChunk],
        candidate_model: str | None = None,
    ) -> CandidateResponseJson:
        # candidate_model fica reservado para multiplexar modelos no backend.
        _ = candidate_model

        if not chunks:
            return CandidateResponseJson(
                answer="Nao ha contexto suficiente para responder com seguranca.",
                confidence=0.15,
                evidence_chunk_ids=[],
                is_answerable=False,
            )

        question_tokens = _normalize_tokens(question)
        best_chunk = None
        best_overlap_ratio = 0.0

        for chunk in chunks:
            chunk_tokens = _normalize_tokens(chunk.text)
            overlap = len(question_tokens.intersection(chunk_tokens))
            overlap_ratio = overlap / max(1, len(question_tokens))
            if overlap_ratio > best_overlap_ratio:
                best_overlap_ratio = overlap_ratio
                best_chunk = chunk

        if best_chunk is None or best_overlap_ratio < 0.1:
            return CandidateResponseJson(
                answer="Com base nos trechos fornecidos, nao foi possivel encontrar evidencias suficientes para responder.",
                confidence=0.22,
                evidence_chunk_ids=[chunks[0].id] if chunks else [],
                is_answerable=False,
            )

        # Resposta extrativa curta para manter grounding no contexto.
        short_answer = best_chunk.text.strip().split(".")[0].strip()
        if short_answer:
            short_answer = short_answer + "."
        else:
            short_answer = best_chunk.text.strip()

        # Confianca controlada para nao simular "certeza absoluta".
        confidence = max(0.25, min(0.85, round(best_overlap_ratio, 2)))

        return CandidateResponseJson(
            answer=short_answer,
            confidence=confidence,
            evidence_chunk_ids=[best_chunk.id],
            is_answerable=True,
        )

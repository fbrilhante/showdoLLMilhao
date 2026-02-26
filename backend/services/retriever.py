"""
Retriever simples para retornar chunks relevantes.

Por que este modulo existe:
- deixar o endpoint /api/retrieve funcional desde ja;
- desacoplar retrieval da camada HTTP;
- facilitar troca por RAG real depois.
"""

from __future__ import annotations

import json
import logging
import re
from dataclasses import dataclass
from pathlib import Path

from ..contracts import ContextChunk
from ..settings import Settings

LOGGER = logging.getLogger("showdo_llmilhao.backend.retriever")


def _normalize_tokens(text: str) -> set[str]:
    # Tokenizacao simples, suficiente para baseline inicial.
    return {token for token in re.findall(r"[A-Za-z0-9_]+", text.lower()) if len(token) > 1}


@dataclass(frozen=True)
class CorpusItem:
    id: str
    text: str
    token_set: set[str]


class Retriever:
    """
    Retrieval em duas camadas:
    1) tenta corpus vindo de arquivo SQuAD (quando configurado);
    2) cai para corpus bootstrap local.

    TODO Kaggle (Day 2a / Day 2b):
    - substituir scoring lexical por retriever mais robusto;
    - opcional: conectar um tool server para retrieval especializado.
    """

    def __init__(self, settings: Settings) -> None:
        self._settings = settings
        self._corpus = self._load_corpus(settings)

    @property
    def dataset_loaded(self) -> bool:
        return self._settings.squad_data_path is not None and bool(self._corpus)

    @property
    def corpus_size(self) -> int:
        return len(self._corpus)

    def retrieve(self, question: str, round_id: str | None, limit: int = 4) -> list[ContextChunk]:
        question_tokens = _normalize_tokens(question)
        if not question_tokens:
            return []

        scored: list[tuple[CorpusItem, float]] = []
        for item in self._corpus:
            overlap = len(question_tokens.intersection(item.token_set))
            if overlap <= 0:
                continue
            # Score simples para manter comportamento previsivel.
            score = overlap / max(1, len(question_tokens))
            scored.append((item, score))

        scored.sort(key=lambda entry: entry[1], reverse=True)
        top_items = scored[:limit]

        if not top_items:
            return []

        return [
            ContextChunk(id=item.id, text=item.text, score=round(score, 4)) for item, score in top_items
        ]

    def _load_corpus(self, settings: Settings) -> list[CorpusItem]:
        if settings.squad_data_path:
            squad_items = self._load_squad_json(settings.squad_data_path, settings.squad_max_paragraphs)
            if squad_items:
                LOGGER.info("Corpus SQuAD carregado com %s paragrafos", len(squad_items))
                return squad_items

        LOGGER.warning("Usando corpus bootstrap local; configure SQUAD_DATA_PATH para corpus real.")
        return self._bootstrap_items()

    def _load_squad_json(self, path: Path, max_paragraphs: int) -> list[CorpusItem]:
        if not path.exists():
            LOGGER.error("SQUAD_DATA_PATH nao encontrado: %s", path)
            return []

        try:
            data = json.loads(path.read_text(encoding="utf-8"))
        except Exception:  # noqa: BLE001
            LOGGER.exception("Falha ao ler JSON do dataset em %s", path)
            return []

        entries: list[CorpusItem] = []
        data_items = data.get("data", [])

        # Estrutura padrao do SQuAD: data -> paragraphs -> context.
        for article_idx, article in enumerate(data_items):
            paragraphs = article.get("paragraphs", [])
            for paragraph_idx, paragraph in enumerate(paragraphs):
                text = (paragraph.get("context") or "").strip()
                if not text:
                    continue
                item_id = f"squad-{article_idx}-{paragraph_idx}"
                entries.append(CorpusItem(id=item_id, text=text, token_set=_normalize_tokens(text)))
                if len(entries) >= max_paragraphs:
                    return entries

        return entries

    def _bootstrap_items(self) -> list[CorpusItem]:
        fallback_texts = [
            "Paris e a capital da Franca e sede do governo frances.",
            "Dom Casmurro foi escrito por Machado de Assis.",
            "A Lei Aurea aboliu oficialmente a escravidao no Brasil em 1888.",
            "A refracao ocorre quando a luz muda de direcao ao atravessar meios diferentes.",
            "O contexto pode nao conter informacao suficiente para responder algumas perguntas.",
        ]
        return [
            CorpusItem(
                id=f"bootstrap-{idx + 1}",
                text=text,
                token_set=_normalize_tokens(text),
            )
            for idx, text in enumerate(fallback_texts)
        ]

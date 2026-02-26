"""
API backend do Show do LLMilhao.

Por que este arquivo existe:
- centraliza a inicializacao da API em Python;
- garante que o frontend TypeScript fale com um contrato estavel;
- deixa pontos de extensao claros para a parte que voce vai completar
  com os notebooks do Kaggle (sem depender de snippets aqui).
"""

from __future__ import annotations

import asyncio
import json
import logging
import re
from typing import AsyncIterator

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

from .contracts import (
    CandidateStreamRequest,
    CandidateStreamResponseEventError,
    CandidateStreamResponseEventFinal,
    CandidateStreamResponseEventToken,
    HealthResponse,
    RetrieveRequest,
    RetrieveResponse,
)
from .services.candidate_engine import CandidateEngine
from .services.retriever import Retriever
from .settings import Settings

# Logger unico da API para manter rastreabilidade dos erros sem poluir stdout.
LOGGER = logging.getLogger("showdo_llmilhao.backend")
logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s: %(message)s")

# Carrega configuracoes uma vez no startup para evitar reprocessar .env a cada request.
settings = Settings.from_env()
# Retriever encapsula a logica de buscar chunks de contexto para a pergunta.
retriever = Retriever(settings)
# CandidateEngine encapsula como gerar a resposta final da candidata.
candidate_engine = CandidateEngine(settings)

app = FastAPI(
    title="Show do LLMilhao Backend",
    version="0.1.0",
    description=(
        "Backend Python para retrieval e stream da LLM candidata. "
        "Avaliacao de juizas pode ser adicionada depois."
    ),
)

# Por que CORS aqui: durante desenvolvimento frontend (Vite) e backend
# rodam em portas diferentes e o browser bloqueia sem esta liberacao.
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.frontend_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _ndjson_line(payload: dict) -> str:
    """Serializa uma linha NDJSON; o frontend ja espera esse formato."""
    return json.dumps(payload, ensure_ascii=False) + "\n"


def _tokenize_with_whitespace(text: str) -> list[str]:
    """
    Mantem espacos como tokens para o append no frontend continuar correto.
    Sem isso, a resposta pode chegar "colada".
    """
    return [part for part in re.split(r"(\s+)", text) if part]


@app.get("/health", response_model=HealthResponse)
async def health() -> HealthResponse:
    """
    Endpoint de saude para diagnostico rapido.

    Por que manter:
    - validar se API subiu;
    - inspecionar se corpus SQuAD foi carregado.
    """
    return HealthResponse(
        status="ok",
        dataset_loaded=retriever.dataset_loaded,
        corpus_size=retriever.corpus_size,
    )


@app.post("/api/retrieve", response_model=RetrieveResponse)
async def retrieve(request: RetrieveRequest) -> RetrieveResponse:
    """
    Contrato esperado pelo frontend em src/types/apiContracts.ts.

    TODO Kaggle (Day 2a + Day 2b):
    - Day 2a (Agent Tools): trocar scorer lexical por uma ferramenta de retrieval real;
    - Day 2b (MCP): opcionalmente plugar um MCP server como fonte de dados/ferramentas;
    - manter resposta no formato `{"chunks": [...]}` para nao quebrar o frontend.
    """
    # Limit=4 foi escolhido para manter contexto curto e reduzir ruido na candidata.
    chunks = retriever.retrieve(question=request.question, round_id=request.roundId, limit=4)
    return RetrieveResponse(chunks=chunks)


@app.post("/api/candidate/stream")
async def candidate_stream(request: CandidateStreamRequest) -> StreamingResponse:
    """
    Stream da candidata no formato NDJSON.

    Por que este design:
    - o frontend atual ja parseia NDJSON token-a-token;
    - permite UX de suspense sem esperar resposta completa.

    TODO Kaggle (Day 1a, secoes 1.5, 2.2, 2.3):
    - 1.5: aplicar retry/robustez na chamada de modelo;
    - 2.2: definir o agente candidata com instrucao de grounding;
    - 2.3: executar via runner e produzir a resposta final;
    - manter exatamente os mesmos eventos NDJSON para nao quebrar o frontend.
    """

    async def event_stream() -> AsyncIterator[str]:
        try:
            # Passo 1: gera resposta estruturada da candidata.
            final_response = await candidate_engine.answer(
                question=request.question,
                chunks=request.chunks,
                candidate_model=request.candidateModel,
            )

            # Passo 2: streama token a token para UX de "digitacao" na tela.
            for token in _tokenize_with_whitespace(final_response.answer):
                token_event = CandidateStreamResponseEventToken(type="token", token=token)
                yield _ndjson_line(token_event.model_dump())
                # Delay curto para stream parecer natural no front.
                await asyncio.sleep(settings.stream_token_delay_ms / 1000)

            # Passo 3: envia metadados finais usados na fase de julgamento.
            final_event = CandidateStreamResponseEventFinal(type="final", metadata=final_response)
            yield _ndjson_line(final_event.model_dump())
        except Exception as error:  # noqa: BLE001
            LOGGER.exception("Erro no stream da candidata")
            # Em caso de erro, mantemos contrato explicito para o frontend tratar.
            error_event = CandidateStreamResponseEventError(type="error", message=str(error))
            yield _ndjson_line(error_event.model_dump())

    # media_type NDJSON: o cliente JS ja esta implementado para esse parser.
    return StreamingResponse(event_stream(), media_type="application/x-ndjson")


# TODO Kaggle (Day 3a / Day 3b / Day 4a / Day 4b):
# - Day 3a: persistencia de sessoes (historico por rodada/usuario);
# - Day 3b: memoria de longo prazo e recuperacao contextual;
# - Day 4a: observabilidade estruturada (traces/logs por request);
# - Day 4b: avaliacao automatica/regressao (response match + trajectory).

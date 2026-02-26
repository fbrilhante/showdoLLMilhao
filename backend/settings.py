"""
Configuracoes do backend.

Por que isolar em Settings:
- centraliza variaveis de ambiente;
- evita strings soltas espalhadas no codigo;
- facilita mudar ambiente sem alterar logica.
"""

from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import load_dotenv


@dataclass(frozen=True)
class Settings:
    frontend_origins: list[str]
    stream_token_delay_ms: float
    squad_data_path: Path | None
    squad_max_paragraphs: int

    @classmethod
    def from_env(cls) -> "Settings":
        # Carrega .env local do backend; se nao existir, segue com defaults.
        backend_dir = Path(__file__).resolve().parent
        load_dotenv(backend_dir / ".env")

        origins_raw = os.getenv("FRONTEND_ORIGINS", "http://127.0.0.1:5173,http://localhost:5173")
        origins = [origin.strip() for origin in origins_raw.split(",") if origin.strip()]

        stream_delay = float(os.getenv("STREAM_TOKEN_DELAY_MS", "18"))

        # Este path e a forma de "passar o dataset" para o backend.
        # Exemplo: SQUAD_DATA_PATH=/abs/path/dev-v2.0.json
        squad_path_value = os.getenv("SQUAD_DATA_PATH")
        squad_path = Path(squad_path_value).expanduser().resolve() if squad_path_value else None

        squad_max_paragraphs = int(os.getenv("SQUAD_MAX_PARAGRAPHS", "3000"))

        return cls(
            frontend_origins=origins,
            stream_token_delay_ms=stream_delay,
            squad_data_path=squad_path,
            squad_max_paragraphs=squad_max_paragraphs,
        )

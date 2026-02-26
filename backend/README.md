# Backend (Python)

Este backend implementa:
- `POST /api/retrieve`
- `POST /api/candidate/stream` (NDJSON token/final/error)
- `GET /health`

## Como rodar

1. Criar ambiente virtual Python.
2. Instalar dependencias:
   - `pip install -r requirements.txt`
3. Copiar `.env.example` para `.env` e ajustar `SQUAD_DATA_PATH`.
4. Subir a API:
   - `uvicorn backend.api:app --reload --host 127.0.0.1 --port 8000`

## Sobre Kaggle notebooks

Os pontos que voce precisa completar a partir dos notebooks estao marcados com `TODO Kaggle` dentro do codigo, principalmente em:
- `backend/api.py`
- `backend/services/candidate_engine.py`
- `backend/services/retriever.py`

# Open LLM — Caption Generator

> 📚 **Projeto de estudo.** O objetivo deste repositório é **aprender a desenvolver uma API em Python com [FastAPI](https://fastapi.tiangolo.com/)** e a **usar modelos públicos de IA disponíveis na internet** (via [Hugging Face](https://huggingface.co/)) — sem depender de APIs pagas, chaves ou serviços externos. Não é um projeto pensado para produção.

A aplicação recebe uma imagem, gera uma legenda em inglês, traduz para o português e transforma a tradução em áudio para ouvir no navegador.

## Como funciona

```
┌──────────────────────── web (React + Vite) ────────────────────────┐
│                                                                    │
│  1. Imagem ──► vit-gpt2-image-captioning (roda no navegador)       │
│                     │                                              │
│                     ▼ legenda em inglês                            │
└─────────────────────┼──────────────────────────────────────────────┘
                      │ HTTP
┌─────────────────────┼──────── server (FastAPI) ────────────────────┐
│                     ▼                                              │
│  2. POST /translate          ──► opus-mt-tc-big-en-pt  (EN → PT)   │
│  3. POST /audio/synthesize   ──► mms-tts-por (texto → .wav)        │
│  4. GET  /audio/{filename}   ──► devolve o arquivo .wav            │
└────────────────────────────────────────────────────────────────────┘
                      │
                      ▼
          ▶ botão "Ouvir tradução" no navegador
```

1. **Legenda** — o front usa o [transformers.js](https://huggingface.co/docs/transformers.js) para rodar o modelo de legenda direto no navegador.
2. **Tradução** — o front envia a legenda para a API, que traduz com um modelo da Helsinki-NLP.
3. **Síntese de voz** — com a tradução pronta, o front pede para a API gerar o áudio. A API salva um `.wav` em `server/storage/audio/` e devolve a URL dele.
4. **Download e play** — o front baixa o arquivo pela URL, cria uma blob URL e habilita o botão de play.

### Modelos usados

Todos são públicos e baixados automaticamente do Hugging Face na primeira execução:

| Etapa       | Modelo                                                                                                | Onde roda          |
| ----------- | ----------------------------------------------------------------------------------------------------- | ------------------ |
| Legenda     | [`Xenova/vit-gpt2-image-captioning`](https://huggingface.co/Xenova/vit-gpt2-image-captioning)         | Navegador          |
| Tradução    | [`Helsinki-NLP/opus-mt-tc-big-en-pt`](https://huggingface.co/Helsinki-NLP/opus-mt-tc-big-en-pt)       | API (Python/torch) |
| Texto → voz | [`facebook/mms-tts-por`](https://huggingface.co/facebook/mms-tts-por)                                 | API (Python/torch) |

## Estrutura

```
open-llm/
├── server/                  # API em Python (FastAPI)
│   ├── app/
│   │   ├── main.py          # cria o app, CORS, carrega os modelos no startup (lifespan)
│   │   ├── routes/          # rotas HTTP (APIRouter) — equivalente aos controllers
│   │   ├── schemas/         # modelos Pydantic: validação de entrada/saída (tipo Zod)
│   │   └── services/        # lógica + carregamento e execução dos modelos
│   ├── storage/audio/       # áudios gerados (ignorado pelo git)
│   └── pyproject.toml       # dependências gerenciadas pelo uv
└── web/                     # front-end (React + TypeScript + Vite)
    └── src/
        ├── App.tsx          # tela principal
        ├── models/          # modelo de legenda (transformers.js)
        └── http/request/    # chamadas para a API
```

### Conceitos de FastAPI praticados

- **Rotas com `APIRouter`** e prefixos (`/translate`, `/audio`), registradas no app com `include_router`.
- **Validação com Pydantic** (`BaseModel` + `Field`) para o corpo das requisições e o formato das respostas (`response_model`).
- **`lifespan`** para carregar os modelos **uma única vez** no startup, e não a cada requisição.
- **Separação em camadas**: `routes` (HTTP) → `services` (regra de negócio/modelos) → `schemas` (contratos).
- **Respostas de arquivo** com `FileResponse` e geração de URLs com `request.url_for`.
- **CORS** com `CORSMiddleware` para o front conseguir chamar a API.
- **Documentação automática** em `/docs` (Swagger) e `/redoc`.

## Como rodar

### Pré-requisitos

- [uv](https://docs.astral.sh/uv/) (gerencia o Python e as dependências da API)
- [Node.js](https://nodejs.org/) e [pnpm](https://pnpm.io/)
- Alguns GB livres de disco e conexão com a internet na primeira execução (download dos modelos)

### 1. API (server)

```bash
cd server
uv sync                         # instala o Python da .python-version e as dependências
uv run fastapi dev app/main.py  # sobe a API em http://localhost:8000 com reload
```

Na primeira vez, o startup demora porque os modelos de tradução e de voz são baixados e ficam no cache do Hugging Face (`~/.cache/huggingface`).

Com a API no ar:

- Documentação interativa: <http://localhost:8000/docs>
- Health check: <http://localhost:8000/health>

### 2. Front-end (web)

Em outro terminal:

```bash
cd web
pnpm install
pnpm dev
```

Acesse o endereço mostrado pelo Vite (normalmente <http://localhost:5173>). Na primeira legenda, o navegador baixa o modelo de imagem, então ela pode demorar um pouco.

## Endpoints

| Método | Rota                | Corpo                 | Resposta                           |
| ------ | ------------------- | --------------------- | ---------------------------------- |
| GET    | `/health`           | —                     | `{ "status": "ok" }`               |
| POST   | `/translate`        | `{ "text": "..." }`   | `{ "translation": "..." }`         |
| POST   | `/audio/synthesize` | `{ "text": "..." }`   | `{ "filename": "...", "url": "..." }` |
| GET    | `/audio/{filename}` | —                     | arquivo `audio/wav`                |

Exemplo com `curl`:

```bash
curl -X POST http://localhost:8000/translate \
  -H "Content-Type: application/json" \
  -d '{"text": "a dog running on the beach"}'
```

## Observações

- Os modelos da API rodam na **CPU** (o código não move os modelos para a GPU).
- Os áudios gerados ficam em `server/storage/audio/` e não são apagados automaticamente.
- O CORS está liberado para qualquer origem (`*`) para facilitar o estudo — não faça isso em produção.

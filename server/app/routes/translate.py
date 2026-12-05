from fastapi import APIRouter

from app.schemas.translate import TranslateRequest, TranslateResponse
from app.services import translator

# Registro de rota, semelhante ao fastify.register()
router = APIRouter(prefix="/translate", tags=["translate"])


# Definição de rota usando decorator e tipado
# "" signfica que é a rota base -> "/translate"
# Schema de resposta encapsula método e passa translator.translate que retorna um texto (str)
@router.post("", response_model=TranslateResponse, status_code=200)
def translate(req: TranslateRequest):
    return TranslateResponse(translation=translator.translate(req.text))

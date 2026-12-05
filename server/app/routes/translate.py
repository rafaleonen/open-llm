from fastapi import APIRouter

from app.schemas.translate import TranslateRequest, TranslateResponse
from app.services import translator

router = APIRouter(prefix="/translate", tags=["translate"])


@router.post("", response_model=TranslateResponse)
def translate(req: TranslateRequest):
    return TranslateResponse(translation=translator.translate(req.text))

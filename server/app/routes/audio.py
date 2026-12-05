from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import FileResponse

from app.schemas.audio import SynthesizeRequest, SynthesizeResponse
from app.services import synthesizer

router = APIRouter(prefix="/audio", tags=["audio"])


@router.post("/synthesize", response_model=SynthesizeResponse, status_code=201)
def synthesize(req: SynthesizeRequest, request: Request):
    filename = synthesizer.synthesize(req.text)
    url = request.url_for("get_audio", filename=filename)
    return SynthesizeResponse(filename=filename, url=str(url))


@router.get("/{filename}", name="get_audio", status_code=200)
def get_audio(filename: str):
    path = synthesizer.get_audio_path(filename)
    if path is None:
        raise HTTPException(status_code=404, detail="Áudio não encontrado")
    return FileResponse(path, media_type="audio/wav", filename=filename)

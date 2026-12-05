import re
import uuid
from pathlib import Path

import torch
from scipy.io import wavfile
from transformers import AutoTokenizer, VitsModel

MODEL_NAME = "facebook/mms-tts-por"
AUDIO_DIR = Path("storage/audio")
FILENAME_PATTERN = re.compile(r"^[0-9a-f]{32}\.wav$")

_tokenizer = None
_model = None


def load_model() -> None:
    global _tokenizer, _model
    _tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)
    _model = VitsModel.from_pretrained(MODEL_NAME)
    _model.eval()
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)


def synthesize(text: str) -> str:
    if _tokenizer is None or _model is None:
        raise RuntimeError("Modelo de áudio não carregar")

    inputs = _tokenizer(text, return_tensors="pt")
    with torch.inference_mode():
        waveform = _model(**inputs).waveform

    audio = waveform.squeeze().cpu().numpy()
    filename = f"{uuid.uuid7().hex}.wav"
    wavfile.write(AUDIO_DIR / filename, _model.config.sampling_rate, audio)
    return filename


def get_audio_path(filename: str) -> Path | None:
    if not FILENAME_PATTERN.match(filename):
        return None
    path = AUDIO_DIR / filename
    return path if path.is_file() else None

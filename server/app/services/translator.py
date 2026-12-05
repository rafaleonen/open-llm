import torch
from transformers import AutoModelForSeq2SeqLM, AutoTokenizer

# https://huggingface.co/Helsinki-NLP/opus-mt-tc-big-en-pt
MODEL_NAME = "Helsinki-NLP/opus-mt-tc-big-en-pt"

_tokenizer = None
_model = None


def load_model() -> None:
    global _tokenizer, _model
    _tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)
    _model = AutoModelForSeq2SeqLM.from_pretrained(MODEL_NAME)
    _model.eval()


def translate(text: str) -> str:
    if _tokenizer is None or _model is None:
        raise RuntimeError("Modelo não carregado")
    inputs = _tokenizer(f">>pob<< {text}", return_tensors="pt", truncation=True)
    with torch.inference_mode():
        output_ids = _model.generate(**inputs, max_new_tokens=256)
    return _tokenizer.decode(output_ids[0], skip_special_tokens=True)

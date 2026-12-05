import torch
from transformers import AutoModelForSeq2SeqLM, AutoTokenizer

# https://huggingface.co/Helsinki-NLP/opus-mt-tc-big-en-pt
MODEL_NAME = "Helsinki-NLP/opus-mt-tc-big-en-pt"

# váriaveis de módulo, ficam abstraidas no arquivo
# _ é uma convenção para isto é interno
_tokenizer = None
_model = None


# sem clobal, o método load_model criaria váriaveis local
def load_model() -> None:
    global _tokenizer, _model
    _tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)
    _model = AutoModelForSeq2SeqLM.from_pretrained(MODEL_NAME)
    _model.eval()


# torch -> o motor que executa o modelo
# sentencepiece -> é o tokenizador ("The lighthouse" → ["▁The", "▁light", "house"] → [52, 3107, 8841])

# Fluxo
# texto  →  sentencepiece (tokenizer)  →  IDs
# IDs    →  torch (modelo.generate)    →  IDs traduzidos
# IDs    →  sentencepiece (decode)     →  texto em português


def translate(text: str) -> str:
    if _tokenizer is None or _model is None:
        raise RuntimeError("Modelo não carregado")
    inputs = _tokenizer(
        f">>pob<< {text}", return_tensors="pt", truncation=True
    )  # tokenizer devolve os dados como tensores do PyTorch ("pt" vem de PyTorch);
    with (
        torch.inference_mode()
    ):  # desliga o cálculo de gradientes, que só serve para treinar
        output_ids = _model.generate(**inputs, max_new_tokens=256)
    result = _tokenizer.decode(output_ids[0], skip_special_tokens=True)
    if isinstance(result, list):
        return " ".join(result)
    return result

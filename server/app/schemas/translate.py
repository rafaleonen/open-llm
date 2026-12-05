# Biblioteca de validação de dados = Zod
# BaseModel é a classe basel, quando herdada cada atritubo é anotado (text: str) e vira um campo validado
# Field acrescenta regras e metadados
from pydantic import BaseModel, Field


class TranslateRequest(BaseModel):
    text: str = Field(min_length=1, max_length=5000)


class TranslateResponse(BaseModel):
    translation: str

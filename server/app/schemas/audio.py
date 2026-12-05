from pydantic import BaseModel, Field


class SynthesizeRequest(BaseModel):
    text: str = Field(min_length=1, max_length=1000)


class SynthesizeResponse(BaseModel):
    filename: str
    url: str

from typing import Optional
from pydantic import BaseModel, Field

class Ingredient(BaseModel):
    name: str
    her_words: str = Field(description="exact phrase copied from the transcript")
    segments: list[int] = Field(description="ids of every line that mentions it")
    quantity: Optional[str] = Field(None, description="total she stated; null for 'thoda sa' or nothing")

class Step(BaseModel):
    text_en: str
    text_hi: str
    checks: list[str] = Field(description="signs she gave that the step is done; empty if none")
    segments: list[int]
    timer_seconds: Optional[int] = Field(None, description="only if she said a duration")

class Question(BaseModel):
    text: str
    ingredient: Optional[int] = Field(None, description="index of the ingredient it completes")
    step: Optional[int] = None

class Recipe(BaseModel):
    title: str
    ingredients: list[Ingredient]
    steps: list[Step]
    questions: list[Question]

class Gesture(BaseModel):
    image: Optional[int] = Field(None, description="1-based image that best shows the amount, or null")
    note: str = ""

from fastapi import FastAPI, Depends
from pydantic import BaseModel
from genai import verify_with_two_pass
from verifications import get_verifications_fromDB
from sqlalchemy.orm import Session
from db import SessionLocal
from models import User

app = FastAPI()

# Dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class TextData(BaseModel):
    content: str
    user_id: str

@app.post("/verify")
def verify(text_data: TextData, db: Session = Depends(get_db)):
    return verify_with_two_pass(text_data.content, text_data.user_id, db)   

@app.get("/verifications")
def get_verifications(user_id: str, db: Session = Depends(get_db)):
    return get_verifications_fromDB(user_id,db)
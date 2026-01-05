from sqlalchemy.orm import Session
from db import SessionLocal
from models import User

db: Session = SessionLocal()

users = db.query(User).all()  # fetch all users
for user in users:
    print(user.user_id, user.verifications)

db.close()

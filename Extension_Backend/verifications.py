from sqlalchemy.orm import Session
from models import User


def get_verifications_fromDB(user_id: str,db:Session):
    user = get_or_create_user(db, user_id)
    return {"user_id": user.user_id, "verifications": user.verifications}

def get_or_create_user(db: Session, user_id: str) -> User:
    user = db.query(User).filter(User.user_id == user_id).first()
    if not user:
        user = User(user_id=user_id, verifications=5)  # initial credits
        db.add(user)
        db.commit()
        db.refresh(user)
    return user

def validate_user_has_credits(db: Session, user_id: str) -> bool:
    user = get_or_create_user(db, user_id)
    return user.verifications > 0

def update_user_verifications(db: Session, user_id: str, delta: int):
    user = get_or_create_user(db, user_id)
    user.verifications += delta
    db.commit()
    db.refresh(user)
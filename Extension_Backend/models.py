from sqlalchemy import Column, String, Integer, DateTime
from sqlalchemy.sql import func
from db import Base

class User(Base):
    __tablename__ = "users"

    user_id = Column(String, primary_key=True, index=True)
    verifications = Column(Integer, nullable=False, default=5)  # starting credits
    created_at = Column(DateTime(timezone=True), server_default=func.now())

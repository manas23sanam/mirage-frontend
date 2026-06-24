from sqlalchemy import Column, String, Integer, DateTime, Float, Boolean, ForeignKey, Enum
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from core.database import Base
from datetime import datetime
import uuid
import enum


class BodyArea(str, enum.Enum):
    neck = "neck"
    shoulder = "shoulder"
    hip = "hip"


class User(Base):
    __tablename__ = "users"

    id            = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email         = Column(String, unique=True, index=True, nullable=False)
    name          = Column(String, nullable=False)
    password_hash = Column(String, nullable=False)
    xp            = Column(Integer, default=0)
    level         = Column(Integer, default=1)
    streak_days   = Column(Integer, default=0)
    last_active   = Column(DateTime, default=datetime.utcnow)
    created_at    = Column(DateTime, default=datetime.utcnow)

    sessions = relationship("ExerciseSession", back_populates="user")

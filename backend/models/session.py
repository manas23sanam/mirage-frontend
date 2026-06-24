from sqlalchemy import Column, String, Integer, DateTime, Float, ForeignKey, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from core.database import Base
from datetime import datetime
import uuid


class ExerciseSession(Base):
    """One completed exercise session (e.g. 3 sets of Mini Squat)."""
    __tablename__ = "exercise_sessions"

    id            = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id       = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    exercise_key  = Column(String, nullable=False)   # e.g. "mini_squat"
    body_area     = Column(String, nullable=False)   # neck | shoulder | hip
    started_at    = Column(DateTime, default=datetime.utcnow)
    ended_at      = Column(DateTime, nullable=True)
    total_reps    = Column(Integer, default=0)
    avg_form_score = Column(Float, default=0.0)
    xp_earned     = Column(Integer, default=0)
    feedback_log  = Column(JSON, default=list)       # list of feedback strings

    user = relationship("User", back_populates="sessions")
    reps = relationship("Rep", back_populates="session")


class Rep(Base):
    """One individual rep with its form metrics."""
    __tablename__ = "reps"

    id           = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    session_id   = Column(UUID(as_uuid=True), ForeignKey("exercise_sessions.id"), nullable=False)
    rep_number   = Column(Integer, nullable=False)
    form_score   = Column(Float, nullable=False)     # 0–100
    angles       = Column(JSON, default=dict)        # {"knee": 142, "hip": 95, ...}
    feedback     = Column(JSON, default=list)        # ["shift weight forward"]
    timestamp    = Column(DateTime, default=datetime.utcnow)

    session = relationship("ExerciseSession", back_populates="reps")

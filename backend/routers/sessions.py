"""
Session lifecycle:
  POST /api/sessions/start      → create session, returns session_id
  POST /api/sessions/{id}/rep   → save a single rep from the CV bridge
  POST /api/sessions/{id}/end   → finalise, calculate XP, update user
  GET  /api/sessions/{id}       → fetch session details
"""
from fastapi import APIRouter, Depends, HTTPException, WebSocket, WebSocketDisconnect
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update
from pydantic import BaseModel
from typing import Optional
from core.database import get_db
from core.auth import get_current_user
from models.session import ExerciseSession, Rep
from models.user import User
from datetime import datetime
import uuid, json

router = APIRouter()

XP_PER_REP_BASE   = 10
FORM_BONUS_THRESH  = 80  # form score >= this gives bonus XP
XP_FORM_BONUS      = 5
XP_PERFECT_BONUS   = 10  # form >= 95


def calc_xp(reps: list[Rep]) -> int:
    total = 0
    for r in reps:
        total += XP_PER_REP_BASE
        if r.form_score >= 95:
            total += XP_PERFECT_BONUS
        elif r.form_score >= FORM_BONUS_THRESH:
            total += XP_FORM_BONUS
    return total


def calc_level(xp: int) -> int:
    # 0→1: 0 XP, each level needs 200 more XP than last
    # Level n requires n*(n-1)/2 * 100 XP total
    level = 1
    threshold = 0
    while xp >= threshold + level * 200:
        threshold += level * 200
        level += 1
    return level


class StartSessionRequest(BaseModel):
    exercise_key: str
    body_area: str


class RepRequest(BaseModel):
    rep_number:  int
    form_score:  float
    angles:      dict
    feedback:    list[str] = []


@router.post("/start")
async def start_session(
    body: StartSessionRequest,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    session = ExerciseSession(
        id=uuid.uuid4(),
        user_id=current_user["id"],
        exercise_key=body.exercise_key,
        body_area=body.body_area,
    )
    db.add(session)
    await db.commit()
    await db.refresh(session)
    return {"session_id": str(session.id)}


@router.post("/{session_id}/rep")
async def save_rep(
    session_id: str,
    body: RepRequest,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    result = await db.execute(
        select(ExerciseSession).where(ExerciseSession.id == session_id)
    )
    session = result.scalar_one_or_none()
    if not session:
        raise HTTPException(404, "Session not found")

    rep = Rep(
        id=uuid.uuid4(),
        session_id=session.id,
        rep_number=body.rep_number,
        form_score=body.form_score,
        angles=body.angles,
        feedback=body.feedback,
    )
    db.add(rep)
    await db.commit()

    # Real-time XP preview
    xp_this_rep = XP_PER_REP_BASE
    if body.form_score >= 95:
        xp_this_rep += XP_PERFECT_BONUS
    elif body.form_score >= FORM_BONUS_THRESH:
        xp_this_rep += XP_FORM_BONUS

    return {"rep_saved": True, "xp_preview": xp_this_rep,
            "message": "Perfect rep! 🎯" if body.form_score >= 95 else
                       "Good rep! 💪"    if body.form_score >= 80  else
                       "Keep going!"}


@router.post("/{session_id}/end")
async def end_session(
    session_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    result = await db.execute(
        select(ExerciseSession).where(ExerciseSession.id == session_id)
    )
    session = result.scalar_one_or_none()
    if not session:
        raise HTTPException(404, "Session not found")

    reps_result = await db.execute(
        select(Rep).where(Rep.session_id == session.id)
    )
    reps = reps_result.scalars().all()

    total_reps    = len(reps)
    avg_form      = sum(r.form_score for r in reps) / total_reps if total_reps else 0
    xp_earned     = calc_xp(reps)

    session.ended_at       = datetime.utcnow()
    session.total_reps     = total_reps
    session.avg_form_score = round(avg_form, 1)
    session.xp_earned      = xp_earned
    await db.flush()

    # Update user XP + level + streak
    user_result = await db.execute(select(User).where(User.id == current_user["id"]))
    user = user_result.scalar_one()
    user.xp    += xp_earned
    user.level  = calc_level(user.xp)
    user.last_active = datetime.utcnow()
    await db.commit()

    return {
        "session_id":     str(session.id),
        "total_reps":     total_reps,
        "avg_form_score": avg_form,
        "xp_earned":      xp_earned,
        "new_xp":         user.xp,
        "new_level":      user.level,
    }


@router.get("/{session_id}")
async def get_session(
    session_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    result = await db.execute(
        select(ExerciseSession).where(ExerciseSession.id == session_id)
    )
    s = result.scalar_one_or_none()
    if not s:
        raise HTTPException(404, "Session not found")
    return s


# ─── WebSocket endpoint ──────────────────────────────────────────────────────
# The local depth-camera bridge connects here and streams rep data.
# The frontend also connects here to receive live feedback.

class ConnectionManager:
    def __init__(self):
        self.sessions: dict[str, list[WebSocket]] = {}

    async def connect(self, session_id: str, ws: WebSocket):
        await ws.accept()
        self.sessions.setdefault(session_id, []).append(ws)

    def disconnect(self, session_id: str, ws: WebSocket):
        if session_id in self.sessions:
            self.sessions[session_id].remove(ws)

    async def broadcast(self, session_id: str, message: dict):
        for ws in self.sessions.get(session_id, []):
            try:
                await ws.send_json(message)
            except Exception:
                pass


manager = ConnectionManager()


@router.websocket("/ws/{session_id}")
async def session_ws(session_id: str, websocket: WebSocket):
    """
    Both the CV bridge and the browser connect here.
    Bridge sends:  { type: "rep_data", rep_number, form_score, angles, feedback }
    Bridge sends:  { type: "frame_data", skeleton_points, depth_map_thumb }
    Server relays to all connected clients (the browser tab).
    """
    await manager.connect(session_id, websocket)
    try:
        while True:
            data = await websocket.receive_json()
            await manager.broadcast(session_id, data)
    except WebSocketDisconnect:
        manager.disconnect(session_id, websocket)

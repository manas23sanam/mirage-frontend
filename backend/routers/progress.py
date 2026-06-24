from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from core.database import get_db
from core.auth import get_current_user
from models.session import ExerciseSession, Rep
from models.user import User
from datetime import datetime, timedelta

router = APIRouter()


@router.get("/summary")
async def get_summary(
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Dashboard summary stats."""
    user_id = current_user["id"]
    week_ago = datetime.utcnow() - timedelta(days=7)

    # Sessions this week
    sessions_result = await db.execute(
        select(ExerciseSession).where(
            ExerciseSession.user_id == user_id,
            ExerciseSession.started_at >= week_ago,
            ExerciseSession.ended_at.isnot(None),
        )
    )
    sessions = sessions_result.scalars().all()

    total_reps   = sum(s.total_reps for s in sessions)
    avg_form     = (sum(s.avg_form_score for s in sessions) / len(sessions)
                    if sessions else 0)
    xp_this_week = sum(s.xp_earned for s in sessions)

    # User level/xp
    user_result = await db.execute(select(User).where(User.id == user_id))
    user = user_result.scalar_one()

    # Per-day rep counts for the week chart (Mon–Sun)
    day_counts = {}
    for s in sessions:
        day = s.started_at.strftime("%a")
        day_counts[day] = day_counts.get(day, 0) + s.total_reps

    return {
        "total_reps_week":  total_reps,
        "avg_form_score":   round(avg_form, 1),
        "xp_this_week":     xp_this_week,
        "total_xp":         user.xp,
        "level":            user.level,
        "streak_days":      user.streak_days,
        "day_chart":        day_counts,
        "sessions_count":   len(sessions),
    }


@router.get("/history")
async def get_history(
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Per-exercise history for the Progress page."""
    user_id = current_user["id"]

    result = await db.execute(
        select(
            ExerciseSession.exercise_key,
            func.count(ExerciseSession.id).label("session_count"),
            func.avg(ExerciseSession.avg_form_score).label("avg_form"),
            func.sum(ExerciseSession.total_reps).label("total_reps"),
            func.sum(ExerciseSession.xp_earned).label("total_xp"),
        )
        .where(
            ExerciseSession.user_id == user_id,
            ExerciseSession.ended_at.isnot(None),
        )
        .group_by(ExerciseSession.exercise_key)
    )
    rows = result.all()

    return [
        {
            "exercise_key":   r.exercise_key,
            "session_count":  r.session_count,
            "avg_form_score": round(r.avg_form or 0, 1),
            "total_reps":     r.total_reps or 0,
            "total_xp":       r.total_xp or 0,
        }
        for r in rows
    ]

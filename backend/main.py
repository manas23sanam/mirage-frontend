"""
Mirage Backend — FastAPI
Handles auth, sessions, progress tracking, and WebSocket relay
from the local depth-camera Python bridge.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import auth, sessions, progress, exercises
from core.database import create_tables

app = FastAPI(title="Mirage API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup():
    await create_tables()

app.include_router(auth.router,      prefix="/api/auth",      tags=["auth"])
app.include_router(exercises.router, prefix="/api/exercises", tags=["exercises"])
app.include_router(sessions.router,  prefix="/api/sessions",  tags=["sessions"])
app.include_router(progress.router,  prefix="/api/progress",  tags=["progress"])

@app.get("/api/health")
async def health():
    return {"status": "ok", "service": "mirage-api"}

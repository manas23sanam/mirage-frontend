from fastapi import APIRouter
from typing import Optional

router = APIRouter()

# Static exercise catalogue — extend as you add more exercises
EXERCISES = [
    {
        "key": "upper_trapezius_stretch",
        "name": "Upper Trapezius Stretch",
        "body_area": "neck",
        "category": "Neck rehab",
        "sets": 3,
        "reps": None,
        "hold_seconds": 30,
        "description": "Gently stretches the upper trapezius and cervical muscles. "
                        "Tilt your head to one side, hold, then switch.",
        "tracked_angles": ["neck_lateral_flexion"],
        "depth_features": ["head_tilt_angle", "hold_duration"],
        "clinical_tags": ["cervical", "trapezius", "neck pain", "stretch"],
        "video_duration": "1:55",
        "difficulty": "beginner",
    },
    {
        "key": "shoulder_circle",
        "name": "Shoulder Circle",
        "body_area": "shoulder",
        "category": "Shoulder rehab",
        "sets": 2,
        "reps": 10,
        "hold_seconds": None,
        "description": "Full-range shoulder circumduction to restore mobility. "
                        "Perform slow circles in both directions.",
        "tracked_angles": ["shoulder_elevation", "shoulder_rotation", "arc_radius"],
        "depth_features": ["arm_arc_completeness", "speed_consistency", "bilateral_symmetry"],
        "clinical_tags": ["rotator cuff", "mobility", "shoulder rehab"],
        "video_duration": "1:30",
        "difficulty": "beginner",
    },
    {
        "key": "pendulum_shoulder",
        "name": "Pendulum Shoulder",
        "body_area": "shoulder",
        "category": "Shoulder rehab",
        "sets": 2,
        "reps": 20,
        "hold_seconds": None,
        "description": "Passive pendulum motion using gravity to gently mobilise "
                        "the glenohumeral joint. Ideal post-surgery.",
        "tracked_angles": ["swing_arc_radius", "elbow_lock"],
        "depth_features": ["swing_radius", "rhythm", "elbow_extension"],
        "clinical_tags": ["passive motion", "post-surgery", "glenohumeral"],
        "video_duration": "2:05",
        "difficulty": "beginner",
    },
    {
        "key": "mini_squat",
        "name": "Mini Squat",
        "body_area": "hip",
        "category": "Hip & knee rehab",
        "sets": 3,
        "reps": 12,
        "hold_seconds": None,
        "description": "Partial squat to 30–40° knee flexion strengthening quads "
                        "without joint overload. Perfect for OA rehab.",
        "tracked_angles": ["knee_angle", "hip_angle", "trunk_lean"],
        "depth_features": ["knee_flexion_depth", "weight_distribution", "lateral_shift"],
        "clinical_tags": ["knee", "quad strength", "OA rehab", "functional"],
        "video_duration": "2:14",
        "difficulty": "beginner",
    },
    {
        "key": "sit_to_stand",
        "name": "Sit to Stand",
        "body_area": "hip",
        "category": "Neurological rehab",
        "sets": 3,
        "reps": 10,
        "hold_seconds": None,
        "description": "Functional transfer exercise critical for neurological "
                        "rehab. Monitors torso lean, timing, and arm assist.",
        "tracked_angles": ["torso_lean", "knee_angle", "hip_extension"],
        "depth_features": ["seat_lift_timing", "arm_assist_detection", "cog_trajectory"],
        "clinical_tags": ["neurological", "balance", "functional", "transfer"],
        "video_duration": "1:48",
        "difficulty": "intermediate",
    },
]


@router.get("/")
async def list_exercises(body_area: Optional[str] = None):
    if body_area:
        return [e for e in EXERCISES if e["body_area"] == body_area]
    return EXERCISES


@router.get("/areas")
async def list_areas():
    return [
        {"key": "neck",     "label": "Neck",             "icon": "🦴",
         "tag": "Neck rehab",    "color": "amber",
         "count": sum(1 for e in EXERCISES if e["body_area"] == "neck")},
        {"key": "shoulder", "label": "Shoulder",         "icon": "💪",
         "tag": "Shoulder rehab","color": "teal",
         "count": sum(1 for e in EXERCISES if e["body_area"] == "shoulder")},
        {"key": "hip",      "label": "Hip & Lower limb", "icon": "🦵",
         "tag": "Neuro rehab",   "color": "purple",
         "count": sum(1 for e in EXERCISES if e["body_area"] == "hip")},
    ]


@router.get("/{key}")
async def get_exercise(key: str):
    for e in EXERCISES:
        if e["key"] == key:
            return e
    from fastapi import HTTPException
    raise HTTPException(status_code=404, detail="Exercise not found")

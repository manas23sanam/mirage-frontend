"""
Mirage Camera Bridge
====================
Runs locally on the user's machine alongside their Intel RealSense D435.
Reads depth + RGB frames → runs MediaPipe pose → extracts angles →
streams real-time feedback to the Mirage backend WebSocket.

Usage:
    python camera_bridge.py --session_id <UUID> --exercise mini_squat --token <JWT>

Install deps:
    pip install pyrealsense2 mediapipe opencv-python websockets numpy
"""

import argparse
import asyncio
import json
import math
import time
import cv2
import numpy as np
import mediapipe as mp
import pyrealsense2 as rs
import websockets


# ─── Argument parsing ────────────────────────────────────────────────────────

parser = argparse.ArgumentParser()
parser.add_argument("--session_id", required=True)
parser.add_argument("--exercise",   required=True,
                    choices=["mini_squat","sit_to_stand","shoulder_circle",
                             "pendulum_shoulder","upper_trapezius_stretch"])
parser.add_argument("--token",      required=True, help="JWT from login")
parser.add_argument("--server",     default="ws://localhost:8000",
                    help="Mirage backend WebSocket base URL")
parser.add_argument("--show_cv",    action="store_true",
                    help="Show OpenCV preview window (useful during development)")
args = parser.parse_args()

WS_URL = f"{args.server}/api/sessions/ws/{args.session_id}"


# ─── MediaPipe setup ─────────────────────────────────────────────────────────

mp_pose    = mp.solutions.pose
mp_drawing = mp.solutions.drawing_utils
pose       = mp_pose.Pose(
    model_complexity=1,
    min_detection_confidence=0.6,
    min_tracking_confidence=0.6,
)

LM = mp_pose.PoseLandmark  # shorthand


# ─── Angle utilities ─────────────────────────────────────────────────────────

def angle_3pts(a, b, c) -> float:
    """Angle at point B formed by A–B–C, in degrees."""
    a, b, c = np.array(a), np.array(b), np.array(c)
    ba = a - b
    bc = c - b
    cos_angle = np.dot(ba, bc) / (np.linalg.norm(ba) * np.linalg.norm(bc) + 1e-6)
    return float(np.degrees(np.arccos(np.clip(cos_angle, -1.0, 1.0))))


def lm_xyz(landmarks, idx) -> tuple:
    lm = landmarks[idx]
    return (lm.x, lm.y, lm.z)


# ─── Per-exercise angle extractors ───────────────────────────────────────────

def extract_mini_squat(lms) -> dict:
    """
    Primary metric: knee flexion angle (hip–knee–ankle).
    Secondary: trunk lean, lateral knee shift.
    Target range: 130–160° (partial squat, not full depth).
    """
    # Left side
    l_hip   = lm_xyz(lms, LM.LEFT_HIP)
    l_knee  = lm_xyz(lms, LM.LEFT_KNEE)
    l_ankle = lm_xyz(lms, LM.LEFT_ANKLE)
    # Right side
    r_hip   = lm_xyz(lms, LM.RIGHT_HIP)
    r_knee  = lm_xyz(lms, LM.RIGHT_KNEE)
    r_ankle = lm_xyz(lms, LM.RIGHT_ANKLE)
    # Trunk
    l_shoulder = lm_xyz(lms, LM.LEFT_SHOULDER)

    l_knee_angle = angle_3pts(l_hip, l_knee, l_ankle)
    r_knee_angle = angle_3pts(r_hip, r_knee, r_ankle)
    trunk_angle  = angle_3pts(l_shoulder, l_hip, l_knee)

    return {
        "left_knee":  round(l_knee_angle, 1),
        "right_knee": round(r_knee_angle, 1),
        "trunk_lean": round(trunk_angle, 1),
    }


def extract_sit_to_stand(lms) -> dict:
    l_hip      = lm_xyz(lms, LM.LEFT_HIP)
    l_knee     = lm_xyz(lms, LM.LEFT_KNEE)
    l_ankle    = lm_xyz(lms, LM.LEFT_ANKLE)
    l_shoulder = lm_xyz(lms, LM.LEFT_SHOULDER)
    r_shoulder = lm_xyz(lms, LM.RIGHT_SHOULDER)

    knee_angle = angle_3pts(l_hip, l_knee, l_ankle)
    # Torso lean: shoulder–hip–knee
    torso_lean = angle_3pts(l_shoulder, l_hip, l_knee)
    # Hip height proxy: y-coordinate of hip landmark (normalised)
    hip_height = round(1.0 - l_hip[1], 3)  # invert: higher = more standing

    return {
        "knee_angle":  round(knee_angle, 1),
        "torso_lean":  round(torso_lean, 1),
        "hip_height":  hip_height,
    }


def extract_shoulder_circle(lms) -> dict:
    l_shoulder = lm_xyz(lms, LM.LEFT_SHOULDER)
    l_elbow    = lm_xyz(lms, LM.LEFT_ELBOW)
    l_wrist    = lm_xyz(lms, LM.LEFT_WRIST)
    r_shoulder = lm_xyz(lms, LM.RIGHT_SHOULDER)
    r_elbow    = lm_xyz(lms, LM.RIGHT_ELBOW)
    r_wrist    = lm_xyz(lms, LM.RIGHT_WRIST)

    l_elevation = angle_3pts(l_elbow, l_shoulder, r_shoulder)
    r_elevation = angle_3pts(r_elbow, r_shoulder, l_shoulder)
    l_elbow_ang = angle_3pts(l_shoulder, l_elbow, l_wrist)

    return {
        "left_elevation":  round(l_elevation, 1),
        "right_elevation": round(r_elevation, 1),
        "left_elbow":      round(l_elbow_ang, 1),
    }


def extract_pendulum(lms) -> dict:
    l_shoulder = lm_xyz(lms, LM.LEFT_SHOULDER)
    l_elbow    = lm_xyz(lms, LM.LEFT_ELBOW)
    l_wrist    = lm_xyz(lms, LM.LEFT_WRIST)

    # Swing arc: distance of wrist from shoulder in XY plane
    dx = l_wrist[0] - l_shoulder[0]
    dy = l_wrist[1] - l_shoulder[1]
    arc_radius = round(math.sqrt(dx**2 + dy**2), 3)
    elbow_angle = angle_3pts(l_shoulder, l_elbow, l_wrist)

    return {
        "arc_radius":   arc_radius,
        "elbow_angle":  round(elbow_angle, 1),
    }


def extract_upper_trapezius(lms) -> dict:
    nose       = lm_xyz(lms, LM.NOSE)
    l_shoulder = lm_xyz(lms, LM.LEFT_SHOULDER)
    r_shoulder = lm_xyz(lms, LM.RIGHT_SHOULDER)
    l_ear      = lm_xyz(lms, LM.LEFT_EAR)
    r_ear      = lm_xyz(lms, LM.RIGHT_EAR)

    # Lateral neck flexion: angle of nose relative to shoulder line
    neck_tilt = angle_3pts(l_ear, nose, r_ear)
    # Shoulder level asymmetry
    shoulder_level = round(abs(l_shoulder[1] - r_shoulder[1]), 3)

    return {
        "neck_tilt":        round(neck_tilt, 1),
        "shoulder_level":   shoulder_level,
    }


EXTRACTORS = {
    "mini_squat":               extract_mini_squat,
    "sit_to_stand":             extract_sit_to_stand,
    "shoulder_circle":          extract_shoulder_circle,
    "pendulum_shoulder":        extract_pendulum,
    "upper_trapezius_stretch":  extract_upper_trapezius,
}


# ─── Form scoring ─────────────────────────────────────────────────────────────

def score_mini_squat(angles: dict) -> tuple[float, list[str]]:
    """Returns (form_score 0–100, feedback_list)."""
    feedback = []
    score = 100.0

    knee = angles.get("left_knee", 180)

    if knee > 165:
        score -= 30
        feedback.append("Bend your knees more — aim for 130–160°")
    elif knee < 110:
        score -= 25
        feedback.append("You're going too deep — reduce squat depth")
    elif 130 <= knee <= 155:
        feedback.append("Knee angle perfect ✓")

    trunk = angles.get("trunk_lean", 90)
    if trunk < 60:
        score -= 15
        feedback.append("Lean slightly forward from hips")
    elif trunk > 100:
        score -= 10
        feedback.append("Don't lean back — keep torso upright")

    return (max(0, min(100, score)), feedback)


def score_shoulder_circle(angles: dict) -> tuple[float, list[str]]:
    feedback = []
    score = 100.0
    elev = angles.get("left_elevation", 90)
    if elev < 30:
        score -= 20
        feedback.append("Raise arm higher for full arc")
    elif elev > 150:
        score -= 10
        feedback.append("Slow down — control the movement")
    else:
        feedback.append("Good arc range ✓")
    return (max(0, min(100, score)), feedback)


def score_pendulum(angles: dict) -> tuple[float, list[str]]:
    feedback = []
    score = 100.0
    radius = angles.get("arc_radius", 0)
    elbow  = angles.get("elbow_angle", 180)
    if radius < 0.05:
        score -= 30
        feedback.append("Increase swing arc — let gravity do the work")
    if elbow < 150:
        score -= 20
        feedback.append("Keep elbow relaxed and extended")
    else:
        feedback.append("Pendulum motion looks good ✓")
    return (max(0, min(100, score)), feedback)


def score_sit_to_stand(angles: dict) -> tuple[float, list[str]]:
    feedback = []
    score = 100.0
    torso = angles.get("torso_lean", 90)
    if torso > 80:
        score -= 20
        feedback.append("Lean forward more at the start of the movement")
    hip_h = angles.get("hip_height", 0)
    if hip_h < 0.6:
        score -= 15
        feedback.append("Push up fully — complete the stand")
    else:
        feedback.append("Good upright posture ✓")
    return (max(0, min(100, score)), feedback)


def score_upper_trapezius(angles: dict) -> tuple[float, list[str]]:
    feedback = []
    score = 100.0
    tilt = angles.get("neck_tilt", 90)
    if tilt > 160:
        score -= 20
        feedback.append("Increase neck tilt for a deeper stretch")
    elif tilt < 120:
        score -= 10
        feedback.append("Don't over-stretch — stay comfortable")
    else:
        feedback.append("Stretch depth looks good ✓")
    shoulder_diff = angles.get("shoulder_level", 0)
    if shoulder_diff > 0.05:
        score -= 10
        feedback.append("Keep both shoulders level and relaxed")
    return (max(0, min(100, score)), feedback)


SCORERS = {
    "mini_squat":               score_mini_squat,
    "sit_to_stand":             score_sit_to_stand,
    "shoulder_circle":          score_shoulder_circle,
    "pendulum_shoulder":        score_pendulum,
    "upper_trapezius_stretch":  score_upper_trapezius,
}


# ─── Rep detection (state machine) ───────────────────────────────────────────

class RepDetector:
    """
    Simple threshold-based rep counter.
    For each exercise, tracks one primary angle going below then above a threshold.
    Extend with per-exercise logic as needed.
    """
    def __init__(self, exercise: str):
        self.exercise = exercise
        self.rep_count = 0
        self.state = "up"          # up | down
        self.rep_angles: list[dict] = []
        self.DOWN_THRESH = {
            "mini_squat":              155,   # knee < 155 → in rep
            "sit_to_stand":            130,   # knee < 130 → sitting
            "shoulder_circle":          60,   # elevation > 60 → in arc
            "pendulum_shoulder":       0.08,  # arc_radius > 0.08 → swinging
            "upper_trapezius_stretch": 145,   # neck_tilt < 145 → in stretch
        }

    def primary_angle(self, angles: dict) -> float:
        e = self.exercise
        if e == "mini_squat":             return angles.get("left_knee", 180)
        if e == "sit_to_stand":           return angles.get("knee_angle", 180)
        if e == "shoulder_circle":        return angles.get("left_elevation", 0)
        if e == "pendulum_shoulder":      return angles.get("arc_radius", 0)
        if e == "upper_trapezius_stretch":return angles.get("neck_tilt", 180)
        return 0

    def update(self, angles: dict) -> bool:
        """Returns True when a rep is completed."""
        val = self.primary_angle(angles)
        thresh = self.DOWN_THRESH.get(self.exercise, 155)

        if self.exercise in ("pendulum_shoulder",):
            # For pendulum: rep = full swing cycle
            if self.state == "up" and val > thresh:
                self.state = "down"
            elif self.state == "down" and val <= thresh * 0.5:
                self.state = "up"
                self.rep_count += 1
                return True
        else:
            # For angle-based: rep = go below thresh then come back up
            if self.state == "up" and val < thresh:
                self.state = "down"
            elif self.state == "down" and val >= thresh:
                self.state = "up"
                self.rep_count += 1
                return True
        return False


# ─── Main async loop ──────────────────────────────────────────────────────────

async def run(session_id: str, exercise: str, token: str, ws_url: str, show_cv: bool):
    # RealSense pipeline
    pipeline = rs.pipeline()
    config   = rs.config()
    config.enable_stream(rs.stream.depth, 640, 480, rs.format.z16,  30)
    config.enable_stream(rs.stream.color, 640, 480, rs.format.bgr8, 30)
    align    = rs.align(rs.stream.color)
    pipeline.start(config)

    extractor = EXTRACTORS[exercise]
    scorer    = SCORERS[exercise]
    detector  = RepDetector(exercise)

    print(f"[Mirage Bridge] Connected. Exercise: {exercise} | Session: {session_id}")

    try:
        async with websockets.connect(
            ws_url,
            extra_headers={"Authorization": f"Bearer {token}"},
        ) as ws:
            print(f"[Mirage Bridge] WebSocket connected → {ws_url}")

            while True:
                frames = pipeline.wait_for_frames()
                aligned = align.process(frames)
                color_frame = aligned.get_color_frame()
                depth_frame = aligned.get_depth_frame()
                if not color_frame or not depth_frame:
                    continue

                color_image = np.asanyarray(color_frame.get_data())
                rgb_image   = cv2.cvtColor(color_image, cv2.COLOR_BGR2RGB)

                results = pose.process(rgb_image)
                if not results.pose_landmarks:
                    continue

                lms    = results.pose_landmarks.landmark
                angles = extractor(lms)

                # Back-project key landmark to 3D using depth
                # (example for left knee in mini_squat)
                lm_knee = lms[LM.LEFT_KNEE]
                px = int(lm_knee.x * 640)
                py = int(lm_knee.y * 480)
                depth_m = depth_frame.get_distance(
                    max(0, min(639, px)), max(0, min(479, py))
                )
                angles["depth_m"] = round(depth_m, 3)

                form_score, feedback = scorer(angles)
                rep_completed = detector.update(angles)

                payload: dict = {
                    "type":       "frame_data",
                    "angles":     angles,
                    "form_score": round(form_score, 1),
                    "feedback":   feedback,
                    "rep_count":  detector.rep_count,
                    "timestamp":  time.time(),
                }

                if rep_completed:
                    payload["type"] = "rep_data"
                    payload["rep_number"] = detector.rep_count
                    print(f"[Rep {detector.rep_count}] score={form_score:.0f} "
                          f"angles={angles} feedback={feedback}")

                await ws.send(json.dumps(payload))

                if show_cv:
                    mp_drawing.draw_landmarks(
                        color_image,
                        results.pose_landmarks,
                        mp_pose.POSE_CONNECTIONS,
                    )
                    cv2.putText(color_image,
                                f"Reps: {detector.rep_count}  Form: {form_score:.0f}%",
                                (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0,255,0), 2)
                    cv2.imshow("Mirage Bridge Preview", color_image)
                    if cv2.waitKey(1) & 0xFF == ord("q"):
                        break

    finally:
        pipeline.stop()
        if show_cv:
            cv2.destroyAllWindows()
        print("[Mirage Bridge] Stopped.")


if __name__ == "__main__":
    asyncio.run(run(
        session_id=args.session_id,
        exercise=args.exercise,
        token=args.token,
        ws_url=WS_URL,
        show_cv=args.show_cv,
    ))

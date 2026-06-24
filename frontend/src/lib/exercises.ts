export interface BodyArea {
  key: string;
  label: string;
  icon: string;
  tag: string;
  color: "purple" | "teal" | "amber";
  subtitle: string;
  description: string;
}

export interface Exercise {
  key: string;
  name: string;
  body_area: string;
  sets: number;
  reps: number | null;
  hold_seconds: number | null;
  description: string;
  clinical_tags: string[];
  video_duration: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  emoji: string;
  primary_metric: string;
}

export const BODY_AREAS: BodyArea[] = [
  {
    key:         "neck",
    label:       "Neck",
    icon:        "🦴",
    tag:         "Cervical rehab",
    color:       "amber",
    subtitle:    "Cervical & trapezius",
    description: "Targeted stretches for neck stiffness, trapezius tension, and cervical mobility.",
  },
  {
    key:         "shoulder",
    label:       "Shoulder",
    icon:        "💪",
    tag:         "Shoulder rehab",
    color:       "teal",
    subtitle:    "Mobility & rotation",
    description: "Exercises to restore shoulder range of motion, post-surgery recovery, and rotator cuff strengthening.",
  },
  {
    key:         "hip",
    label:       "Hip & Lower Limb",
    icon:        "🦵",
    tag:         "Neuro & ortho rehab",
    color:       "purple",
    subtitle:    "Strength & neurological",
    description: "Functional lower limb exercises for knee OA, quad strengthening, and neurological rehabilitation.",
  },
];

export const EXERCISES: Exercise[] = [
  {
    key:            "upper_trapezius_stretch",
    name:           "Upper Trapezius Stretch",
    body_area:      "neck",
    sets:           3,
    reps:           null,
    hold_seconds:   30,
    description:    "Gently tilts the head to one side to stretch the upper trapezius and cervical muscles. Hold each side, then switch.",
    clinical_tags:  ["Cervical", "Stretch", "Neck pain"],
    video_duration: "1:55",
    difficulty:     "beginner",
    emoji:          "🏋️",
    primary_metric: "Neck tilt angle",
  },
  {
    key:            "shoulder_circle",
    name:           "Shoulder Circle",
    body_area:      "shoulder",
    sets:           2,
    reps:           10,
    hold_seconds:   null,
    description:    "Full-range shoulder circumduction in both directions to restore mobility and warm up the rotator cuff.",
    clinical_tags:  ["Rotator cuff", "Mobility", "Warm-up"],
    video_duration: "1:30",
    difficulty:     "beginner",
    emoji:          "🔄",
    primary_metric: "Shoulder elevation arc",
  },
  {
    key:            "pendulum_shoulder",
    name:           "Pendulum Shoulder",
    body_area:      "shoulder",
    sets:           2,
    reps:           20,
    hold_seconds:   null,
    description:    "Passive pendulum motion using gravity to gently mobilise the glenohumeral joint. Ideal after shoulder surgery.",
    clinical_tags:  ["Passive motion", "Post-surgery", "Glenohumeral"],
    video_duration: "2:05",
    difficulty:     "beginner",
    emoji:          "🌀",
    primary_metric: "Swing arc radius",
  },
  {
    key:            "mini_squat",
    name:           "Mini Squat",
    body_area:      "hip",
    sets:           3,
    reps:           12,
    hold_seconds:   null,
    description:    "Partial squat to 30–40° knee flexion to strengthen quadriceps without overloading the joint. Core exercise for OA rehabilitation.",
    clinical_tags:  ["Knee", "Quad strength", "OA rehab", "Functional"],
    video_duration: "2:14",
    difficulty:     "beginner",
    emoji:          "🏃",
    primary_metric: "Knee flexion angle",
  },
  {
    key:            "sit_to_stand",
    name:           "Sit to Stand",
    body_area:      "hip",
    sets:           3,
    reps:           10,
    hold_seconds:   null,
    description:    "Functional transfer exercise essential for neurological rehab. Monitors torso lean, timing, and arm-assist patterns.",
    clinical_tags:  ["Neurological", "Balance", "Functional", "Transfer"],
    video_duration: "1:48",
    difficulty:     "intermediate",
    emoji:          "🪑",
    primary_metric: "Hip height trajectory",
  },
];

export const EXERCISES_BY_AREA: Record<string, Exercise[]> = {
  neck:     EXERCISES.filter((e) => e.body_area === "neck"),
  shoulder: EXERCISES.filter((e) => e.body_area === "shoulder"),
  hip:      EXERCISES.filter((e) => e.body_area === "hip"),
};

export const AREA_COLORS: Record<string, { bg: string; border: string; text: string; tag: string }> = {
  amber: {
    bg:     "rgba(245,158,11,0.08)",
    border: "rgba(245,158,11,0.2)",
    text:   "#f59e0b",
    tag:    "rgba(245,158,11,0.12)",
  },
  teal: {
    bg:     "rgba(20,184,166,0.08)",
    border: "rgba(20,184,166,0.2)",
    text:   "#14b8a6",
    tag:    "rgba(20,184,166,0.12)",
  },
  purple: {
    bg:     "rgba(124,95,245,0.08)",
    border: "rgba(124,95,245,0.2)",
    text:   "#a78bfa",
    tag:    "rgba(124,95,245,0.12)",
  },
};

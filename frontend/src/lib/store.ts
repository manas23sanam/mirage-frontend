import { create } from "zustand";
import { persist } from "zustand/middleware";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface User {
  id: string;
  name: string;
  email: string;
  xp: number;
  level: number;
  streak_days: number;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  setAuth: (user: User, token: string) => void;
  clearAuth: () => void;
  updateUser: (patch: Partial<User>) => void;
}

export interface SessionState {
  activeSessionId: string | null;
  activeExercise: string | null;
  repCount: number;
  formScore: number;
  feedback: string[];
  angles: Record<string, number>;
  setSession: (id: string, exercise: string) => void;
  updateFrame: (data: FramePayload) => void;
  clearSession: () => void;
}

export interface FramePayload {
  type: "frame_data" | "rep_data";
  angles: Record<string, number>;
  form_score: number;
  feedback: string[];
  rep_count: number;
}

// ─── Auth store (persisted) ───────────────────────────────────────────────────

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user:  null,
      token: null,
      setAuth: (user, token) => set({ user, token }),
      clearAuth: () => set({ user: null, token: null }),
      updateUser: (patch) =>
        set((s) => ({ user: s.user ? { ...s.user, ...patch } : null })),
    }),
    { name: "mirage-auth" }
  )
);

// ─── Live session store (in-memory) ──────────────────────────────────────────

export const useSessionStore = create<SessionState>()((set) => ({
  activeSessionId: null,
  activeExercise:  null,
  repCount:        0,
  formScore:       0,
  feedback:        [],
  angles:          {},

  setSession: (id, exercise) =>
    set({ activeSessionId: id, activeExercise: exercise, repCount: 0 }),

  updateFrame: (data) =>
    set({
      formScore: data.form_score,
      feedback:  data.feedback,
      angles:    data.angles,
      repCount:  data.rep_count,
    }),

  clearSession: () =>
    set({
      activeSessionId: null,
      activeExercise:  null,
      repCount:        0,
      formScore:       0,
      feedback:        [],
      angles:          {},
    }),
}));

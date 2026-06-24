import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000",
});

// Attach JWT on every request
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem("mirage-auth");
      if (raw) {
        const { state } = JSON.parse(raw);
        if (state?.token) {
          config.headers.Authorization = `Bearer ${state.token}`;
        }
      }
    } catch (_) {}
  }
  return config;
});

// ─── Auth ─────────────────────────────────────────────────────────────────────

export const authApi = {
  register: (name: string, email: string, password: string) =>
    api.post("/api/auth/register", { name, email, password }),
  login: (email: string, password: string) =>
    api.post("/api/auth/login", { email, password }),
};

// ─── Exercises ────────────────────────────────────────────────────────────────

export const exercisesApi = {
  list:    (bodyArea?: string) =>
    api.get("/api/exercises", { params: bodyArea ? { body_area: bodyArea } : {} }),
  areas:   () => api.get("/api/exercises/areas"),
  get:     (key: string) => api.get(`/api/exercises/${key}`),
};

// ─── Sessions ─────────────────────────────────────────────────────────────────

export const sessionsApi = {
  start:  (exercise_key: string, body_area: string) =>
    api.post("/api/sessions/start", { exercise_key, body_area }),
  saveRep: (sessionId: string, rep: object) =>
    api.post(`/api/sessions/${sessionId}/rep`, rep),
  end:    (sessionId: string) =>
    api.post(`/api/sessions/${sessionId}/end`),
};

// ─── Progress ─────────────────────────────────────────────────────────────────

export const progressApi = {
  summary: () => api.get("/api/progress/summary"),
  history: () => api.get("/api/progress/history"),
};

// ─── WebSocket factory ────────────────────────────────────────────────────────

export function createSessionWS(sessionId: string): WebSocket {
  const base = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000")
    .replace(/^http/, "ws");
  return new WebSocket(`${base}/api/sessions/ws/${sessionId}`);
}

export default api;

// API Client for TalentHub Pro
// Centralized API calls for all frontend components

const API_BASE = "/api";

interface ApiResponse<T> {
  ok: boolean;
  data?: T;
  message?: string;
  error?: string;
}

async function apiCall<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE}${endpoint}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || `API Error: ${response.status}`);
  }

  return response.json();
}

// ============ AUTH ENDPOINTS ============
export const auth = {
  register: (username: string, password: string, role: "candidate" | "recruiter" | "admin" = "candidate", email?: string) =>
    apiCall("/auth/register", {
      method: "POST",
      body: JSON.stringify({ username, password, email, role }),
    }),

  login: (username: string, password: string) =>
    apiCall("/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),

  logout: () =>
    apiCall("/auth/logout", {
      method: "POST",
    }),

  getMe: () => apiCall("/auth/me"),
};

// ============ JOB ENDPOINTS ============
export const jobs = {
  create: (jobData: {
    title: string;
    description: string;
    requiredSkills?: string[];
    location?: string;
    salary_min?: number;
    salary_max?: number;
    jobType?: string;
  }) =>
    apiCall("/jobs", {
      method: "POST",
      body: JSON.stringify(jobData),
    }),

  getAll: () => apiCall("/jobs"),

  getById: (id: string) => apiCall(`/jobs/${id}`),

  update: (id: string, jobData: any) =>
    apiCall(`/jobs/${id}`, {
      method: "PUT",
      body: JSON.stringify(jobData),
    }),

  getApplications: (jobId: string) =>
    apiCall(`/jobs/${jobId}/applications`),
};

// ============ CANDIDATE ENDPOINTS ============
export const candidates = {
  createOrUpdate: (candidateData: {
    firstName?: string;
    lastName?: string;
    bio?: string;
    location?: string;
    skills?: string[];
    experience?: number;
    headline?: string;
  }) =>
    apiCall("/candidates", {
      method: "POST",
      body: JSON.stringify(candidateData),
    }),

  getMe: () => apiCall("/candidates/me"),

  getById: (id: string) => apiCall(`/candidates/${id}`),
};

// ============ APPLICATION ENDPOINTS ============
export const applications = {
  create: (jobId: string, coverLetter?: string) =>
    apiCall("/applications", {
      method: "POST",
      body: JSON.stringify({ jobId, coverLetter }),
    }),

  getMyApplications: () => apiCall("/applications/me"),

  updateStatus: (applicationId: string, status: string) =>
    apiCall(`/applications/${applicationId}/status`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    }),
};

// ============ AI ENDPOINTS ============
export const ai = {
  chat: (message: string, context?: string) =>
    apiCall("/chat", {
      method: "POST",
      body: JSON.stringify({ message, context }),
    }),

  matchScore: (candidateSkills: string[], jobSkills: string[]) =>
    apiCall("/match/score", {
      method: "POST",
      body: JSON.stringify({ candidateSkills, jobSkills }),
    }),

  generateInterviewQuestions: (jobTitle: string, skills: string[]) =>
    apiCall("/interview/generate", {
      method: "POST",
      body: JSON.stringify({ jobTitle, skills }),
    }),

  getSkillRecommendations: (candidateSkills: string[], goal?: string) =>
    apiCall("/recommendations/skills", {
      method: "POST",
      body: JSON.stringify({ candidateSkills, goal }),
    }),
};

// ============ HEALTH CHECK ============
export const health = {
  checkDb: () => apiCall("/health/db"),
};

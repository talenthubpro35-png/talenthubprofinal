import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { isDatabaseAvailable } from "./db";
import { requireAuth, requireRole, attachUser } from "./auth";
import OpenAI from "openai";
import type { ChatCompletionMessageParam } from "openai/resources/chat/completions";
import { insertUserSchema, insertJobSchema, insertCandidateSchema, insertApplicationSchema } from "@shared/schema";
import { z } from "zod";
import type { Request, Response } from "express";
declare module "express-session" {
  interface SessionData {
    userId?: string;
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  const openaiApiKey = process.env.OPENAI_API_KEY;
  const openai = openaiApiKey ? new OpenAI({ apiKey: openaiApiKey }) : null;

  // Health check (no auth)
  app.get("/api/health/db", (_req, res) => {
    console.log("[route] GET /api/health/db");
    res.json({ database: isDatabaseAvailable() });
  });

  // ===== AUTH ROUTES ====

  app.post("/api/chat", async (req, res) => {
    try {
      const { message, context } = req.body || {};
      if (!message || typeof message !== "string") {
        res.status(400).json({ message: "invalid request" });
        return;
      }
      if (openai) {
        const messages: ChatCompletionMessageParam[] = [
          { role: "system", content: "You are an AI assistant for a recruitment platform. Be concise and helpful." },
          ...(context ? [{ role: "system", content: String(context) } as ChatCompletionMessageParam] : []),
          { role: "user", content: message },
        ];
        const completion = await openai.chat.completions.create({
          model: "gpt-4o-mini",
          messages,
          temperature: 0.7,
        });
        const reply = completion.choices[0]?.message?.content ?? "I can help with job search, resume tips, and interview prep.";
        res.json({ reply });
        return;
      }
      const lower = message.toLowerCase();
      let reply = "I can help with job search, resume tips, and interview prep.";
      if (lower.includes("job") || lower.includes("position")) reply = "I found roles matching your skills. Want to see details?";
      else if (lower.includes("resume") || lower.includes("cv")) reply = "I can generate a structured CV from your profile. Shall I proceed?";
      else if (lower.includes("interview")) reply = "I can generate practice interview questions tailored to your target role.";
      else if (lower.includes("skill")) reply = "Consider upskilling in cloud, data, and system design. I can share resources.";
      res.json({ reply });
    } catch (err) {
      res.status(500).json({ message: "chat error" });
    }
  });

  app.post("/api/auth/register", async (req: Request, res: Response) => {
    try {
      const body = req.body || {};
      const username = String(body.username || "").trim();
      const password = String(body.password || "").trim();
      const email = String(body.email || "").trim();
      const role = body.role || "candidate"; // Default to candidate if not specified

      const parsed = insertUserSchema.safeParse({ username, password, email, role });
      if (!parsed.success) {
        res.status(400).json({ message: "invalid request" });
        return;
      }

      const existing = await storage.getUserByUsername(username);
      if (existing) {
        res.status(409).json({ message: "user exists" });
        return;
      }

      const user = await storage.createUser(parsed.data);
      req.session.userId = user.id;
      res.json({ id: user.id, username: user.username, role: user.role });
    } catch {
      res.status(500).json({ message: "register error" });
    }
  });

  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const body = req.body || {};
      const username = String(body.username || "").trim();
      const password = String(body.password || "").trim();
      const user = await storage.getUserByUsername(username);
      if (!user || user.password !== password) {
        res.status(401).json({ message: "invalid credentials" });
        return;
      }
      req.session.userId = user.id;
      res.json({ id: user.id, username: user.username, role: user.role });
    } catch {
      res.status(500).json({ message: "login error" });
    }
  });

  app.get("/api/auth/me", async (req: Request, res: Response) => {
    try {
      const id = req.session.userId;
      if (!id) {
        res.status(401).json({ message: "unauthorized" });
        return;
      }
      const user = await storage.getUser(id);
      if (!user) {
        res.status(401).json({ message: "unauthorized" });
        return;
      }
      res.json({ id: user.id, username: user.username, role: user.role });
    } catch {
      res.status(500).json({ message: "me error" });
    }
  });

  app.post("/api/auth/logout", async (req: Request, res: Response) => {
    req.session.destroy(() => {
      res.json({ ok: true });
    });
  });

  app.post("/api/match/score", async (req, res) => {
    try {
      const { candidateSkills, jobSkills } = req.body || {};
      const cand = Array.isArray(candidateSkills) ? candidateSkills.map(String) : [];
      const job = Array.isArray(jobSkills) ? jobSkills.map(String) : [];
      if (job.length === 0) {
        res.status(400).json({ message: "jobSkills required" });
        return;
      }
      const setCand = new Set(cand.map((s) => s.toLowerCase()));
      const matchedSkills = job.map((s) => ({ skill: s, matched: setCand.has(s.toLowerCase()) }));
      const matchedCount = matchedSkills.filter((s) => s.matched).length;
      const score = Math.round((matchedCount / job.length) * 100);
      res.json({ score, matchedSkills });
    } catch (err) {
      res.status(500).json({ message: "match error" });
    }
  });

  app.post("/api/interview/generate", async (req, res) => {
    try {
      const { jobTitle, skills } = req.body || {};
      const base = String(jobTitle || "Software Engineer");
      const ks = Array.isArray(skills) ? skills.map(String) : [];
      const seed = [
        { question: `Explain how you would design a scalable ${base} system.`, category: "technical", difficulty: "hard" },
        { question: `Describe a challenge you faced and how you resolved it.`, category: "behavioral", difficulty: "medium" },
        { question: `How would you optimize performance in a ${base} application?`, category: "technical", difficulty: "medium" },
        { question: `Tell me about a time you influenced a team decision.`, category: "behavioral", difficulty: "easy" },
        { question: `Given a priority conflict, how do you proceed?`, category: "situational", difficulty: "medium" },
        { question: `What trade-offs do you consider when choosing ${ks[0] || "a technology"}?`, category: "technical", difficulty: "easy" },
      ];
      const questions = seed.map((q, i) => ({ id: String(i + 1), ...q }));
      res.json({ jobTitle: base, questions });
    } catch (err) {
      res.status(500).json({ message: "interview error" });
    }
  });

  app.post("/api/recommendations/skills", async (req, res) => {
    try {
      const { candidateSkills, goal } = req.body || {};
      const owned = Array.isArray(candidateSkills) ? candidateSkills.map(String) : [];
      const recs = [
        { id: "aws", skill: "AWS", relevance: 88, demandTrend: "rising", category: "Cloud", resources: [{ title: "AWS Skill Builder", url: "https://skillbuilder.aws" }] },
        { id: "sys-design", skill: "System Design", relevance: 82, demandTrend: "rising", category: "Architecture", resources: [{ title: "Grokking System Design", url: "https://www.designgurus.io" }] },
        { id: "ml-basics", skill: "ML Basics", relevance: 64, demandTrend: "stable", category: "AI/ML", resources: [{ title: "Machine Learning Crash Course", url: "https://developers.google.com/machine-learning/crash-course" }] },
      ];
      const filtered = recs.filter((r) => !owned.map((s) => s.toLowerCase()).includes(r.skill.toLowerCase()));
      res.json({ basedOn: String(goal || "career growth"), recommendations: filtered });
    } catch (err) {
      res.status(500).json({ message: "recommendations error" });
    }
  });

  app.post("/api/availability", async (req, res) => {
    try {
      const availability = req.body || {};
      if (!availability) {
        res.status(400).json({ message: "invalid request" });
        return;
      }
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ message: "availability error" });
    }
  });

  // ============ JOB MANAGEMENT ENDPOINTS ============
  app.post("/api/jobs", requireRole(["recruiter"]), async (req: Request, res: Response) => {
    try {
      const userId = req.session.userId;
      if (!userId) {
        res.status(401).json({ message: "unauthorized" });
        return;
      }
      const body = req.body || {};
      const parsed = insertJobSchema.safeParse({ ...body, recruiterId: userId });
      if (!parsed.success) {
        res.status(400).json({ message: "invalid request", errors: parsed.error.flatten() });
        return;
      }
      const job = await storage.createJob(parsed.data);
      res.json(job);
    } catch (err) {
      res.status(500).json({ message: "job creation error" });
    }
  });

  app.get("/api/jobs", async (req: Request, res: Response) => {
    console.log("[route] GET /api/jobs - START");
    try {
      console.log("[route] GET /api/jobs - Calling storage.getAllJobs()");
      const jobs = await storage.getAllJobs();
      console.log("[route] GET /api/jobs - Got jobs, sending response");
      res.json(jobs);
    } catch (err) {
      console.error("[route] GET /api/jobs - ERROR:", err);
      res.status(500).json({ message: "fetch jobs error" });
    }
  });

  app.get("/api/jobs/:id", async (req: Request, res: Response) => {
    try {
      const job = await storage.getJob(req.params.id);
      if (!job) {
        res.status(404).json({ message: "job not found" });
        return;
      }
      res.json(job);
    } catch (err) {
      res.status(500).json({ message: "fetch job error" });
    }
  });

  app.put("/api/jobs/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const userId = req.session.userId;
      if (!userId) {
        res.status(401).json({ message: "unauthorized" });
        return;
      }
      const job = await storage.getJob(req.params.id);
      if (!job) {
        res.status(404).json({ message: "job not found" });
        return;
      }
      if (job.recruiterId !== userId) {
        res.status(403).json({ message: "forbidden" });
        return;
      }
      const updated = await storage.updateJob(req.params.id, req.body);
      res.json(updated);
    } catch (err) {
      res.status(500).json({ message: "update job error" });
    }
  });

  // ============ CANDIDATE PROFILE ENDPOINTS ============
  app.post("/api/candidates", requireAuth, async (req: Request, res: Response) => {
    try {
      const userId = req.session.userId;
      if (!userId) {
        res.status(401).json({ message: "unauthorized" });
        return;
      }
      const body = req.body || {};
      const parsed = insertCandidateSchema.safeParse({ ...body, userId });
      if (!parsed.success) {
        res.status(400).json({ message: "invalid request", errors: parsed.error.flatten() });
        return;
      }
      const candidate = await storage.createOrUpdateCandidate(parsed.data);
      res.json(candidate);
    } catch (err) {
      res.status(500).json({ message: "candidate creation error" });
    }
  });

  app.get("/api/candidates/me", requireAuth, async (req: Request, res: Response) => {
    try {
      const userId = req.session.userId;
      if (!userId) {
        res.status(401).json({ message: "unauthorized" });
        return;
      }
      const candidate = await storage.getCandidate(userId);
      if (!candidate) {
        res.status(404).json({ message: "candidate profile not found" });
        return;
      }
      res.json(candidate);
    } catch (err) {
      res.status(500).json({ message: "fetch candidate error" });
    }
  });

  app.get("/api/candidates/:id", async (req: Request, res: Response) => {
    try {
      const candidate = await storage.getCandidateById(req.params.id);
      if (!candidate) {
        res.status(404).json({ message: "candidate not found" });
        return;
      }
      res.json(candidate);
    } catch (err) {
      res.status(500).json({ message: "fetch candidate error" });
    }
  });

  // ============ APPLICATION ENDPOINTS ============
  app.post("/api/applications", requireAuth, async (req: Request, res: Response) => {
    try {
      const userId = req.session.userId;
      if (!userId) {
        res.status(401).json({ message: "unauthorized" });
        return;
      }
      const candidate = await storage.getCandidate(userId);
      if (!candidate) {
        res.status(400).json({ message: "candidate profile required" });
        return;
      }
      const body = req.body || {};
      const parsed = insertApplicationSchema.safeParse({ ...body, candidateId: candidate.id });
      if (!parsed.success) {
        res.status(400).json({ message: "invalid request", errors: parsed.error.flatten() });
        return;
      }
      const application = await storage.createApplication(parsed.data);
      res.json(application);
    } catch (err) {
      res.status(500).json({ message: "application error" });
    }
  });

  app.get("/api/applications/me", requireAuth, async (req: Request, res: Response) => {
    try {
      const userId = req.session.userId;
      if (!userId) {
        res.status(401).json({ message: "unauthorized" });
        return;
      }
      const candidate = await storage.getCandidate(userId);
      if (!candidate) {
        res.status(404).json({ message: "candidate not found" });
        return;
      }
      const applications = await storage.getApplicationsByCandidate(candidate.id);
      res.json(applications);
    } catch (err) {
      res.status(500).json({ message: "fetch applications error" });
    }
  });

  app.get("/api/jobs/:jobId/applications", requireRole(["recruiter"]), async (req: Request, res: Response) => {
    try {
      const userId = req.session.userId;
      if (!userId) {
        res.status(401).json({ message: "unauthorized" });
        return;
      }
      const job = await storage.getJob(req.params.jobId);
      if (!job) {
        res.status(404).json({ message: "job not found" });
        return;
      }
      if (job.recruiterId !== userId) {
        res.status(403).json({ message: "forbidden" });
        return;
      }
      const applications = await storage.getApplicationsByJob(req.params.jobId);
      res.json(applications);
    } catch (err) {
      res.status(500).json({ message: "fetch applications error" });
    }
  });

  app.put("/api/applications/:id/status", async (req: Request, res: Response) => {
    try {
      const userId = req.session.userId;
      if (!userId) {
        res.status(401).json({ message: "unauthorized" });
        return;
      }
      const { status } = req.body || {};
      if (!status) {
        res.status(400).json({ message: "status required" });
        return;
      }
      const application = await storage.getApplication(req.params.id);
      if (!application) {
        res.status(404).json({ message: "application not found" });
        return;
      }
      const job = await storage.getJob(application.jobId);
      if (!job || job.recruiterId !== userId) {
        res.status(403).json({ message: "forbidden" });
        return;
      }
      const updated = await storage.updateApplicationStatus(req.params.id, status);
      res.json(updated);
    } catch (err) {
      res.status(500).json({ message: "update application error" });
    }
  });

  return httpServer;
}

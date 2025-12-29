import { 
  type User, type InsertUser, users,
  type Candidate, type InsertCandidate, candidates,
  type Job, type InsertJob, jobs,
  type Application, type InsertApplication, applications,
} from "@shared/schema";
import { randomUUID } from "crypto";
import { db, isDatabaseAvailable } from "./db";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Candidate operations
  getCandidate(userId: string): Promise<Candidate | undefined>;
  createOrUpdateCandidate(candidate: InsertCandidate): Promise<Candidate>;
  getCandidateById(id: string): Promise<Candidate | undefined>;

  // Job operations
  getJob(id: string): Promise<Job | undefined>;
  getJobsByRecruiter(recruiterId: string): Promise<Job[]>;
  getAllJobs(): Promise<Job[]>;
  createJob(job: InsertJob): Promise<Job>;
  updateJob(id: string, job: Partial<InsertJob>): Promise<Job | undefined>;

  // Application operations
  getApplication(id: string): Promise<Application | undefined>;
  getApplicationsByCandidate(candidateId: string): Promise<Application[]>;
  getApplicationsByJob(jobId: string): Promise<Application[]>;
  createApplication(app: InsertApplication): Promise<Application>;
  updateApplicationStatus(id: string, status: string): Promise<Application | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private candidates: Map<string, Candidate>;
  private jobs: Map<string, Job>;
  private applications: Map<string, Application>;

  constructor() {
    this.users = new Map();
    this.candidates = new Map();
    this.jobs = new Map();
    this.applications = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(u => u.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      ...insertUser,
      id,
      role: insertUser.role || "candidate",
      email: insertUser.email || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async getCandidate(userId: string): Promise<Candidate | undefined> {
    return Array.from(this.candidates.values()).find(c => c.userId === userId);
  }

  async getCandidateById(id: string): Promise<Candidate | undefined> {
    return this.candidates.get(id);
  }

  async createOrUpdateCandidate(candidate: InsertCandidate): Promise<Candidate> {
    const existing = await this.getCandidate(candidate.userId);
    if (existing) {
      const updated: Candidate = {
        ...existing,
        ...candidate,
        updatedAt: new Date(),
      };
      this.candidates.set(existing.id, updated);
      return updated;
    }
    const id = randomUUID();
    const newCandidate: Candidate = {
      ...candidate,
      id,
      firstName: candidate.firstName || null,
      lastName: candidate.lastName || null,
      bio: candidate.bio || null,
      location: candidate.location || null,
      skills: candidate.skills || null,
      experience: candidate.experience || null,
      resume_url: null,
      headline: candidate.headline || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.candidates.set(id, newCandidate);
    return newCandidate;
  }

  async getJob(id: string): Promise<Job | undefined> {
    return this.jobs.get(id);
  }

  async getJobsByRecruiter(recruiterId: string): Promise<Job[]> {
    return Array.from(this.jobs.values()).filter(j => j.recruiterId === recruiterId);
  }

  async getAllJobs(): Promise<Job[]> {
    return Array.from(this.jobs.values()).filter(j => j.isActive);
  }

  async createJob(job: InsertJob): Promise<Job> {
    const id = randomUUID();
    const newJob: Job = {
      ...job,
      id,
      location: job.location || null,
      requiredSkills: job.requiredSkills || null,
      salary_min: job.salary_min || null,
      salary_max: job.salary_max || null,
      jobType: job.jobType || null,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.jobs.set(id, newJob);
    return newJob;
  }

  async updateJob(id: string, updates: Partial<InsertJob>): Promise<Job | undefined> {
    const job = this.jobs.get(id);
    if (!job) return undefined;
    const updated: Job = {
      ...job,
      ...updates,
      updatedAt: new Date(),
    };
    this.jobs.set(id, updated);
    return updated;
  }

  async getApplication(id: string): Promise<Application | undefined> {
    return this.applications.get(id);
  }

  async getApplicationsByCandidate(candidateId: string): Promise<Application[]> {
    return Array.from(this.applications.values()).filter(a => a.candidateId === candidateId);
  }

  async getApplicationsByJob(jobId: string): Promise<Application[]> {
    return Array.from(this.applications.values()).filter(a => a.jobId === jobId);
  }

  async createApplication(app: InsertApplication): Promise<Application> {
    const id = randomUUID();
    const newApp: Application = {
      ...app,
      id,
      status: "applied",
      coverLetter: app.coverLetter || null,
      matchScore: null,
      appliedAt: new Date(),
      updatedAt: new Date(),
    };
    this.applications.set(id, newApp);
    return newApp;
  }

  async updateApplicationStatus(id: string, status: string): Promise<Application | undefined> {
    const app = this.applications.get(id);
    if (!app) return undefined;
    const updated: Application = {
      ...app,
      status,
      updatedAt: new Date(),
    };
    this.applications.set(id, updated);
    return updated;
  }
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    console.log(`[db:query] getUser(${id}) - START`);
    try {
      if (!db) throw new Error("Database not available");
      const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
      console.log(`[db:query] getUser(${id}) - COMPLETE, found: ${result.length > 0}`);
      return result[0];
    } catch (err) {
      console.error(`[db:query] getUser(${id}) - ERROR:`, err);
      throw err;
    }
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    console.log(`[db:query] getUserByUsername(${username}) - START`);
    try {
      if (!db) throw new Error("Database not available");
      const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
      console.log(`[db:query] getUserByUsername(${username}) - COMPLETE, found: ${result.length > 0}`);
      return result[0];
    } catch (err) {
      console.error(`[db:query] getUserByUsername(${username}) - ERROR:`, err);
      throw err;
    }
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    console.log(`[db:query] createUser(${insertUser.username}) - START`);
    try {
      if (!db) throw new Error("Database not available");
      const result = await db.insert(users).values(insertUser).returning();
      console.log(`[db:query] createUser(${insertUser.username}) - COMPLETE`);
      return result[0];
    } catch (err) {
      console.error(`[db:query] createUser(${insertUser.username}) - ERROR:`, err);
      throw err;
    }
  }

  async getCandidate(userId: string): Promise<Candidate | undefined> {
    console.log(`[db:query] getCandidate(${userId}) - START`);
    try {
      if (!db) throw new Error("Database not available");
      const result = await db.select().from(candidates).where(eq(candidates.userId, userId)).limit(1);
      console.log(`[db:query] getCandidate(${userId}) - COMPLETE, found: ${result.length > 0}`);
      return result[0];
    } catch (err) {
      console.error(`[db:query] getCandidate(${userId}) - ERROR:`, err);
      throw err;
    }
  }

  async getCandidateById(id: string): Promise<Candidate | undefined> {
    console.log(`[db:query] getCandidateById(${id}) - START`);
    try {
      if (!db) throw new Error("Database not available");
      const result = await db.select().from(candidates).where(eq(candidates.id, id)).limit(1);
      console.log(`[db:query] getCandidateById(${id}) - COMPLETE, found: ${result.length > 0}`);
      return result[0];
    } catch (err) {
      console.error(`[db:query] getCandidateById(${id}) - ERROR:`, err);
      throw err;
    }
  }

  async createOrUpdateCandidate(candidate: InsertCandidate): Promise<Candidate> {
    if (!db) throw new Error("Database not available");
    const existing = await this.getCandidate(candidate.userId);
    if (existing) {
      const result = await db.update(candidates).set(candidate).where(eq(candidates.id, existing.id)).returning();
      return result[0];
    }
    const result = await db.insert(candidates).values(candidate).returning();
    return result[0];
  }

  async getJob(id: string): Promise<Job | undefined> {
    console.log(`[db:query] getJob(${id}) - START`);
    try {
      if (!db) throw new Error("Database not available");
      const result = await db.select().from(jobs).where(eq(jobs.id, id)).limit(1);
      console.log(`[db:query] getJob(${id}) - COMPLETE, found: ${result.length > 0}`);
      return result[0];
    } catch (err) {
      console.error(`[db:query] getJob(${id}) - ERROR:`, err);
      throw err;
    }
  }

  async getJobsByRecruiter(recruiterId: string): Promise<Job[]> {
    console.log(`[db:query] getJobsByRecruiter(${recruiterId}) - START`);
    try {
      if (!db) throw new Error("Database not available");
      const result = await db.select().from(jobs).where(eq(jobs.recruiterId, recruiterId));
      console.log(`[db:query] getJobsByRecruiter(${recruiterId}) - COMPLETE, found: ${result.length} jobs`);
      return result;
    } catch (err) {
      console.error(`[db:query] getJobsByRecruiter(${recruiterId}) - ERROR:`, err);
      throw err;
    }
  }

  async getAllJobs(): Promise<Job[]> {
    console.log(`[db:query] getAllJobs() - START`);
    try {
      if (!db) throw new Error("Database not available");
      console.log(`[db:query] getAllJobs() - DB instance exists, executing query...`);
      const result = await db.select().from(jobs).where(eq(jobs.isActive, true));
      console.log(`[db:query] getAllJobs() - COMPLETE, found: ${result.length} jobs`);
      return result;
    } catch (err) {
      console.error(`[db:query] getAllJobs() - ERROR:`, err);
      throw err;
    }
  }

  async createJob(job: InsertJob): Promise<Job> {
    console.log(`[db:query] createJob(${job.title}) - START`);
    try {
      if (!db) throw new Error("Database not available");
      const result = await db.insert(jobs).values(job).returning();
      console.log(`[db:query] createJob(${job.title}) - COMPLETE`);
      return result[0];
    } catch (err) {
      console.error(`[db:query] createJob(${job.title}) - ERROR:`, err);
      throw err;
    }
  }

  async updateJob(id: string, updates: Partial<InsertJob>): Promise<Job | undefined> {
    console.log(`[db:query] updateJob(${id}) - START`);
    try {
      if (!db) throw new Error("Database not available");
      const result = await db.update(jobs).set(updates).where(eq(jobs.id, id)).returning();
      console.log(`[db:query] updateJob(${id}) - COMPLETE`);
      return result[0];
    } catch (err) {
      console.error(`[db:query] updateJob(${id}) - ERROR:`, err);
      throw err;
    }
  }

  async getApplication(id: string): Promise<Application | undefined> {
    console.log(`[db:query] getApplication(${id}) - START`);
    try {
      if (!db) throw new Error("Database not available");
      const result = await db.select().from(applications).where(eq(applications.id, id)).limit(1);
      console.log(`[db:query] getApplication(${id}) - COMPLETE, found: ${result.length > 0}`);
      return result[0];
    } catch (err) {
      console.error(`[db:query] getApplication(${id}) - ERROR:`, err);
      throw err;
    }
  }

  async getApplicationsByCandidate(candidateId: string): Promise<Application[]> {
    console.log(`[db:query] getApplicationsByCandidate(${candidateId}) - START`);
    try {
      if (!db) throw new Error("Database not available");
      const result = await db.select().from(applications).where(eq(applications.candidateId, candidateId));
      console.log(`[db:query] getApplicationsByCandidate(${candidateId}) - COMPLETE, found: ${result.length}`);
      return result;
    } catch (err) {
      console.error(`[db:query] getApplicationsByCandidate(${candidateId}) - ERROR:`, err);
      throw err;
    }
  }

  async getApplicationsByJob(jobId: string): Promise<Application[]> {
    console.log(`[db:query] getApplicationsByJob(${jobId}) - START`);
    try {
      if (!db) throw new Error("Database not available");
      const result = await db.select().from(applications).where(eq(applications.jobId, jobId));
      console.log(`[db:query] getApplicationsByJob(${jobId}) - COMPLETE, found: ${result.length}`);
      return result;
    } catch (err) {
      console.error(`[db:query] getApplicationsByJob(${jobId}) - ERROR:`, err);
      throw err;
    }
  }

  async createApplication(app: InsertApplication): Promise<Application> {
    console.log(`[db:query] createApplication(jobId=${app.jobId}) - START`);
    try {
      if (!db) throw new Error("Database not available");
      const result = await db.insert(applications).values(app).returning();
      console.log(`[db:query] createApplication(jobId=${app.jobId}) - COMPLETE`);
      return result[0];
    } catch (err) {
      console.error(`[db:query] createApplication(jobId=${app.jobId}) - ERROR:`, err);
      throw err;
    }
  }

  async updateApplicationStatus(id: string, status: string): Promise<Application | undefined> {
    console.log(`[db:query] updateApplicationStatus(${id}, ${status}) - START`);
    try {
      if (!db) throw new Error("Database not available");
      const result = await db.update(applications).set({ status }).where(eq(applications.id, id)).returning();
      console.log(`[db:query] updateApplicationStatus(${id}, ${status}) - COMPLETE`);
      return result[0];
    } catch (err) {
      console.error(`[db:query] updateApplicationStatus(${id}, ${status}) - ERROR:`, err);
      throw err;
    }
  }
}

export const storage: IStorage = isDatabaseAvailable() 
  ? new DatabaseStorage() 
  : new MemStorage();

if (isDatabaseAvailable()) {
  console.log("[storage] Using PostgreSQL database");
} else {
  console.log("[storage] Using in-memory storage (data will be lost on restart)");
}

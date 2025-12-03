import { useState } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { StatCard } from "@/components/StatCard";
import { JobCard } from "@/components/JobCard";
import { ApplicationTracker } from "@/components/ApplicationTracker";
import { SkillRecommendations } from "@/components/SkillRecommendations";
import { ChatBot } from "@/components/ChatBot";
import { SearchBar } from "@/components/SearchBar";
import { Button } from "@/components/ui/button";
import { Bell, Briefcase, Eye, Target, TrendingUp } from "lucide-react";

// todo: remove mock functionality
const mockStats = [
  { title: "Applications", value: 12, icon: Briefcase, trend: { value: 20, isPositive: true } },
  { title: "Profile Views", value: 48, icon: Eye, trend: { value: 15, isPositive: true } },
  { title: "Match Score", value: "85%", icon: Target },
  { title: "Skill Rank", value: "Top 15%", icon: TrendingUp },
];

// todo: remove mock functionality
const mockJobs = [
  {
    id: "1",
    title: "Senior Frontend Developer",
    company: "TechCorp Inc.",
    location: "San Francisco, CA",
    salary: "$140k - $180k",
    type: "Full-time" as const,
    skills: ["React", "TypeScript", "Node.js", "GraphQL"],
    matchScore: 92,
    postedDate: "2 days ago",
  },
  {
    id: "2",
    title: "Full Stack Engineer",
    company: "StartupXYZ",
    location: "Remote",
    salary: "$120k - $160k",
    type: "Remote" as const,
    skills: ["React", "Python", "AWS", "PostgreSQL"],
    matchScore: 87,
    postedDate: "3 days ago",
  },
  {
    id: "3",
    title: "React Developer",
    company: "InnovateLabs",
    location: "New York, NY",
    salary: "$100k - $130k",
    type: "Full-time" as const,
    skills: ["React", "JavaScript", "CSS", "REST APIs"],
    matchScore: 78,
    postedDate: "1 week ago",
  },
];

// todo: remove mock functionality
const mockApplications = [
  { id: "1", jobTitle: "Senior Frontend Developer", company: "TechCorp Inc.", appliedDate: "Nov 28, 2024", status: "shortlisted" as const },
  { id: "2", jobTitle: "Full Stack Engineer", company: "StartupXYZ", appliedDate: "Nov 25, 2024", status: "reviewed" as const },
  { id: "3", jobTitle: "React Developer", company: "InnovateLabs", appliedDate: "Nov 20, 2024", status: "applied" as const },
];

// todo: remove mock functionality
const mockRecommendations = [
  { id: "1", skill: "GraphQL", relevance: 92, demandTrend: "rising" as const, category: "Backend", resources: [{ title: "Apollo Docs", url: "#" }] },
  { id: "2", skill: "AWS", relevance: 85, demandTrend: "rising" as const, category: "Cloud", resources: [{ title: "AWS Training", url: "#" }] },
  { id: "3", skill: "System Design", relevance: 78, demandTrend: "stable" as const, category: "Architecture" },
];

export function CandidateDashboard() {
  const [searchQuery, setSearchQuery] = useState("");

  const sidebarStyle = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={sidebarStyle as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar
          userRole="candidate"
          userName="Sarah Johnson"
          onLogout={() => console.log("Logging out...")}
        />
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between gap-4 border-b p-4">
            <div className="flex items-center gap-4">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
              <div className="hidden md:block flex-1 max-w-md">
                <SearchBar
                  placeholder="Search jobs, companies..."
                  onSearch={setSearchQuery}
                  showFilters={false}
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button size="icon" variant="ghost" data-testid="button-notifications">
                <Bell className="h-4 w-4" />
              </Button>
              <ThemeToggle />
            </div>
          </header>

          <main className="flex-1 overflow-auto p-6">
            <div className="max-w-7xl mx-auto space-y-8">
              <div>
                <h1 className="text-2xl font-bold">Welcome back, Sarah!</h1>
                <p className="text-muted-foreground">Here's what's happening with your job search.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {mockStats.map((stat) => (
                  <StatCard key={stat.title} {...stat} />
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-lg font-semibold">Recommended Jobs</h2>
                      <Button variant="ghost" size="sm" data-testid="button-view-all-jobs">
                        View All
                      </Button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {mockJobs.slice(0, 2).map((job) => (
                        <JobCard
                          key={job.id}
                          {...job}
                          onApply={() => console.log("Applying to", job.title)}
                          onViewDetails={() => console.log("Viewing", job.title)}
                        />
                      ))}
                    </div>
                  </div>

                  <ApplicationTracker
                    applications={mockApplications}
                    onViewApplication={(id) => console.log("Viewing application", id)}
                    onWithdraw={(id) => console.log("Withdrawing", id)}
                  />
                </div>

                <div className="space-y-6">
                  <SkillRecommendations
                    recommendations={mockRecommendations}
                    basedOn="Frontend Developer roles"
                  />
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
      <ChatBot />
    </SidebarProvider>
  );
}

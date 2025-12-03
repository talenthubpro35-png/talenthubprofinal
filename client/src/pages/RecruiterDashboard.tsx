import { useState } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { StatCard } from "@/components/StatCard";
import { CandidateCard } from "@/components/CandidateCard";
import { SearchBar } from "@/components/SearchBar";
import { ChatBot } from "@/components/ChatBot";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bell, Briefcase, Users, FileCheck, Clock, Eye, MoreHorizontal, PlusCircle } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// todo: remove mock functionality
const mockStats = [
  { title: "Active Jobs", value: 8, icon: Briefcase },
  { title: "Total Candidates", value: 156, icon: Users, trend: { value: 12, isPositive: true } },
  { title: "Applications", value: 42, icon: FileCheck, trend: { value: 8, isPositive: true } },
  { title: "Avg. Time to Hire", value: "18 days", icon: Clock },
];

// todo: remove mock functionality
const mockJobs = [
  { id: "1", title: "Senior Frontend Developer", applications: 24, status: "active", posted: "Nov 15, 2024" },
  { id: "2", title: "Backend Engineer", applications: 18, status: "active", posted: "Nov 20, 2024" },
  { id: "3", title: "Product Designer", applications: 12, status: "active", posted: "Nov 22, 2024" },
  { id: "4", title: "DevOps Engineer", applications: 8, status: "paused", posted: "Nov 10, 2024" },
];

// todo: remove mock functionality
const mockCandidates = [
  {
    id: "1",
    name: "Sarah Johnson",
    title: "Full Stack Developer",
    location: "New York, NY",
    experience: "5 years",
    skills: ["React", "Node.js", "Python", "AWS", "PostgreSQL"],
    availability: "Immediately",
    matchScore: 92,
    status: "shortlisted" as const,
  },
  {
    id: "2",
    name: "Michael Chen",
    title: "Senior Backend Engineer",
    location: "San Francisco, CA",
    experience: "7 years",
    skills: ["Python", "Go", "Kubernetes", "AWS", "MongoDB"],
    availability: "2 weeks",
    matchScore: 87,
    status: "reviewed" as const,
  },
  {
    id: "3",
    name: "Emily Watson",
    title: "Frontend Developer",
    location: "Remote",
    experience: "4 years",
    skills: ["React", "TypeScript", "Next.js", "Tailwind"],
    availability: "1 month",
    matchScore: 78,
    status: "applied" as const,
  },
];

export function RecruiterDashboard() {
  const [searchQuery, setSearchQuery] = useState("");

  const sidebarStyle = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={sidebarStyle as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar
          userRole="recruiter"
          userName="Alex Thompson"
          onLogout={() => console.log("Logging out...")}
        />
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between gap-4 border-b p-4">
            <div className="flex items-center gap-4">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
              <div className="hidden md:block flex-1 max-w-md">
                <SearchBar
                  placeholder="Search candidates, skills..."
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
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-bold">Recruiter Dashboard</h1>
                  <p className="text-muted-foreground">Manage your job postings and candidates.</p>
                </div>
                <Button className="gap-2" data-testid="button-post-new-job">
                  <PlusCircle className="h-4 w-4" />
                  Post New Job
                </Button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {mockStats.map((stat) => (
                  <StatCard key={stat.title} {...stat} />
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-1">
                  <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
                    <CardTitle className="text-lg">Active Jobs</CardTitle>
                    <Button variant="ghost" size="sm" data-testid="button-view-all-postings">
                      View All
                    </Button>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {mockJobs.map((job) => (
                      <div
                        key={job.id}
                        className="flex items-center justify-between gap-4 rounded-lg border p-4 hover-elevate"
                        data-testid={`card-job-posting-${job.id}`}
                      >
                        <div className="space-y-1 min-w-0 flex-1">
                          <h3 className="font-medium truncate">{job.title}</h3>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <span>{job.applications} applicants</span>
                            <Badge
                              variant={job.status === "active" ? "default" : "secondary"}
                              className="text-xs"
                            >
                              {job.status}
                            </Badge>
                          </div>
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button size="icon" variant="ghost">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>
                              <Eye className="h-4 w-4 mr-2" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem>Edit Job</DropdownMenuItem>
                            <DropdownMenuItem>View Applicants</DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive">
                              Close Job
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <div className="lg:col-span-2 space-y-6">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-lg font-semibold">Top Candidates</h2>
                      <Button variant="ghost" size="sm" data-testid="button-view-all-candidates">
                        View All
                      </Button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {mockCandidates.slice(0, 2).map((candidate) => (
                        <CandidateCard
                          key={candidate.id}
                          {...candidate}
                          onViewProfile={() => console.log("Viewing", candidate.name)}
                          onShortlist={() => console.log("Shortlisting", candidate.name)}
                        />
                      ))}
                    </div>
                  </div>

                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
                      <CardTitle className="text-lg">Recent Applications</CardTitle>
                      <Button variant="ghost" size="sm">View All</Button>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {mockCandidates.map((candidate) => (
                          <div
                            key={candidate.id}
                            className="flex items-center justify-between gap-4 p-4 border rounded-lg hover-elevate"
                          >
                            <div className="flex items-center gap-3">
                              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center font-medium text-primary">
                                {candidate.name.split(" ").map(n => n[0]).join("")}
                              </div>
                              <div>
                                <p className="font-medium">{candidate.name}</p>
                                <p className="text-sm text-muted-foreground">
                                  Applied for Senior Frontend Developer
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge
                                className={
                                  candidate.status === "shortlisted"
                                    ? "bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-200"
                                    : candidate.status === "reviewed"
                                    ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-200"
                                    : "bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200"
                                }
                              >
                                {candidate.status}
                              </Badge>
                              <Button size="sm" variant="outline">Review</Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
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

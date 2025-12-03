import { useState } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SearchBar } from "@/components/SearchBar";
import { JobCard } from "@/components/JobCard";
import { AIMatchScore } from "@/components/AIMatchScore";
import { ChatBot } from "@/components/ChatBot";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Bell, SlidersHorizontal, X } from "lucide-react";

// todo: remove mock functionality
const mockJobs = [
  {
    id: "1",
    title: "Senior Frontend Developer",
    company: "TechCorp Inc.",
    location: "San Francisco, CA",
    salary: "$140k - $180k",
    type: "Full-time" as const,
    skills: ["React", "TypeScript", "Node.js", "GraphQL", "AWS"],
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
    skills: ["React", "Python", "AWS", "PostgreSQL", "Docker"],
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
  {
    id: "4",
    title: "Backend Engineer",
    company: "DataFlow Systems",
    location: "Austin, TX",
    salary: "$130k - $170k",
    type: "Full-time" as const,
    skills: ["Python", "Go", "Kubernetes", "PostgreSQL"],
    matchScore: 65,
    postedDate: "4 days ago",
  },
  {
    id: "5",
    title: "DevOps Engineer",
    company: "CloudTech",
    location: "Remote",
    salary: "$120k - $150k",
    type: "Remote" as const,
    skills: ["AWS", "Terraform", "Docker", "Kubernetes", "CI/CD"],
    matchScore: 72,
    postedDate: "5 days ago",
  },
  {
    id: "6",
    title: "Software Engineer",
    company: "Enterprise Corp",
    location: "Seattle, WA",
    salary: "$150k - $200k",
    type: "Full-time" as const,
    skills: ["Java", "Spring", "Microservices", "AWS"],
    matchScore: 58,
    postedDate: "1 week ago",
  },
];

// todo: remove mock functionality
const mockMatchedSkills = [
  { skill: "React", matched: true },
  { skill: "TypeScript", matched: true },
  { skill: "Node.js", matched: true },
  { skill: "GraphQL", matched: false },
  { skill: "AWS", matched: false },
];

const jobTypes = ["Full-time", "Part-time", "Contract", "Remote"];
const experienceLevels = ["Entry Level", "Mid Level", "Senior", "Lead", "Executive"];

export function JobSearchPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedJob, setSelectedJob] = useState<typeof mockJobs[0] | null>(mockJobs[0]);
  const [filters, setFilters] = useState({
    jobTypes: [] as string[],
    experienceLevels: [] as string[],
    salaryRange: [50, 200],
    location: "",
  });
  const [activeFilters, setActiveFilters] = useState<string[]>([]);

  const sidebarStyle = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  const toggleFilter = (category: string, value: string) => {
    const key = category as keyof typeof filters;
    if (Array.isArray(filters[key])) {
      const arr = filters[key] as string[];
      if (arr.includes(value)) {
        setFilters({ ...filters, [key]: arr.filter((v) => v !== value) });
        setActiveFilters(activeFilters.filter((f) => f !== value));
      } else {
        setFilters({ ...filters, [key]: [...arr, value] });
        setActiveFilters([...activeFilters, value]);
      }
    }
  };

  const clearFilters = () => {
    setFilters({
      jobTypes: [],
      experienceLevels: [],
      salaryRange: [50, 200],
      location: "",
    });
    setActiveFilters([]);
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
            </div>
            <div className="flex items-center gap-2">
              <Button size="icon" variant="ghost" data-testid="button-notifications">
                <Bell className="h-4 w-4" />
              </Button>
              <ThemeToggle />
            </div>
          </header>

          <main className="flex-1 overflow-hidden">
            <div className="h-full grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-4">
              <div className="lg:col-span-2 xl:col-span-2 border-r overflow-auto p-6">
                <div className="space-y-6">
                  <div className="flex items-center gap-2">
                    <div className="flex-1">
                      <SearchBar
                        placeholder="Search jobs by title, company, or skill..."
                        onSearch={setSearchQuery}
                        showFilters={false}
                      />
                    </div>
                    <Sheet>
                      <SheetTrigger asChild>
                        <Button variant="outline" className="gap-2" data-testid="button-filters">
                          <SlidersHorizontal className="h-4 w-4" />
                          Filters
                        </Button>
                      </SheetTrigger>
                      <SheetContent>
                        <SheetHeader>
                          <SheetTitle>Filter Jobs</SheetTitle>
                        </SheetHeader>
                        <div className="space-y-6 mt-6">
                          <div className="space-y-3">
                            <Label>Job Type</Label>
                            {jobTypes.map((type) => (
                              <div key={type} className="flex items-center gap-2">
                                <Checkbox
                                  id={type}
                                  checked={filters.jobTypes.includes(type)}
                                  onCheckedChange={() => toggleFilter("jobTypes", type)}
                                />
                                <Label htmlFor={type} className="font-normal">{type}</Label>
                              </div>
                            ))}
                          </div>

                          <div className="space-y-3">
                            <Label>Experience Level</Label>
                            {experienceLevels.map((level) => (
                              <div key={level} className="flex items-center gap-2">
                                <Checkbox
                                  id={level}
                                  checked={filters.experienceLevels.includes(level)}
                                  onCheckedChange={() => toggleFilter("experienceLevels", level)}
                                />
                                <Label htmlFor={level} className="font-normal">{level}</Label>
                              </div>
                            ))}
                          </div>

                          <div className="space-y-3">
                            <Label>Salary Range (${filters.salaryRange[0]}k - ${filters.salaryRange[1]}k)</Label>
                            <Slider
                              value={filters.salaryRange}
                              onValueChange={(value) => setFilters({ ...filters, salaryRange: value })}
                              min={0}
                              max={300}
                              step={10}
                            />
                          </div>

                          <div className="space-y-3">
                            <Label>Location</Label>
                            <Select
                              value={filters.location}
                              onValueChange={(value) => setFilters({ ...filters, location: value })}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Any location" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="any">Any location</SelectItem>
                                <SelectItem value="remote">Remote only</SelectItem>
                                <SelectItem value="sf">San Francisco, CA</SelectItem>
                                <SelectItem value="nyc">New York, NY</SelectItem>
                                <SelectItem value="seattle">Seattle, WA</SelectItem>
                                <SelectItem value="austin">Austin, TX</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <Button onClick={clearFilters} variant="outline" className="w-full">
                            Clear All Filters
                          </Button>
                        </div>
                      </SheetContent>
                    </Sheet>
                  </div>

                  {activeFilters.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {activeFilters.map((filter) => (
                        <Badge key={filter} variant="secondary" className="gap-1">
                          {filter}
                          <button
                            onClick={() => {
                              setActiveFilters(activeFilters.filter((f) => f !== filter));
                            }}
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  )}

                  <div className="text-sm text-muted-foreground">
                    {mockJobs.length} jobs found
                  </div>

                  <div className="space-y-4">
                    {mockJobs.map((job) => (
                      <div
                        key={job.id}
                        className={`cursor-pointer rounded-lg transition-colors ${
                          selectedJob?.id === job.id ? "ring-2 ring-primary" : ""
                        }`}
                        onClick={() => setSelectedJob(job)}
                      >
                        <JobCard
                          {...job}
                          onApply={() => console.log("Applying to", job.title)}
                          onViewDetails={() => setSelectedJob(job)}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="hidden lg:block lg:col-span-1 xl:col-span-2 overflow-auto p-6 bg-muted/20">
                {selectedJob ? (
                  <div className="space-y-6">
                    <Card>
                      <CardHeader>
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <CardTitle className="text-xl">{selectedJob.title}</CardTitle>
                            <p className="text-muted-foreground">{selectedJob.company}</p>
                          </div>
                          <Badge variant="secondary">{selectedJob.type}</Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-muted-foreground">Location</span>
                            <p className="font-medium">{selectedJob.location}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Salary</span>
                            <p className="font-medium">{selectedJob.salary}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Posted</span>
                            <p className="font-medium">{selectedJob.postedDate}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Match Score</span>
                            <p className="font-medium text-primary">{selectedJob.matchScore}%</p>
                          </div>
                        </div>

                        <div>
                          <h3 className="font-semibold mb-2">Required Skills</h3>
                          <div className="flex flex-wrap gap-2">
                            {selectedJob.skills.map((skill) => (
                              <Badge key={skill} variant="secondary">{skill}</Badge>
                            ))}
                          </div>
                        </div>

                        <div>
                          <h3 className="font-semibold mb-2">Job Description</h3>
                          <p className="text-sm text-muted-foreground">
                            We are looking for an experienced {selectedJob.title} to join our team at {selectedJob.company}. 
                            The ideal candidate will have strong experience with {selectedJob.skills.slice(0, 3).join(", ")} 
                            and a passion for building great products.
                          </p>
                        </div>

                        <div className="flex gap-2">
                          <Button className="flex-1" data-testid="button-apply-now">
                            Apply Now
                          </Button>
                          <Button variant="outline" data-testid="button-save-job">
                            Save Job
                          </Button>
                        </div>
                      </CardContent>
                    </Card>

                    <AIMatchScore
                      score={selectedJob.matchScore}
                      jobTitle={selectedJob.title}
                      matchedSkills={mockMatchedSkills}
                    />
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <p className="text-muted-foreground">Select a job to view details</p>
                  </div>
                )}
              </div>
            </div>
          </main>
        </div>
      </div>
      <ChatBot />
    </SidebarProvider>
  );
}

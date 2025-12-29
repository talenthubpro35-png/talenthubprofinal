import { useEffect, useState } from "react";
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
import { jobs, candidates, ai } from "@/lib/api";
import { useApi, useApiMutation } from "@/hooks/use-api";
import { Skeleton } from "@/components/ui/skeleton";

type SkillMatch = { skill: string; matched: boolean };

const jobTypes = ["full-time", "part-time", "contract", "remote"];

interface Job {
  id: string;
  title: string;
  description: string;
  location?: string;
  requiredSkills?: string[];
  salary_min?: number;
  salary_max?: number;
  jobType?: string;
  isActive?: boolean;
  recruiterId?: string;
}

interface CandidateProfile {
  id: string;
  userId: string;
  firstName?: string;
  lastName?: string;
  bio?: string;
  location?: string;
  skills?: string[];
  experience?: number;
  headline?: string;
}

export function JobSearchPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [matchScore, setMatchScore] = useState<number>(0);
  const [matchedSkills, setMatchedSkills] = useState<SkillMatch[]>([]);
  const [filters, setFilters] = useState({
    jobTypes: [] as string[],
    salaryRange: [50, 200],
    location: "",
  });
  const [activeFilters, setActiveFilters] = useState<string[]>([]);

  // Fetch jobs from API
  const { data: jobsList, loading: jobsLoading } = useApi(
    () => jobs.getAll(),
    true
  );

  // Fetch candidate profile for skill matching
  const { data: candidateProfile } = useApi(
    () => candidates.getMe().catch(() => null) as Promise<CandidateProfile | null>,
    true
  );

  const sidebarStyle = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  // Set first job as selected when jobs load
  useEffect(() => {
    if (Array.isArray(jobsList) && jobsList.length > 0 && !selectedJob) {
      setSelectedJob(jobsList[0]);
    }
  }, [jobsList, selectedJob]);

  // Calculate match score when job is selected
  useEffect(() => {
    if (selectedJob && candidateProfile?.skills) {
      ai.matchScore(candidateProfile.skills, selectedJob.requiredSkills || [])
        .then((result: any) => {
          setMatchScore(result.score);
          setMatchedSkills(result.matchedSkills || []);
        })
        .catch(() => {
          setMatchScore(0);
          setMatchedSkills([]);
        });
    }
  }, [selectedJob, candidateProfile]);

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
      salaryRange: [50, 200],
      location: "",
    });
    setActiveFilters([]);
  };

  // Filter jobs based on criteria
  const filteredJobs = (Array.isArray(jobsList) ? jobsList : []).filter((job: Job) => {
    const matchesSearch =
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesJobType =
      filters.jobTypes.length === 0 ||
      filters.jobTypes.includes(job.jobType?.toLowerCase() || "");

    const matchesSalary =
      !job.salary_min ||
      !job.salary_max ||
      (job.salary_min / 1000 >= filters.salaryRange[0] &&
        job.salary_max / 1000 <= filters.salaryRange[1]);

    const matchesLocation =
      !filters.location ||
      job.location?.toLowerCase().includes(filters.location.toLowerCase());

    return matchesSearch && matchesJobType && matchesSalary && matchesLocation;
  });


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
                                <SelectItem value="">Any location</SelectItem>
                                <SelectItem value="remote">Remote</SelectItem>
                                <SelectItem value="san francisco">San Francisco</SelectItem>
                                <SelectItem value="new york">New York</SelectItem>
                                <SelectItem value="seattle">Seattle</SelectItem>
                                <SelectItem value="austin">Austin</SelectItem>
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
                    {jobsLoading ? "Loading jobs..." : `${filteredJobs.length} jobs found`}
                  </div>

                  <div className="space-y-4">
                    {jobsLoading ? (
                      Array(3)
                        .fill(0)
                        .map((_, i) => (
                          <Skeleton key={i} className="h-24 w-full" />
                        ))
                    ) : filteredJobs.length === 0 ? (
                      <Card>
                        <CardContent className="pt-6">
                          <p className="text-center text-muted-foreground">
                            No jobs found matching your criteria
                          </p>
                        </CardContent>
                      </Card>
                    ) : (
                      filteredJobs.map((job: Job) => (
                        <div
                          key={job.id}
                          className={`cursor-pointer rounded-lg transition-colors ${
                            selectedJob?.id === job.id ? "ring-2 ring-primary" : ""
                          }`}
                          onClick={() => setSelectedJob(job)}
                        >
                          <JobCard
                            id={job.id}
                            title={job.title}
                            company={job.recruiterId || "Company"}
                            location={job.location || "Not specified"}
                            salary={
                              job.salary_min && job.salary_max
                                ? `$${job.salary_min / 1000}k - $${job.salary_max / 1000}k`
                                : "Not specified"
                            }
                            type={(job.jobType || "full-time") as "Full-time" | "Part-time" | "Contract" | "Remote"}
                            skills={job.requiredSkills || []}
                            matchScore={selectedJob?.id === job.id ? matchScore : 0}
                            postedDate="Recently"
                            onApply={() => console.log("Applying to", job.title)}
                            onViewDetails={() => setSelectedJob(job)}
                          />
                        </div>
                      ))
                    )}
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
                            <p className="text-muted-foreground">{selectedJob.recruiterId || "Company"}</p>
                          </div>
                          <Badge variant="secondary" className="capitalize">{selectedJob.jobType || "full-time"}</Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-muted-foreground">Location</span>
                            <p className="font-medium">{selectedJob.location || "Not specified"}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Salary</span>
                            <p className="font-medium">
                              {selectedJob.salary_min && selectedJob.salary_max
                                ? `$${selectedJob.salary_min / 1000}k - $${selectedJob.salary_max / 1000}k`
                                : "Not specified"}
                            </p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Job Type</span>
                            <p className="font-medium capitalize">{selectedJob.jobType || "full-time"}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Match Score</span>
                            <p className="font-medium text-primary">{matchScore}%</p>
                          </div>
                        </div>

                        <div>
                          <h3 className="font-semibold mb-2">Required Skills</h3>
                          <div className="flex flex-wrap gap-2">
                            {(selectedJob.requiredSkills || []).map((skill) => (
                              <Badge key={skill} variant="secondary">{skill}</Badge>
                            ))}
                          </div>
                        </div>

                        <div>
                          <h3 className="font-semibold mb-2">Job Description</h3>
                          <p className="text-sm text-muted-foreground line-clamp-6">
                            {selectedJob.description} 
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
                      score={matchScore}
                      jobTitle={selectedJob.title}
                      matchedSkills={matchedSkills}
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

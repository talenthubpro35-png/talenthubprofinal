import { useState } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { InterviewQuestions } from "@/components/InterviewQuestions";
import { ChatBot } from "@/components/ChatBot";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Bell, Sparkles, MessageSquare } from "lucide-react";

// todo: remove mock functionality
const mockQuestions = [
  {
    id: "1",
    question: "Can you explain the difference between React's useState and useReducer hooks? When would you choose one over the other?",
    category: "technical" as const,
    difficulty: "medium" as const,
  },
  {
    id: "2",
    question: "Tell me about a time when you had to work with a difficult team member. How did you handle it?",
    category: "behavioral" as const,
    difficulty: "medium" as const,
  },
  {
    id: "3",
    question: "How would you optimize a React application that's experiencing performance issues?",
    category: "technical" as const,
    difficulty: "hard" as const,
  },
  {
    id: "4",
    question: "If you were given a tight deadline and had to choose between code quality and delivery, what would you do?",
    category: "situational" as const,
    difficulty: "easy" as const,
  },
  {
    id: "5",
    question: "Describe your experience with state management libraries. Which do you prefer and why?",
    category: "technical" as const,
    difficulty: "medium" as const,
  },
  {
    id: "6",
    question: "How do you stay updated with the latest frontend technologies and best practices?",
    category: "behavioral" as const,
    difficulty: "easy" as const,
  },
];

export function InterviewPrepPage() {
  const [jobTitle, setJobTitle] = useState("Senior Frontend Developer");
  const [jobDescription, setJobDescription] = useState("");
  const [questionType, setQuestionType] = useState("all");
  const [difficulty, setDifficulty] = useState("all");
  const [questions, setQuestions] = useState(mockQuestions);
  const [isGenerating, setIsGenerating] = useState(false);

  const sidebarStyle = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  const handleGenerateQuestions = () => {
    setIsGenerating(true);
    // todo: remove mock functionality
    console.log("Generating questions for:", { jobTitle, jobDescription, questionType, difficulty });
    setTimeout(() => {
      setIsGenerating(false);
    }, 2000);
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
              <div className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-primary" />
                <h1 className="text-lg font-semibold">Interview Preparation</h1>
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
            <div className="max-w-5xl mx-auto space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5" />
                    Generate Interview Questions
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="jobTitle">Job Title</Label>
                      <Input
                        id="jobTitle"
                        value={jobTitle}
                        onChange={(e) => setJobTitle(e.target.value)}
                        placeholder="e.g., Senior Frontend Developer"
                        data-testid="input-job-title"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="questionType">Question Type</Label>
                      <Select value={questionType} onValueChange={setQuestionType}>
                        <SelectTrigger data-testid="select-question-type">
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Types</SelectItem>
                          <SelectItem value="technical">Technical</SelectItem>
                          <SelectItem value="behavioral">Behavioral</SelectItem>
                          <SelectItem value="situational">Situational</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="jobDescription">Job Description (Optional)</Label>
                    <Textarea
                      id="jobDescription"
                      value={jobDescription}
                      onChange={(e) => setJobDescription(e.target.value)}
                      placeholder="Paste the job description here for more relevant questions..."
                      className="min-h-24"
                      data-testid="textarea-job-description"
                    />
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="space-y-2 flex-1">
                      <Label htmlFor="difficulty">Difficulty</Label>
                      <Select value={difficulty} onValueChange={setDifficulty}>
                        <SelectTrigger data-testid="select-difficulty">
                          <SelectValue placeholder="Select difficulty" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Difficulties</SelectItem>
                          <SelectItem value="easy">Easy</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="hard">Hard</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex-1">
                      <Button
                        onClick={handleGenerateQuestions}
                        disabled={isGenerating || !jobTitle}
                        className="w-full mt-7 gap-2"
                        data-testid="button-generate"
                      >
                        <Sparkles className="h-4 w-4" />
                        {isGenerating ? "Generating..." : "Generate Questions"}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <InterviewQuestions
                jobTitle={jobTitle}
                questions={questions}
                onGenerateMore={handleGenerateQuestions}
                isGenerating={isGenerating}
              />

              <Card>
                <CardHeader>
                  <CardTitle>Interview Tips</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 border rounded-lg space-y-2">
                      <h3 className="font-medium">Before the Interview</h3>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        <li>Research the company thoroughly</li>
                        <li>Review the job description</li>
                        <li>Prepare your STAR stories</li>
                        <li>Practice with these questions</li>
                      </ul>
                    </div>
                    <div className="p-4 border rounded-lg space-y-2">
                      <h3 className="font-medium">During the Interview</h3>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        <li>Take time to think before answering</li>
                        <li>Ask clarifying questions</li>
                        <li>Use specific examples</li>
                        <li>Show enthusiasm for the role</li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </main>
        </div>
      </div>
      <ChatBot />
    </SidebarProvider>
  );
}

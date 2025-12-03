import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { LandingPage } from "@/pages/LandingPage";
import { LoginPage, RegisterPage } from "@/pages/AuthPages";
import { CandidateDashboard } from "@/pages/CandidateDashboard";
import { RecruiterDashboard } from "@/pages/RecruiterDashboard";
import { AdminDashboard } from "@/pages/AdminDashboard";
import { JobSearchPage } from "@/pages/JobSearchPage";
import { CVBuilderPage } from "@/pages/CVBuilderPage";
import { InterviewPrepPage } from "@/pages/InterviewPrepPage";

function Router() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/login" component={LoginPage} />
      <Route path="/register" component={RegisterPage} />
      
      {/* Candidate Routes */}
      <Route path="/candidate" component={CandidateDashboard} />
      <Route path="/candidate/jobs" component={JobSearchPage} />
      <Route path="/candidate/applications" component={CandidateDashboard} />
      <Route path="/candidate/cv" component={CVBuilderPage} />
      <Route path="/candidate/availability" component={CandidateDashboard} />
      <Route path="/candidate/ai-match" component={JobSearchPage} />
      <Route path="/candidate/interview-prep" component={InterviewPrepPage} />
      <Route path="/candidate/skills" component={CandidateDashboard} />
      <Route path="/candidate/profile" component={CandidateDashboard} />
      <Route path="/candidate/settings" component={CandidateDashboard} />
      
      {/* Recruiter Routes */}
      <Route path="/recruiter" component={RecruiterDashboard} />
      <Route path="/recruiter/post-job" component={RecruiterDashboard} />
      <Route path="/recruiter/jobs" component={RecruiterDashboard} />
      <Route path="/recruiter/candidates" component={RecruiterDashboard} />
      <Route path="/recruiter/applications" component={RecruiterDashboard} />
      <Route path="/recruiter/ai-screening" component={RecruiterDashboard} />
      <Route path="/recruiter/questions" component={InterviewPrepPage} />
      <Route path="/recruiter/profile" component={RecruiterDashboard} />
      <Route path="/recruiter/settings" component={RecruiterDashboard} />
      
      {/* Admin Routes */}
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/users" component={AdminDashboard} />
      <Route path="/admin/companies" component={AdminDashboard} />
      <Route path="/admin/jobs" component={AdminDashboard} />
      <Route path="/admin/analytics" component={AdminDashboard} />
      <Route path="/admin/system" component={AdminDashboard} />
      <Route path="/admin/profile" component={AdminDashboard} />
      <Route path="/admin/settings" component={AdminDashboard} />

      {/* Help */}
      <Route path="/help" component={LandingPage} />
      
      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

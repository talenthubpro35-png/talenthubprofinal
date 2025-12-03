import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ApplicationStatusBadge } from "./ApplicationStatusBadge";
import { Building2, Calendar, Eye, MoreHorizontal } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type ApplicationStatus = "applied" | "reviewed" | "shortlisted" | "rejected" | "hired";

interface Application {
  id: string;
  jobTitle: string;
  company: string;
  appliedDate: string;
  status: ApplicationStatus;
}

interface ApplicationTrackerProps {
  applications: Application[];
  onViewApplication?: (id: string) => void;
  onWithdraw?: (id: string) => void;
}

export function ApplicationTracker({
  applications,
  onViewApplication,
  onWithdraw,
}: ApplicationTrackerProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
        <CardTitle className="text-lg">My Applications</CardTitle>
        <Button variant="outline" size="sm" data-testid="button-view-all-applications">
          View All
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {applications.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">
            No applications yet. Start applying to jobs!
          </p>
        ) : (
          applications.map((app) => (
            <div
              key={app.id}
              className="flex items-center justify-between gap-4 rounded-lg border p-4 hover-elevate"
              data-testid={`card-application-${app.id}`}
            >
              <div className="space-y-1 min-w-0 flex-1">
                <h3 className="font-medium truncate" data-testid={`text-application-title-${app.id}`}>
                  {app.jobTitle}
                </h3>
                <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Building2 className="h-4 w-4 shrink-0" />
                    <span className="truncate">{app.company}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4 shrink-0" />
                    <span>{app.appliedDate}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <ApplicationStatusBadge status={app.status} />
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button size="icon" variant="ghost" data-testid={`button-app-menu-${app.id}`}>
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onViewApplication?.(app.id)}>
                      <Eye className="h-4 w-4 mr-2" />
                      View Details
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => onWithdraw?.(app.id)}
                      className="text-destructive"
                    >
                      Withdraw
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}

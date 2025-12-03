import { useState } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { StatCard } from "@/components/StatCard";
import { SearchBar } from "@/components/SearchBar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Bell,
  Users,
  Briefcase,
  Building2,
  Activity,
  TrendingUp,
  MoreHorizontal,
  CheckCircle,
  AlertCircle,
  XCircle,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// todo: remove mock functionality
const mockStats = [
  { title: "Total Users", value: "12,450", icon: Users, trend: { value: 8, isPositive: true } },
  { title: "Active Jobs", value: "1,234", icon: Briefcase, trend: { value: 12, isPositive: true } },
  { title: "Companies", value: "567", icon: Building2, trend: { value: 5, isPositive: true } },
  { title: "Platform Health", value: "99.9%", icon: Activity },
];

// todo: remove mock functionality
const mockUsers = [
  { id: "1", name: "Sarah Johnson", email: "sarah@email.com", role: "Candidate", status: "active", joined: "Nov 15, 2024" },
  { id: "2", name: "Alex Thompson", email: "alex@company.com", role: "Recruiter", status: "active", joined: "Nov 10, 2024" },
  { id: "3", name: "Michael Chen", email: "michael@email.com", role: "Candidate", status: "active", joined: "Nov 8, 2024" },
  { id: "4", name: "Emily Watson", email: "emily@corp.com", role: "Recruiter", status: "suspended", joined: "Nov 5, 2024" },
  { id: "5", name: "James Miller", email: "james@email.com", role: "Candidate", status: "active", joined: "Nov 1, 2024" },
];

// todo: remove mock functionality
const mockSystemStatus = [
  { name: "API Server", status: "operational" },
  { name: "Database", status: "operational" },
  { name: "AI Services", status: "operational" },
  { name: "Email Service", status: "degraded" },
  { name: "File Storage", status: "operational" },
];

// todo: remove mock functionality
const mockRecentActivity = [
  { id: "1", action: "New user registered", user: "John Doe", time: "2 min ago" },
  { id: "2", action: "Job posting created", user: "TechCorp Inc.", time: "15 min ago" },
  { id: "3", action: "Application submitted", user: "Sarah J.", time: "1 hour ago" },
  { id: "4", action: "User account suspended", user: "Admin", time: "2 hours ago" },
  { id: "5", action: "New company verified", user: "System", time: "3 hours ago" },
];

export function AdminDashboard() {
  const [searchQuery, setSearchQuery] = useState("");

  const sidebarStyle = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "operational":
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case "degraded":
        return <AlertCircle className="h-4 w-4 text-yellow-600" />;
      case "down":
        return <XCircle className="h-4 w-4 text-red-600" />;
      default:
        return null;
    }
  };

  return (
    <SidebarProvider style={sidebarStyle as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar
          userRole="admin"
          userName="Admin User"
          onLogout={() => console.log("Logging out...")}
        />
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between gap-4 border-b p-4">
            <div className="flex items-center gap-4">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
              <div className="hidden md:block flex-1 max-w-md">
                <SearchBar
                  placeholder="Search users, companies..."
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
                <h1 className="text-2xl font-bold">Admin Dashboard</h1>
                <p className="text-muted-foreground">Platform overview and management.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {mockStats.map((stat) => (
                  <StatCard key={stat.title} {...stat} />
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
                      <CardTitle className="text-lg">Recent Users</CardTitle>
                      <Button variant="ghost" size="sm" data-testid="button-view-all-users">
                        View All
                      </Button>
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>Email</TableHead>
                            <TableHead>Role</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {mockUsers.map((user) => (
                            <TableRow key={user.id}>
                              <TableCell className="font-medium">{user.name}</TableCell>
                              <TableCell className="text-muted-foreground">{user.email}</TableCell>
                              <TableCell>
                                <Badge variant="outline">{user.role}</Badge>
                              </TableCell>
                              <TableCell>
                                <Badge
                                  className={
                                    user.status === "active"
                                      ? "bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-200"
                                      : "bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-200"
                                  }
                                >
                                  {user.status}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-right">
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button size="icon" variant="ghost">
                                      <MoreHorizontal className="h-4 w-4" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                    <DropdownMenuItem>View Profile</DropdownMenuItem>
                                    <DropdownMenuItem>Edit User</DropdownMenuItem>
                                    <DropdownMenuItem className="text-destructive">
                                      Suspend User
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center gap-2">
                        <TrendingUp className="h-5 w-5" />
                        Analytics Overview
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="h-64 flex items-center justify-center border rounded-lg bg-muted/30">
                        <p className="text-muted-foreground">Analytics charts will be displayed here</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <div className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Activity className="h-5 w-5" />
                        System Status
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {mockSystemStatus.map((service) => (
                        <div
                          key={service.name}
                          className="flex items-center justify-between p-3 border rounded-lg"
                        >
                          <span className="text-sm font-medium">{service.name}</span>
                          <div className="flex items-center gap-2">
                            {getStatusIcon(service.status)}
                            <span className="text-xs text-muted-foreground capitalize">
                              {service.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Recent Activity</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {mockRecentActivity.map((activity) => (
                        <div
                          key={activity.id}
                          className="flex items-start gap-3 pb-3 border-b last:border-0 last:pb-0"
                        >
                          <div className="h-2 w-2 rounded-full bg-primary mt-2 shrink-0" />
                          <div className="space-y-1 min-w-0">
                            <p className="text-sm">{activity.action}</p>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <span>{activity.user}</span>
                              <span>·</span>
                              <span>{activity.time}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

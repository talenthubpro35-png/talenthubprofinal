import { useLocation, Redirect } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { Skeleton } from "@/components/ui/skeleton";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: "candidate" | "recruiter" | "admin" | ("candidate" | "recruiter" | "admin")[];
}

export function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const { user, loading, isAuthenticated } = useAuth();
  const [location] = useLocation();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="space-y-4 w-full max-w-md p-6">
          <Skeleton className="w-full h-12" />
          <Skeleton className="w-full h-64" />
          <Skeleton className="w-full h-12" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Redirect to={`/login?redirect=${encodeURIComponent(location)}`} />;
  }

  if (requiredRole) {
    const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
    if (!roles.includes(user.role)) {
      // Redirect to appropriate dashboard based on user's actual role
      const dashboardPath = user.role === "admin" ? "/admin"
        : user.role === "recruiter" ? "/recruiter"
        : "/candidate";
      return <Redirect to={dashboardPath} />;
    }
  }

  return <>{children}</>;
}

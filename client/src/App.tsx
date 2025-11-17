import { useState } from "react";
import { Switch, Route, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import LoginPage from "@/pages/login";
import ForgotPasswordPage from "@/pages/forgot-password";
import ResetPasswordPage from "@/pages/reset-password";
import UserDashboard from "@/pages/user-dashboard";
import AdminDashboard from "@/pages/admin-dashboard";
import AdminUserDetail from "@/pages/admin-user-detail";
import NotFound from "@/pages/not-found";
import type { User } from "@shared/schema";

function AuthenticatedApp() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: user, isLoading } = useQuery<User>({
    queryKey: ["/api/auth/me"],
    retry: false,
  });

  const loginMutation = useMutation({
    mutationFn: async ({ username, password, email, isRegistering }: { username: string; password: string; email?: string; isRegistering: boolean }) => {
      const endpoint = isRegistering ? "/api/auth/register" : "/api/auth/login";
      const body = isRegistering ? { username, password, email } : { username, password };
      const response = await apiRequest("POST", endpoint, body);
      return await response.json();
    },
    onSuccess: (data: any) => {
      if (!data || !data.user) {
        toast({
          title: "Error",
          description: "Invalid response from server",
          variant: "destructive",
        });
        return;
      }
      
      queryClient.setQueryData(["/api/auth/me"], data.user);
      if (data.user.role === "admin") {
        setLocation("/admin");
      } else {
        setLocation("/");
      }
      toast({
        title: "Welcome!",
        description: `Successfully ${data.isRegistering ? "registered" : "logged in"}`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Authentication failed",
        variant: "destructive",
      });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/auth/logout", {});
      return await response.json();
    },
    onSuccess: () => {
      queryClient.setQueryData(["/api/auth/me"], null);
      setLocation("/login");
      toast({
        title: "Logged out",
        description: "You have been successfully logged out",
      });
    },
  });

  const handleLogin = async (username: string, password: string, email: string | undefined, isRegistering: boolean) => {
    try {
      await loginMutation.mutateAsync({ username, password, email, isRegistering });
    } catch (error) {
      // Error handled by onError callback in mutation
    }
  };

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <Switch>
        <Route path="/forgot-password" component={() => <ForgotPasswordPage onBack={() => setLocation("/login")} />} />
        <Route path="/reset-password" component={ResetPasswordPage} />
        <Route path="/login" component={() => <LoginPage onLogin={handleLogin} isLoading={loginMutation.isPending} />} />
        <Route path="/" component={() => <LoginPage onLogin={handleLogin} isLoading={loginMutation.isPending} />} />
        <Route component={NotFound} />
      </Switch>
    );
  }

  return (
    <Switch>
      {user.role === "admin" ? (
        <>
          <Route path="/admin" component={() => <AdminDashboard user={user} onLogout={handleLogout} />} />
          <Route path="/admin/users/:id" component={() => <AdminUserDetail user={user} onLogout={handleLogout} />} />
          <Route path="/" component={() => <AdminDashboard user={user} onLogout={handleLogout} />} />
        </>
      ) : (
        <>
          <Route path="/" component={() => <UserDashboard user={user} onLogout={handleLogout} />} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthenticatedApp />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

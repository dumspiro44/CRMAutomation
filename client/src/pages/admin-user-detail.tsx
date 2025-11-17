import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation, useRoute } from "wouter";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { addMonths, startOfMonth } from "date-fns";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/password-input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Separator } from "@/components/ui/separator";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import Header from "@/components/header";
import MonthlyHoursTable from "@/components/monthly-hours-table";
import MonthlySummary from "@/components/monthly-summary";
import HoursChart from "@/components/hours-chart";
import Footer from "@/components/footer";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Trash2 } from "lucide-react";
import { updateUsernameSchema, updateUserPasswordSchema, updateEmailSchema } from "@shared/schema";
import { z } from "zod";
import type { User, WorkHours } from "@shared/schema";

interface AdminUserDetailProps {
  user: User;
  onLogout: () => void;
}

type UpdateUsernameFormData = z.infer<typeof updateUsernameSchema>;
type UpdatePasswordFormData = z.infer<typeof updateUserPasswordSchema>;
type UpdateEmailFormData = z.infer<typeof updateEmailSchema>;

export default function AdminUserDetail({ user, onLogout }: AdminUserDetailProps) {
  const [, params] = useRoute("/admin/users/:id");
  const [, setLocation] = useLocation();
  const userId = params?.id || "";
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(Date.UTC(now.getFullYear(), now.getMonth(), 1));
  });
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const { toast } = useToast();

  const { data: targetUser } = useQuery<User>({
    queryKey: ["/api/admin/users", userId],
    queryFn: async () => {
      const response = await fetch(`/api/admin/users/${userId}`);
      if (!response.ok) throw new Error("Failed to fetch user");
      return response.json();
    },
    enabled: !!userId,
  });

  const { data: workHours = [] } = useQuery<WorkHours[]>({
    queryKey: ["/api/admin/users", userId, "hours", currentMonth.toISOString()],
    queryFn: async () => {
      const response = await fetch(`/api/admin/users/${userId}/hours?month=${currentMonth.toISOString()}`);
      if (!response.ok) throw new Error("Failed to fetch work hours");
      return response.json();
    },
    enabled: !!userId,
  });

  const usernameForm = useForm<UpdateUsernameFormData>({
    resolver: zodResolver(updateUsernameSchema),
    defaultValues: {
      userId,
      newUsername: "",
      adminPassword: "",
    },
  });

  const passwordForm = useForm<UpdatePasswordFormData>({
    resolver: zodResolver(updateUserPasswordSchema),
    defaultValues: {
      userId,
      newPassword: "",
      adminPassword: "",
    },
  });

  const emailForm = useForm<UpdateEmailFormData>({
    resolver: zodResolver(updateEmailSchema),
    defaultValues: {
      userId,
      newEmail: "",
      adminPassword: "",
    },
  });

  const updateUsernameMutation = useMutation({
    mutationFn: async (data: UpdateUsernameFormData) => {
      const response = await apiRequest("PATCH", "/api/admin/users/username", data);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      usernameForm.reset({ userId, newUsername: "", adminPassword: "" });
      toast({
        title: "Success",
        description: "Username updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update username",
        variant: "destructive",
      });
    },
  });

  const updatePasswordMutation = useMutation({
    mutationFn: async (data: UpdatePasswordFormData) => {
      const response = await apiRequest("PATCH", "/api/admin/users/password", data);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      passwordForm.reset({ userId, newPassword: "", adminPassword: "" });
      toast({
        title: "Success",
        description: "Password updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update password",
        variant: "destructive",
      });
    },
  });

  const updateEmailMutation = useMutation({
    mutationFn: async (data: UpdateEmailFormData) => {
      const response = await apiRequest("PATCH", "/api/admin/users/email", data);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      emailForm.reset({ userId, newEmail: "", adminPassword: "" });
      toast({
        title: "Success",
        description: "Email updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update email",
        variant: "destructive",
      });
    },
  });

  const updateHoursMutation = useMutation({
    mutationFn: async ({ id, hours, comment }: { id: string; hours: number; comment: string }) => {
      const response = await apiRequest("PATCH", `/api/admin/hours/${id}`, { hours, comment });
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users", userId, "hours"] });
      toast({
        title: "Success",
        description: "Work hours entry updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update work hours entry",
        variant: "destructive",
      });
    },
  });

  const deleteUserMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("DELETE", "/api/admin/users", { userId, adminPassword: deletePassword });
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({
        title: "Success",
        description: "User deleted successfully",
      });
      setLocation("/admin");
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete user",
        variant: "destructive",
      });
    },
  });

  const handleMonthChange = (delta: number) => {
    setCurrentMonth((prev) => {
      const newDate = addMonths(prev, delta);
      return new Date(Date.UTC(newDate.getFullYear(), newDate.getMonth(), 1));
    });
  };

  const handleUpdateEntry = async (id: string, hours: number, comment: string) => {
    await updateHoursMutation.mutateAsync({ id, hours, comment });
  };

  const handleDeleteUser = async () => {
    await deleteUserMutation.mutateAsync();
    setShowDeleteDialog(false);
  };

  if (!targetUser) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header user={user} onLogout={onLogout} />
        <main className="flex-1 max-w-7xl mx-auto p-6">
          <div className="text-center py-12 text-muted-foreground">
            Loading user details...
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header user={user} onLogout={onLogout} />
      <main className="flex-1 max-w-7xl mx-auto p-6 space-y-8">
        <div>
          <Button
            variant="ghost"
            onClick={() => setLocation("/admin")}
            data-testid="button-back"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to User List
          </Button>
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl font-semibold">User: {targetUser.username}</h2>
          <p className="text-muted-foreground">Manage user details and view work hours</p>
        </div>

        <MonthlySummary workHours={workHours} currentMonth={currentMonth} />

        <div className="space-y-6">
          <MonthlyHoursTable
            workHours={workHours}
            currentMonth={currentMonth}
            onMonthChange={handleMonthChange}
            onUpdateEntry={handleUpdateEntry}
            isEditable={true}
          />

          <HoursChart workHours={workHours} currentMonth={currentMonth} />

          <Separator />

          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Change Username</CardTitle>
                <CardDescription>Update the user's username</CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...usernameForm}>
                  <form onSubmit={usernameForm.handleSubmit((data) => updateUsernameMutation.mutate(data))} className="space-y-4">
                    <FormField
                      control={usernameForm.control}
                      name="newUsername"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>New Username</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Enter new username" 
                              data-testid="input-new-username"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={usernameForm.control}
                      name="adminPassword"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Your Admin Password</FormLabel>
                          <FormControl>
                            <PasswordInput 
                              placeholder="Confirm with your password" 
                              data-testid="input-admin-password-username"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button 
                      type="submit" 
                      className="w-full"
                      disabled={updateUsernameMutation.isPending}
                      data-testid="button-update-username"
                    >
                      {updateUsernameMutation.isPending ? "Updating..." : "Update Username"}
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Change Email</CardTitle>
                <CardDescription>Update the user's email address</CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...emailForm}>
                  <form onSubmit={emailForm.handleSubmit((data) => updateEmailMutation.mutate(data))} className="space-y-4">
                    <FormField
                      control={emailForm.control}
                      name="newEmail"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>New Email</FormLabel>
                          <FormControl>
                            <Input 
                              type="email"
                              placeholder="Enter new email address" 
                              data-testid="input-new-email"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={emailForm.control}
                      name="adminPassword"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Your Admin Password</FormLabel>
                          <FormControl>
                            <PasswordInput 
                              placeholder="Confirm with your password" 
                              data-testid="input-admin-password-email"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button 
                      type="submit" 
                      className="w-full"
                      disabled={updateEmailMutation.isPending}
                      data-testid="button-update-email"
                    >
                      {updateEmailMutation.isPending ? "Updating..." : "Update Email"}
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Change Password</CardTitle>
                <CardDescription>Update the user's password</CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...passwordForm}>
                  <form onSubmit={passwordForm.handleSubmit((data) => updatePasswordMutation.mutate(data))} className="space-y-4">
                    <FormField
                      control={passwordForm.control}
                      name="newPassword"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>New Password</FormLabel>
                          <FormControl>
                            <PasswordInput 
                              placeholder="Enter new password" 
                              data-testid="input-new-password"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={passwordForm.control}
                      name="adminPassword"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Your Admin Password</FormLabel>
                          <FormControl>
                            <PasswordInput 
                              placeholder="Confirm with your password" 
                              data-testid="input-admin-password-password"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button 
                      type="submit" 
                      className="w-full"
                      disabled={updatePasswordMutation.isPending}
                      data-testid="button-update-password"
                    >
                      {updatePasswordMutation.isPending ? "Updating..." : "Update Password"}
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </div>

          <Card className="border-destructive/50">
            <CardHeader>
              <CardTitle className="text-destructive">Danger Zone</CardTitle>
              <CardDescription>Permanently delete this user and all their data</CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                variant="destructive"
                onClick={() => setShowDeleteDialog(true)}
                data-testid="button-delete-user"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete User
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the user <strong>{targetUser.username}</strong> and all their work hours data. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="my-4">
            <label className="text-sm font-medium">Confirm with your admin password:</label>
            <PasswordInput
              placeholder="Enter your admin password"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              data-testid="input-delete-password"
              className="mt-2"
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteUser}
              disabled={deleteUserMutation.isPending || !deletePassword}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete"
            >
              {deleteUserMutation.isPending ? "Deleting..." : "Delete User"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

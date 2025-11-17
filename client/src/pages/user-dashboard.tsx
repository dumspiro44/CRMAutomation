import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { addMonths, startOfMonth } from "date-fns";
import Header from "@/components/header";
import MonthlyHoursTable from "@/components/monthly-hours-table";
import AddHoursForm from "@/components/add-hours-form";
import MonthlySummary from "@/components/monthly-summary";
import HoursChart from "@/components/hours-chart";
import Footer from "@/components/footer";
import { useToast } from "@/hooks/use-toast";
import type { User, WorkHours } from "@shared/schema";

interface UserDashboardProps {
  user: User;
  onLogout: () => void;
}

export default function UserDashboard({ user, onLogout }: UserDashboardProps) {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(Date.UTC(now.getFullYear(), now.getMonth(), 1));
  });
  const { toast } = useToast();

  const { data: workHours = [], isLoading } = useQuery<WorkHours[]>({
    queryKey: ["/api/hours", currentMonth.toISOString()],
    queryFn: async () => {
      const response = await fetch(`/api/hours?month=${currentMonth.toISOString()}`);
      if (!response.ok) throw new Error("Failed to fetch work hours");
      return response.json();
    },
  });

  const addHoursMutation = useMutation({
    mutationFn: async (data: { date: string; hours: number; comment: string }) => {
      const response = await apiRequest("POST", "/api/hours", {
        userId: user.id,
        ...data,
      });
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/hours"] });
      toast({
        title: "Success",
        description: "Work hours entry added successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add work hours entry",
        variant: "destructive",
      });
    },
  });

  const updateHoursMutation = useMutation({
    mutationFn: async ({ id, hours, comment }: { id: string; hours: number; comment: string }) => {
      const response = await apiRequest("PATCH", `/api/hours/${id}`, { hours, comment });
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/hours"] });
      toast({
        title: "Success",
        description: "Entry updated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update entry",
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

  const handleAddEntry = async (date: string, hours: number, comment: string) => {
    await addHoursMutation.mutateAsync({ date, hours, comment });
  };

  const handleUpdateEntry = async (id: string, hours: number, comment: string) => {
    await updateHoursMutation.mutateAsync({ id, hours, comment });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header user={user} onLogout={onLogout} />
      <main className="flex-1 max-w-7xl mx-auto p-6 space-y-8">
        <div className="space-y-2">
          <h2 className="text-2xl font-semibold">Monthly Work Hours Report</h2>
          <p className="text-muted-foreground">
            Track and manage your work hours for each month
          </p>
        </div>

        {isLoading ? (
          <div className="border rounded-md p-12 text-center text-muted-foreground">
            Loading work hours...
          </div>
        ) : (
          <>
            <MonthlySummary workHours={workHours} currentMonth={currentMonth} />

            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <MonthlyHoursTable
                  workHours={workHours}
                  currentMonth={currentMonth}
                  onMonthChange={handleMonthChange}
                  onUpdateEntry={handleUpdateEntry}
                  isEditable={true}
                />
                
                <HoursChart workHours={workHours} currentMonth={currentMonth} />
              </div>
              <div>
                <AddHoursForm
                  onSubmit={handleAddEntry}
                  isPending={addHoursMutation.isPending}
                />
              </div>
            </div>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}

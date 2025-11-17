import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Clock, Calendar, TrendingUp } from "lucide-react";
import type { WorkHours } from "@shared/schema";

interface MonthlySummaryProps {
  workHours: WorkHours[];
  currentMonth: Date;
}

export default function MonthlySummary({ workHours, currentMonth }: MonthlySummaryProps) {
  const totalHours = workHours.reduce((sum, entry) => sum + entry.hours, 0);
  const daysWorked = workHours.length;
  const averageHours = daysWorked > 0 ? totalHours / daysWorked : 0;
  
  const workingDaysInMonth = 22;
  const expectedHours = workingDaysInMonth * 6;
  const percentageOfExpected = expectedHours > 0 ? (totalHours / expectedHours) * 100 : 0;

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Hours</CardTitle>
          <Clock className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold" data-testid="text-total-hours">
            {totalHours.toFixed(1)}h
          </div>
          <p className="text-xs text-muted-foreground">
            {daysWorked} {daysWorked === 1 ? 'day' : 'days'} worked
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Average per Day</CardTitle>
          <Calendar className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold" data-testid="text-average-hours">
            {averageHours.toFixed(1)}h
          </div>
          <p className="text-xs text-muted-foreground">
            Daily average
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Progress</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold" data-testid="text-progress">
            {percentageOfExpected.toFixed(0)}%
          </div>
          <p className="text-xs text-muted-foreground">
            Of expected {expectedHours}h
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

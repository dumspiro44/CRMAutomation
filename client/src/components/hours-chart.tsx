import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from "recharts";
import { format, eachDayOfInterval, startOfMonth, endOfMonth } from "date-fns";
import type { WorkHours } from "@shared/schema";

interface HoursChartProps {
  workHours: WorkHours[];
  currentMonth: Date;
}

export default function HoursChart({ workHours, currentMonth }: HoursChartProps) {
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const hoursByDate = workHours.reduce((acc, entry) => {
    acc[entry.date] = entry.hours;
    return acc;
  }, {} as Record<string, number>);

  const chartData = daysInMonth.map((day) => {
    const dateStr = format(day, "yyyy-MM-dd");
    const dayNumber = format(day, "d");
    return {
      day: dayNumber,
      hours: hoursByDate[dateStr] || 0,
      norm: 6,
    };
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Daily Hours Chart</CardTitle>
        <CardDescription>
          Work hours by day with 6-hour baseline norm
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="day" 
              label={{ value: "Day of Month", position: "insideBottom", offset: -5 }}
            />
            <YAxis 
              label={{ value: "Hours", angle: -90, position: "insideLeft" }}
            />
            <Tooltip 
              formatter={(value: number) => [`${value}h`, ""]}
              labelFormatter={(label) => `Day ${label}`}
            />
            <Legend />
            <ReferenceLine 
              y={6} 
              stroke="#10b981" 
              strokeDasharray="3 3" 
              label="Norm (6h)"
            />
            <Bar 
              dataKey="hours" 
              fill="hsl(var(--primary))" 
              name="Hours Worked"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Pencil, Check, X, ChevronLeft, ChevronRight } from "lucide-react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getMonth, getYear } from "date-fns";
import type { WorkHours } from "@shared/schema";

interface MonthlyHoursTableProps {
  workHours: WorkHours[];
  currentMonth: Date;
  onMonthChange: (delta: number) => void;
  onUpdateEntry?: (id: string, hours: number, comment: string) => Promise<void>;
  isEditable?: boolean;
}

export default function MonthlyHoursTable({ 
  workHours, 
  currentMonth, 
  onMonthChange,
  onUpdateEntry,
  isEditable = true 
}: MonthlyHoursTableProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editHours, setEditHours] = useState("");
  const [editComment, setEditComment] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const monthName = format(currentMonth, "MMMM yyyy");

  // Group work hours by date
  const hoursByDate = workHours.reduce((acc, entry) => {
    acc[entry.date] = entry;
    return acc;
  }, {} as Record<string, WorkHours>);

  const startEdit = (entry: WorkHours) => {
    setEditingId(entry.id);
    setEditHours(entry.hours.toString());
    setEditComment(entry.comment);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditHours("");
    setEditComment("");
  };

  const saveEdit = async (id: string) => {
    if (!onUpdateEntry) return;
    
    const hours = parseFloat(editHours);
    if (isNaN(hours) || hours < 0 || hours > 12) {
      return;
    }

    setIsUpdating(true);
    try {
      await onUpdateEntry(id, hours, editComment);
      setEditingId(null);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          size="icon"
          onClick={() => onMonthChange(-1)}
          data-testid="button-prev-month"
        >
          <ChevronLeft className="w-4 h-4" />
        </Button>
        <h2 className="text-lg font-semibold" data-testid="text-current-month">
          {monthName}
        </h2>
        <Button
          variant="outline"
          size="icon"
          onClick={() => onMonthChange(1)}
          data-testid="button-next-month"
        >
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-24">Day</TableHead>
              <TableHead className="w-32">Hours</TableHead>
              <TableHead>Comment</TableHead>
              {isEditable && <TableHead className="w-32 text-right">Actions</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {daysInMonth.map((day) => {
              const dateStr = format(day, "yyyy-MM-dd");
              const entry = hoursByDate[dateStr];
              const dayNumber = format(day, "d");
              const isEditing = entry && editingId === entry.id;

              if (!entry) {
                return (
                  <TableRow key={dateStr} className="opacity-50">
                    <TableCell className="font-medium">{dayNumber}</TableCell>
                    <TableCell className="text-muted-foreground">-</TableCell>
                    <TableCell className="text-muted-foreground">No entry</TableCell>
                    {isEditable && <TableCell />}
                  </TableRow>
                );
              }

              return (
                <TableRow key={entry.id} data-testid={`row-entry-${entry.id}`}>
                  <TableCell className="font-medium">{dayNumber}</TableCell>
                  <TableCell>
                    {isEditing ? (
                      <Input
                        type="number"
                        min="0"
                        max="12"
                        step="0.5"
                        value={editHours}
                        onChange={(e) => setEditHours(e.target.value)}
                        className="h-8"
                        data-testid="input-edit-hours"
                      />
                    ) : (
                      <span data-testid={`text-hours-${entry.id}`}>{entry.hours}h</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {isEditing ? (
                      <Textarea
                        value={editComment}
                        onChange={(e) => setEditComment(e.target.value)}
                        className="min-h-[60px]"
                        data-testid="input-edit-comment"
                      />
                    ) : (
                      <span data-testid={`text-comment-${entry.id}`}>
                        {entry.comment || "-"}
                      </span>
                    )}
                  </TableCell>
                  {isEditable && (
                    <TableCell className="text-right">
                      {isEditing ? (
                        <div className="flex gap-2 justify-end">
                          <Button
                            size="icon"
                            variant="default"
                            onClick={() => saveEdit(entry.id)}
                            disabled={isUpdating}
                            data-testid="button-save-edit"
                          >
                            <Check className="w-4 h-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="outline"
                            onClick={cancelEdit}
                            disabled={isUpdating}
                            data-testid="button-cancel-edit"
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      ) : (
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => startEdit(entry)}
                          data-testid={`button-edit-${entry.id}`}
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                      )}
                    </TableCell>
                  )}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

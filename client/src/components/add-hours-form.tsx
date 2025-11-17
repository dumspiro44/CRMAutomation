import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { z } from "zod";
import { format } from "date-fns";

const addHoursFormSchema = z.object({
  date: z.string(),
  hours: z.coerce.number().min(0, "Hours must be positive").max(24, "Hours cannot exceed 24"),
  comment: z.string().default(""),
});

type AddHoursFormData = z.infer<typeof addHoursFormSchema>;

interface AddHoursFormProps {
  onSubmit: (date: string, hours: number, comment: string) => Promise<void>;
  isPending: boolean;
}

export default function AddHoursForm({ onSubmit, isPending }: AddHoursFormProps) {
  const today = format(new Date(), "yyyy-MM-dd");

  const form = useForm<AddHoursFormData>({
    resolver: zodResolver(addHoursFormSchema),
    defaultValues: {
      date: today,
      hours: 0,
      comment: "",
    },
  });

  async function handleSubmit(data: AddHoursFormData) {
    await onSubmit(data.date, data.hours, data.comment);
    form.reset({ date: today, hours: 0, comment: "" });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add New Entry</CardTitle>
        <CardDescription>Record your work hours for today</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Date</FormLabel>
                  <FormControl>
                    <Input 
                      type="date" 
                      disabled
                      data-testid="input-date"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="hours"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Hours Worked</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      min="0" 
                      max="24" 
                      step="0.5"
                      placeholder="Enter hours (e.g., 8)"
                      data-testid="input-hours"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="comment"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Comment</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Add notes about your work (optional)"
                      className="min-h-[80px]"
                      data-testid="input-comment"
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
              disabled={isPending}
              data-testid="button-add-entry"
            >
              {isPending ? "Adding..." : "Add Entry"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

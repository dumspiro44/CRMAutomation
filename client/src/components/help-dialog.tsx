import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { HelpCircle } from "lucide-react";

export default function HelpDialog() {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          data-testid="button-help"
          className="ml-2"
          aria-label="Open help guide"
        >
          <HelpCircle className="w-5 h-5" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Help & Quick Guide</DialogTitle>
          <DialogDescription>
            Learn how to use Work Hours CRM effectively
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 text-sm">
          <div>
            <h3 className="font-semibold mb-1">For Users:</h3>
            <ul className="list-disc list-inside space-y-1 text-muted-foreground">
              <li>Track your daily work hours (maximum 12 hours per day)</li>
              <li>View and edit entries in the monthly calendar table</li>
              <li>Add comments to describe your work</li>
              <li>Navigate between months using arrow buttons</li>
              <li>Click the edit icon to modify existing entries</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-1">For Administrators:</h3>
            <ul className="list-disc list-inside space-y-1 text-muted-foreground">
              <li>View all users and their monthly work hours</li>
              <li>Access detailed user reports and history</li>
              <li>Change user credentials (username/password)</li>
              <li>Delete users if needed</li>
              <li>All admin actions require password confirmation</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-1">Tips:</h3>
            <ul className="list-disc list-inside space-y-1 text-muted-foreground">
              <li>Username must be at least 3 characters long</li>
              <li>Use decimal values for hours (e.g., 7.5 for 7 hours 30 minutes)</li>
              <li>Your data is saved automatically</li>
              <li>Click the eye icon to show/hide passwords</li>
            </ul>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

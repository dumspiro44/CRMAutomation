import { Button } from "@/components/ui/button";
import { Clock, LogOut } from "lucide-react";
import type { User } from "@shared/schema";

interface HeaderProps {
  user: User;
  onLogout: () => void;
}

export default function Header({ user, onLogout }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 border-b bg-card px-6 py-4">
      <div className="flex items-center justify-between max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-md bg-primary flex items-center justify-center">
            <Clock className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-lg font-semibold">Work Hours CRM</h1>
            <p className="text-sm text-muted-foreground">
              {user.role === "admin" ? "Administrator Panel" : `Welcome, ${user.username}`}
            </p>
          </div>
        </div>
        <Button 
          variant="outline" 
          onClick={onLogout}
          data-testid="button-logout"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </Button>
      </div>
    </header>
  );
}

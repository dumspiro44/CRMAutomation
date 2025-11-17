import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";
import type { User } from "@shared/schema";
import logoImage from "@assets/582d39e3-202c-43b1-8c57-e1d14c326078_1763370494082.jfif";
import HelpDialog from "@/components/help-dialog";

interface HeaderProps {
  user: User;
  onLogout: () => void;
}

export default function Header({ user, onLogout }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 border-b bg-card px-6 py-4">
      <div className="flex items-center justify-between max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-md overflow-hidden flex-shrink-0">
            <img 
              src={logoImage} 
              alt="Work Hours CRM Logo" 
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <h1 className="text-lg font-semibold">Work Hours CRM</h1>
            <p className="text-sm text-muted-foreground">
              {user.role === "admin" ? "Administrator Panel" : `Welcome, ${user.username}`}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <HelpDialog />
          <Button 
            variant="outline" 
            onClick={onLogout}
            data-testid="button-logout"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </div>
    </header>
  );
}

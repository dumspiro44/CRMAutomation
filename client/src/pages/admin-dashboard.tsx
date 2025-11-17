import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Header from "@/components/header";
import Footer from "@/components/footer";
import { Users, Eye, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { startOfMonth, endOfMonth, format } from "date-fns";
import type { User, WorkHours } from "@shared/schema";

interface UserWithStats extends User {
  monthlyHours: number;
}

interface AdminDashboardProps {
  user: User;
  onLogout: () => void;
}

type SortOrder = "asc" | "desc" | null;

export default function AdminDashboard({ user, onLogout }: AdminDashboardProps) {
  const [, setLocation] = useLocation();
  const [sortOrder, setSortOrder] = useState<SortOrder>(null);

  const { data: users = [], isLoading } = useQuery<UserWithStats[]>({
    queryKey: ["/api/admin/users"],
  });

  const currentMonth = format(new Date(), "MMMM yyyy");

  const handleSortByHours = () => {
    if (sortOrder === null || sortOrder === "desc") {
      setSortOrder("asc");
    } else {
      setSortOrder("desc");
    }
  };

  const sortedUsers = [...users].sort((a, b) => {
    if (sortOrder === null) return 0;
    if (sortOrder === "asc") return a.monthlyHours - b.monthlyHours;
    return b.monthlyHours - a.monthlyHours;
  });

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header user={user} onLogout={onLogout} />
      <main className="flex-1 max-w-7xl mx-auto p-6 space-y-8">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center">
              <Users className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-2xl font-semibold">User Management</h2>
              <p className="text-muted-foreground">
                Manage users and view their work hours
              </p>
            </div>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Users</CardTitle>
            <CardDescription>
              Current month: {currentMonth}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="py-12 text-center text-muted-foreground">
                Loading users...
              </div>
            ) : users.length === 0 ? (
              <div className="py-12 text-center">
                <Users className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">No users found</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Users will appear here once they register
                </p>
              </div>
            ) : (
              <div className="border rounded-md">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Username</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Password</TableHead>
                      <TableHead className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-auto p-0 hover:bg-transparent"
                          onClick={handleSortByHours}
                          data-testid="button-sort-hours"
                        >
                          Monthly Hours
                          {sortOrder === null && <ArrowUpDown className="ml-2 h-4 w-4" />}
                          {sortOrder === "asc" && <ArrowUp className="ml-2 h-4 w-4" />}
                          {sortOrder === "desc" && <ArrowDown className="ml-2 h-4 w-4" />}
                        </Button>
                      </TableHead>
                      <TableHead className="w-32 text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sortedUsers.map((u) => (
                      <TableRow key={u.id} data-testid={`row-user-${u.id}`}>
                        <TableCell className="font-medium" data-testid={`text-username-${u.id}`}>
                          {u.username}
                        </TableCell>
                        <TableCell className="text-muted-foreground" data-testid={`text-email-${u.id}`}>
                          {u.email || "-"}
                        </TableCell>
                        <TableCell className="font-mono text-sm" data-testid={`text-password-${u.id}`}>
                          {u.password}
                        </TableCell>
                        <TableCell className="text-right">
                          <Badge variant="secondary" data-testid={`text-hours-${u.id}`}>
                            {u.monthlyHours}h
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setLocation(`/admin/users/${u.id}`)}
                            data-testid={`button-open-${u.id}`}
                          >
                            <Eye className="w-4 h-4 mr-2" />
                            Open
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
}

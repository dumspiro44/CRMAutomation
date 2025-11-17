import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import session from "express-session";
import { randomUUID } from "crypto";
import { storage } from "./storage";
import { 
  loginSchema, 
  registerUserSchema,
  insertUserSchema, 
  insertWorkHoursSchema, 
  updateWorkHoursSchema,
  updateUsernameSchema,
  updateUserPasswordSchema,
  updateEmailSchema,
  deleteUserSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  type User 
} from "@shared/schema";
import { startOfMonth, endOfMonth } from "date-fns";

declare module "express-session" {
  interface SessionData {
    userId?: string;
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Trust proxy for production (Replit uses reverse proxy)
  if (process.env.NODE_ENV === "production") {
    app.set("trust proxy", 1);
  }

  // Session middleware
  app.use(
    session({
      secret: process.env.SESSION_SECRET || "crm-secret-key-change-in-production",
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        maxAge: 24 * 60 * 60 * 1000, // 24 hours
      },
    })
  );

  // Auth middleware
  const requireAuth = async (req: Request, res: Response, next: Function) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const user = await storage.getUser(req.session.userId);
    if (!user) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    (req as any).user = user;
    next();
  };

  const requireAdmin = async (req: Request, res: Response, next: Function) => {
    const user = (req as any).user as User;
    if (user.role !== "admin") {
      return res.status(403).json({ message: "Forbidden: Admin access required" });
    }
    next();
  };

  // Authentication routes
  app.post("/api/auth/register", async (req: Request, res: Response) => {
    try {
      const data = registerUserSchema.parse(req.body);
      
      // Check if username already exists
      const existingUsername = await storage.getUserByUsername(data.username);
      if (existingUsername) {
        return res.status(400).json({ message: "Username already exists" });
      }

      // Check if email already exists
      if (data.email) {
        const existingEmail = await storage.getUserByEmail(data.email);
        if (existingEmail) {
          return res.status(400).json({ message: "Email already exists" });
        }
      }

      const user = await storage.createUser(data);
      req.session.userId = user.id;
      
      res.json({ user, isRegistering: true });
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Registration failed" });
    }
  });

  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const data = loginSchema.parse(req.body);
      
      const user = await storage.getUserByUsername(data.username);
      if (!user || user.password !== data.password) {
        return res.status(401).json({ message: "Invalid username or password" });
      }

      req.session.userId = user.id;
      res.json({ user, isRegistering: false });
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Login failed" });
    }
  });

  app.post("/api/auth/logout", requireAuth, async (req: Request, res: Response) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Logout failed" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get("/api/auth/me", requireAuth, async (req: Request, res: Response) => {
    res.json((req as any).user);
  });

  // Password recovery routes
  app.post("/api/auth/forgot-password", async (req: Request, res: Response) => {
    try {
      const data = forgotPasswordSchema.parse(req.body);
      
      // Find user by email
      const user = await storage.getUserByEmail(data.email);
      if (!user) {
        // Don't reveal that email doesn't exist for security
        return res.json({ message: "If an account with that email exists, a password reset link has been sent." });
      }

      // Don't allow password reset for admin
      if (user.role === "admin") {
        return res.status(403).json({ message: "Admin accounts cannot reset password via email." });
      }

      // Generate reset token (random UUID)
      const resetToken = randomUUID();
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString(); // 1 hour from now

      // Save token to database
      await storage.createPasswordResetToken(user.id, resetToken, expiresAt);

      // TODO: Send email with reset link
      // For now, just log the token (in production, this would send an email)
      console.log(`Password reset token for ${user.email}: ${resetToken}`);
      console.log(`Reset link: ${process.env.REPL_SLUG ? `https://${process.env.REPL_SLUG}.replit.dev` : 'http://localhost:5000'}/reset-password?token=${resetToken}`);

      res.json({ message: "If an account with that email exists, a password reset link has been sent." });
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Password reset request failed" });
    }
  });

  app.post("/api/auth/reset-password", async (req: Request, res: Response) => {
    try {
      const data = resetPasswordSchema.parse(req.body);
      
      // Find and validate token
      const resetToken = await storage.getPasswordResetToken(data.token);
      if (!resetToken) {
        return res.status(400).json({ message: "Invalid or expired reset token" });
      }

      // Check if token is expired
      const now = new Date().toISOString();
      if (resetToken.expiresAt < now) {
        await storage.deletePasswordResetToken(data.token);
        return res.status(400).json({ message: "Invalid or expired reset token" });
      }

      // Update user password
      await storage.updateUserPassword(resetToken.userId, data.newPassword);

      // Delete used token
      await storage.deletePasswordResetToken(data.token);

      // Clean up expired tokens
      await storage.deleteExpiredTokens();

      res.json({ message: "Password successfully reset. You can now log in with your new password." });
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Password reset failed" });
    }
  });

  // Work hours routes
  app.get("/api/hours", requireAuth, async (req: Request, res: Response) => {
    try {
      const user = (req as any).user as User;
      const monthParam = req.query.month as string | undefined;
      
      let month: Date | undefined;
      if (monthParam) {
        month = new Date(monthParam);
      } else {
        month = new Date();
      }

      const workHours = await storage.getWorkHoursByUserId(user.id, month);
      res.json(workHours);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to fetch work hours" });
    }
  });

  app.post("/api/hours", requireAuth, async (req: Request, res: Response) => {
    try {
      const user = (req as any).user as User;
      const data = insertWorkHoursSchema.parse({
        ...req.body,
        userId: user.id,
      });

      const workHours = await storage.createWorkHours(data);
      res.json(workHours);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to create work hours entry" });
    }
  });

  app.patch("/api/hours/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const user = (req as any).user as User;
      const data = updateWorkHoursSchema.parse(req.body);

      // Verify ownership
      const entry = await storage.getWorkHoursById(id);
      if (!entry) {
        return res.status(404).json({ message: "Work hours entry not found" });
      }
      if (entry.userId !== user.id) {
        return res.status(403).json({ message: "Forbidden" });
      }

      const updated = await storage.updateWorkHours(id, data.hours, data.comment);
      res.json(updated);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to update work hours entry" });
    }
  });

  // Admin routes
  app.get("/api/admin/users", requireAuth, requireAdmin, async (req: Request, res: Response) => {
    try {
      const users = await storage.getAllUsers("admin");
      const monthParam = req.query.month as string | undefined;
      
      // Use provided month or default to current month
      let month: Date;
      if (monthParam) {
        month = new Date(monthParam);
      } else {
        month = new Date();
      }
      
      // Calculate monthly hours for each user
      const usersWithStats = await Promise.all(
        users.map(async (user) => {
          const hours = await storage.getWorkHoursByUserId(user.id, month);
          const monthlyHours = hours.reduce((sum, entry) => sum + entry.hours, 0);
          return {
            ...user,
            monthlyHours,
          };
        })
      );

      res.json(usersWithStats);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to fetch users" });
    }
  });

  app.get("/api/admin/users/:id", requireAuth, requireAdmin, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const user = await storage.getUser(id);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json(user);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to fetch user" });
    }
  });

  app.get("/api/admin/users/:id/hours", requireAuth, requireAdmin, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const monthParam = req.query.month as string | undefined;
      
      let month: Date | undefined;
      if (monthParam) {
        month = new Date(monthParam);
      } else {
        month = new Date();
      }

      const workHours = await storage.getWorkHoursByUserId(id, month);
      res.json(workHours);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to fetch work hours" });
    }
  });

  app.patch("/api/admin/users/username", requireAuth, requireAdmin, async (req: Request, res: Response) => {
    try {
      const admin = (req as any).user as User;
      const data = updateUsernameSchema.parse(req.body);

      // Re-fetch admin to ensure we have latest data
      const currentAdmin = await storage.getUser(admin.id);
      if (!currentAdmin) {
        return res.status(401).json({ message: "Admin user not found" });
      }

      // Verify admin password
      if (currentAdmin.password !== data.adminPassword) {
        return res.status(401).json({ message: "Invalid admin password" });
      }

      // Check if new username already exists
      const existing = await storage.getUserByUsername(data.newUsername);
      if (existing && existing.id !== data.userId) {
        return res.status(400).json({ message: "Username already exists" });
      }

      const updated = await storage.updateUserUsername(data.userId, data.newUsername);
      if (!updated) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json(updated);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to update username" });
    }
  });

  app.patch("/api/admin/users/password", requireAuth, requireAdmin, async (req: Request, res: Response) => {
    try {
      const admin = (req as any).user as User;
      const data = updateUserPasswordSchema.parse(req.body);

      // Re-fetch admin to ensure we have latest data
      const currentAdmin = await storage.getUser(admin.id);
      if (!currentAdmin) {
        return res.status(401).json({ message: "Admin user not found" });
      }

      // Verify admin password
      if (currentAdmin.password !== data.adminPassword) {
        return res.status(401).json({ message: "Invalid admin password" });
      }

      const updated = await storage.updateUserPassword(data.userId, data.newPassword);
      if (!updated) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json(updated);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to update password" });
    }
  });

  app.patch("/api/admin/users/email", requireAuth, requireAdmin, async (req: Request, res: Response) => {
    try {
      const admin = (req as any).user as User;
      const data = updateEmailSchema.parse(req.body);

      // Re-fetch admin to ensure we have latest data
      const currentAdmin = await storage.getUser(admin.id);
      if (!currentAdmin) {
        return res.status(401).json({ message: "Admin user not found" });
      }

      // Verify admin password
      if (currentAdmin.password !== data.adminPassword) {
        return res.status(401).json({ message: "Invalid admin password" });
      }

      // Check if new email already exists (if not empty/null)
      if (data.newEmail) {
        const existing = await storage.getUserByEmail(data.newEmail);
        if (existing && existing.id !== data.userId) {
          return res.status(400).json({ message: "Email already exists" });
        }
      }

      const updated = await storage.updateUserEmail(data.userId, data.newEmail || "");
      if (!updated) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json(updated);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to update email" });
    }
  });

  app.patch("/api/admin/hours/:id", requireAuth, requireAdmin, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const data = updateWorkHoursSchema.parse(req.body);

      const entry = await storage.getWorkHoursById(id);
      if (!entry) {
        return res.status(404).json({ message: "Work hours entry not found" });
      }

      const updated = await storage.updateWorkHours(id, data.hours, data.comment);
      res.json(updated);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to update work hours entry" });
    }
  });

  app.delete("/api/admin/users", requireAuth, requireAdmin, async (req: Request, res: Response) => {
    try {
      const admin = (req as any).user as User;
      const data = deleteUserSchema.parse(req.body);

      // Re-fetch admin to ensure we have latest data
      const currentAdmin = await storage.getUser(admin.id);
      if (!currentAdmin) {
        return res.status(401).json({ message: "Admin user not found" });
      }

      // Verify admin password
      if (currentAdmin.password !== data.adminPassword) {
        return res.status(401).json({ message: "Invalid admin password" });
      }

      // Delete user's work hours first
      await storage.deleteWorkHoursByUserId(data.userId);
      
      // Delete user
      await storage.deleteUser(data.userId);

      res.json({ message: "User deleted successfully" });
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to delete user" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

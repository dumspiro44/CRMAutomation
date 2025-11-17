import { type User, type InsertUser, type WorkHours, type InsertWorkHours, users, workHours, passwordResetTokens } from "@shared/schema";
import { randomUUID } from "crypto";
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { eq, and, gte, lte, sql } from "drizzle-orm";

export interface PasswordResetToken {
  id: string;
  userId: string;
  token: string;
  expiresAt: string;
  createdAt: string;
}

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserUsername(id: string, newUsername: string): Promise<User | undefined>;
  updateUserPassword(id: string, newPassword: string): Promise<User | undefined>;
  updateUserEmail(id: string, newEmail: string): Promise<User | undefined>;
  deleteUser(id: string): Promise<void>;
  getAllUsers(excludeRole?: string): Promise<User[]>;
  
  // Work hours methods
  getWorkHoursByUserId(userId: string, month?: Date): Promise<WorkHours[]>;
  getWorkHoursById(id: string): Promise<WorkHours | undefined>;
  createWorkHours(workHours: InsertWorkHours): Promise<WorkHours>;
  updateWorkHours(id: string, hours: number, comment: string): Promise<WorkHours | undefined>;
  deleteWorkHoursByUserId(userId: string): Promise<void>;
  
  // Password reset token methods
  createPasswordResetToken(userId: string, token: string, expiresAt: string): Promise<PasswordResetToken>;
  getPasswordResetToken(token: string): Promise<PasswordResetToken | undefined>;
  deletePasswordResetToken(token: string): Promise<void>;
  deleteExpiredTokens(): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private workHours: Map<string, WorkHours>;
  private resetTokens: Map<string, PasswordResetToken>;

  constructor() {
    this.users = new Map();
    this.workHours = new Map();
    this.resetTokens = new Map();
    
    // Create default admin user
    this.initializeDefaultAdmin();
  }

  private initializeDefaultAdmin() {
    const adminId = "default-admin-id";
    const defaultAdmin: User = {
      id: adminId,
      username: "admin",
      password: "admin",
      email: null,
      role: "admin",
    };
    this.users.set(adminId, defaultAdmin);
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === email,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      email: insertUser.email ?? null,
      role: insertUser.role ?? "user"
    };
    this.users.set(id, user);
    return user;
  }

  async updateUserUsername(id: string, newUsername: string): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, username: newUsername };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async updateUserPassword(id: string, newPassword: string): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, password: newPassword };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async updateUserEmail(id: string, newEmail: string): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, email: newEmail };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async deleteUser(id: string): Promise<void> {
    this.users.delete(id);
  }

  async getAllUsers(excludeRole?: string): Promise<User[]> {
    const allUsers = Array.from(this.users.values());
    if (excludeRole) {
      return allUsers.filter(user => user.role !== excludeRole);
    }
    return allUsers;
  }

  // Work hours methods
  async getWorkHoursByUserId(userId: string, month?: Date): Promise<WorkHours[]> {
    let entries = Array.from(this.workHours.values()).filter(
      (wh) => wh.userId === userId
    );

    if (month) {
      const year = month.getUTCFullYear();
      const monthNum = month.getUTCMonth();
      
      entries = entries.filter((wh) => {
        const entryDate = new Date(wh.date + 'T00:00:00Z');
        return entryDate.getUTCFullYear() === year && entryDate.getUTCMonth() === monthNum;
      });
    }

    return entries.sort((a, b) => a.date.localeCompare(b.date));
  }

  async getWorkHoursById(id: string): Promise<WorkHours | undefined> {
    return this.workHours.get(id);
  }

  async createWorkHours(insertWorkHours: InsertWorkHours): Promise<WorkHours> {
    const id = randomUUID();
    const workHours: WorkHours = { 
      ...insertWorkHours, 
      id,
      comment: insertWorkHours.comment ?? ""
    };
    this.workHours.set(id, workHours);
    return workHours;
  }

  async updateWorkHours(id: string, hours: number, comment: string): Promise<WorkHours | undefined> {
    const workHours = this.workHours.get(id);
    if (!workHours) return undefined;
    
    const updated = { ...workHours, hours, comment };
    this.workHours.set(id, updated);
    return updated;
  }

  async deleteWorkHoursByUserId(userId: string): Promise<void> {
    const entries = await this.getWorkHoursByUserId(userId);
    entries.forEach(entry => this.workHours.delete(entry.id));
  }

  // Password reset token methods
  async createPasswordResetToken(userId: string, token: string, expiresAt: string): Promise<PasswordResetToken> {
    const id = randomUUID();
    const resetToken: PasswordResetToken = {
      id,
      userId,
      token,
      expiresAt,
      createdAt: new Date().toISOString(),
    };
    this.resetTokens.set(token, resetToken);
    return resetToken;
  }

  async getPasswordResetToken(token: string): Promise<PasswordResetToken | undefined> {
    return this.resetTokens.get(token);
  }

  async deletePasswordResetToken(token: string): Promise<void> {
    this.resetTokens.delete(token);
  }

  async deleteExpiredTokens(): Promise<void> {
    const now = new Date().toISOString();
    Array.from(this.resetTokens.values()).forEach(token => {
      if (token.expiresAt < now) {
        this.resetTokens.delete(token.token);
      }
    });
  }
}

// Database storage implementation
export class DBStorage implements IStorage {
  private db: ReturnType<typeof drizzle>;

  constructor() {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error("DATABASE_URL is not set");
    }
    const sqlClient = neon(connectionString);
    this.db = drizzle(sqlClient);
    
    // Initialize default admin user
    this.initializeDefaultAdmin();
  }

  private async initializeDefaultAdmin() {
    try {
      const existingAdmin = await this.getUserByUsername("admin");
      if (!existingAdmin) {
        await this.db.insert(users).values({
          username: "admin",
          password: "admin",
          email: null,
          role: "admin",
        });
      }
    } catch (error) {
      console.error("Failed to initialize default admin:", error);
    }
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const result = await this.db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await this.db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await this.db.select().from(users).where(eq(users.email, email)).limit(1);
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await this.db.insert(users).values({
      username: insertUser.username,
      password: insertUser.password,
      email: insertUser.email ?? null,
      role: insertUser.role ?? "user",
    }).returning();
    return result[0];
  }

  async updateUserUsername(id: string, newUsername: string): Promise<User | undefined> {
    const result = await this.db.update(users)
      .set({ username: newUsername })
      .where(eq(users.id, id))
      .returning();
    return result[0];
  }

  async updateUserPassword(id: string, newPassword: string): Promise<User | undefined> {
    const result = await this.db.update(users)
      .set({ password: newPassword })
      .where(eq(users.id, id))
      .returning();
    return result[0];
  }

  async updateUserEmail(id: string, newEmail: string): Promise<User | undefined> {
    const result = await this.db.update(users)
      .set({ email: newEmail })
      .where(eq(users.id, id))
      .returning();
    return result[0];
  }

  async deleteUser(id: string): Promise<void> {
    await this.db.delete(users).where(eq(users.id, id));
  }

  async getAllUsers(excludeRole?: string): Promise<User[]> {
    if (excludeRole) {
      return await this.db.select().from(users).where(sql`${users.role} != ${excludeRole}`);
    }
    return await this.db.select().from(users);
  }

  // Work hours methods
  async getWorkHoursByUserId(userId: string, month?: Date): Promise<WorkHours[]> {
    let query = this.db.select().from(workHours).where(eq(workHours.userId, userId));
    
    if (month) {
      const year = month.getUTCFullYear();
      const monthNum = month.getUTCMonth();
      const startDate = `${year}-${String(monthNum + 1).padStart(2, '0')}-01`;
      const endDay = new Date(Date.UTC(year, monthNum + 1, 0)).getUTCDate();
      const endDate = `${year}-${String(monthNum + 1).padStart(2, '0')}-${String(endDay).padStart(2, '0')}`;
      
      return await this.db.select()
        .from(workHours)
        .where(
          and(
            eq(workHours.userId, userId),
            gte(workHours.date, startDate),
            lte(workHours.date, endDate)
          )
        )
        .orderBy(workHours.date);
    }
    
    return await query.orderBy(workHours.date);
  }

  async getWorkHoursById(id: string): Promise<WorkHours | undefined> {
    const result = await this.db.select().from(workHours).where(eq(workHours.id, id)).limit(1);
    return result[0];
  }

  async createWorkHours(insertWorkHours: InsertWorkHours): Promise<WorkHours> {
    const result = await this.db.insert(workHours).values({
      userId: insertWorkHours.userId,
      date: insertWorkHours.date,
      hours: insertWorkHours.hours,
      comment: insertWorkHours.comment ?? "",
    }).returning();
    return result[0];
  }

  async updateWorkHours(id: string, hours: number, comment: string): Promise<WorkHours | undefined> {
    const result = await this.db.update(workHours)
      .set({ hours, comment })
      .where(eq(workHours.id, id))
      .returning();
    return result[0];
  }

  async deleteWorkHoursByUserId(userId: string): Promise<void> {
    await this.db.delete(workHours).where(eq(workHours.userId, userId));
  }

  // Password reset token methods
  async createPasswordResetToken(userId: string, token: string, expiresAt: string): Promise<PasswordResetToken> {
    const result = await this.db.insert(passwordResetTokens).values({
      userId,
      token,
      expiresAt,
    }).returning();
    return result[0];
  }

  async getPasswordResetToken(token: string): Promise<PasswordResetToken | undefined> {
    const result = await this.db.select().from(passwordResetTokens).where(eq(passwordResetTokens.token, token)).limit(1);
    return result[0];
  }

  async deletePasswordResetToken(token: string): Promise<void> {
    await this.db.delete(passwordResetTokens).where(eq(passwordResetTokens.token, token));
  }

  async deleteExpiredTokens(): Promise<void> {
    const now = new Date().toISOString();
    await this.db.delete(passwordResetTokens).where(sql`${passwordResetTokens.expiresAt} < ${now}`);
  }
}

export const storage = new DBStorage();

import { type User, type InsertUser, type WorkHours, type InsertWorkHours } from "@shared/schema";
import { randomUUID } from "crypto";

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
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private workHours: Map<string, WorkHours>;

  constructor() {
    this.users = new Map();
    this.workHours = new Map();
    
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
}

export const storage = new MemStorage();

import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, date, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table with role field
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email"),
  role: text("role", { enum: ["user", "admin"] }).notNull().default("user"),
});

// Work hours entries table
export const workHours = pgTable("work_hours", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  date: date("date").notNull(),
  hours: real("hours").notNull(),
  comment: text("comment").notNull().default(""),
});

// Password reset tokens table
export const passwordResetTokens = pgTable("password_reset_tokens", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  token: text("token").notNull().unique(),
  expiresAt: text("expires_at").notNull(),
  createdAt: text("created_at").notNull().default(sql`now()`),
});

// User schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true }).extend({
  username: z.string()
    .min(3, "Username must be at least 3 characters")
    .regex(/^[a-zA-Z0-9_]+$/, "Username can only contain Latin letters, numbers, and underscores"),
  password: z.string().min(1, "Password is required"),
  email: z.string().email("Invalid email format").optional(),
});

// Separate registration schema for regular users (email required)
export const registerUserSchema = insertUserSchema.extend({
  email: z.string().email("Invalid email format").min(1, "Email is required"),
});

export const loginSchema = z.object({
  username: z.string()
    .min(3, "Username must be at least 3 characters")
    .regex(/^[a-zA-Z0-9_]+$/, "Username can only contain Latin letters, numbers, and underscores"),
  password: z.string().min(1, "Password is required"),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Work hours schemas
export const insertWorkHoursSchema = createInsertSchema(workHours).omit({ id: true }).extend({
  hours: z.coerce.number().min(0, "Hours must be positive").max(12, "Hours cannot exceed 12"),
});
export const updateWorkHoursSchema = z.object({
  hours: z.coerce.number().min(0, "Hours must be positive").max(12, "Hours cannot exceed 12"),
  comment: z.string().default(""),
});

export type InsertWorkHours = z.infer<typeof insertWorkHoursSchema>;
export type WorkHours = typeof workHours.$inferSelect;

// Admin action schemas
export const updateUsernameSchema = z.object({
  userId: z.string(),
  newUsername: z.string()
    .min(3, "Username must be at least 3 characters")
    .regex(/^[a-zA-Z0-9_]+$/, "Username can only contain Latin letters, numbers, and underscores"),
  adminPassword: z.string().min(1, "Admin password is required"),
});

export const updateUserPasswordSchema = z.object({
  userId: z.string(),
  newPassword: z.string().min(1, "New password is required"),
  adminPassword: z.string().min(1, "Admin password is required"),
});

export const deleteUserSchema = z.object({
  userId: z.string(),
  adminPassword: z.string().min(1, "Admin password is required"),
});

export const updateEmailSchema = z.object({
  userId: z.string(),
  newEmail: z.string().email("Invalid email format"),
  adminPassword: z.string().min(1, "Admin password is required"),
});

// Password recovery schemas
export const forgotPasswordSchema = z.object({
  email: z.string().email("Invalid email format"),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, "Reset token is required"),
  newPassword: z.string().min(1, "New password is required"),
});

import {
  pgEnum,
  pgTable,
  text,
  timestamp,
  varchar,
  integer,
  boolean,
  decimal
} from "drizzle-orm/pg-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 */
export const userRoleEnum = pgEnum("user_role", ["user", "admin"]);
export const users = pgTable("users", {
  id: varchar("id", { length: 64 }).primaryKey(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: userRoleEnum("role").default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Planos de assinatura disponíveis
 */
export const plans = pgTable("plans", {
  id: varchar("id", { length: 64 }).primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  priceMonthly: integer("priceMonthly").notNull(), // em centavos (29700 = R$ 297,00)
  mercadoPagoPreapprovalPlanId: varchar("mercadoPagoPreapprovalPlanId", { length: 255 }),
  features: text("features"), // JSON string com features
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow(),
});

export type Plan = typeof plans.$inferSelect;
export type InsertPlan = typeof plans.$inferInsert;

/**
 * Produtos (robôs de investimento) disponíveis em cada plano
 */
export const products = pgTable("products", {
  id: varchar("id", { length: 64 }).primaryKey(),
  planId: varchar("planId", { length: 64 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  fileUrl: text("fileUrl"), // URL do arquivo no S3
  fileName: varchar("fileName", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow(),
});

export type Product = typeof products.$inferSelect;
export type InsertProduct = typeof products.$inferInsert;

/**
 * Vídeos tutoriais para cada plano
 */
export const tutorials = pgTable("tutorials", {
  id: varchar("id", { length: 64 }).primaryKey(),
  planId: varchar("planId", { length: 64 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  videoUrl: text("videoUrl").notNull(), // URL do vídeo (YouTube, Vimeo, etc)
  order: integer("order").default(0),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow(),
});

export type Tutorial = typeof tutorials.$inferSelect;
export type InsertTutorial = typeof tutorials.$inferInsert;

/**
 * Assinaturas dos usuários
 */
export const subscriptionStatusEnum = pgEnum("subscription_status", ["active", "paused", "cancelled", "pending"]);
export const subscriptions = pgTable("subscriptions", {
  id: varchar("id", { length: 64 }).primaryKey(),
  userId: varchar("userId", { length: 64 }).notNull(),
  planId: varchar("planId", { length: 64 }).notNull(),
  mercadoPagoSubscriptionId: varchar("mercadoPagoSubscriptionId", { length: 255 }),
  status: subscriptionStatusEnum("status").default("pending").notNull(),
  startDate: timestamp("startDate"),
  endDate: timestamp("endDate"),
  nextBillingDate: timestamp("nextBillingDate"),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow(),
});

export type Subscription = typeof subscriptions.$inferSelect;
export type InsertSubscription = typeof subscriptions.$inferInsert;

/**
 * Histórico de pagamentos
 */
export const paymentStatusEnum = pgEnum("payment_status", ["approved", "pending", "failed", "cancelled"]);
export const payments = pgTable("payments", {
  id: varchar("id", { length: 64 }).primaryKey(),
  subscriptionId: varchar("subscriptionId", { length: 64 }).notNull(),
  mercadoPagoPaymentId: varchar("mercadoPagoPaymentId", { length: 255 }),
  amount: integer("amount").notNull(), // em centavos
  status: paymentStatusEnum("status").default("pending").notNull(),
  paymentDate: timestamp("paymentDate"),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow(),
});

export type Payment = typeof payments.$inferSelect;
export type InsertPayment = typeof payments.$inferInsert;


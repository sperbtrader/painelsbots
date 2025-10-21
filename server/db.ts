import { eq, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { 
  InsertUser, 
  users,
  plans,
  products,
  tutorials,
  subscriptions,
  payments,
  Plan,
  Product,
  Tutorial,
  Subscription,
  Payment
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(postgres(process.env.DATABASE_URL));
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.id) {
    throw new Error("User ID is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      id: user.id,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role === undefined) {
      if (user.id === ENV.ownerId) {
        user.role = 'admin';
        values.role = 'admin';
        updateSet.role = 'admin';
      }
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onConflictDoUpdate({
        target: users.id,
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUser(id: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============ PLANS ============

export async function getAllPlans(): Promise<Plan[]> {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(plans).orderBy(plans.priceMonthly);
}

export async function getPlanById(planId: string): Promise<Plan | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(plans).where(eq(plans.id, planId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ============ PRODUCTS ============

export async function getProductsByPlanId(planId: string): Promise<Product[]> {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(products).where(eq(products.planId, planId));
}

// ============ TUTORIALS ============

export async function getTutorialsByPlanId(planId: string): Promise<Tutorial[]> {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(tutorials)
    .where(eq(tutorials.planId, planId))
    .orderBy(tutorials.order);
}

// ============ SUBSCRIPTIONS ============

export async function getUserSubscriptions(userId: string): Promise<Subscription[]> {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(subscriptions).where(eq(subscriptions.userId, userId));
}

export async function getActiveSubscription(userId: string, planId: string): Promise<Subscription | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(subscriptions)
    .where(and(
      eq(subscriptions.userId, userId),
      eq(subscriptions.planId, planId),
      eq(subscriptions.status, "active")
    ))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createSubscription(subscription: typeof subscriptions.$inferInsert): Promise<Subscription> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(subscriptions).values(subscription);
  const result = await db.select().from(subscriptions)
    .where(eq(subscriptions.id, subscription.id))
    .limit(1);
  
  if (result.length === 0) throw new Error("Failed to create subscription");
  return result[0];
}

export async function updateSubscriptionStatus(subscriptionId: string, status: "active" | "paused" | "cancelled" | "pending"): Promise<void> {
  const db = await getDb();
  if (!db) return;
  
  await db.update(subscriptions)
    .set({ status, updatedAt: new Date() })
    .where(eq(subscriptions.id, subscriptionId));
}

// ============ PAYMENTS ============

export async function createPayment(payment: typeof payments.$inferInsert): Promise<Payment> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(payments).values(payment);
  const result = await db.select().from(payments)
    .where(eq(payments.id, payment.id))
    .limit(1);
  
  if (result.length === 0) throw new Error("Failed to create payment");
  return result[0];
}

export async function updatePaymentStatus(paymentId: string, status: "approved" | "pending" | "failed" | "cancelled"): Promise<void> {
  const db = await getDb();
  if (!db) return;
  
  await db.update(payments)
    .set({ status, updatedAt: new Date() })
    .where(eq(payments.id, paymentId));
}


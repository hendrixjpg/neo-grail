import { db } from './index.ts';
import { users, paymentMethods, orders } from './schema.ts';
import { eq, and } from 'drizzle-orm';

// Helper to sanitize database errors and log them securely
function handleDbError(operation: string, error: unknown): never {
  console.error(`Database error during [${operation}]:`, error);
  throw new Error(`Database operation [${operation}] failed. Please try again later.`, { cause: error });
}

export async function getOrCreateUser(uid: string, email: string) {
  try {
    const result = await db.insert(users)
      .values({
        uid,
        email,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    handleDbError('getOrCreateUser', error);
  }
}

export async function getPaymentMethods(userDbId: number) {
  try {
    return await db.select()
      .from(paymentMethods)
      .where(eq(paymentMethods.userId, userDbId));
  } catch (error) {
    handleDbError('getPaymentMethods', error);
  }
}

export async function addPaymentMethod(userDbId: number, data: {
  cardNumber: string;
  cardName: string;
  expiryDate: string;
  cvv: string;
}) {
  try {
    // Check if the user already has payment methods
    const existing = await db.select()
      .from(paymentMethods)
      .where(eq(paymentMethods.userId, userDbId));
    
    const isDefault = existing.length === 0;

    const result = await db.insert(paymentMethods)
      .values({
        userId: userDbId,
        cardNumber: data.cardNumber,
        cardName: data.cardName,
        expiryDate: data.expiryDate,
        cvv: data.cvv,
        isDefault,
      })
      .returning();

    return result[0];
  } catch (error) {
    handleDbError('addPaymentMethod', error);
  }
}

export async function removePaymentMethod(userDbId: number, methodId: number) {
  try {
    // Find if the method to delete is currently default
    const current = await db.select()
      .from(paymentMethods)
      .where(and(eq(paymentMethods.userId, userDbId), eq(paymentMethods.id, methodId)));
    
    if (current.length === 0) {
      throw new Error("Payment method not found or does not belong to user");
    }

    const wasDefault = current[0].isDefault;

    // Delete the method
    await db.delete(paymentMethods)
      .where(and(eq(paymentMethods.userId, userDbId), eq(paymentMethods.id, methodId)));

    // If it was default, make another card the default
    if (wasDefault) {
      const remaining = await db.select()
        .from(paymentMethods)
        .where(eq(paymentMethods.userId, userDbId))
        .limit(1);
      
      if (remaining.length > 0) {
        await db.update(paymentMethods)
          .set({ isDefault: true })
          .where(eq(paymentMethods.id, remaining[0].id));
      }
    }
  } catch (error) {
    handleDbError('removePaymentMethod', error);
  }
}

export async function setDefaultPaymentMethod(userDbId: number, methodId: number) {
  try {
    // Set all default flags to false for this user
    await db.update(paymentMethods)
      .set({ isDefault: false })
      .where(eq(paymentMethods.userId, userDbId));

    // Set target method default to true
    await db.update(paymentMethods)
      .set({ isDefault: true })
      .where(and(eq(paymentMethods.userId, userDbId), eq(paymentMethods.id, methodId)));
  } catch (error) {
    handleDbError('setDefaultPaymentMethod', error);
  }
}

export async function getOrders(userDbId: number) {
  try {
    return await db.select()
      .from(orders)
      .where(eq(orders.userId, userDbId));
  } catch (error) {
    handleDbError('getOrders', error);
  }
}

export async function addOrder(userDbId: number, data: {
  orderId: string;
  itemsJson: string;
  shippingJson: string;
  subtotal: number;
  shippingCost: number;
  total: number;
  date: string;
  fulfillmentJson?: string;
}) {
  try {
    const result = await db.insert(orders)
      .values({
        userId: userDbId,
        orderId: data.orderId,
        itemsJson: data.itemsJson,
        shippingJson: data.shippingJson,
        subtotal: data.subtotal,
        shippingCost: data.shippingCost,
        total: data.total,
        date: data.date,
        fulfillmentJson: data.fulfillmentJson || null,
      })
      .returning();

    return result[0];
  } catch (error) {
    handleDbError('addOrder', error);
  }
}

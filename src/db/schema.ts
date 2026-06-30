import { relations } from 'drizzle-orm';
import { integer, pgTable, serial, text, timestamp, boolean } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(), // Firebase Auth UID
  email: text('email').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const paymentMethods = pgTable('payment_methods', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  cardNumber: text('card_number').notNull(),
  cardName: text('card_name').notNull(),
  expiryDate: text('expiry_date').notNull(),
  cvv: text('cvv').notNull(),
  isDefault: boolean('is_default').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  orderId: text('order_id').notNull().unique(), // The external tracking ID
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'set null' }),
  itemsJson: text('items_json').notNull(), // JSON string of CartItem[]
  shippingJson: text('shipping_json').notNull(), // JSON string of ShippingDetails
  subtotal: integer('subtotal').notNull(), // Stored as cents or dollars? Let's match original type (number)
  shippingCost: integer('shipping_cost').notNull(),
  total: integer('total').notNull(),
  date: text('date').notNull(),
  fulfillmentJson: text('fulfillment_json'), // JSON string of OrderItemFulfillment[]
  createdAt: timestamp('created_at').defaultNow(),
});

export const usersRelations = relations(users, ({ many }) => ({
  paymentMethods: many(paymentMethods),
  orders: many(orders),
}));

export const paymentMethodsRelations = relations(paymentMethods, ({ one }) => ({
  user: one(users, {
    fields: [paymentMethods.userId],
    references: [users.id],
  }),
}));

export const ordersRelations = relations(orders, ({ one }) => ({
  user: one(users, {
    fields: [orders.userId],
    references: [users.id],
  }),
}));

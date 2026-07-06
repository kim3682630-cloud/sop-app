import {
  pgTable,
  text,
  varchar,
  integer,
  boolean,
  timestamp,
  serial,
  jsonb,
  pgEnum,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Enums
export const userRoleEnum = pgEnum('user_role', ['super_admin', 'store_admin', 'store_staff']);
export const productCategoryEnum = pgEnum('product_category', [
  '奶茶', '果茶', '咖啡', '奶茶冷藏', '奶茶热', '小食', '其他',
]);
export const productStatusEnum = pgEnum('product_status', ['published', 'draft']);

// Tables
export const products = pgTable('products', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  category: productCategoryEnum('category').notNull().default('奶茶'),
  imageUrl: text('image_url'),
  description: text('description'),
  status: productStatusEnum('status').notNull().default('draft'),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const sopSteps = pgTable('sop_steps', {
  id: serial('id').primaryKey(),
  productId: integer('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
  stepNumber: integer('step_number').notNull(),
  title: varchar('title', { length: 200 }).notNull(),
  description: text('description').notNull(),
  imageUrl: text('image_url'),
  tips: text('tips'),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const formulaMaterials = pgTable('formula_materials', {
  id: serial('id').primaryKey(),
  productId: integer('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
  materialName: varchar('material_name', { length: 100 }).notNull(),
  amount: varchar('amount', { length: 50 }).notNull(),
  unit: varchar('unit', { length: 20 }).notNull(),
  notes: text('notes'),
  isOptional: boolean('is_optional').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const stores = pgTable('stores', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  code: varchar('code', { length: 20 }).notNull().unique(),
  address: text('address'),
  contact: varchar('contact', { length: 50 }),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  username: varchar('username', { length: 50 }).notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  realName: varchar('real_name', { length: 50 }).notNull(),
  role: userRoleEnum('role').notNull().default('store_staff'),
  storeId: integer('store_id').references(() => stores.id),
  isActive: boolean('is_active').notNull().default(true),
  lastLoginAt: timestamp('last_login_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Relations
export const productsRelations = relations(products, ({ many }) => ({
  sopSteps: many(sopSteps),
  formulaMaterials: many(formulaMaterials),
}));

export const sopStepsRelations = relations(sopSteps, ({ one }) => ({
  product: one(products, { fields: [sopSteps.productId], references: [products.id] }),
}));

export const formulaMaterialsRelations = relations(formulaMaterials, ({ one }) => ({
  product: one(products, { fields: [formulaMaterials.productId], references: [products.id] }),
}));

export const usersRelations = relations(users, ({ one }) => ({
  store: one(stores, { fields: [users.storeId], references: [stores.id] }),
}));

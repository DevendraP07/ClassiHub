import { relations } from "drizzle-orm";
import {
	boolean,
	index,
	integer,
	numeric,
	pgEnum,
	pgTable,
	text,
	timestamp,
} from "drizzle-orm/pg-core";

// ─────────────────────────────────────────────
// ENUMS
// ─────────────────────────────────────────────
export const userRoleEnum = pgEnum("user_role", ["buyer", "seller"]);

export const listingCategoryEnum = pgEnum("listing_category", [
	"electronics",
	"vehicles",
	"property",
	"furniture",
	"clothing",
	"services",
	"rentals",
	"jobs",
	"other",
]);

export const listingStatusEnum = pgEnum("listing_status", [
	"active",
	"sold",
	"inactive",
	"deleted",
]);

export const reportReasonEnum = pgEnum("report_reason", [
	"spam",
	"fraud",
	"inappropriate",
	"wrong_category",
	"duplicate",
	"other",
]);

// ─────────────────────────────────────────────
// BETTER AUTH TABLES (DO NOT RENAME COLUMNS)
// ─────────────────────────────────────────────
export const user = pgTable("user", {
	id: text("id").primaryKey(),
	name: text("name").notNull(),
	email: text("email").notNull().unique(),
	emailVerified: boolean("email_verified")
		.$defaultFn(() => false)
		.notNull(),
	image: text("image"),
	createdAt: timestamp("created_at")
		.$defaultFn(() => new Date())
		.notNull(),
	updatedAt: timestamp("updated_at")
		.$defaultFn(() => new Date())
		.notNull(),
	// Additional fields
	role: userRoleEnum("role").default("buyer").notNull(),
	phone: text("phone"),
	city: text("city"),
	deletedAt: timestamp("deleted_at"),
});

export const session = pgTable("session", {
	id: text("id").primaryKey(),
	expiresAt: timestamp("expires_at").notNull(),
	token: text("token").notNull().unique(),
	createdAt: timestamp("created_at").notNull(),
	updatedAt: timestamp("updated_at").notNull(),
	ipAddress: text("ip_address"),
	userAgent: text("user_agent"),
	userId: text("user_id")
		.notNull()
		.references(() => user.id, { onDelete: "cascade" }),
});

export const account = pgTable("account", {
	id: text("id").primaryKey(),
	accountId: text("account_id").notNull(),
	providerId: text("provider_id").notNull(),
	userId: text("user_id")
		.notNull()
		.references(() => user.id, { onDelete: "cascade" }),
	accessToken: text("access_token"),
	refreshToken: text("refresh_token"),
	idToken: text("id_token"),
	accessTokenExpiresAt: timestamp("access_token_expires_at"),
	refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
	scope: text("scope"),
	password: text("password"),
	createdAt: timestamp("created_at").notNull(),
	updatedAt: timestamp("updated_at").notNull(),
});

export const verification = pgTable("verification", {
	id: text("id").primaryKey(),
	identifier: text("identifier").notNull(),
	value: text("value").notNull(),
	expiresAt: timestamp("expires_at").notNull(),
	createdAt: timestamp("created_at").$defaultFn(() => new Date()),
	updatedAt: timestamp("updated_at").$defaultFn(() => new Date()),
});

// ─────────────────────────────────────────────
// LISTINGS
// ─────────────────────────────────────────────
export const listing = pgTable(
	"listing",
	{
		id: text("id").primaryKey(),
		sellerId: text("seller_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		title: text("title").notNull(),
		description: text("description").notNull(),
		price: numeric("price", { precision: 12, scale: 2 }).notNull(),
		category: listingCategoryEnum("category").notNull(),
		status: listingStatusEnum("status").notNull().default("active"),
		imageUrls: text("image_urls").array(),
		city: text("city"),
		isNegotiable: boolean("is_negotiable")
			.$defaultFn(() => false)
			.notNull(),
		viewCount: integer("view_count")
			.$defaultFn(() => 0)
			.notNull(),
		createdAt: timestamp("created_at")
			.$defaultFn(() => new Date())
			.notNull(),
		updatedAt: timestamp("updated_at")
			.$defaultFn(() => new Date())
			.notNull(),
		deletedAt: timestamp("deleted_at"),
	},
	(t) => [
		index("listing_seller_idx").on(t.sellerId),
		index("listing_category_idx").on(t.category),
		index("listing_status_idx").on(t.status),
		index("listing_created_idx").on(t.createdAt),
	],
);

// ─────────────────────────────────────────────
// MESSAGES
// ─────────────────────────────────────────────
export const conversation = pgTable(
	"conversation",
	{
		id: text("id").primaryKey(),
		listingId: text("listing_id")
			.notNull()
			.references(() => listing.id, { onDelete: "cascade" }),
		buyerId: text("buyer_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		sellerId: text("seller_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		lastMessageAt: timestamp("last_message_at")
			.$defaultFn(() => new Date())
			.notNull(),
		createdAt: timestamp("created_at")
			.$defaultFn(() => new Date())
			.notNull(),
	},
	(t) => [
		index("conv_buyer_idx").on(t.buyerId),
		index("conv_seller_idx").on(t.sellerId),
		index("conv_listing_idx").on(t.listingId),
	],
);

export const message = pgTable(
	"message",
	{
		id: text("id").primaryKey(),
		conversationId: text("conversation_id")
			.notNull()
			.references(() => conversation.id, { onDelete: "cascade" }),
		senderId: text("sender_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		content: text("content").notNull(),
		isRead: boolean("is_read")
			.$defaultFn(() => false)
			.notNull(),
		createdAt: timestamp("created_at")
			.$defaultFn(() => new Date())
			.notNull(),
	},
	(t) => [
		index("message_conv_idx").on(t.conversationId),
		index("message_sender_idx").on(t.senderId),
	],
);

// ─────────────────────────────────────────────
// SAVED ADS
// ─────────────────────────────────────────────
export const savedAd = pgTable(
	"saved_ad",
	{
		id: text("id").primaryKey(),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		listingId: text("listing_id")
			.notNull()
			.references(() => listing.id, { onDelete: "cascade" }),
		createdAt: timestamp("created_at")
			.$defaultFn(() => new Date())
			.notNull(),
	},
	(t) => [
		index("saved_user_idx").on(t.userId),
		index("saved_listing_idx").on(t.listingId),
	],
);

// ─────────────────────────────────────────────
// REPORTS
// ─────────────────────────────────────────────
export const report = pgTable(
	"report",
	{
		id: text("id").primaryKey(),
		reporterId: text("reporter_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		listingId: text("listing_id")
			.notNull()
			.references(() => listing.id, { onDelete: "cascade" }),
		reason: reportReasonEnum("reason").notNull(),
		description: text("description"),
		isResolved: boolean("is_resolved")
			.$defaultFn(() => false)
			.notNull(),
		createdAt: timestamp("created_at")
			.$defaultFn(() => new Date())
			.notNull(),
	},
	(t) => [
		index("report_listing_idx").on(t.listingId),
		index("report_reporter_idx").on(t.reporterId),
	],
);

// ─────────────────────────────────────────────
// RELATIONS
// ─────────────────────────────────────────────
export const userRelations = relations(user, ({ many }) => ({
	sessions: many(session),
	accounts: many(account),
	listings: many(listing),
	savedAds: many(savedAd),
	reports: many(report),
	buyerConversations: many(conversation, {
		relationName: "buyerConversations",
	}),
	sellerConversations: many(conversation, {
		relationName: "sellerConversations",
	}),
	sentMessages: many(message),
}));

export const sessionRelations = relations(session, ({ one }) => ({
	user: one(user, { fields: [session.userId], references: [user.id] }),
}));

export const accountRelations = relations(account, ({ one }) => ({
	user: one(user, { fields: [account.userId], references: [user.id] }),
}));

export const listingRelations = relations(listing, ({ one, many }) => ({
	seller: one(user, { fields: [listing.sellerId], references: [user.id] }),
	conversations: many(conversation),
	savedBy: many(savedAd),
	reports: many(report),
}));

export const conversationRelations = relations(
	conversation,
	({ one, many }) => ({
		listing: one(listing, {
			fields: [conversation.listingId],
			references: [listing.id],
		}),
		buyer: one(user, {
			fields: [conversation.buyerId],
			references: [user.id],
			relationName: "buyerConversations",
		}),
		seller: one(user, {
			fields: [conversation.sellerId],
			references: [user.id],
			relationName: "sellerConversations",
		}),
		messages: many(message),
	}),
);

export const messageRelations = relations(message, ({ one }) => ({
	conversation: one(conversation, {
		fields: [message.conversationId],
		references: [conversation.id],
	}),
	sender: one(user, { fields: [message.senderId], references: [user.id] }),
}));

export const savedAdRelations = relations(savedAd, ({ one }) => ({
	user: one(user, { fields: [savedAd.userId], references: [user.id] }),
	listing: one(listing, {
		fields: [savedAd.listingId],
		references: [listing.id],
	}),
}));

export const reportRelations = relations(report, ({ one }) => ({
	reporter: one(user, { fields: [report.reporterId], references: [user.id] }),
	listing: one(listing, {
		fields: [report.listingId],
		references: [listing.id],
	}),
}));

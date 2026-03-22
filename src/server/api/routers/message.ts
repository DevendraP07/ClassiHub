import { TRPCError } from "@trpc/server";
import { and, desc, eq, or } from "drizzle-orm";
import { nanoid } from "nanoid";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";
import { conversation, listing, message } from "@/server/db/schema";

export const messageRouter = createTRPCRouter({
	// ── Get all conversations for current user ──
	getConversations: protectedProcedure.query(async ({ ctx }) => {
		const userId = ctx.session.user.id;
		return ctx.db.query.conversation.findMany({
			where: or(
				eq(conversation.buyerId, userId),
				eq(conversation.sellerId, userId),
			),
			with: {
				listing: {
					columns: {
						id: true,
						title: true,
						price: true,
						imageUrls: true,
						status: true,
					},
				},
				buyer: { columns: { id: true, name: true } },
				seller: { columns: { id: true, name: true } },
				messages: {
					orderBy: [desc(message.createdAt)],
					limit: 1,
				},
			},
			orderBy: [desc(conversation.lastMessageAt)],
		});
	}),

	// ── Get messages in a conversation ──
	getMessages: protectedProcedure
		.input(z.object({ conversationId: z.string() }))
		.query(async ({ ctx, input }) => {
			const userId = ctx.session.user.id;
			const conv = await ctx.db.query.conversation.findFirst({
				where: eq(conversation.id, input.conversationId),
			});
			if (!conv) throw new TRPCError({ code: "NOT_FOUND" });
			if (conv.buyerId !== userId && conv.sellerId !== userId) {
				throw new TRPCError({ code: "FORBIDDEN" });
			}

			// Mark messages from other party as read
			await ctx.db
				.update(message)
				.set({ isRead: true })
				.where(
					and(
						eq(message.conversationId, input.conversationId),
						eq(message.isRead, false),
					),
				);

			return ctx.db.query.message.findMany({
				where: eq(message.conversationId, input.conversationId),
				with: { sender: { columns: { id: true, name: true } } },
				orderBy: [desc(message.createdAt)],
			});
		}),

	// ── Buyer: start or get conversation ──
	startConversation: protectedProcedure
		.input(
			z.object({ listingId: z.string(), initialMessage: z.string().min(1) }),
		)
		.mutation(async ({ ctx, input }) => {
			// ts-expect-error — additionalFields
			if ((ctx.session.user.role as string) !== "buyer") {
				throw new TRPCError({ code: "FORBIDDEN" });
			}
			const buyerId = ctx.session.user.id;

			const ad = await ctx.db.query.listing.findFirst({
				where: eq(listing.id, input.listingId),
			});
			if (!ad) throw new TRPCError({ code: "NOT_FOUND" });
			if (ad.sellerId === buyerId) {
				throw new TRPCError({
					code: "BAD_REQUEST",
					message: "Cannot message your own listing",
				});
			}

			// Check if conversation already exists
			const existing = await ctx.db.query.conversation.findFirst({
				where: and(
					eq(conversation.listingId, input.listingId),
					eq(conversation.buyerId, buyerId),
				),
			});

			let conversationId = existing?.id;

			if (!conversationId) {
				conversationId = nanoid();
				await ctx.db.insert(conversation).values({
					id: conversationId,
					listingId: input.listingId,
					buyerId,
					sellerId: ad.sellerId,
				});
			}

			const msgId = nanoid();
			await ctx.db.insert(message).values({
				id: msgId,
				conversationId,
				senderId: buyerId,
				content: input.initialMessage,
			});

			await ctx.db
				.update(conversation)
				.set({ lastMessageAt: new Date() })
				.where(eq(conversation.id, conversationId));

			return { conversationId };
		}),

	// ── Send message in existing conversation ──
	send: protectedProcedure
		.input(
			z.object({
				conversationId: z.string(),
				content: z.string().min(1, "Message cannot be empty"),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			const userId = ctx.session.user.id;
			const conv = await ctx.db.query.conversation.findFirst({
				where: eq(conversation.id, input.conversationId),
			});
			if (!conv) throw new TRPCError({ code: "NOT_FOUND" });
			if (conv.buyerId !== userId && conv.sellerId !== userId) {
				throw new TRPCError({ code: "FORBIDDEN" });
			}

			const msgId = nanoid();
			await ctx.db.insert(message).values({
				id: msgId,
				conversationId: input.conversationId,
				senderId: userId,
				content: input.content,
			});

			await ctx.db
				.update(conversation)
				.set({ lastMessageAt: new Date() })
				.where(eq(conversation.id, input.conversationId));
		}),

	// ── Unread count ──
	getUnreadCount: protectedProcedure.query(async ({ ctx }) => {
		const userId = ctx.session.user.id;
		const convs = await ctx.db.query.conversation.findMany({
			where: or(
				eq(conversation.buyerId, userId),
				eq(conversation.sellerId, userId),
			),
			with: {
				messages: {
					where: and(eq(message.isRead, false)),
				},
			},
		});
		const count = convs.reduce((sum, c) => {
			return sum + c.messages.filter((m) => m.senderId !== userId).length;
		}, 0);
		return { count };
	}),
});

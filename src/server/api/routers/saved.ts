import { TRPCError } from "@trpc/server";
import { and, desc, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";
import { savedAd } from "@/server/db/schema";

export const savedRouter = createTRPCRouter({
	// ── Get all saved ads ──
	getAll: protectedProcedure.query(async ({ ctx }) => {
		return ctx.db.query.savedAd.findMany({
			where: eq(savedAd.userId, ctx.session.user.id),
			with: {
				listing: {
					with: {
						seller: { columns: { id: true, name: true, city: true } },
					},
				},
			},
			orderBy: [desc(savedAd.createdAt)],
		});
	}),

	// ── Save an ad ──
	save: protectedProcedure
		.input(z.object({ listingId: z.string() }))
		.mutation(async ({ ctx, input }) => {
			const existing = await ctx.db.query.savedAd.findFirst({
				where: and(
					eq(savedAd.userId, ctx.session.user.id),
					eq(savedAd.listingId, input.listingId),
				),
			});
			if (existing) {
				throw new TRPCError({
					code: "BAD_REQUEST",
					message: "Ad already saved",
				});
			}
			await ctx.db.insert(savedAd).values({
				id: nanoid(),
				userId: ctx.session.user.id,
				listingId: input.listingId,
			});
		}),

	// ── Remove saved ad ──
	remove: protectedProcedure
		.input(z.object({ listingId: z.string() }))
		.mutation(async ({ ctx, input }) => {
			const existing = await ctx.db.query.savedAd.findFirst({
				where: and(
					eq(savedAd.userId, ctx.session.user.id),
					eq(savedAd.listingId, input.listingId),
				),
			});
			if (!existing) throw new TRPCError({ code: "NOT_FOUND" });
			await ctx.db
				.delete(savedAd)
				.where(
					and(
						eq(savedAd.userId, ctx.session.user.id),
						eq(savedAd.listingId, input.listingId),
					),
				);
		}),

	// ── Check if saved ──
	isSaved: protectedProcedure
		.input(z.object({ listingId: z.string() }))
		.query(async ({ ctx, input }) => {
			const existing = await ctx.db.query.savedAd.findFirst({
				where: and(
					eq(savedAd.userId, ctx.session.user.id),
					eq(savedAd.listingId, input.listingId),
				),
			});
			return { saved: !!existing };
		}),
});

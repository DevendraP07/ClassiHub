import { TRPCError } from "@trpc/server";
import { and, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";
import { report } from "@/server/db/schema";

export const reportRouter = createTRPCRouter({
	submit: protectedProcedure
		.input(
			z.object({
				listingId: z.string(),
				reason: z.enum([
					"spam",
					"fraud",
					"inappropriate",
					"wrong_category",
					"duplicate",
					"other",
				]),
				description: z.string().max(500).optional(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			// Prevent duplicate reports from same user
			const existing = await ctx.db.query.report.findFirst({
				where: and(
					eq(report.reporterId, ctx.session.user.id),
					eq(report.listingId, input.listingId),
				),
			});
			if (existing) {
				throw new TRPCError({
					code: "BAD_REQUEST",
					message: "You have already reported this listing",
				});
			}
			await ctx.db.insert(report).values({
				id: nanoid(),
				reporterId: ctx.session.user.id,
				listingId: input.listingId,
				reason: input.reason,
				description: input.description ?? null,
			});
		}),
});

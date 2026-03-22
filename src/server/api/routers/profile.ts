import { eq } from "drizzle-orm";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";
import { user } from "@/server/db/schema";

export const profileRouter = createTRPCRouter({
	getMe: protectedProcedure.query(async ({ ctx }) => {
		return ctx.db.query.user.findFirst({
			where: eq(user.id, ctx.session.user.id),
			columns: {
				id: true,
				name: true,
				email: true,
				image: true,
				phone: true,
				city: true,
				role: true,
				createdAt: true,
			},
		});
	}),

	update: protectedProcedure
		.input(
			z.object({
				name: z.string().min(1).optional(),
				phone: z.string().optional(),
				city: z.string().optional(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			await ctx.db
				.update(user)
				.set({
					name: input.name,
					phone: input.phone ?? null,
					city: input.city ?? null,
					updatedAt: new Date(),
				})
				.where(eq(user.id, ctx.session.user.id));
		}),

	deleteAccount: protectedProcedure.mutation(async ({ ctx }) => {
		await ctx.db
			.update(user)
			.set({ deletedAt: new Date(), updatedAt: new Date() })
			.where(eq(user.id, ctx.session.user.id));
	}),
});

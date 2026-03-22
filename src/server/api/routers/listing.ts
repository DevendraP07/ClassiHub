import { TRPCError } from "@trpc/server";
import { and, desc, eq, isNull, sql } from "drizzle-orm";
import { nanoid } from "nanoid";
import { z } from "zod";
import {
	createTRPCRouter,
	protectedProcedure,
	publicProcedure,
} from "@/server/api/trpc";
import { listing } from "@/server/db/schema";

const CATEGORIES = [
	"electronics",
	"vehicles",
	"property",
	"furniture",
	"clothing",
	"services",
	"rentals",
	"jobs",
	"other",
] as const;

export const listingRouter = createTRPCRouter({
	// ── Public: browse all active listings ──
	getAll: publicProcedure
		.input(
			z
				.object({
					category: z.enum(CATEGORIES).optional(),
					minPrice: z.number().optional(),
					maxPrice: z.number().optional(),
					search: z.string().optional(),
					city: z.string().optional(),
				})
				.optional(),
		)
		.query(async ({ ctx, input }) => {
			const listings = await ctx.db.query.listing.findMany({
				where: and(eq(listing.status, "active"), isNull(listing.deletedAt)),
				with: {
					seller: {
						columns: { id: true, name: true, city: true, phone: true },
					},
				},
				orderBy: [desc(listing.createdAt)],
			});

			let result = listings;
			if (input?.category)
				result = result.filter((l) => l.category === input.category);
			if (input?.city)
				result = result.filter((l) =>
					l.city?.toLowerCase().includes(input.city?.toLowerCase()),
				);
			if (input?.minPrice)
				result = result.filter((l) => Number(l.price) >= input.minPrice!);
			if (input?.maxPrice)
				result = result.filter((l) => Number(l.price) <= input.maxPrice!);
			if (input?.search) {
				const q = input.search.toLowerCase();
				result = result.filter(
					(l) =>
						l.title.toLowerCase().includes(q) ||
						l.description.toLowerCase().includes(q),
				);
			}
			return result;
		}),

	// ── Public: get listing by id ──
	getById: publicProcedure
		.input(z.object({ id: z.string() }))
		.query(async ({ ctx, input }) => {
			const item = await ctx.db.query.listing.findFirst({
				where: and(eq(listing.id, input.id), isNull(listing.deletedAt)),
				with: {
					seller: {
						columns: {
							id: true,
							name: true,
							city: true,
							phone: true,
							createdAt: true,
						},
					},
				},
			});
			if (!item) throw new TRPCError({ code: "NOT_FOUND" });

			// Increment view count
			await ctx.db
				.update(listing)
				.set({ viewCount: sql`${listing.viewCount} + 1` })
				.where(eq(listing.id, input.id));

			return item;
		}),

	// ── Seller: get my listings ──
	getMyListings: protectedProcedure
		.input(z.object({ status: z.string().optional() }).optional())
		.query(async ({ ctx, input }) => {
			const listings = await ctx.db.query.listing.findMany({
				where: and(
					eq(listing.sellerId, ctx.session.user.id),
					isNull(listing.deletedAt),
				),
				orderBy: [desc(listing.createdAt)],
			});
			if (input?.status)
				return listings.filter((l) => l.status === input.status);
			return listings;
		}),

	// ── Seller: create listing ──
	create: protectedProcedure
		.input(
			z.object({
				title: z.string().min(3),
				description: z.string().min(10),
				price: z.number().positive(),
				category: z.enum(CATEGORIES),
				city: z.string().optional(),
				isNegotiable: z.boolean().optional(),
				imageUrls: z.array(z.string()).min(1, "At least one image required"),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			// ts-expect-error — additionalFields
			if ((ctx.session.user.role as string) !== "seller") {
				throw new TRPCError({ code: "FORBIDDEN" });
			}
			const id = nanoid();
			await ctx.db.insert(listing).values({
				id,
				sellerId: ctx.session.user.id,
				title: input.title,
				description: input.description,
				price: input.price.toFixed(2),
				category: input.category,
				city: input.city ?? null,
				isNegotiable: input.isNegotiable ?? false,
				imageUrls: input.imageUrls,
			});
			return { id };
		}),

	// ── Seller: update listing ──
	update: protectedProcedure
		.input(
			z.object({
				id: z.string(),
				title: z.string().min(3).optional(),
				description: z.string().min(10).optional(),
				price: z.number().positive().optional(),
				category: z.enum(CATEGORIES).optional(),
				city: z.string().optional(),
				isNegotiable: z.boolean().optional(),
				imageUrls: z.array(z.string()).optional(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			const existing = await ctx.db.query.listing.findFirst({
				where: and(
					eq(listing.id, input.id),
					eq(listing.sellerId, ctx.session.user.id),
				),
			});
			if (!existing) throw new TRPCError({ code: "NOT_FOUND" });

			await ctx.db
				.update(listing)
				.set({
					title: input.title ?? existing.title,
					description: input.description ?? existing.description,
					price: input.price ? input.price.toFixed(2) : existing.price,
					category: input.category ?? existing.category,
					city: input.city ?? existing.city,
					isNegotiable: input.isNegotiable ?? existing.isNegotiable,
					imageUrls: input.imageUrls ?? existing.imageUrls,
					updatedAt: new Date(),
				})
				.where(eq(listing.id, input.id));
		}),

	// ── Seller: mark as sold / inactive ──
	updateStatus: protectedProcedure
		.input(
			z.object({
				id: z.string(),
				status: z.enum(["active", "sold", "inactive"]),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			const existing = await ctx.db.query.listing.findFirst({
				where: and(
					eq(listing.id, input.id),
					eq(listing.sellerId, ctx.session.user.id),
				),
			});
			if (!existing) throw new TRPCError({ code: "NOT_FOUND" });
			await ctx.db
				.update(listing)
				.set({ status: input.status, updatedAt: new Date() })
				.where(eq(listing.id, input.id));
		}),

	// ── Seller: delete listing ──
	delete: protectedProcedure
		.input(z.object({ id: z.string() }))
		.mutation(async ({ ctx, input }) => {
			const existing = await ctx.db.query.listing.findFirst({
				where: and(
					eq(listing.id, input.id),
					eq(listing.sellerId, ctx.session.user.id),
				),
			});
			if (!existing) throw new TRPCError({ code: "NOT_FOUND" });
			await ctx.db
				.update(listing)
				.set({
					deletedAt: new Date(),
					status: "deleted",
					updatedAt: new Date(),
				})
				.where(eq(listing.id, input.id));
		}),
});

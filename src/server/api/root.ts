import { listingRouter } from "@/server/api/routers/listing";
import { messageRouter } from "@/server/api/routers/message";
import { profileRouter } from "@/server/api/routers/profile";
import { reportRouter } from "@/server/api/routers/report";
import { savedRouter } from "@/server/api/routers/saved";
import { createCallerFactory, createTRPCRouter } from "@/server/api/trpc";

export const appRouter = createTRPCRouter({
	listing: listingRouter,
	message: messageRouter,
	saved: savedRouter,
	report: reportRouter,
	profile: profileRouter,
});

export type AppRouter = typeof appRouter;
export const createCaller = createCallerFactory(appRouter);

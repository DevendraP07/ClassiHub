"use client";
import {
	BookmarkIcon,
	MessageSquareIcon,
	SearchIcon,
	TagIcon,
} from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/trpc/react";

const CATEGORY_COLORS: Record<string, string> = {
	electronics: "bg-blue-50 text-blue-700",
	vehicles: "bg-green-50 text-green-700",
	property: "bg-purple-50 text-purple-700",
	furniture: "bg-yellow-50 text-yellow-700",
	clothing: "bg-pink-50 text-pink-700",
	services: "bg-orange-50 text-orange-700",
	rentals: "bg-teal-50 text-teal-700",
	jobs: "bg-indigo-50 text-indigo-700",
	other: "bg-gray-50 text-gray-600",
};

export default function BuyerDashboard() {
	const { data: listings, isLoading: lLoading } = api.listing.getAll.useQuery();
	const { data: saved, isLoading: sLoading } = api.saved.getAll.useQuery();
	const { data: conversations, isLoading: cLoading } =
		api.message.getConversations.useQuery();
	const { data: unread } = api.message.getUnreadCount.useQuery();

	const recentListings = listings?.slice(0, 6) ?? [];
	const savedCount = saved?.length ?? 0;
	const convoCount = conversations?.length ?? 0;
	const unreadCount = unread?.count ?? 0;

	const stats = [
		{
			title: "Browse Listings",
			value: listings?.length ?? 0,
			icon: SearchIcon,
			href: "/Buyer/listings",
			color: "text-[#1e3a5f]",
			bg: "bg-[#1e3a5f]/10",
			loading: lLoading,
		},
		{
			title: "Saved Ads",
			value: savedCount,
			icon: BookmarkIcon,
			href: "/Buyer/saved",
			color: "text-amber-600",
			bg: "bg-amber-50",
			loading: sLoading,
		},
		{
			title: "Conversations",
			value: convoCount,
			icon: MessageSquareIcon,
			href: "/Buyer/messages",
			color: "text-green-600",
			bg: "bg-green-50",
			loading: cLoading,
		},
		{
			title: "Unread Messages",
			value: unreadCount,
			icon: MessageSquareIcon,
			href: "/Buyer/messages",
			color: "text-[#f97316]",
			bg: "bg-[#f97316]/10",
			loading: false,
		},
	];

	return (
		<div className="w-full space-y-6">
			<div>
				<h1 className="font-bold text-3xl text-[#1e3a5f]">Dashboard</h1>
				<p className="mt-1 text-muted-foreground text-sm">
					Welcome back — explore listings and manage your activity
				</p>
			</div>

			{/* STATS */}
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
				{stats.map((stat) => (
					<Link href={stat.href} key={stat.title}>
						<Card className="cursor-pointer border-black/[0.07] bg-white transition hover:-translate-y-0.5 hover:shadow-md">
							<CardContent className="p-5">
								<div className="flex items-center justify-between">
									<div>
										<p className="text-muted-foreground text-sm">
											{stat.title}
										</p>
										{stat.loading ? (
											<Skeleton className="mt-1 h-8 w-16" />
										) : (
											<p className="mt-1 font-bold text-3xl text-[#1a1a2e]">
												{stat.value}
											</p>
										)}
									</div>
									<div
										className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.bg}`}
									>
										<stat.icon className={`h-6 w-6 ${stat.color}`} />
									</div>
								</div>
							</CardContent>
						</Card>
					</Link>
				))}
			</div>

			{/* RECENT LISTINGS */}
			<Card className="border-black/[0.07] bg-white">
				<CardHeader className="pb-3">
					<div className="flex items-center justify-between">
						<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
							<TagIcon className="h-4 w-4" /> Latest Listings
						</CardTitle>
						<Link
							className="font-medium text-[#1e3a5f] text-xs hover:underline"
							href="/Buyer/listings"
						>
							View all
						</Link>
					</div>
				</CardHeader>
				<CardContent>
					{lLoading ? (
						<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
							{[1, 2, 3].map((i) => (
								<Skeleton className="h-28 rounded-xl" key={i} />
							))}
						</div>
					) : recentListings.length === 0 ? (
						<div className="py-10 text-center">
							<TagIcon className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" />
							<p className="text-muted-foreground text-sm">No listings yet</p>
						</div>
					) : (
						<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
							{recentListings.map((item) => (
								<Link href={`/Buyer/listings/${item.id}`} key={item.id}>
									<div className="rounded-xl border border-black/[0.05] bg-[#f8f9fa] p-4 transition hover:-translate-y-0.5 hover:shadow-sm">
										<div className="mb-2 flex items-start justify-between gap-2">
											<p className="line-clamp-1 font-semibold text-[#1a1a2e] text-sm">
												{item.title}
											</p>
											<Badge
												className={`shrink-0 border-0 text-[10px] capitalize ${CATEGORY_COLORS[item.category] ?? ""}`}
											>
												{item.category}
											</Badge>
										</div>
										<p className="font-bold text-[#1e3a5f] text-base">
											₹{Number(item.price).toLocaleString()}
										</p>
										<p className="mt-1 text-[#888] text-xs">
											{item.city ?? "—"} · {item.seller.name}
										</p>
									</div>
								</Link>
							))}
						</div>
					)}
				</CardContent>
			</Card>

			{/* RECENT CONVERSATIONS */}
			{conversations && conversations.length > 0 && (
				<Card className="border-black/[0.07] bg-white">
					<CardHeader className="pb-3">
						<div className="flex items-center justify-between">
							<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
								<MessageSquareIcon className="h-4 w-4" /> Recent Chats
							</CardTitle>
							<Link
								className="font-medium text-[#1e3a5f] text-xs hover:underline"
								href="/Buyer/messages"
							>
								View all
							</Link>
						</div>
					</CardHeader>
					<CardContent>
						<div className="space-y-2">
							{conversations.slice(0, 3).map((conv) => (
								<Link href="/Buyer/messages" key={conv.id}>
									<div className="flex items-center justify-between rounded-lg border border-black/[0.05] bg-[#f8f9fa] px-4 py-3 transition hover:bg-[#f0f0f0]">
										<div>
											<p className="font-medium text-[#1a1a2e] text-sm">
												{conv.listing.title}
											</p>
											<p className="text-[#888] text-xs">
												{conv.messages[0]?.content ?? "No messages yet"}
											</p>
										</div>
										<p className="text-[#aaa] text-xs">
											{new Date(conv.lastMessageAt).toLocaleDateString("en-IN")}
										</p>
									</div>
								</Link>
							))}
						</div>
					</CardContent>
				</Card>
			)}
		</div>
	);
}

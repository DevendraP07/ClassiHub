"use client";
import { EyeIcon, MessageSquareIcon, PlusIcon, TagIcon } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/trpc/react";

const STATUS_COLORS: Record<string, string> = {
	active: "bg-green-50 text-green-700",
	sold: "bg-blue-50 text-blue-700",
	inactive: "bg-gray-50 text-gray-600",
};

export default function SellerDashboard() {
	const { data: listings, isLoading: lLoading } =
		api.listing.getMyListings.useQuery();
	const { data: conversations, isLoading: cLoading } =
		api.message.getConversations.useQuery();
	const { data: unread } = api.message.getUnreadCount.useQuery();

	const activeAds = listings?.filter((l) => l.status === "active").length ?? 0;
	const soldAds = listings?.filter((l) => l.status === "sold").length ?? 0;
	const totalViews = listings?.reduce((sum, l) => sum + l.viewCount, 0) ?? 0;
	const unreadCount = unread?.count ?? 0;

	const stats = [
		{
			title: "Active Ads",
			value: activeAds,
			icon: TagIcon,
			href: "/Seller/ads",
			color: "text-green-600",
			bg: "bg-green-50",
			loading: lLoading,
		},
		{
			title: "Sold",
			value: soldAds,
			icon: TagIcon,
			href: "/Seller/ads",
			color: "text-blue-600",
			bg: "bg-blue-50",
			loading: lLoading,
		},
		{
			title: "Total Views",
			value: totalViews,
			icon: EyeIcon,
			href: "/Seller/ads",
			color: "text-[#1e3a5f]",
			bg: "bg-[#1e3a5f]/10",
			loading: lLoading,
		},
		{
			title: "Unread Messages",
			value: unreadCount,
			icon: MessageSquareIcon,
			href: "/Seller/messages",
			color: "text-[#f97316]",
			bg: "bg-[#f97316]/10",
			loading: false,
		},
	];

	return (
		<div className="w-full space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="font-bold text-3xl text-[#1e3a5f]">Dashboard</h1>
					<p className="mt-1 text-muted-foreground text-sm">
						Manage your ads and buyer communications
					</p>
				</div>
				<Button asChild className="bg-[#f97316] text-white hover:bg-[#ea6c0a]">
					<Link href="/Seller/ads">
						<PlusIcon className="mr-2 h-4 w-4" /> Post Ad
					</Link>
				</Button>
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

			{/* MY ADS */}
			<Card className="border-black/[0.07] bg-white">
				<CardHeader className="pb-3">
					<div className="flex items-center justify-between">
						<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
							<TagIcon className="h-4 w-4" /> My Ads
						</CardTitle>
						<Link
							className="font-medium text-[#1e3a5f] text-xs hover:underline"
							href="/Seller/ads"
						>
							View all
						</Link>
					</div>
				</CardHeader>
				<CardContent>
					{lLoading ? (
						<div className="space-y-3">
							{[1, 2, 3].map((i) => (
								<Skeleton className="h-14 rounded-lg" key={i} />
							))}
						</div>
					) : !listings?.length ? (
						<div className="py-10 text-center">
							<TagIcon className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" />
							<p className="text-muted-foreground text-sm">No ads posted yet</p>
							<Link
								className="mt-2 inline-block font-medium text-[#f97316] text-sm hover:underline"
								href="/Seller/ads"
							>
								Post your first ad →
							</Link>
						</div>
					) : (
						<div className="space-y-2">
							{listings.slice(0, 5).map((item) => (
								<Link href={`/Seller/ads/${item.id}`} key={item.id}>
									<div className="flex items-center justify-between rounded-lg border border-black/[0.05] bg-[#f8f9fa] px-4 py-3 transition hover:bg-[#f0f0f0]">
										<div>
											<p className="font-medium text-[#1a1a2e] text-sm">
												{item.title}
											</p>
											<p className="text-[#888] text-xs">
												₹{Number(item.price).toLocaleString()} ·{" "}
												{item.viewCount} views
											</p>
										</div>
										<Badge
											className={`border-0 capitalize ${STATUS_COLORS[item.status] ?? ""}`}
										>
											{item.status}
										</Badge>
									</div>
								</Link>
							))}
						</div>
					)}
				</CardContent>
			</Card>

			{/* RECENT MESSAGES */}
			{conversations && conversations.length > 0 && (
				<Card className="border-black/[0.07] bg-white">
					<CardHeader className="pb-3">
						<div className="flex items-center justify-between">
							<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
								<MessageSquareIcon className="h-4 w-4" /> Recent Messages
							</CardTitle>
							<Link
								className="font-medium text-[#1e3a5f] text-xs hover:underline"
								href="/Seller/messages"
							>
								View all
							</Link>
						</div>
					</CardHeader>
					<CardContent>
						<div className="space-y-2">
							{conversations.slice(0, 3).map((conv) => (
								<Link href="/Seller/messages" key={conv.id}>
									<div className="flex items-center justify-between rounded-lg border border-black/[0.05] bg-[#f8f9fa] px-4 py-3 transition hover:bg-[#f0f0f0]">
										<div>
											<p className="font-medium text-[#1a1a2e] text-sm">
												{conv.buyer.name}
											</p>
											<p className="text-[#888] text-xs">
												{conv.listing.title}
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

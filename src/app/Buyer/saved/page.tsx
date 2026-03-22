"use client";
import { BookmarkIcon, Trash2Icon } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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

export default function BuyerSavedPage() {
	const utils = api.useUtils();
	const { data: saved, isLoading } = api.saved.getAll.useQuery();

	const { mutate: removeAd } = api.saved.remove.useMutation({
		onSuccess: () => {
			toast.success("Removed from saved");
			void utils.saved.getAll.invalidate();
		},
		onError: (e) => toast.error(e.message),
	});

	return (
		<div className="w-full space-y-6">
			<div>
				<h1 className="font-bold text-3xl text-[#1e3a5f]">Saved Ads</h1>
				<p className="mt-1 text-muted-foreground text-sm">
					Listings you bookmarked for later
				</p>
			</div>

			<Card className="border-black/[0.07] bg-white">
				<CardHeader className="pb-3">
					<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
						<BookmarkIcon className="h-4 w-4" />
						{saved?.length ?? 0} saved ad{saved?.length !== 1 ? "s" : ""}
					</CardTitle>
				</CardHeader>
				<CardContent>
					{isLoading ? (
						<div className="space-y-3">
							{[1, 2, 3].map((i) => (
								<Skeleton className="h-20 rounded-xl" key={i} />
							))}
						</div>
					) : !saved?.length ? (
						<div className="py-16 text-center">
							<BookmarkIcon className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" />
							<p className="text-muted-foreground text-sm">No saved ads yet</p>
							<Link
								className="mt-2 inline-block font-medium text-[#1e3a5f] text-sm hover:underline"
								href="/Buyer/listings"
							>
								Browse listings →
							</Link>
						</div>
					) : (
						<div className="space-y-3">
							{saved.map((item) => (
								<div
									className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-black/[0.05] bg-[#f8f9fa] px-4 py-3"
									key={item.id}
								>
									<div className="flex-1">
										<div className="flex flex-wrap items-center gap-2">
											<Link
												className="font-semibold text-[#1a1a2e] text-sm hover:text-[#1e3a5f] hover:underline"
												href={`/Buyer/listings/${item.listing.id}`}
											>
												{item.listing.title}
											</Link>
											<Badge
												className={`border-0 text-[10px] capitalize ${CATEGORY_COLORS[item.listing.category] ?? ""}`}
											>
												{item.listing.category}
											</Badge>
											{item.listing.status !== "active" && (
												<Badge className="border-0 bg-red-50 text-[10px] text-red-600 capitalize">
													{item.listing.status}
												</Badge>
											)}
										</div>
										<p className="mt-1 font-bold text-[#1e3a5f] text-base">
											₹{Number(item.listing.price).toLocaleString()}
										</p>
										<p className="text-[#888] text-xs">
											{item.listing.seller.name}
											{item.listing.seller.city
												? ` · ${item.listing.seller.city}`
												: ""}
										</p>
									</div>
									<div className="flex gap-2">
										<Button
											asChild
											className="bg-[#1e3a5f] text-white hover:bg-[#2a5a8a]"
											size="sm"
										>
											<Link href={`/Buyer/listings/${item.listing.id}`}>
												View
											</Link>
										</Button>
										<Button
											className="border-red-200 text-red-500 hover:bg-red-50"
											onClick={() => removeAd({ listingId: item.listing.id })}
											size="sm"
											variant="outline"
										>
											<Trash2Icon className="h-3 w-3" />
										</Button>
									</div>
								</div>
							))}
						</div>
					)}
				</CardContent>
			</Card>
		</div>
	);
}

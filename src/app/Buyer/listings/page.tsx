"use client";
import { BookmarkIcon, SearchIcon, TagIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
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

export default function BuyerListingsPage() {
	const [search, setSearch] = useState("");
	const [category, setCategory] = useState("all");
	const [minPrice, setMinPrice] = useState("");
	const [maxPrice, setMaxPrice] = useState("");

	const utils = api.useUtils();
	const { data: listings, isLoading } = api.listing.getAll.useQuery({
		search: search || undefined,
		category:
			category !== "all"
				? (category as (typeof CATEGORIES)[number])
				: undefined,
		minPrice: minPrice ? Number(minPrice) : undefined,
		maxPrice: maxPrice ? Number(maxPrice) : undefined,
	});

	const { mutate: saveAd } = api.saved.save.useMutation({
		onSuccess: () => {
			toast.success("Ad saved!");
			void utils.saved.getAll.invalidate();
		},
		onError: (e) => toast.error(e.message),
	});

	return (
		<div className="w-full space-y-6">
			<div>
				<h1 className="font-bold text-3xl text-[#1e3a5f]">Browse Listings</h1>
				<p className="mt-1 text-muted-foreground text-sm">
					Discover items for sale, rent, and services near you
				</p>
			</div>

			{/* FILTERS */}
			<Card className="border-black/[0.07] bg-white">
				<CardContent className="p-5">
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
						<div className="space-y-1.5 lg:col-span-2">
							<Label>Search</Label>
							<div className="relative">
								<SearchIcon className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
								<Input
									className="pl-9"
									onChange={(e) => setSearch(e.target.value)}
									placeholder="Search listings..."
									value={search}
								/>
							</div>
						</div>
						<div className="space-y-1.5">
							<Label>Category</Label>
							<Select onValueChange={setCategory} value={category}>
								<SelectTrigger>
									<SelectValue placeholder="All categories" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="all">All Categories</SelectItem>
									{CATEGORIES.map((c) => (
										<SelectItem className="capitalize" key={c} value={c}>
											{c.charAt(0).toUpperCase() + c.slice(1)}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
						<div className="space-y-1.5">
							<Label>Price Range (₹)</Label>
							<div className="flex gap-2">
								<Input
									onChange={(e) => setMinPrice(e.target.value)}
									placeholder="Min"
									type="number"
									value={minPrice}
								/>
								<Input
									onChange={(e) => setMaxPrice(e.target.value)}
									placeholder="Max"
									type="number"
									value={maxPrice}
								/>
							</div>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* RESULTS */}
			<Card className="border-black/[0.07] bg-white">
				<CardHeader className="pb-3">
					<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
						<TagIcon className="h-4 w-4" />
						{listings?.length ?? 0} listing{listings?.length !== 1 ? "s" : ""}{" "}
						found
					</CardTitle>
				</CardHeader>
				<CardContent>
					{isLoading ? (
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
							{[1, 2, 3, 4, 5, 6].map((i) => (
								<Skeleton className="h-36 rounded-xl" key={i} />
							))}
						</div>
					) : !listings?.length ? (
						<div className="py-16 text-center">
							<TagIcon className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" />
							<p className="text-muted-foreground text-sm">No listings found</p>
							<p className="mt-1 text-muted-foreground text-xs">
								Try adjusting your filters
							</p>
						</div>
					) : (
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
							{listings.map((item) => (
								<div
									className="group rounded-xl border border-black/[0.06] bg-white transition hover:-translate-y-0.5 hover:shadow-md"
									key={item.id}
								>
									{/* Image placeholder */}
									<div className="flex h-40 items-center justify-center overflow-hidden rounded-t-xl bg-[#f8f9fa]">
										{item.imageUrls && item.imageUrls.length > 0 ? (
											<img
												alt={item.title}
												className="h-full w-full object-cover"
												src={item.imageUrls[0]}
											/>
										) : (
											<TagIcon className="h-10 w-10 text-muted-foreground/30" />
										)}
									</div>
									<div className="p-4">
										<div className="mb-1 flex items-start justify-between gap-2">
											<p className="line-clamp-1 font-semibold text-[#1a1a2e] text-sm">
												{item.title}
											</p>
											<button
												className="shrink-0 text-muted-foreground transition hover:text-[#f97316]"
												onClick={(e) => {
													e.preventDefault();
													saveAd({ listingId: item.id });
												}}
												type="button"
											>
												<BookmarkIcon className="h-4 w-4" />
											</button>
										</div>
										<p className="mb-2 font-bold text-[#1e3a5f] text-lg">
											₹{Number(item.price).toLocaleString()}
											{item.isNegotiable && (
												<span className="ml-1 font-normal text-muted-foreground text-xs">
													(Negotiable)
												</span>
											)}
										</p>
										<div className="flex items-center justify-between">
											<div className="flex items-center gap-2">
												<Badge
													className={`border-0 text-[10px] capitalize ${CATEGORY_COLORS[item.category] ?? ""}`}
												>
													{item.category}
												</Badge>
												{item.city && (
													<span className="text-[#888] text-[10px]">
														📍 {item.city}
													</span>
												)}
											</div>
											<Button
												asChild
												className="h-7 bg-[#1e3a5f] px-3 text-white hover:bg-[#2a5a8a]"
												size="sm"
											>
												<Link href={`/Buyer/listings/${item.id}`}>View</Link>
											</Button>
										</div>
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

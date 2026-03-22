"use client";
import {
	ArrowLeftIcon,
	EyeIcon,
	ImageIcon,
	Loader2Icon,
	PlusIcon,
	SaveIcon,
	TagIcon,
	XIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { use, useEffect, useRef, useState } from "react";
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
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/trpc/react";

const STATUS_COLORS: Record<string, string> = {
	active: "bg-green-50 text-green-700",
	sold: "bg-blue-50 text-blue-700",
	inactive: "bg-gray-50 text-gray-600",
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

type Category = (typeof CATEGORIES)[number];

function fileToBase64(file: File): Promise<string> {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(reader.result as string);
		reader.onerror = () => reject(new Error("Failed to read file"));
		reader.readAsDataURL(file);
	});
}

export default function SellerAdDetailPage({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	const { id } = use(params);
	const utils = api.useUtils();
	const fileInputRef = useRef<HTMLInputElement>(null);

	const { data: listing, isLoading } = api.listing.getById.useQuery({ id });

	const [form, setForm] = useState({
		title: "",
		description: "",
		price: "",
		category: "electronics" as Category,
		city: "",
		isNegotiable: false,
	});
	const [images, setImages] = useState<string[]>([]);
	const [uploading, setUploading] = useState(false);

	useEffect(() => {
		if (listing) {
			setForm({
				title: listing.title,
				description: listing.description,
				price: String(listing.price),
				category: listing.category as Category,
				city: listing.city ?? "",
				isNegotiable: listing.isNegotiable,
			});
			setImages(listing.imageUrls ?? []);
		}
	}, [listing]);

	const { mutate: updateListing, isPending: updating } =
		api.listing.update.useMutation({
			onSuccess: () => {
				toast.success("Ad updated!");
				void utils.listing.getById.invalidate({ id });
				void utils.listing.getMyListings.invalidate();
			},
			onError: (e) => toast.error(e.message),
		});

	const { mutate: updateStatus } = api.listing.updateStatus.useMutation({
		onSuccess: () => {
			toast.success("Status updated");
			void utils.listing.getById.invalidate({ id });
			void utils.listing.getMyListings.invalidate();
		},
		onError: (e) => toast.error(e.message),
	});

	async function handleImageSelect(e: React.ChangeEvent<HTMLInputElement>) {
		const files = Array.from(e.target.files ?? []);
		if (files.length === 0) return;
		const remaining = 5 - images.length;
		if (remaining <= 0) {
			toast.error("Maximum 5 images allowed");
			return;
		}
		setUploading(true);
		try {
			const base64s = await Promise.all(
				files.slice(0, remaining).map(fileToBase64),
			);
			setImages((prev) => [...prev, ...base64s]);
		} catch {
			toast.error("Failed to process images");
		} finally {
			setUploading(false);
			if (fileInputRef.current) fileInputRef.current.value = "";
		}
	}

	function removeImage(src: string) {
		setImages((prev) => prev.filter((s) => s !== src));
	}

	if (isLoading) {
		return (
			<div className="w-full space-y-4">
				<Skeleton className="h-8 w-48" />
				<Skeleton className="h-64 rounded-xl" />
			</div>
		);
	}

	if (!listing)
		return <p className="text-muted-foreground">Listing not found</p>;

	function handleUpdate() {
		updateListing({
			id,
			title: form.title,
			description: form.description,
			price: Number(form.price),
			category: form.category,
			city: form.city || undefined,
			isNegotiable: form.isNegotiable,
			imageUrls: images.length > 0 ? images : undefined,
		});
	}

	return (
		<div className="w-full space-y-6">
			<div className="flex items-center gap-3">
				<Button asChild className="border-black/10" size="sm" variant="outline">
					<Link href="/Seller/ads">
						<ArrowLeftIcon className="mr-1 h-4 w-4" /> Back
					</Link>
				</Button>
				<div className="flex-1">
					<h1 className="font-bold text-2xl text-[#1e3a5f]">Edit Ad</h1>
				</div>
				<Badge
					className={`border-0 capitalize ${STATUS_COLORS[listing.status] ?? ""}`}
				>
					{listing.status}
				</Badge>
			</div>

			<div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
				{/* EDIT FORM */}
				<div className="space-y-4 lg:col-span-2">
					<Card className="border-black/[0.07] bg-white">
						<CardHeader className="pb-2">
							<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
								<TagIcon className="h-4 w-4" /> Ad Details
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							<div className="space-y-1.5">
								<Label>Title</Label>
								<Input
									onChange={(e) =>
										setForm((p) => ({ ...p, title: e.target.value }))
									}
									value={form.title}
								/>
							</div>
							<div className="space-y-1.5">
								<Label>Description</Label>
								<Textarea
									onChange={(e) =>
										setForm((p) => ({ ...p, description: e.target.value }))
									}
									rows={4}
									value={form.description}
								/>
							</div>
							<div className="grid grid-cols-2 gap-3">
								<div className="space-y-1.5">
									<Label>Price (₹)</Label>
									<Input
										onChange={(e) =>
											setForm((p) => ({ ...p, price: e.target.value }))
										}
										type="number"
										value={form.price}
									/>
								</div>
								<div className="space-y-1.5">
									<Label>Category</Label>
									<Select
										onValueChange={(v) =>
											setForm((p) => ({ ...p, category: v as Category }))
										}
										value={form.category}
									>
										<SelectTrigger>
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											{CATEGORIES.map((c) => (
												<SelectItem className="capitalize" key={c} value={c}>
													{c.charAt(0).toUpperCase() + c.slice(1)}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</div>
							</div>
							<div className="space-y-1.5">
								<Label>City</Label>
								<Input
									onChange={(e) =>
										setForm((p) => ({ ...p, city: e.target.value }))
									}
									placeholder="Bangalore"
									value={form.city}
								/>
							</div>

							{/* ── IMAGE UPLOAD ── */}
							<div className="space-y-2">
								<Label>
									Photos
									<span className="ml-1 font-normal text-muted-foreground text-xs">
										(max 5)
									</span>
								</Label>

								{images.length > 0 ? (
									<div className="grid grid-cols-3 gap-2">
										{images.map((src) => (
											<div
												className="group relative aspect-square overflow-hidden rounded-xl border border-black/[0.08]"
												key={src.slice(-20)}
											>
												<Image
													alt="Ad photo"
													className="h-full w-full object-cover"
													height={120}
													src={src}
													unoptimized
													width={120}
												/>
												<button
													className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-white opacity-0 transition group-hover:opacity-100"
													onClick={() => removeImage(src)}
													type="button"
												>
													<XIcon className="h-3 w-3" />
												</button>
											</div>
										))}
										{images.length < 5 && (
											<button
												className="flex aspect-square items-center justify-center rounded-xl border-2 border-dashed border-black/[0.12] bg-[#f8f9fa] text-muted-foreground transition hover:border-[#1e3a5f]/40 hover:bg-[#f0f4f8]"
												onClick={() => fileInputRef.current?.click()}
												type="button"
											>
												<PlusIcon className="h-5 w-5" />
											</button>
										)}
									</div>
								) : (
									<button
										className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-black/[0.12] bg-[#f8f9fa] py-8 text-muted-foreground transition hover:border-[#1e3a5f]/40 hover:bg-[#f0f4f8] disabled:opacity-50"
										disabled={uploading}
										onClick={() => fileInputRef.current?.click()}
										type="button"
									>
										{uploading ? (
											<Loader2Icon className="h-6 w-6 animate-spin" />
										) : (
											<ImageIcon className="h-6 w-6" />
										)}
										<span className="text-sm">
											{uploading ? "Processing..." : "Click to upload photos"}
										</span>
										<span className="text-muted-foreground/70 text-xs">
											JPG, PNG, WEBP · Max 5 photos
										</span>
									</button>
								)}

								<input
									ref={fileInputRef}
									accept="image/*"
									className="hidden"
									multiple
									onChange={handleImageSelect}
									type="file"
								/>
							</div>

							<label className="flex cursor-pointer items-center gap-2 text-sm">
								<input
									checked={form.isNegotiable}
									className="rounded"
									onChange={(e) =>
										setForm((p) => ({ ...p, isNegotiable: e.target.checked }))
									}
									type="checkbox"
								/>
								Price is negotiable
							</label>
							<Button
								className="w-full bg-[#1e3a5f] text-white hover:bg-[#2a5a8a]"
								disabled={updating || uploading}
								onClick={handleUpdate}
							>
								{updating ? (
									<Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
								) : (
									<SaveIcon className="mr-2 h-4 w-4" />
								)}
								Save Changes
							</Button>
						</CardContent>
					</Card>
				</div>

				{/* SIDEBAR */}
				<div className="space-y-4">
					<Card className="border-black/[0.07] bg-white">
						<CardHeader className="pb-2">
							<CardTitle className="font-semibold text-[#1a1a2e] text-base">
								Ad Stats
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-3 text-sm">
							<div className="flex items-center justify-between rounded-lg bg-[#f8f9fa] px-3 py-2">
								<span className="text-muted-foreground">Views</span>
								<span className="flex items-center gap-1 font-bold text-[#1e3a5f]">
									<EyeIcon className="h-3.5 w-3.5" />
									{listing.viewCount}
								</span>
							</div>
							<div className="flex items-center justify-between rounded-lg bg-[#f8f9fa] px-3 py-2">
								<span className="text-muted-foreground">Posted</span>
								<span className="font-medium text-[#1a1a2e]">
									{new Date(listing.createdAt).toLocaleDateString("en-IN")}
								</span>
							</div>
							<div className="flex items-center justify-between rounded-lg bg-[#f8f9fa] px-3 py-2">
								<span className="text-muted-foreground">Photos</span>
								<span className="font-medium text-[#1a1a2e]">
									{images.length} / 5
								</span>
							</div>
							<Separator />
							<p className="font-medium text-[#1a1a2e] text-xs">
								Change Status
							</p>
							<div className="space-y-2">
								{listing.status !== "active" && (
									<Button
										className="w-full bg-green-600 text-white hover:bg-green-700"
										onClick={() => updateStatus({ id, status: "active" })}
										size="sm"
									>
										Mark Active
									</Button>
								)}
								{listing.status !== "sold" && (
									<Button
										className="w-full border-blue-200 text-blue-600 hover:bg-blue-50"
										onClick={() => updateStatus({ id, status: "sold" })}
										size="sm"
										variant="outline"
									>
										Mark as Sold
									</Button>
								)}
								{listing.status !== "inactive" && (
									<Button
										className="w-full border-gray-200 text-gray-500"
										onClick={() => updateStatus({ id, status: "inactive" })}
										size="sm"
										variant="outline"
									>
										Deactivate
									</Button>
								)}
							</div>
						</CardContent>
					</Card>
				</div>
			</div>
		</div>
	);
}
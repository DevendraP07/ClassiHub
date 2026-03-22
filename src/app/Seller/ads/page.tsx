"use client";
import {
	EyeIcon,
	ImageIcon,
	Loader2Icon,
	Pencil,
	PlusIcon,
	TagIcon,
	Trash2Icon,
	XIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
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

export default function SellerAdsPage() {
	const utils = api.useUtils();
	const [tab, setTab] = useState("all");
	const [createOpen, setCreateOpen] = useState(false);
	const fileInputRef = useRef<HTMLInputElement>(null);

	const [form, setForm] = useState({
		title: "",
		description: "",
		price: "",
		category: "electronics" as Category,
		city: "",
		isNegotiable: false,
	});
	const [previewImages, setPreviewImages] = useState<string[]>([]);
	const [uploading, setUploading] = useState(false);

	const { data: listings, isLoading } = api.listing.getMyListings.useQuery();

	const { mutate: createListing, isPending: creating } =
		api.listing.create.useMutation({
			onSuccess: () => {
				toast.success("Ad posted successfully!");
				setCreateOpen(false);
				setForm({
					title: "",
					description: "",
					price: "",
					category: "electronics",
					city: "",
					isNegotiable: false,
				});
				setPreviewImages([]);
				void utils.listing.getMyListings.invalidate();
			},
			onError: (e) => toast.error(e.message),
		});

	const { mutate: updateStatus } = api.listing.updateStatus.useMutation({
		onSuccess: () => {
			toast.success("Status updated");
			void utils.listing.getMyListings.invalidate();
		},
		onError: (e) => toast.error(e.message),
	});

	const { mutate: deleteListing } = api.listing.delete.useMutation({
		onSuccess: () => {
			toast.success("Ad deleted");
			void utils.listing.getMyListings.invalidate();
		},
		onError: (e) => toast.error(e.message),
	});

	async function handleImageSelect(e: React.ChangeEvent<HTMLInputElement>) {
		const files = Array.from(e.target.files ?? []);
		if (files.length === 0) return;
		const remaining = 5 - previewImages.length;
		if (remaining <= 0) {
			toast.error("Maximum 5 images allowed");
			return;
		}
		setUploading(true);
		try {
			const base64s = await Promise.all(
				files.slice(0, remaining).map(fileToBase64),
			);
			setPreviewImages((prev) => [...prev, ...base64s]);
		} catch {
			toast.error("Failed to process images");
		} finally {
			setUploading(false);
			if (fileInputRef.current) fileInputRef.current.value = "";
		}
	}

	function removeImage(src: string) {
		setPreviewImages((prev) => prev.filter((s) => s !== src));
	}

	const filtered = listings?.filter((l) => {
		if (tab === "all") return true;
		return l.status === tab;
	});

	function handleCreate() {
		if (!form.title || !form.description || !form.price) {
			toast.error("Please fill all required fields");
			return;
		}
		if (previewImages.length === 0) {
			toast.error("At least one image is required");
			return;
		}
		createListing({
			title: form.title,
			description: form.description,
			price: Number(form.price),
			category: form.category,
			city: form.city || undefined,
			isNegotiable: form.isNegotiable,
			imageUrls: previewImages,
		});
	}

	return (
		<div className="w-full space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="font-bold text-3xl text-[#1e3a5f]">My Ads</h1>
					<p className="mt-1 text-muted-foreground text-sm">
						Manage all your posted listings
					</p>
				</div>

				{/* CREATE AD DIALOG */}
				<Dialog onOpenChange={setCreateOpen} open={createOpen}>
					<DialogTrigger asChild>
						<Button className="bg-[#f97316] text-white hover:bg-[#ea6c0a]">
							<PlusIcon className="mr-2 h-4 w-4" /> Post New Ad
						</Button>
					</DialogTrigger>
					<DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
						<DialogHeader>
							<DialogTitle>Post New Ad</DialogTitle>
						</DialogHeader>
						<div className="space-y-4">
							<div className="space-y-1.5">
								<Label>
									Title <span className="text-red-500">*</span>
								</Label>
								<Input
									onChange={(e) =>
										setForm((p) => ({ ...p, title: e.target.value }))
									}
									placeholder="e.g. iPhone 14 Pro — 256GB"
									value={form.title}
								/>
							</div>
							<div className="space-y-1.5">
								<Label>
									Description <span className="text-red-500">*</span>
								</Label>
								<Textarea
									onChange={(e) =>
										setForm((p) => ({ ...p, description: e.target.value }))
									}
									placeholder="Describe your item in detail..."
									rows={3}
									value={form.description}
								/>
							</div>
							<div className="grid grid-cols-2 gap-3">
								<div className="space-y-1.5">
									<Label>
										Price (₹) <span className="text-red-500">*</span>
									</Label>
									<Input
										onChange={(e) =>
											setForm((p) => ({ ...p, price: e.target.value }))
										}
										placeholder="0"
										type="number"
										value={form.price}
									/>
								</div>
								<div className="space-y-1.5">
									<Label>
										Category <span className="text-red-500">*</span>
									</Label>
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
									Photos <span className="text-red-500">*</span>
									<span className="ml-1 font-normal text-muted-foreground text-xs">
										(max 5)
									</span>
								</Label>

								{previewImages.length > 0 ? (
									<div className="grid grid-cols-3 gap-2">
										{previewImages.map((src) => (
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
										{previewImages.length < 5 && (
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
								className="w-full bg-[#f97316] text-white hover:bg-[#ea6c0a]"
								disabled={creating || uploading}
								onClick={handleCreate}
							>
								{creating ? (
									<Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
								) : (
									<PlusIcon className="mr-2 h-4 w-4" />
								)}
								Post Ad
							</Button>
						</div>
					</DialogContent>
				</Dialog>
			</div>

			<Tabs onValueChange={setTab} value={tab}>
				<TabsList className="border border-black/[0.07] bg-white">
					<TabsTrigger value="all">All</TabsTrigger>
					<TabsTrigger value="active">Active</TabsTrigger>
					<TabsTrigger value="sold">Sold</TabsTrigger>
					<TabsTrigger value="inactive">Inactive</TabsTrigger>
				</TabsList>
			</Tabs>

			<Card className="border-black/[0.07] bg-white">
				<CardHeader className="pb-3">
					<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
						<TagIcon className="h-4 w-4" /> {filtered?.length ?? 0} Ad
						{filtered?.length !== 1 ? "s" : ""}
					</CardTitle>
				</CardHeader>
				<CardContent>
					{isLoading ? (
						<div className="space-y-3">
							{[1, 2, 3].map((i) => (
								<Skeleton className="h-20 rounded-lg" key={i} />
							))}
						</div>
					) : !filtered?.length ? (
						<div className="py-12 text-center">
							<TagIcon className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" />
							<p className="text-muted-foreground text-sm">
								No ads in this category
							</p>
						</div>
					) : (
						<div className="space-y-3">
							{filtered.map((item) => (
								<div
									className="rounded-xl border border-black/[0.05] bg-[#f8f9fa] p-4"
									key={item.id}
								>
									<div className="flex flex-wrap items-start justify-between gap-3">
										<div className="flex-1">
											<div className="flex flex-wrap items-center gap-2">
												<p className="font-semibold text-[#1a1a2e] text-sm">
													{item.title}
												</p>
												<Badge
													className={`border-0 capitalize ${STATUS_COLORS[item.status] ?? ""}`}
												>
													{item.status}
												</Badge>
											</div>
											<p className="mt-0.5 font-bold text-[#1e3a5f]">
												₹{Number(item.price).toLocaleString()}
											</p>
											<p className="text-[#888] text-xs capitalize">
												{item.category}
												{item.city ? ` · ${item.city}` : ""} ·{" "}
												<EyeIcon className="mr-0.5 mb-0.5 inline h-3 w-3" />
												{item.viewCount} views
											</p>
										</div>
										<div className="flex flex-wrap gap-2">
											<Button
												asChild
												className="border-black/10 text-[#1e3a5f]"
												size="sm"
												variant="outline"
											>
												<Link href={`/Seller/ads/${item.id}`}>
													<Pencil className="h-3 w-3" />
												</Link>
											</Button>
											{item.status === "active" && (
												<Button
													className="border-blue-200 text-blue-600 hover:bg-blue-50"
													onClick={() =>
														updateStatus({ id: item.id, status: "sold" })
													}
													size="sm"
													variant="outline"
												>
													Mark Sold
												</Button>
											)}
											{item.status === "active" && (
												<Button
													className="border-gray-200 text-gray-500"
													onClick={() =>
														updateStatus({ id: item.id, status: "inactive" })
													}
													size="sm"
													variant="outline"
												>
													Deactivate
												</Button>
											)}
											{item.status !== "active" && (
												<Button
													className="border-green-200 text-green-600 hover:bg-green-50"
													onClick={() =>
														updateStatus({ id: item.id, status: "active" })
													}
													size="sm"
													variant="outline"
												>
													Activate
												</Button>
											)}
											<Button
												className="border-red-200 text-red-500 hover:bg-red-50"
												onClick={() => deleteListing({ id: item.id })}
												size="sm"
												variant="outline"
											>
												<Trash2Icon className="h-3 w-3" />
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
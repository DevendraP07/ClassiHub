"use client";
import {
	ArrowLeftIcon,
	BookmarkIcon,
	FlagIcon,
	Loader2Icon,
	MessageSquareIcon,
	TagIcon,
	UserIcon,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useState } from "react";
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

export default function BuyerListingDetailPage({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	const { id } = use(params);
	const router = useRouter();
	const utils = api.useUtils();

	const [msgOpen, setMsgOpen] = useState(false);
	const [message, setMessage] = useState("");
	const [reportOpen, setReportOpen] = useState(false);
	const [reportReason, setReportReason] = useState("spam");
	const [reportDesc, setReportDesc] = useState("");

	const { data: item, isLoading } = api.listing.getById.useQuery({ id });
	const { data: savedStatus } = api.saved.isSaved.useQuery({ listingId: id });

	const { mutate: saveAd, isPending: saving } = api.saved.save.useMutation({
		onSuccess: () => {
			toast.success("Ad saved!");
			void utils.saved.isSaved.invalidate({ listingId: id });
		},
		onError: (e) => toast.error(e.message),
	});

	const { mutate: removeAd, isPending: removing } =
		api.saved.remove.useMutation({
			onSuccess: () => {
				toast.success("Ad removed from saved");
				void utils.saved.isSaved.invalidate({ listingId: id });
			},
			onError: (e) => toast.error(e.message),
		});

	const { mutate: startConvo, isPending: starting } =
		api.message.startConversation.useMutation({
			onSuccess: (_data) => {
				toast.success("Message sent!");
				setMsgOpen(false);
				setMessage("");
				router.push("/Buyer/messages");
			},
			onError: (e) => toast.error(e.message),
		});

	const { mutate: submitReport, isPending: reporting } =
		api.report.submit.useMutation({
			onSuccess: () => {
				toast.success("Report submitted. Thank you!");
				setReportOpen(false);
				setReportDesc("");
			},
			onError: (e) => toast.error(e.message),
		});

	if (isLoading) {
		return (
			<div className="w-full space-y-4">
				<Skeleton className="h-8 w-48" />
				<Skeleton className="h-64 rounded-xl" />
			</div>
		);
	}

	if (!item) return <p className="text-muted-foreground">Listing not found</p>;

	return (
		<div className="w-full space-y-6">
			<div className="flex items-center gap-3">
				<Button asChild className="border-black/10" size="sm" variant="outline">
					<Link href="/Buyer/listings">
						<ArrowLeftIcon className="mr-1 h-4 w-4" /> Back
					</Link>
				</Button>
			</div>

			<div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
				{/* MAIN */}
				<div className="space-y-4 lg:col-span-2">
					{/* Image */}
					<div className="overflow-hidden rounded-2xl border border-black/[0.07] bg-[#f8f9fa]">
						{item.imageUrls && item.imageUrls.length > 0 ? (
							<img
								alt={item.title}
								className="h-72 w-full object-cover"
								src={item.imageUrls[0]}
							/>
						) : (
							<div className="flex h-72 items-center justify-center">
								<TagIcon className="h-16 w-16 text-muted-foreground/20" />
							</div>
						)}
					</div>

					{/* Details */}
					<Card className="border-black/[0.07] bg-white">
						<CardContent className="p-6">
							<div className="mb-4 flex flex-wrap items-start justify-between gap-3">
								<div>
									<h1 className="font-bold text-2xl text-[#1a1a2e]">
										{item.title}
									</h1>
									<div className="mt-2 flex flex-wrap items-center gap-2">
										<Badge
											className={`border-0 capitalize ${CATEGORY_COLORS[item.category] ?? ""}`}
										>
											{item.category}
										</Badge>
										{item.city && (
											<span className="text-[#888] text-sm">
												📍 {item.city}
											</span>
										)}
										{item.status !== "active" && (
											<Badge className="border-0 bg-red-50 text-red-600 capitalize">
												{item.status}
											</Badge>
										)}
									</div>
								</div>
								<div className="text-right">
									<p className="font-black text-3xl text-[#1e3a5f]">
										₹{Number(item.price).toLocaleString()}
									</p>
									{item.isNegotiable && (
										<p className="text-muted-foreground text-xs">Negotiable</p>
									)}
								</div>
							</div>
							<Separator className="my-4" />
							<div>
								<p className="mb-2 font-semibold text-[#1a1a2e] text-sm">
									Description
								</p>
								<p className="text-[#555] text-sm leading-relaxed">
									{item.description}
								</p>
							</div>
							<div className="mt-4 flex flex-wrap gap-4 text-muted-foreground text-sm">
								<span>👁 {item.viewCount} views</span>
								<span>
									📅 Posted{" "}
									{new Date(item.createdAt).toLocaleDateString("en-IN")}
								</span>
							</div>
						</CardContent>
					</Card>
				</div>

				{/* SIDEBAR */}
				<div className="space-y-4">
					{/* Seller info */}
					<Card className="border-black/[0.07] bg-white">
						<CardHeader className="pb-2">
							<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
								<UserIcon className="h-4 w-4" /> Seller
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-3">
							<div>
								<p className="font-semibold text-[#1a1a2e]">
									{item.seller.name}
								</p>
								{item.seller.city && (
									<p className="text-muted-foreground text-sm">
										📍 {item.seller.city}
									</p>
								)}
								<p className="text-muted-foreground text-xs">
									Member since{" "}
									{new Date(item.seller.createdAt).toLocaleDateString("en-IN", {
										year: "numeric",
										month: "short",
									})}
								</p>
							</div>

							{item.status === "active" && (
								<>
									{/* Message Dialog */}
									<Dialog onOpenChange={setMsgOpen} open={msgOpen}>
										<DialogTrigger asChild>
											<Button className="w-full bg-[#1e3a5f] text-white hover:bg-[#2a5a8a]">
												<MessageSquareIcon className="mr-2 h-4 w-4" />
												Message Seller
											</Button>
										</DialogTrigger>
										<DialogContent className="sm:max-w-md">
											<DialogHeader>
												<DialogTitle>Message Seller</DialogTitle>
											</DialogHeader>
											<div className="space-y-4">
												<div className="rounded-lg bg-[#f8f9fa] p-3 text-sm">
													<p className="font-medium text-[#1a1a2e]">
														{item.title}
													</p>
													<p className="font-bold text-[#1e3a5f]">
														₹{Number(item.price).toLocaleString()}
													</p>
												</div>
												<div className="space-y-1.5">
													<Label>Your message</Label>
													<Textarea
														onChange={(e) => setMessage(e.target.value)}
														placeholder="Hi, is this still available?"
														rows={4}
														value={message}
													/>
												</div>
												<Button
													className="w-full bg-[#1e3a5f] text-white hover:bg-[#2a5a8a]"
													disabled={starting || !message.trim()}
													onClick={() =>
														startConvo({
															listingId: item.id,
															initialMessage: message,
														})
													}
												>
													{starting ? (
														<Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
													) : (
														<MessageSquareIcon className="mr-2 h-4 w-4" />
													)}
													Send Message
												</Button>
											</div>
										</DialogContent>
									</Dialog>

									{/* Save button */}
									<Button
										className="w-full border-black/10 text-[#1e3a5f]"
										disabled={saving || removing}
										onClick={() => {
											if (savedStatus?.saved) {
												removeAd({ listingId: item.id });
											} else {
												saveAd({ listingId: item.id });
											}
										}}
										variant="outline"
									>
										<BookmarkIcon className="mr-2 h-4 w-4" />
										{savedStatus?.saved ? "Remove from Saved" : "Save Ad"}
									</Button>
								</>
							)}

							{/* Report Dialog */}
							<Dialog onOpenChange={setReportOpen} open={reportOpen}>
								<DialogTrigger asChild>
									<Button
										className="w-full border-red-200 text-red-500 hover:bg-red-50"
										variant="outline"
									>
										<FlagIcon className="mr-2 h-4 w-4" />
										Report Ad
									</Button>
								</DialogTrigger>
								<DialogContent className="sm:max-w-md">
									<DialogHeader>
										<DialogTitle>Report Listing</DialogTitle>
									</DialogHeader>
									<div className="space-y-4">
										<div className="space-y-1.5">
											<Label>Reason</Label>
											<Select
												onValueChange={setReportReason}
												value={reportReason}
											>
												<SelectTrigger>
													<SelectValue />
												</SelectTrigger>
												<SelectContent>
													<SelectItem value="spam">Spam</SelectItem>
													<SelectItem value="fraud">Fraud / Scam</SelectItem>
													<SelectItem value="inappropriate">
														Inappropriate Content
													</SelectItem>
													<SelectItem value="wrong_category">
														Wrong Category
													</SelectItem>
													<SelectItem value="duplicate">
														Duplicate Listing
													</SelectItem>
													<SelectItem value="other">Other</SelectItem>
												</SelectContent>
											</Select>
										</div>
										<div className="space-y-1.5">
											<Label>Details (optional)</Label>
											<Textarea
												maxLength={500}
												onChange={(e) => setReportDesc(e.target.value)}
												placeholder="Describe the issue..."
												rows={3}
												value={reportDesc}
											/>
										</div>
										<Button
											className="w-full bg-red-500 text-white hover:bg-red-600"
											disabled={reporting}
											onClick={() =>
												submitReport({
													listingId: item.id,
													reason: reportReason as
														| "spam"
														| "fraud"
														| "inappropriate"
														| "wrong_category"
														| "duplicate"
														| "other",
													description: reportDesc || undefined,
												})
											}
										>
											{reporting ? (
												<Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
											) : (
												<FlagIcon className="mr-2 h-4 w-4" />
											)}
											Submit Report
										</Button>
									</div>
								</DialogContent>
							</Dialog>
						</CardContent>
					</Card>
				</div>
			</div>
		</div>
	);
}

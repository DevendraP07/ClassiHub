"use client";
import { Loader2Icon, Pencil, TagIcon, UserIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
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
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/trpc/react";

export default function SellerProfilePage() {
	const utils = api.useUtils();
	const { data: profile, isLoading } = api.profile.getMe.useQuery();
	const { data: listings } = api.listing.getMyListings.useQuery();

	const [editOpen, setEditOpen] = useState(false);
	const [form, setForm] = useState({ name: "", phone: "", city: "" });

	useEffect(() => {
		if (profile) {
			setForm({
				name: profile.name,
				phone: profile.phone ?? "",
				city: profile.city ?? "",
			});
		}
	}, [profile]);

	const { mutate: updateProfile, isPending: updating } =
		api.profile.update.useMutation({
			onSuccess: () => {
				toast.success("Profile updated");
				setEditOpen(false);
				void utils.profile.getMe.invalidate();
			},
			onError: (e) => toast.error(e.message),
		});

	const activeAds = listings?.filter((l) => l.status === "active").length ?? 0;
	const soldAds = listings?.filter((l) => l.status === "sold").length ?? 0;
	const totalViews = listings?.reduce((sum, l) => sum + l.viewCount, 0) ?? 0;

	return (
		<div className="w-full space-y-6">
			<div>
				<h1 className="font-bold text-3xl text-[#1e3a5f]">Profile</h1>
				<p className="mt-1 text-muted-foreground text-sm">
					Your seller account and listing stats
				</p>
			</div>

			{/* STATS */}
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
				{[
					{ label: "Active Ads", value: activeAds, color: "text-green-600" },
					{ label: "Sold Ads", value: soldAds, color: "text-blue-600" },
					{ label: "Total Views", value: totalViews, color: "text-[#1e3a5f]" },
				].map((s) => (
					<Card className="border-black/[0.07] bg-white" key={s.label}>
						<CardContent className="p-5">
							<p className="text-muted-foreground text-sm">{s.label}</p>
							<p className={`mt-1 font-bold text-2xl ${s.color}`}>{s.value}</p>
						</CardContent>
					</Card>
				))}
			</div>

			{/* PROFILE DETAILS */}
			<Card className="border-black/[0.07] bg-white">
				<CardHeader className="pb-2">
					<div className="flex items-center justify-between">
						<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
							<UserIcon className="h-4 w-4" /> Personal Details
						</CardTitle>
						<Dialog onOpenChange={setEditOpen} open={editOpen}>
							<DialogTrigger asChild>
								<Button
									className="border-black/10 text-[#1e3a5f]"
									size="sm"
									variant="outline"
								>
									<Pencil className="mr-2 h-3 w-3" /> Edit
								</Button>
							</DialogTrigger>
							<DialogContent className="sm:max-w-md">
								<DialogHeader>
									<DialogTitle>Edit Profile</DialogTitle>
								</DialogHeader>
								<div className="space-y-4">
									<div className="space-y-1.5">
										<Label>Full Name</Label>
										<Input
											onChange={(e) =>
												setForm((p) => ({ ...p, name: e.target.value }))
											}
											value={form.name}
										/>
									</div>
									<div className="space-y-1.5">
										<Label>Phone</Label>
										<Input
											onChange={(e) =>
												setForm((p) => ({ ...p, phone: e.target.value }))
											}
											placeholder="+91 XXXXX XXXXX"
											value={form.phone}
										/>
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
									<Button
										className="w-full bg-[#1e3a5f] text-white hover:bg-[#2a5a8a]"
										disabled={updating}
										onClick={() =>
											updateProfile({
												name: form.name,
												phone: form.phone,
												city: form.city,
											})
										}
									>
										{updating ? (
											<Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
										) : (
											"Save Changes"
										)}
									</Button>
								</div>
							</DialogContent>
						</Dialog>
					</div>
				</CardHeader>
				<CardContent>
					{isLoading ? (
						<div className="space-y-3">
							{[1, 2, 3].map((i) => (
								<Skeleton className="h-8 rounded" key={i} />
							))}
						</div>
					) : (
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							{[
								{ label: "Full Name", value: profile?.name },
								{ label: "Email", value: profile?.email },
								{ label: "Phone", value: profile?.phone ?? "Not set" },
								{ label: "City", value: profile?.city ?? "Not set" },
								{ label: "Account Type", value: "Seller" },
								{
									label: "Member Since",
									value: profile?.createdAt
										? new Date(profile.createdAt).toLocaleDateString("en-IN", {
												dateStyle: "medium",
											})
										: "—",
								},
							].map((field) => (
								<div key={field.label}>
									<p className="text-muted-foreground text-xs">{field.label}</p>
									<p className="mt-0.5 font-medium text-[#1a1a2e]">
										{field.value}
									</p>
								</div>
							))}
						</div>
					)}
				</CardContent>
			</Card>

			{/* RECENT ADS */}
			{listings && listings.length > 0 && (
				<Card className="border-black/[0.07] bg-white">
					<CardHeader className="pb-2">
						<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
							<TagIcon className="h-4 w-4" /> My Recent Ads
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="space-y-2">
							{listings.slice(0, 5).map((item) => (
								<div
									className="flex items-center justify-between rounded-lg border border-black/[0.05] bg-[#f8f9fa] px-4 py-3"
									key={item.id}
								>
									<div>
										<p className="font-medium text-[#1a1a2e] text-sm">
											{item.title}
										</p>
										<p className="text-[#888] text-xs">
											₹{Number(item.price).toLocaleString()} · {item.viewCount}{" "}
											views
										</p>
									</div>
									<span
										className={`rounded-full px-2.5 py-1 font-medium text-xs capitalize ${
											item.status === "active"
												? "bg-green-50 text-green-700"
												: item.status === "sold"
													? "bg-blue-50 text-blue-700"
													: "bg-gray-50 text-gray-500"
										}`}
									>
										{item.status}
									</span>
								</div>
							))}
						</div>
					</CardContent>
				</Card>
			)}
		</div>
	);
}

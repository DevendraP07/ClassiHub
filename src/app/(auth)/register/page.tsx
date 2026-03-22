"use client";
import {
	EyeIcon,
	EyeOffIcon,
	Loader2Icon,
	ShoppingBagIcon,
	TagIcon,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/server/better-auth/client";

type Role = "buyer" | "seller";

export default function RegisterPage() {
	const router = useRouter();
	const [loading, setLoading] = useState(false);
	const [showPassword, setShowPassword] = useState(false);
	const [role, setRole] = useState<Role>("buyer");
	const [form, setForm] = useState({
		name: "",
		email: "",
		phone: "",
		city: "",
		password: "",
	});

	async function handleSubmit(e: React.FormEvent) {
		e.preventDefault();
		if (form.password.length < 6) {
			toast.error("Password must be at least 6 characters");
			return;
		}
		setLoading(true);
		try {
			const { error } = await authClient.signUp.email({
				name: form.name,
				email: form.email,
				password: form.password,
				// @ts-expect-error — additionalFields
				role,
				phone: form.phone,
				city: form.city,
			});
			if (error) {
				toast.error(error.message ?? "Registration failed");
				return;
			}
			toast.success("Account created! Please sign in.");
			router.push("/login");
		} catch {
			toast.error("Something went wrong");
		} finally {
			setLoading(false);
		}
	}

	return (
		<div className="flex min-h-screen items-center justify-center bg-[#f8f9fa] px-4 py-10">
			<div className="w-full max-w-md">
				<div className="mb-8 text-center">
					<div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#1e3a5f] font-black text-white text-xl">
						C
					</div>
					<h1 className="font-black text-3xl text-[#1e3a5f]">
						Classi<span className="text-[#f97316]">Hub</span>
					</h1>
					<p className="mt-1 text-[#7a7a8c] text-sm">Create your account</p>
				</div>
				<Card className="border-black/[0.07] bg-white shadow-sm">
					<CardHeader className="pb-2">
						<CardTitle className="text-[#1a1a2e] text-xl">
							Get started
						</CardTitle>
						<CardDescription>
							Choose your role and fill in your details
						</CardDescription>
					</CardHeader>
					<CardContent>
						{/* ROLE SELECTOR */}
						<div className="mb-5 grid grid-cols-2 gap-3">
							<button
								className={`flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition ${
									role === "buyer"
										? "border-[#1e3a5f] bg-[#1e3a5f]/5"
										: "border-black/[0.08] hover:border-[#1e3a5f]/30"
								}`}
								onClick={() => setRole("buyer")}
								type="button"
							>
								<ShoppingBagIcon
									className={`h-6 w-6 ${role === "buyer" ? "text-[#1e3a5f]" : "text-muted-foreground"}`}
								/>
								<span
									className={`font-medium text-sm ${role === "buyer" ? "text-[#1e3a5f]" : "text-muted-foreground"}`}
								>
									Buyer
								</span>
								<span className="text-[10px] text-muted-foreground">
									Browse & buy
								</span>
							</button>
							<button
								className={`flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition ${
									role === "seller"
										? "border-[#f97316] bg-[#f97316]/5"
										: "border-black/[0.08] hover:border-[#f97316]/30"
								}`}
								onClick={() => setRole("seller")}
								type="button"
							>
								<TagIcon
									className={`h-6 w-6 ${role === "seller" ? "text-[#f97316]" : "text-muted-foreground"}`}
								/>
								<span
									className={`font-medium text-sm ${role === "seller" ? "text-[#f97316]" : "text-muted-foreground"}`}
								>
									Seller
								</span>
								<span className="text-[10px] text-muted-foreground">
									Post & sell
								</span>
							</button>
						</div>

						<form className="space-y-4" onSubmit={handleSubmit}>
							<div className="space-y-1.5">
								<Label>Full Name</Label>
								<Input
									onChange={(e) =>
										setForm((p) => ({ ...p, name: e.target.value }))
									}
									placeholder="John Doe"
									required
									value={form.name}
								/>
							</div>
							<div className="space-y-1.5">
								<Label>Email</Label>
								<Input
									onChange={(e) =>
										setForm((p) => ({ ...p, email: e.target.value }))
									}
									placeholder="you@example.com"
									required
									type="email"
									value={form.email}
								/>
							</div>
							<div className="grid grid-cols-2 gap-3">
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
							</div>
							<div className="space-y-1.5">
								<Label>Password</Label>
								<div className="relative">
									<Input
										className="pr-10"
										onChange={(e) =>
											setForm((p) => ({ ...p, password: e.target.value }))
										}
										placeholder="Min 6 characters"
										required
										type={showPassword ? "text" : "password"}
										value={form.password}
									/>
									<button
										className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
										onClick={() => setShowPassword((p) => !p)}
										type="button"
									>
										{showPassword ? (
											<EyeOffIcon className="h-4 w-4" />
										) : (
											<EyeIcon className="h-4 w-4" />
										)}
									</button>
								</div>
							</div>
							<Button
								className="w-full bg-[#1e3a5f] text-white hover:bg-[#2a5a8a]"
								disabled={loading}
								type="submit"
							>
								{loading ? (
									<>
										<Loader2Icon className="mr-2 h-4 w-4 animate-spin" />{" "}
										Creating account...
									</>
								) : (
									"Create Account"
								)}
							</Button>
						</form>
						<p className="mt-4 text-center text-muted-foreground text-sm">
							Already have an account?{" "}
							<Link
								className="font-medium text-[#1e3a5f] hover:underline"
								href="/login"
							>
								Sign in
							</Link>
						</p>
					</CardContent>
				</Card>
			</div>
		</div>
	);
}

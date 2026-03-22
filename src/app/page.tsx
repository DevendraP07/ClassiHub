import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
	const navLinks = [
		{ label: "Browse Ads", href: "#browse" },
		{ label: "How it works", href: "#how" },
		{ label: "Categories", href: "#categories" },
	];
	const footerLinks = ["Privacy", "Terms", "Support", "Contact"];

	return (
		<div className="min-h-screen bg-white font-sans">
			{/* ── NAV ── */}
			<nav className="sticky top-0 z-50 border-black/[0.06] border-b bg-white/95 backdrop-blur-md">
				<div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
					<Link className="flex items-center gap-2.5" href="/">
						<div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1e3a5f] font-black text-sm text-white">
							C
						</div>
						<span className="font-black text-[#1e3a5f] text-lg">
							Classi<span className="text-[#f97316]">Hub</span>
						</span>
					</Link>
					<ul className="hidden items-center gap-8 md:flex">
						{navLinks.map((item) => (
							<li key={item.label}>
								<a
									className="font-medium text-[#555] text-sm transition hover:text-[#1e3a5f]"
									href={item.href}
								>
									{item.label}
								</a>
							</li>
						))}
					</ul>
					<div className="flex items-center gap-2.5">
						<Button
							asChild
							className="border-black/10 text-[#1e3a5f]"
							size="sm"
							variant="outline"
						>
							<Link href="/login">Log in</Link>
						</Button>
						<Button
							asChild
							className="bg-[#f97316] text-white hover:bg-[#ea6c0a]"
							size="sm"
						>
							<Link href="/register">Post an Ad</Link>
						</Button>
					</div>
				</div>
			</nav>

			{/* ── HERO ── */}
			<section className="relative overflow-hidden bg-[#f8f9fa]">
				<div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(30,58,95,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(30,58,95,0.03)_1px,transparent_1px)] bg-[size:48px_48px]" />
				<div className="relative mx-auto max-w-7xl px-6 py-20 md:py-28">
					<div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
						{/* LEFT */}
						<div className="max-w-xl">
							<div className="mb-5 inline-flex items-center gap-2 rounded-full bg-[#f97316]/10 px-4 py-1.5 font-semibold text-[#f97316] text-xs">
								<span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#f97316]" />
								Buy · Sell · Rent — All in one place
							</div>
							<h1 className="mb-6 font-black text-[#0d1f35] text-[3.25rem] leading-[1.05] tracking-tight md:text-[4rem]">
								Your community
								<br />
								<span className="text-[#f97316]">marketplace.</span>
							</h1>
							<p className="mb-8 text-[#555] text-lg leading-relaxed">
								Discover thousands of local listings — electronics, vehicles,
								property, services and more. Post your ad in minutes and reach
								buyers near you.
							</p>
							<div className="flex flex-wrap gap-3">
								<Button
									asChild
									className="bg-[#1e3a5f] px-8 text-white hover:bg-[#2a5a8a]"
									size="lg"
								>
									<Link href="/register">Browse listings</Link>
								</Button>
								<Button
									asChild
									className="border-black/15 px-8 text-[#1e3a5f]"
									size="lg"
									variant="outline"
								>
									<Link href="/register">Sell something →</Link>
								</Button>
							</div>
							<div className="mt-10 flex flex-wrap gap-6 text-[#777] text-sm">
								{["Free to post", "Local buyers", "Safe messaging"].map((t) => (
									<span className="flex items-center gap-1.5" key={t}>
										<span className="text-green-500">✓</span> {t}
									</span>
								))}
							</div>
						</div>

						{/* RIGHT — preview card */}
						<div className="relative lg:pl-8">
							<div className="rounded-2xl border border-black/[0.08] bg-white shadow-2xl shadow-[#1e3a5f]/10">
								<div className="flex items-center gap-2 border-black/[0.06] border-b px-5 py-3.5">
									<span className="h-3 w-3 rounded-full bg-red-400" />
									<span className="h-3 w-3 rounded-full bg-yellow-400" />
									<span className="h-3 w-3 rounded-full bg-green-400" />
									<span className="ml-4 rounded-md bg-[#f8f9fa] px-3 py-1 text-[#888] text-[11px]">
										classihub.app/Buyer/listings
									</span>
								</div>
								<div className="p-5">
									<p className="mb-3 font-bold text-[#0d1f35] text-xs uppercase tracking-wider">
										Latest Listings
									</p>
									<div className="space-y-3">
										{[
											{
												title: "iPhone 14 Pro — 256GB",
												price: "₹72,000",
												cat: "Electronics",
												badge: "bg-blue-50 text-blue-700",
												city: "Bangalore",
											},
											{
												title: "2BHK Flat for Rent",
												price: "₹18,000/mo",
												cat: "Rentals",
												badge: "bg-purple-50 text-purple-700",
												city: "Mumbai",
											},
											{
												title: "Honda City 2020",
												price: "₹6,50,000",
												cat: "Vehicles",
												badge: "bg-green-50 text-green-700",
												city: "Delhi",
											},
											{
												title: "Web Design Services",
												price: "₹5,000",
												cat: "Services",
												badge: "bg-orange-50 text-orange-700",
												city: "Hyderabad",
											},
										].map((item) => (
											<div
												className="flex items-center justify-between rounded-xl bg-[#f8f9fa] px-4 py-3"
												key={item.title}
											>
												<div>
													<p className="font-semibold text-[#0d1f35] text-[12px]">
														{item.title}
													</p>
													<p className="text-[#888] text-[10px]">{item.city}</p>
												</div>
												<div className="flex flex-col items-end gap-1">
													<p className="font-bold text-[#1e3a5f] text-[12px]">
														{item.price}
													</p>
													<span
														className={`rounded-full px-2 py-0.5 font-medium text-[9px] ${item.badge}`}
													>
														{item.cat}
													</span>
												</div>
											</div>
										))}
									</div>
								</div>
							</div>

							{/* Floating new listing badge */}
							<div className="absolute top-14 -right-3 z-10 w-48 rounded-xl border border-black/[0.07] bg-white p-3 shadow-lg">
								<div className="flex items-start gap-2">
									<div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#f97316]/15 font-bold text-[#f97316] text-[10px]">
										✓
									</div>
									<div>
										<p className="font-semibold text-[#0d1f35] text-[11px]">
											Ad Posted!
										</p>
										<p className="text-[#888] text-[10px]">Laptop · ₹35,000</p>
										<p className="mt-1 text-[#aaa] text-[9px]">Just now</p>
									</div>
								</div>
							</div>

							{/* Floating message badge */}
							<div className="absolute bottom-12 -left-3 z-10 flex items-center gap-2 rounded-xl border border-black/[0.07] bg-white px-3 py-2.5 shadow-lg">
								<div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1e3a5f] font-bold text-[10px] text-white">
									💬
								</div>
								<div>
									<p className="font-semibold text-[#0d1f35] text-[10px]">
										New message
									</p>
									<p className="text-[#888] text-[9px]">
										Is this still available?
									</p>
								</div>
							</div>
						</div>
					</div>
				</div>
			</section>

			{/* ── CATEGORIES ── */}
			<section className="mx-auto max-w-7xl px-6 py-20" id="categories">
				<div className="mb-12 text-center">
					<p className="mb-3 font-semibold text-[#f97316] text-xs uppercase tracking-widest">
						Categories
					</p>
					<h2 className="font-black text-4xl text-[#0d1f35]">
						Find what you need
					</h2>
				</div>
				<div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-4">
					{[
						{
							icon: "📱",
							label: "Electronics",
							color: "bg-blue-50 border-blue-100 hover:border-blue-300",
						},
						{
							icon: "🚗",
							label: "Vehicles",
							color: "bg-green-50 border-green-100 hover:border-green-300",
						},
						{
							icon: "🏠",
							label: "Property",
							color: "bg-purple-50 border-purple-100 hover:border-purple-300",
						},
						{
							icon: "🛋️",
							label: "Furniture",
							color: "bg-yellow-50 border-yellow-100 hover:border-yellow-300",
						},
						{
							icon: "👕",
							label: "Clothing",
							color: "bg-pink-50 border-pink-100 hover:border-pink-300",
						},
						{
							icon: "🔧",
							label: "Services",
							color: "bg-orange-50 border-orange-100 hover:border-orange-300",
						},
						{
							icon: "🏡",
							label: "Rentals",
							color: "bg-teal-50 border-teal-100 hover:border-teal-300",
						},
						{
							icon: "💼",
							label: "Jobs",
							color: "bg-indigo-50 border-indigo-100 hover:border-indigo-300",
						},
					].map((cat) => (
						<Link
							className={`flex flex-col items-center gap-3 rounded-2xl border-2 p-6 transition hover:-translate-y-0.5 hover:shadow-md ${cat.color}`}
							href="/register"
							key={cat.label}
						>
							<span className="text-3xl">{cat.icon}</span>
							<span className="font-semibold text-[#1e3a5f] text-sm">
								{cat.label}
							</span>
						</Link>
					))}
				</div>
			</section>

			{/* ── HOW IT WORKS ── */}
			<section className="bg-[#f8f9fa] py-24" id="how">
				<div className="mx-auto max-w-7xl px-6">
					<div className="mb-14 text-center">
						<p className="mb-3 font-semibold text-[#f97316] text-xs uppercase tracking-widest">
							How it works
						</p>
						<h2 className="font-black text-4xl text-[#0d1f35]">
							Simple. Fast. Local.
						</h2>
					</div>
					<div className="grid grid-cols-1 gap-6 md:grid-cols-3">
						{[
							{
								num: "1",
								icon: "📝",
								title: "Post your ad",
								desc: "Create a listing with photos, description, and price. Takes less than 2 minutes.",
								role: "For Sellers",
							},
							{
								num: "2",
								icon: "🔍",
								title: "Browse & discover",
								desc: "Search and filter thousands of local listings. Find exactly what you need.",
								role: "For Buyers",
							},
							{
								num: "3",
								icon: "💬",
								title: "Connect & deal",
								desc: "Message directly through the platform. Negotiate, meet, and close the deal safely.",
								role: "For Everyone",
							},
						].map((s) => (
							<div
								className="rounded-2xl border border-black/[0.07] bg-white p-8 text-center"
								key={s.num}
							>
								<div className="relative mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#f8f9fa] text-3xl">
									{s.icon}
									<span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#f97316] font-black text-[10px] text-white">
										{s.num}
									</span>
								</div>
								<span className="mb-3 inline-block rounded-full bg-[#1e3a5f]/8 px-3 py-1 font-semibold text-[#1e3a5f] text-xs">
									{s.role}
								</span>
								<h3 className="mb-2 font-bold text-[#0d1f35] text-base">
									{s.title}
								</h3>
								<p className="text-[#666] text-sm leading-relaxed">{s.desc}</p>
							</div>
						))}
					</div>
				</div>
			</section>

			{/* ── ROLES ── */}
			<section className="mx-auto max-w-7xl px-6 py-24">
				<div className="mb-14 text-center">
					<p className="mb-3 font-semibold text-[#f97316] text-xs uppercase tracking-widest">
						Two roles, one platform
					</p>
					<h2 className="font-black text-4xl text-[#0d1f35]">
						Whether you're buying or selling
					</h2>
				</div>
				<div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
					{/* Buyer */}
					<div className="relative overflow-hidden rounded-3xl bg-[#1e3a5f] p-10 text-white">
						<div className="pointer-events-none absolute -top-10 -right-10 h-48 w-48 rounded-full bg-white/[0.04]" />
						<div className="relative z-10">
							<span className="mb-5 inline-block rounded-full bg-white/10 px-3 py-1 font-semibold text-xs">
								🛒 For Buyers
							</span>
							<h3 className="mb-4 font-black text-3xl">
								Find great deals near you
							</h3>
							<p className="mb-8 text-base text-white/70 leading-relaxed">
								Browse thousands of local listings. Filter by category, price,
								and location. Message sellers directly and get the best deals.
							</p>
							<ul className="mb-8 space-y-3">
								{[
									"Search and filter across all categories",
									"View detailed listings with photos",
									"Message sellers with in-app chat",
									"Save ads for later reference",
									"Report suspicious listings",
									"Manage your profile and preferences",
								].map((item) => (
									<li
										className="flex items-center gap-3 text-sm text-white/85"
										key={item}
									>
										<span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#f97316] font-black text-[10px]">
											✓
										</span>
										{item}
									</li>
								))}
							</ul>
							<Button
								asChild
								className="bg-white text-[#1e3a5f] hover:bg-white/90"
								size="lg"
							>
								<Link href="/register">Register as Buyer</Link>
							</Button>
						</div>
					</div>

					{/* Seller */}
					<div className="relative overflow-hidden rounded-3xl border-2 border-[#f97316]/20 bg-[#fff8f5] p-10">
						<div className="pointer-events-none absolute -top-10 -right-10 h-48 w-48 rounded-full bg-[#f97316]/[0.05]" />
						<div className="relative z-10">
							<span className="mb-5 inline-block rounded-full bg-[#f97316]/10 px-3 py-1 font-semibold text-[#f97316] text-xs">
								🏷️ For Sellers
							</span>
							<h3 className="mb-4 font-black text-3xl text-[#0d1f35]">
								Reach thousands of buyers
							</h3>
							<p className="mb-8 text-[#666] text-base leading-relaxed">
								Post your ad in minutes. Manage all listings from your
								dashboard. Respond to buyers and close deals faster.
							</p>
							<ul className="mb-8 space-y-3">
								{[
									"Create ads with photos and description",
									"Choose from 8+ categories",
									"Manage all your ads in one place",
									"Mark ads as sold or inactive",
									"Reply to buyer messages instantly",
									"Track views on your listings",
								].map((item) => (
									<li
										className="flex items-center gap-3 text-[#444] text-sm"
										key={item}
									>
										<span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#f97316] font-black text-[10px] text-white">
											✓
										</span>
										{item}
									</li>
								))}
							</ul>
							<Button
								asChild
								className="bg-[#f97316] text-white hover:bg-[#ea6c0a]"
								size="lg"
							>
								<Link href="/register">Start Selling</Link>
							</Button>
						</div>
					</div>
				</div>
			</section>

			{/* ── CTA ── */}
			<section className="relative overflow-hidden bg-[#0d1f35] py-28 text-center">
				<div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px]" />
				<div className="relative z-10 mx-auto max-w-2xl px-6">
					<div className="mb-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 font-semibold text-white/80 text-xs">
						🏷️ &nbsp;Thousands of ads posted every day
					</div>
					<h2 className="mb-5 font-black text-5xl text-white leading-tight">
						Your next great deal
						<br />
						starts here
					</h2>
					<p className="mb-10 text-lg text-white/60 leading-relaxed">
						Join your community marketplace. Buy, sell, or rent — all in one
						trusted platform.
					</p>
					<div className="flex flex-wrap justify-center gap-3.5">
						<Button
							asChild
							className="bg-[#f97316] px-10 text-white hover:bg-[#ea6c0a]"
							size="lg"
						>
							<Link href="/register">Get started free</Link>
						</Button>
						<Button
							asChild
							className="border-white/20 bg-transparent px-10 text-white hover:bg-white/[0.08]"
							size="lg"
							variant="outline"
						>
							<Link href="/login">Sign in</Link>
						</Button>
					</div>
					<p className="mt-6 text-sm text-white/40">
						Free to join · No hidden fees
					</p>
				</div>
			</section>

			{/* ── FOOTER ── */}
			<footer className="bg-[#080f1a] px-6 py-12">
				<div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5">
					<div className="flex items-center gap-2.5">
						<div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f97316] font-black text-white text-xs">
							C
						</div>
						<span className="font-black text-lg text-white">
							Classi<span className="text-[#f97316]">Hub</span>
						</span>
					</div>
					<div className="flex gap-6">
						{footerLinks.map((l) => (
							<a
								className="text-sm text-white/40 transition hover:text-white"
								href="/"
								key={l}
							>
								{l}
							</a>
						))}
					</div>
					<p className="text-sm text-white/30">
						&copy; 2025 ClassiHub. All rights reserved.
					</p>
				</div>
			</footer>
		</div>
	);
}

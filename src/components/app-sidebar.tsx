"use client";
import {
	BookmarkIcon,
	LayoutDashboardIcon,
	MessageSquareIcon,
	SearchIcon,
	TagIcon,
	UserIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NavUser } from "@/components/nav-user";
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarGroup,
	SidebarGroupLabel,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from "@/components/ui/sidebar";

type NavItem = { title: string; url: string; icon: React.ElementType };
type NavGroup = { title: string; items: NavItem[] };

const buyerNav: NavGroup[] = [
	{
		title: "Overview",
		items: [
			{
				title: "Dashboard",
				url: "/Buyer/dashboard",
				icon: LayoutDashboardIcon,
			},
		],
	},
	{
		title: "Explore",
		items: [
			{ title: "Browse Listings", url: "/Buyer/listings", icon: SearchIcon },
			{ title: "Saved Ads", url: "/Buyer/saved", icon: BookmarkIcon },
		],
	},
	{
		title: "Communication",
		items: [
			{ title: "Messages", url: "/Buyer/messages", icon: MessageSquareIcon },
		],
	},
	{
		title: "Account",
		items: [{ title: "Profile", url: "/Buyer/profile", icon: UserIcon }],
	},
];

const sellerNav: NavGroup[] = [
	{
		title: "Overview",
		items: [
			{
				title: "Dashboard",
				url: "/Seller/dashboard",
				icon: LayoutDashboardIcon,
			},
		],
	},
	{
		title: "Listings",
		items: [{ title: "My Ads", url: "/Seller/ads", icon: TagIcon }],
	},
	{
		title: "Communication",
		items: [
			{ title: "Messages", url: "/Seller/messages", icon: MessageSquareIcon },
		],
	},
	{
		title: "Account",
		items: [{ title: "Profile", url: "/Seller/profile", icon: UserIcon }],
	},
];

export function AppSidebar({
	user,
}: {
	user: { name: string; email: string; avatar: string; role: string };
}) {
	const pathname = usePathname();
	const nav = user.role === "buyer" ? buyerNav : sellerNav;

	return (
		<Sidebar collapsible="icon">
			<SidebarHeader>
				<SidebarMenu>
					<SidebarMenuItem>
						<SidebarMenuButton asChild size="lg">
							<Link
								href={
									user.role === "buyer"
										? "/Buyer/dashboard"
										: "/Seller/dashboard"
								}
							>
								<div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1e3a5f] font-black text-sm text-white">
									C
								</div>
								<div className="grid flex-1 text-left text-sm leading-tight">
									<span className="truncate font-black text-[#1e3a5f]">
										Classi<span className="text-[#f97316]">Hub</span>
									</span>
									<span className="truncate text-muted-foreground text-xs capitalize">
										{user.role === "buyer" ? "Buyer" : "Seller"}
									</span>
								</div>
							</Link>
						</SidebarMenuButton>
					</SidebarMenuItem>
				</SidebarMenu>
			</SidebarHeader>

			<SidebarContent>
				{nav.map((group) => (
					<SidebarGroup key={group.title}>
						<SidebarGroupLabel className="text-[10px] text-muted-foreground/70 uppercase tracking-wider">
							{group.title}
						</SidebarGroupLabel>
						<SidebarMenu>
							{group.items.map((item) => {
								const isActive =
									pathname === item.url || pathname.startsWith(`${item.url}/`);
								return (
									<SidebarMenuItem key={item.title}>
										<SidebarMenuButton
											asChild
											className={
												isActive
													? "bg-[#1e3a5f] text-white hover:bg-[#1e3a5f] hover:text-white"
													: ""
											}
											isActive={isActive}
										>
											<Link href={item.url}>
												<item.icon className="h-4 w-4" />
												<span>{item.title}</span>
											</Link>
										</SidebarMenuButton>
									</SidebarMenuItem>
								);
							})}
						</SidebarMenu>
					</SidebarGroup>
				))}
			</SidebarContent>

			<SidebarFooter>
				<NavUser user={user} />
			</SidebarFooter>
		</Sidebar>
	);
}

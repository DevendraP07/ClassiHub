"use client";
import { Loader2Icon, MessageSquareIcon, SendIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/trpc/react";

export default function BuyerMessagesPage() {
	const utils = api.useUtils();
	const [activeConvId, setActiveConvId] = useState<string | null>(null);
	const [newMessage, setNewMessage] = useState("");

	const { data: conversations, isLoading: cLoading } =
		api.message.getConversations.useQuery();

	const { data: messages, isLoading: mLoading } =
		api.message.getMessages.useQuery(
			{ conversationId: activeConvId ?? "" },
			{ enabled: !!activeConvId },
		);

	const { mutate: sendMsg, isPending: sending } = api.message.send.useMutation({
		onSuccess: () => {
			setNewMessage("");
			void utils.message.getMessages.invalidate({
				conversationId: activeConvId ?? "",
			});
			void utils.message.getConversations.invalidate();
		},
		onError: (e) => toast.error(e.message),
	});

	const activeConv = conversations?.find((c) => c.id === activeConvId);

	return (
		<div className="w-full space-y-6">
			<div>
				<h1 className="font-bold text-3xl text-[#1e3a5f]">Messages</h1>
				<p className="mt-1 text-muted-foreground text-sm">
					Your conversations with sellers
				</p>
			</div>

			<div className="grid h-[600px] grid-cols-1 gap-0 overflow-hidden rounded-xl border border-black/[0.07] bg-white lg:grid-cols-3">
				{/* CONVERSATIONS LIST */}
				<div className="border-black/[0.07] border-r lg:col-span-1">
					<div className="border-black/[0.07] border-b p-4">
						<p className="font-semibold text-[#1a1a2e] text-sm">
							Conversations
						</p>
					</div>
					<div className="overflow-y-auto">
						{cLoading ? (
							<div className="space-y-2 p-3">
								{[1, 2, 3].map((i) => (
									<Skeleton className="h-16 rounded-lg" key={i} />
								))}
							</div>
						) : !conversations?.length ? (
							<div className="py-12 text-center">
								<MessageSquareIcon className="mx-auto mb-2 h-8 w-8 text-muted-foreground/30" />
								<p className="text-muted-foreground text-sm">
									No conversations yet
								</p>
							</div>
						) : (
							conversations.map((conv) => (
								<button
									className={`w-full border-black/[0.05] border-b p-4 text-left transition hover:bg-[#f8f9fa] ${activeConvId === conv.id ? "bg-[#1e3a5f]/5" : ""}`}
									key={conv.id}
									onClick={() => setActiveConvId(conv.id)}
									type="button"
								>
									<p className="line-clamp-1 font-semibold text-[#1a1a2e] text-sm">
										{conv.listing.title}
									</p>
									<p className="mt-0.5 text-[#888] text-xs">
										{conv.seller.name}
									</p>
									{conv.messages[0] && (
										<p className="mt-1 line-clamp-1 text-[#aaa] text-xs">
											{conv.messages[0].content}
										</p>
									)}
								</button>
							))
						)}
					</div>
				</div>

				{/* CHAT PANEL */}
				<div className="flex flex-col lg:col-span-2">
					{!activeConvId ? (
						<div className="flex flex-1 items-center justify-center">
							<div className="text-center">
								<MessageSquareIcon className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" />
								<p className="text-muted-foreground text-sm">
									Select a conversation to view messages
								</p>
							</div>
						</div>
					) : (
						<>
							{/* Chat header */}
							<div className="border-black/[0.07] border-b p-4">
								<p className="font-semibold text-[#1a1a2e] text-sm">
									{activeConv?.listing.title}
								</p>
								<p className="text-muted-foreground text-xs">
									{activeConv?.seller.name}
								</p>
							</div>

							{/* Messages */}
							<div className="flex flex-1 flex-col-reverse gap-3 overflow-y-auto p-4">
								{mLoading ? (
									<div className="space-y-2">
										{[1, 2, 3].map((i) => (
											<Skeleton className="h-10 rounded-lg" key={i} />
										))}
									</div>
								) : !messages?.length ? (
									<p className="text-center text-muted-foreground text-sm">
										No messages yet
									</p>
								) : (
									messages.map((msg) => {
										const isMe = msg.sender.id === activeConv?.buyerId;
										return (
											<div
												className={`flex ${isMe ? "justify-end" : "justify-start"}`}
												key={msg.id}
											>
												<div
													className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${
														isMe
															? "bg-[#1e3a5f] text-white"
															: "bg-[#f8f9fa] text-[#1a1a2e]"
													}`}
												>
													<p>{msg.content}</p>
													<p
														className={`mt-1 text-[10px] ${isMe ? "text-white/60" : "text-[#aaa]"}`}
													>
														{new Date(msg.createdAt).toLocaleTimeString(
															"en-IN",
															{
																hour: "2-digit",
																minute: "2-digit",
															},
														)}
													</p>
												</div>
											</div>
										);
									})
								)}
							</div>

							{/* Input */}
							<div className="border-black/[0.07] border-t p-4">
								<div className="flex gap-2">
									<Input
										onChange={(e) => setNewMessage(e.target.value)}
										onKeyDown={(e) => {
											if (
												e.key === "Enter" &&
												!e.shiftKey &&
												newMessage.trim()
											) {
												sendMsg({
													conversationId: activeConvId,
													content: newMessage,
												});
											}
										}}
										placeholder="Type a message..."
										value={newMessage}
									/>
									<Button
										className="bg-[#1e3a5f] text-white hover:bg-[#2a5a8a]"
										disabled={sending || !newMessage.trim()}
										onClick={() =>
											sendMsg({
												conversationId: activeConvId,
												content: newMessage,
											})
										}
									>
										{sending ? (
											<Loader2Icon className="h-4 w-4 animate-spin" />
										) : (
											<SendIcon className="h-4 w-4" />
										)}
									</Button>
								</div>
							</div>
						</>
					)}
				</div>
			</div>
		</div>
	);
}

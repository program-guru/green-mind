"use client";

import { AppSidebar } from "@/components/Chat/app-sidebar-chat";
import Link from "next/link";
import { Separator } from "@/components/ui/separator";
import {
	SidebarInset,
	SidebarProvider,
	SidebarTrigger,
} from "@/components/ui/sidebar";
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";
import ProtectedRoute from "@/components/Layout/ProtectedRoute";
import { ChatProvider, useChatContext } from "@/context/ChatContext";
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbPage,
	BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

function ChatHeader() {
	const { currentSessionTitle } = useChatContext();

	return (
		<header className="sticky top-0 z-50 flex h-16 shrink-0 items-center gap-2 border-b bg-white dark:bg-black shadow-lg px-4 w-full">
			<div className="flex justify-between w-full">
				<div className="flex items-center gap-2">
					<SidebarTrigger className="-ml-1" />
					<Separator
						orientation="vertical"
						className="mr-2 h-4"
					/>
					<Breadcrumb>
						<BreadcrumbList>
							<BreadcrumbItem>
								<BreadcrumbLink asChild>
									<Link href="/">Green Mind</Link>
								</BreadcrumbLink>
							</BreadcrumbItem>
							{currentSessionTitle && (
								<>
									<BreadcrumbSeparator />
									<BreadcrumbItem>
										<BreadcrumbPage>
											{currentSessionTitle}
										</BreadcrumbPage>
									</BreadcrumbItem>
								</>
							)}
						</BreadcrumbList>
					</Breadcrumb>
				</div>
				<div>
					<AnimatedThemeToggler />
				</div>
			</div>
		</header>
	);
}

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<ProtectedRoute>
			<ChatProvider>
				<SidebarProvider>
					<AppSidebar />
					<SidebarInset>
						<ChatHeader />
						{children}
					</SidebarInset>
				</SidebarProvider>
			</ChatProvider>
		</ProtectedRoute>
	);
}

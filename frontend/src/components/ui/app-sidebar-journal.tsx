import * as React from "react";
import Image from "next/image";
import { NavMain } from "@/components/ui/nav-main-journal";
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarHeader,
	SidebarRail,
} from "@/components/ui/sidebar";
import { NavUser } from "@/components/ui/nav-user";
import Link from "next/link";
// This is sample data.

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
	return (
		<Sidebar {...props}>
			<SidebarHeader>
				<div className="w-full flex justify-center items-center">
					<Link
						href={"/"}
						className="w-full flex justify-center items-center"
					>
						<Image
							alt="Logo"
							src={`/images/logo.png`}
							width={200}
							height={200}
							className="w-[50%] rounded-lg"
						/>
					</Link>
				</div>
			</SidebarHeader>
			<SidebarContent>
				<NavMain />
			</SidebarContent>
			<SidebarFooter>
				<NavUser />
			</SidebarFooter>
			<SidebarRail />
		</Sidebar>
	);
}

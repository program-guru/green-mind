"use client"
import Link from "next/link"
import {
    ChevronsUpDown,
    LogOut,
} from "lucide-react"

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from "@/components/ui/sidebar"
import { useAuth } from "@/context/AuthContext"
export function NavUser() {

    const { user, logout } = useAuth();
    const { isMobile } = useSidebar()

    if (!user) {
        return;
    }

    return (
        <SidebarMenu>
            <SidebarMenuItem>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <SidebarMenuButton
                            size="lg"
                            className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                        >
                            <div
                                className="w-10 h-10 rounded-full bg-green-200 dark:bg-white/10 
                             flex items-center justify-center font-bold text-[#0B3D3D] dark:text-[#E4F9F5] 
                             shadow-md hover:-translate-y-0.5 transition cursor-pointer"
                                title={user.name}
                            >
                                {user.name[0]}
                            </div>
                            <div className="grid flex-1 text-left text-sm leading-tight">
                                <span className="truncate font-medium">{user.name}</span>
                                <span className="truncate text-xs">{user.email}</span>
                            </div>
                            <ChevronsUpDown className="ml-auto size-4" />
                        </SidebarMenuButton>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg gap-y-1"
                        side={isMobile ? "bottom" : "right"}
                        align="end"
                        sideOffset={4}
                    >
                        <DropdownMenuLabel className="p-0 font-normal">
                            <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                                <div
                                    className="w-10 h-10 rounded-full bg-green-200 dark:bg-white/10 
                             flex items-center justify-center font-bold text-[#0B3D3D] dark:text-[#E4F9F5] 
                             shadow-md hover:-translate-y-0.5 transition cursor-pointer"
                                    title={user.name}
                                >
                                    {user.name[0]}
                                </div>
                                <div className="grid flex-1 text-left text-sm leading-tight">
                                    <span className="truncate font-medium">{user.name}</span>
                                    <span className="truncate text-xs">{user.email}</span>
                                </div>
                            </div>
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild >
                            <button
                                onClick={logout}
                                className="bg-red-400 focus:bg-red-800 focus:text-white cursor-pointer text-white w-full text-left px-2 py-1 rounded duration-200 transition"
                            >
                                <LogOut color="white" />
                                Logout
                            </button>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                            <Link href="/profile">Profile</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                            <Link href="/dashboard">Dashboard</Link>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </SidebarMenuItem>
        </SidebarMenu>
    )
}

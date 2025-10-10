import { AppSidebar } from "@/components/ui/app-sidebar-journal"
import Link from "next/link"
import { Separator } from "@/components/ui/separator"
import {
    SidebarInset,
    SidebarProvider,
    SidebarTrigger,
} from "@/components/ui/sidebar"
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";
import ProtectedRoute from "@/components/Layout/ProtectedRoute";
export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <ProtectedRoute>
            <SidebarProvider>
                <AppSidebar />
                <SidebarInset>
                    <header className="flex h-16 shrink-0 items-center gap-2 border-b bg-white dark:bg-transparent shadow-lg px-4 w-full">
                        <div className="flex justify-between w-full">
                            <div className="flex items-center">
                                <SidebarTrigger className="-ml-1" />
                                <Separator
                                    orientation="vertical"
                                    className="mr-2 data-[orientation=vertical]:h-4"
                                />
                                <Link href={'/'}>Green Mind</Link>
                            </div>
                            <div>
                                <AnimatedThemeToggler />
                            </div>
                        </div>
                    </header>
                    {children}
                </SidebarInset>
            </SidebarProvider>
        </ProtectedRoute>

    )
}

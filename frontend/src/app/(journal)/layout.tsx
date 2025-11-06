"use client";
import React, {useEffect} from "react";
import { AppSidebarJournal } from "@/components/Journal/app-sidebar-journal";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";
import Link from "next/link";
import ProtectedRoute from "@/components/Layout/ProtectedRoute";
import { Separator } from "@/components/ui/separator";
import { getStreak } from "@/services/journal";
import { toast } from "@/components/Layout/Toast";
export default function RootLayout({ children }: { children: React.ReactNode }) {
    const [streak, setStreak] = React.useState<number | null>(null);
    const [loading, setLoading] = React.useState(false);
    useEffect(() => {
        const getStreakFromServer = async () => {
            setLoading(true);
            try {
                const streak = await getStreak();
                setStreak(streak);
            } catch (err) {
                // toast.error(err?.toString() ?? "error");
            } finally {
                setLoading(false);
            }
        };
        getStreakFromServer();

    }, []);
    return (
        <ProtectedRoute>
            <SidebarProvider>
                <AppSidebarJournal />

                <SidebarInset>
                    {/* Top header */}
                    <header className="flex h-16 shrink-0 items-center gap-2 border-b bg-white dark:bg-transparent shadow-lg px-4 w-full">
                        <div className="flex justify-between w-full">
                            <div className="flex items-center">
                                <SidebarTrigger className="-ml-1" />
                                <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
                                <Link href={"/"}>Green Mind</Link>
                            </div>
                            <div className="flex items-center space-x-4">
                                {streak !== null && (
                                    <div
                                        className={`flex items-center px-3 py-1 rounded-full text-sm font-medium
                                            ${streak >= 5
                                                ? "bg-orange-500 text-white"
                                                : streak >= 2
                                                ? "bg-yellow-200 text-gray-900"
                                                : "bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-100"
                                            }`}
                                    >
                                        <span className="mr-1">🔥</span>
                                        {streak} {streak === 1 ? "day" : "days"}
                                    </div>
                                )}
                                {/* Theme toggler */}
                                <AnimatedThemeToggler />
                            </div>
                        </div>
                    </header>

                    {/* Main content */}
                    {children}
                </SidebarInset>
            </SidebarProvider>
        </ProtectedRoute>
    );
}
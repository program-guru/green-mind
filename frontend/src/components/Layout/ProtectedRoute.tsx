"use client";
import { ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {toast} from "@/components/Layout/Toast" 
export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
      toast.error("You must be logged in to access this page.");
    }
  }, [user, loading, router]);

  if (loading || !user)
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="loader animate-spin border-4 border-t-green-500 border-gray-200 rounded-full w-16 h-16"></div>
      </div>
    );

  return <>{children}</>;
}

"use client";

import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { IoPersonCircleOutline } from "react-icons/io5";
import { Button } from "@/components/ui/button";
import ProtectedRoute from "@/components/Layout/ProtectedRoute";
export default function ProfilePage() {
  const { user } = useAuth();
  if (!user) return;
  return (
    <ProtectedRoute>
      <div className="min-h-screen pt-[100px] bg-gradient-to-br from-green-100 to-emerald-200 dark:from-[#1B2735]/90 dark:to-[#0F2027]/90 py-12 px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="max-w-3xl mx-auto bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden"
        >
          {/* Header section with avatar */}
          <div className="bg-gradient-to-r from-[#0E5F5F] to-[#0B3D3D] px-6 py-10 text-center">
            <IoPersonCircleOutline
              className="mx-auto text-white/90"
              size={80}
            />
            <h1 className="text-3xl font-bold text-white mt-4">{user.name}</h1>
            <p className="text-[#B2DFDB]">{user.email}</p>
          </div>

          {/* Details grid */}
          <div className="p-8 grid gap-6 sm:grid-cols-2">
            <ProfileField label="Full Name" value={user.name} />
            <ProfileField label="Email" value={user.email} />
            <ProfileField label="Phone Number" value={user.mobileNumber} />
            <ProfileField label="Date of Birth" value={user.dob} />
            <ProfileField
              label="Emergency Contact"
              value={user.emergencyContact}
            />
          </div>

          {/* Footer actions */}
          <div className="border-t dark:border-gray-700 p-6 flex justify-end gap-4">
            <Button variant="outline" className="rounded-full">
              Edit Profile
            </Button>
            <Button className="rounded-full bg-[#1ABC9C] text-white hover:bg-[#16a085]">
              Save Changes
            </Button>
          </div>
        </motion.div>
      </div>
    </ProtectedRoute>
  );
}

function ProfileField({ label, value }: { label: string; value: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
      <p className="mt-1 text-base font-medium text-gray-900 dark:text-gray-100">
        {value || "—"}
      </p>
    </motion.div>
  );
}
